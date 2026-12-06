// Where It Goes 20 (3D): why AMBULANCE is written backwards on the front (scenario WIG-C1), CONTEST PILOT film 4.
// Dramatized: the Where It Goes test crew (the inventor and the skeptic), the contest, the counter, the overnight repaint and the sidewalk test are invented; the mechanism shots are schematic. Facts in sources.md.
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
function chalkLabel(text, x, y, k, o = {}) {   // the skeptic's chalk score, large on screen
  if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot ?? -0.025); ctx.font = `900 ${o.size ?? 84}px Inter`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  const w = ctx.measureText(text).width, pw = w + 90, ph = 136; ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.fillRect(-pw / 2 + 8, -ph / 2 + 10, pw, ph); ctx.fillStyle = '#2F3A36'; ctx.fillRect(-pw / 2, -ph / 2, pw, ph); ctx.strokeStyle = '#8A6A44'; ctx.lineWidth = 12; ctx.strokeRect(-pw / 2, -ph / 2, pw, ph);
  ctx.beginPath(); ctx.rect(-w / 2 - 4, -ph / 2, (w + 8) * k, ph); ctx.clip(); ctx.fillStyle = '#F4F4EE'; ctx.fillText(text, -w / 2, 4);
  if (o.strike) { ctx.strokeStyle = RED; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-w / 2 - 10, 8); ctx.lineTo(-w / 2 - 10 + (w + 20) * o.strike, -6); ctx.stroke(); }
  ctx.restore(); }

// ---------------------------------------------------------------- faces on vehicle fronts (the episode 18 truck face, used here for the commuter cars and the test car)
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
function makeWheel(r = 0.25, w = 0.2, cap = 0) {
  const g = new THREE.Group(); cyl(r, r, w, toon(0x23272F), { r: [0, 0, Math.PI / 2], to: g }, 18);
  const hub = cyl(r * 0.5, r * 0.5, w + 0.02, toon(0xC9CED6), { r: [0, 0, Math.PI / 2], to: g }, 12); g.userData.hub = hub;
  for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; box(w * 1.04, 0.035, 0.07, toon(0x3A404B), { p: [0, Math.cos(a) * r, Math.sin(a) * r], r: [a, 0, 0], to: g, cast: false }); }
  box(w + 0.03, r * 0.86, 0.05, toon(0x8A929E), { to: g, cast: false }); if (cap) cyl(r * 0.2, r * 0.2, w + 0.06, toon(cap), { r: [0, 0, Math.PI / 2], to: g, cast: false }, 10); return g;
}
const glowTexN = canvasTex(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 4, 64, 64, 62); gr.addColorStop(0, 'rgba(255,214,120,1)'); gr.addColorStop(0.35, 'rgba(255,96,40,0.85)'); gr.addColorStop(1, 'rgba(255,60,30,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });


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

// ================================================================ commuter cars and the test car (a face on the front: the episode 18 truck face)
const CARC = [['#F6F7F9', '#C9CED6', 0xF6F7F9], ['#DDE5EC', '#AEB9C4', 0xDDE5EC], ['#CFE0E6', '#9FB6BF', 0xCFE0E6], ['#ECE4D2', '#C9BFA6', 0xECE4D2], ['#E4E7EC', '#B4BBC5', 0xE4E7EC], ['#D7E3EF', '#A8B7C7', 0xD7E3EF]];
class Car {
  constructor(o = {}) {
    this.o = o = Object.assign({ base: '#F6F7F9', baseD: '#C9CED6', col: 0xF6F7F9, test: false }, o);
    this.c = document.createElement('canvas'); this.c.width = 512; this.c.height = 512; this.cg = this.c.getContext('2d');
    this.tex = new THREE.CanvasTexture(this.c); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 8;
    const R = this.root = new THREE.Group(); const side = toon(o.col), dark = toon(0x2B2F38), face = new THREE.MeshBasicMaterial({ map: this.tex });
    const rear = new THREE.MeshToonMaterial({ gradientMap: GM, map: canvasTex(128, 128, (q, w, h) => { q.fillStyle = o.base; q.fillRect(0, 0, w, h); q.fillStyle = '#2B2F38'; q.fillRect(14, 14, w - 28, 50); q.fillStyle = '#F0A040'; q.fillRect(6, 84, 22, 16); q.fillRect(w - 28, 84, 22, 16); q.fillStyle = '#59626F'; q.fillRect(0, h - 14, w, 14); }) });
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.42, 0.86), [side, side, toon(0xFFFFFF), dark, face, rear]); body.position.set(0, 0.28, 0); body.castShadow = body.receiveShadow = true; R.add(body);
    box(0.506, 0.13, 0.52, dark, { p: [0, 0.38, -0.1], to: R, cast: false });
    if (o.test) { mesh(new THREE.BoxGeometry(0.16, 0.425, 0.865), new THREE.MeshToonMaterial({ map: canvasTex(64, 256, (q, w, h) => { q.save(); q.translate(w, 0); q.rotate(Math.PI / 2); hazard(q, 0, 0, h, w, 14); q.restore(); }), gradientMap: GM }), { p: [0, 0.28, 0], to: R, cast: false }); }
    this.wheels = []; for (const sx of [-1, 1]) for (const z of [-0.28, 0.28]) { const w = makeWheel(0.085, 0.07); w.position.set(sx * 0.24, 0.085, z); R.add(w); this.wheels.push(w); }
    this.lamps = [-1, 1].map(sx => glow(0xFFF4C8, 0.26, { p: [sx * 0.19, 0.175, 0.47], to: R, a: 0.9 }));
    this.key = ''; this.draw({});
  }
  draw(s) { const k = JSON.stringify(s); if (k === this.key) return; this.key = k; drawTruckFront(this.cg, s, this.o); this.tex.needsUpdate = true; }
  at(x, z, yaw = 0) { this.root.position.set(x, 0, z); this.root.rotation.set(0, yaw, 0); this.wheels.forEach(w => (w.rotation.x = z / 0.085)); this.root.visible = true; }
  facePos(dy = 0.3) { this.root.updateMatrixWorld(true); return this.root.localToWorld(V(0, dy, 0.44)); }
}

// ---------------------------------------------------------------- the crew (the series cast of episodes 17 and 18)
const inv = new Crew({ woman: true, hair: '#6B3F22', skin: '#F0C29C', h: 1.0 });
const skp = new Crew({ hair: '#2E2420', skin: '#E7B48D', stache: true, h: 1.0 });
const use = (scene, ...o) => o.forEach(x => { if (x.parent !== scene) scene.add(x); x.visible = true; });
const hide = (...o) => o.forEach(x => (x.visible = false));
const put = (c, parent, x, y, z, s = 1, lean = 0) => { if (c.mesh.parent !== parent) parent.add(c.mesh); c.mesh.visible = true; c.mesh.position.set(x, y, z); c.mesh.scale.setScalar(s); };
function sweat2d(x, y, k = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(k, k); sweatDrop(ctx, 0, 0, 1.3); ctx.restore(); }
function honk(x, y, t, t0, o = {}) {           // sound arcs from a horn (no words)
  const a = t - t0; if (a < 0 || a > (o.d ?? 0.7)) return; ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot ?? -0.5); ctx.strokeStyle = INK; ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) { const r = 26 + i * 22 + a * 60, al = clamp(1 - a / (o.d ?? 0.7)) * clamp(a * 12 - i * 0.8); if (al <= 0) continue; ctx.globalAlpha = al; ctx.lineWidth = 9; ctx.beginPath(); ctx.arc(0, 0, r, -0.6, 0.6); ctx.stroke(); }
  ctx.restore();
}

// ================================================================ the counter board (DRIVERS WHO PULLED OVER); every readout on it is ILLUSTRATIVE
const BC = document.createElement('canvas'); BC.width = 1100; BC.height = 420; const bgc = BC.getContext('2d');
const boardTex = new THREE.CanvasTexture(BC); boardTex.colorSpace = THREE.SRGBColorSpace; boardTex.anisotropy = 8; let boardKey = '';
function drawBoard(st) {
  const k = JSON.stringify(st); if (k === boardKey) return; boardKey = k; const g = bgc, w = 1100, h = 420;
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, w, h); g.strokeStyle = INK; g.lineWidth = 20; g.strokeRect(10, 10, w - 20, h - 20); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineCap = g.lineJoin = 'round';
  g.fillStyle = INK; g.font = '900 60px Inter'; g.fillText('DRIVERS WHO PULLED OVER', w / 2, 74); g.fillStyle = RED; g.fillRect(40, 116, w - 80, 8);
  g.fillStyle = '#C9CED6'; g.fillRect(w / 2 - 4, 150, 8, h - 180);
  [[-1, 'HIS', st.vL], [1, 'HERS', st.vR]].forEach(([sx, hd, v]) => { const x = w / 2 + sx * w / 4; g.fillStyle = '#4A5260'; g.font = '900 54px Inter'; g.fillText(hd, x, 178);
    const cy = 300; if (v === undefined || v === '--') { g.fillStyle = '#C9CED6'; g.fillRect(x - 90, cy - 9, 70, 18); g.fillRect(x + 20, cy - 9, 70, 18); }
    else { g.fillStyle = v === '1' ? RED : '#111'; g.font = '900 170px Inter'; g.fillText(v, x, cy + 6); } });
  boardTex.needsUpdate = true;
}
function board2d(t, t0, st, o = {}) {           // the board as a card at the top of the frame, its ILLUSTRATIVE chip attached under it
  drawBoard(st); const k = pop(t, t0, 0.25); if (k <= 0) return; const bw = o.w ?? 620, bh = bw * 420 / 1100, x = W / 2, y = o.y ?? 196;
  ctx.save(); ctx.translate(x, y); ctx.rotate(-0.015); ctx.scale(k, k); ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.fillRect(-bw / 2 + 8, -bh / 2 + 10, bw, bh); ctx.drawImage(BC, -bw / 2, -bh / 2, bw, bh); ctx.restore();
  if (k > 0.5) chip('ILLUSTRATIVE', x - bw / 2, y + bh / 2 + 52, 1, { bg: 'rgba(17,17,17,0.66)' });
}

// ================================================================ the word AMBULANCE in blue block letters (the spec's colour); mirror: drawn with ctx.scale(-1, 1)
const BLUE = '#1E5BC6', BLUED = '#123C8C';
function drawWord(g, w, h, o = {}) {
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h);
  if (o.bg) { g.fillStyle = o.bg; g.fillRect(0, 0, w, h); }
  if (o.frame) { g.fillStyle = 'rgba(200,230,255,0.30)'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(40,52,72,0.9)'; g.lineWidth = 12; g.strokeRect(6, 6, w - 12, h - 12); g.fillStyle = 'rgba(255,255,255,0.55)'; g.fillRect(24, 18, w * 0.18, 8); }
  if (o.blank) return;
  const word = 'AMBULANCE'; let size = h * (o.fill ?? 0.6); g.font = `900 ${size}px Inter`;
  let ws = [...word].map(c => g.measureText(c).width), sp = size * 0.05, tw = ws.reduce((a, b) => a + b, 0) + sp * 8;
  const fit = (w * (o.wfit ?? 0.9)) / tw; if (fit < 1) { size *= fit; g.font = `900 ${size}px Inter`; ws = [...word].map(c => g.measureText(c).width); sp = size * 0.05; tw = ws.reduce((a, b) => a + b, 0) + sp * 8; }
  const x0 = (w - tw) / 2, yc = h / 2 + size * 0.02;
  g.save();
  if (o.reveal !== undefined && o.reveal < 1) { g.beginPath(); g.rect(0, 0, w * o.reveal, h); g.clip(); }       // painted so far: the visual left part (as seen from in front)
  if (o.mirror) { g.translate(w, 0); g.scale(-1, 1); }
  g.textAlign = 'left'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  let x = x0; const n = o.red ?? 0;
  for (let i = 0; i < 9; i++) {
    const red = i < Math.floor(n), part = i === Math.floor(n) ? n - Math.floor(n) : 0;
    if (red && o.glow) { g.shadowColor = 'rgba(255,60,50,0.9)'; g.shadowBlur = size * 0.35; } else g.shadowBlur = 0;
    g.fillStyle = red ? RED : BLUE; g.fillText(word[i], x, yc);
    if (part > 0) { g.save(); g.globalAlpha = part; g.fillStyle = RED; g.fillText(word[i], x, yc); g.restore(); }
    g.shadowBlur = 0; g.lineWidth = size * 0.035; g.strokeStyle = red ? '#8E1218' : BLUED; g.strokeText(word[i], x, yc);
    x += ws[i] + sp;
  }
  g.restore();
  if (o.drips) { g.fillStyle = BLUE; for (const [u, len, wd] of [[0.18, 1, 1], [0.47, 0.7, 0.8], [0.71, 1.25, 1.1], [0.86, 0.5, 0.7]]) { if (o.reveal !== undefined && u > o.reveal) continue; const L = len * o.drips * h * 0.3, dx = w * u, dy = yc + size * 0.36;
    g.beginPath(); g.roundRect(dx - 5 * wd, dy - 4, 10 * wd, L + 4, 5 * wd); g.fill(); g.beginPath(); g.arc(dx, dy + L, 8 * wd, 0, 7); g.fill(); } }
  if (o.wet) { g.fillStyle = `rgba(255,255,255,${0.5 * o.wet})`; for (let i = 0; i < 9; i++) { const u = 0.1 + i * 0.1; if (o.reveal !== undefined && u > o.reveal) continue; g.beginPath(); g.ellipse(w * u, yc - size * 0.22, size * 0.07, size * 0.03, -0.4, 0, 7); g.fill(); } }
}
class WordTex {
  constructor(w, h) { this.c = document.createElement('canvas'); this.c.width = w; this.c.height = h; this.g = this.c.getContext('2d'); this.tex = new THREE.CanvasTexture(this.c); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 8; this.key = ''; }
  draw(o) { const k = JSON.stringify(o); if (k === this.key) return; this.key = k; const g = this.g, w = this.c.width, h = this.c.height;
    if (o.swap === undefined) drawWord(g, w, h, o); else { drawWord(g, w, h, Object.assign({}, o, { mirror: false })); g.save(); g.beginPath(); g.rect(0, 0, w * o.swap, h); g.clip(); drawWord(g, w, h, Object.assign({}, o, { mirror: true })); g.restore(); }   // swap: the repaint so far (mirror image on the left part)
    this.tex.needsUpdate = true; }
}

// ================================================================ the ambulance: white box ambulance, orange stripe, big eyes in the windshield, a mouth on the grille, light bar on the cab roof (no cross, no emblem, no logo, no plate)
function drawEyes(g, s) {
  const w = 512, h = 256; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h); g.lineJoin = g.lineCap = 'round';
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#4A5B72'); gr.addColorStop(1, '#2C3646'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(255,255,255,0.10)'; g.beginPath(); g.moveTo(30, 0); g.lineTo(110, 0); g.lineTo(50, h); g.lineTo(0, h); g.lineTo(0, 40); g.closePath(); g.fill();
  const m = s.mood ?? 'smile', lk = s.look ?? [0, 0], ey = 146;
  const B = { smile: [0, 0], worry: [1.2, -0.4], wide: [1.3, 1.0], happy: [-0.3, 0.6], flat: [-0.5, -0.5], squint: [-0.8, 0.3], proud: [-0.5, 0.5], cross: [0.9, 0.4], o: [0.9, 0.9], grin: [-0.2, 0.5] }[m] ?? [0, 0];
  [-1, 1].forEach(sx => {
    const ex = 256 + sx * 112;
    if (m === 'happy') { g.strokeStyle = '#FFFFFF'; g.lineWidth = 18; g.beginPath(); g.moveTo(ex - 62, ey + 22); g.quadraticCurveTo(ex, ey - 50, ex + 62, ey + 22); g.stroke(); }
    else if ((s.blink ?? 0) > 0.5) { g.strokeStyle = '#FFFFFF'; g.lineWidth = 15; g.beginPath(); g.moveTo(ex - 62, ey + 6); g.quadraticCurveTo(ex, ey + 40, ex + 62, ey + 6); g.stroke(); }
    else {
      const wy = m === 'squint' ? 0.5 : m === 'flat' ? 0.6 : 1, er = (m === 'wide' || m === 'o') ? 1.1 : 1;
      g.fillStyle = '#FFFFFF'; g.beginPath(); g.ellipse(ex, ey + (1 - wy) * 30, 82 * er, 92 * wy * er, 0, 0, 7); g.fill(); g.strokeStyle = '#111'; g.lineWidth = 7; g.stroke();
      let px = lk[0], py = lk[1]; if (m === 'cross') { px = -sx * 0.75; py = 0.75; }
      const pr = (s.pupil ?? (m === 'wide' ? 0.55 : 1)) * 34;
      g.fillStyle = '#111'; g.beginPath(); g.arc(ex + px * 42, ey + (1 - wy) * 30 + py * 46 * wy, pr * Math.min(1, wy * 1.6), 0, 7); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(ex + px * 42 + pr * 0.35, ey + (1 - wy) * 30 + py * 46 * wy - pr * 0.4, Math.max(3, pr * 0.3), 0, 7); g.fill();
      if (wy < 1) { g.fillStyle = '#3A4A60'; g.fillRect(ex - 90, ey - 100, 180, 100 - (1 - wy) * 10 - 92 * wy + 30 * (1 - wy) + 40); }
    }
    const by = 40, inner = ex - sx * 70, outer = ex + sx * 70, bo = sx < 0 ? (s.bL ?? 0) : (s.bR ?? 0);
    g.strokeStyle = '#111'; g.lineWidth = 22; g.beginPath(); g.moveTo(outer, by - (B[1] + bo) * 20 + 8); g.lineTo(inner, by - (B[0] + bo) * 20 + 8); g.stroke();
  });
  const drops = [[486, 80, 1.0], [26, 110, 0.85]];
  for (let i = 0; i < (s.sweat ?? 0) && i < 2; i++) sweatDrop(g, drops[i][0], drops[i][1] + (s.drip ?? 0) * 50, drops[i][2]);
}
function drawGrille(g, s) {
  const w = 512, h = 104; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h); g.lineJoin = g.lineCap = 'round';
  g.fillStyle = '#F4F5F7'; g.fillRect(0, 0, w, h);
  [-1, 1].forEach(sx => { g.fillStyle = '#FFF3C4'; g.strokeStyle = '#111'; g.lineWidth = 6; g.beginPath(); g.arc(256 + sx * 200, 50, 30, 0, 7); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,0.9)'; g.beginPath(); g.arc(256 + sx * 200 - 9, 41, 9, 0, 7); g.fill(); });
  const m = s.mood ?? 'smile', my = 50; g.lineWidth = 10; g.strokeStyle = '#111'; g.fillStyle = '#2B2F38'; g.beginPath();
  if (m === 'grin' || m === 'happy') { g.moveTo(256 - 120, my - 26); g.quadraticCurveTo(256, my + 70, 256 + 120, my - 26); g.closePath(); g.fill(); g.stroke(); g.save(); g.clip(); g.fillStyle = '#FFFFFF'; g.fillRect(130, my - 30, 252, 18); g.restore(); g.beginPath(); g.moveTo(256 - 120, my - 26); g.quadraticCurveTo(256, my + 70, 256 + 120, my - 26); g.closePath(); g.stroke(); }
  else if (m === 'o') { g.ellipse(256, my, 28, 30, 0, 0, 7); g.fill(); g.stroke(); }
  else if (m === 'worry') { g.arc(256, my + 56, 64, 1.25 * Math.PI, 1.75 * Math.PI); g.stroke(); }
  else if (m === 'grit') { g.fillStyle = '#FFFFFF'; g.roundRect(256 - 100, my - 24, 200, 48, 14); g.fill(); g.stroke(); g.beginPath(); for (const x of [-50, 0, 50]) { g.moveTo(256 + x, my - 24); g.lineTo(256 + x, my + 24); } g.moveTo(156, my); g.lineTo(356, my); g.lineWidth = 5; g.stroke(); }
  else if (m === 'flat') { g.moveTo(256 - 70, my + 4); g.lineTo(256 + 70, my + 4); g.stroke(); }
  else if (m === 'smug') { g.moveTo(256 - 80, my + 8); g.quadraticCurveTo(256 + 10, my + 34, 256 + 90, my - 16); g.stroke(); }
  else { g.arc(256, my - 50, 84, 0.25 * Math.PI, 0.75 * Math.PI); g.stroke(); }
}
const ctex = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return { c, g: c.getContext('2d'), t, key: '' }; };
const AMB_W = 0.98;
class Ambulance {
  constructor(o = {}) {
    const R = this.root = new THREE.Group(); this.o = o;
    const white = toon(0xF7F8FA), grey = toon(0xC9CED6), dark = toon(0x2B2F38), orange = toon(0xF08A24), win = toon(0x3A4A5E);
    const sh = new THREE.Shape(); [[0.425, 0.2], [1.38, 0.2], [1.38, 0.40], [1.16, 0.62], [1.0, 0.645], [0.78, 1.07], [0.425, 1.07]].forEach((p, i) => (i ? sh.lineTo(p[0], p[1]) : sh.moveTo(p[0], p[1]))); sh.closePath();
    const cg = new THREE.ExtrudeGeometry(sh, { depth: AMB_W, bevelEnabled: false }); cg.rotateY(-Math.PI / 2); cg.translate(AMB_W / 2, 0, 0); mesh(cg, white, { to: R });
    box(1.06, 1.25, 1.76, white, { p: [0, 0.825, -0.455], to: R });
    box(1.075, 0.09, 1.775, orange, { p: [0, 0.5, -0.455], to: R, cast: false }); box(AMB_W + 0.012, 0.09, 0.83, orange, { p: [0, 0.5, 0.84], to: R, cast: false });
    box(1.075, 0.05, 1.775, grey, { p: [0, 1.43, -0.455], to: R, cast: false });
    box(1.02, 0.08, 0.09, dark, { p: [0, 0.22, 1.40], to: R }); box(1.08, 0.08, 0.09, dark, { p: [0, 0.22, -1.36], to: R });
    for (const sx of [-1, 1]) { box(0.012, 0.28, 0.26, win, { p: [sx * (AMB_W / 2 + 0.003), 0.86, 0.6], to: R, cast: false }); box(0.05, 0.08, 0.06, toon(0xFFB020), { p: [sx * 0.45, 0.32, -1.37], to: R, cast: false }); }
    for (const sx of [-1, 1]) box(0.008, 0.95, 0.008, dark, { p: [sx * 0.002, 0.8, -1.338], to: R, cast: false });           // the rear door seam
    for (const sx of [-1, 1]) box(0.36, 0.2, 0.01, win, { p: [sx * 0.24, 1.22, -1.338], to: R, cast: false });
    this.wheels = []; for (const z of [0.95, -0.88]) for (const sx of [-1, 1]) { const w = makeWheel(0.2, 0.16); w.position.set(sx * 0.49, 0.2, z); R.add(w); this.wheels.push(w); }
    // the eyes (windshield), the mouth (grille), the word (nose panel above the grille), the sides and the rear doors
    this.eyes = ctex(512, 256); this.grille = ctex(512, 104);
    const ws = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.465), new THREE.MeshBasicMaterial({ map: this.eyes.t })); ws.position.set(0, 0.8575 + 0.455 * 0.005, 0.89 + 0.89 * 0.005); ws.rotation.x = -0.4727; R.add(ws);
    const gm = new THREE.Mesh(new THREE.PlaneGeometry(AMB_W - 0.02, 0.19), new THREE.MeshToonMaterial({ map: this.grille.t, gradientMap: GM })); gm.position.set(0, 0.3, 1.383); R.add(gm);
    this.hood = new WordTex(1024, 330); this.side = new WordTex(1024, 200); this.rear = new WordTex(512, 128);
    const tm = (t) => new THREE.MeshToonMaterial({ map: t, gradientMap: GM, transparent: true, alphaTest: 0.02 });
    this.hoodM = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.29), tm(this.hood.tex)); this.hoodM.position.set(0, 0.51 + 0.004, 1.27 + 0.004); this.hoodM.rotation.x = -Math.PI / 4; R.add(this.hoodM);
    this.sides = [-1, 1].map(sx => { const p = new THREE.Mesh(new THREE.PlaneGeometry(1.45, 0.283), tm(this.side.tex)); p.position.set(sx * 0.532, 1.0, -0.47); p.rotation.y = sx * Math.PI / 2; R.add(p); return p; });
    const rp = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 0.215), tm(this.rear.tex)); rp.position.set(0, 0.96, -1.338); rp.rotation.y = Math.PI; R.add(rp);
    // the light bar
    box(0.8, 0.05, 0.16, dark, { p: [0, 1.095, 0.6], to: R });
    this.lamps = []; [-0.3, -0.1, 0.1, 0.3].forEach((x, i) => { const c = i % 2 ? 0xF4F8FF : 0x2F7BFF; const m = toon(c, { emissive: c, emissiveIntensity: 0.2 }); box(0.17, 0.07, 0.14, m, { p: [x, 1.15, 0.6], to: R, cast: false }); const gl_ = glow(i % 2 ? 0xFFFFFF : 0x4A8CFF, 0.55, { p: [x, 1.16, 0.66], to: R, a: 0 }); this.lamps.push({ m, gl: gl_, i }); });
    this.state({});
  }
  place(x, z, yaw = 0, y = 0) { this.root.position.set(x, y, z); this.root.rotation.set(0, yaw, 0); this.root.visible = true; this.wheels.forEach(w => (w.rotation.x = z / 0.2)); }
  state(s, t = 0) {
    const e = this.eyes, eyK = JSON.stringify(s.eyes ?? {}); if (eyK !== e.key) { e.key = eyK; drawEyes(e.g, s.eyes ?? {}); e.t.needsUpdate = true; }
    const m = this.grille, mK = JSON.stringify(s.mouth ?? {}); if (mK !== m.key) { m.key = mK; drawGrille(m.g, s.mouth ?? {}); m.t.needsUpdate = true; }
    this.hood.draw(Object.assign({ mirror: !!this.o.mirror }, s.hood ?? {})); this.hoodM.visible = !(s.hood && s.hood.hide);
    this.side.draw(Object.assign({ mirror: false, fill: 0.72 }, s.side ?? {})); this.rear.draw(Object.assign({ mirror: false, fill: 0.7 }, s.rear ?? {}));
    const on = s.bar !== false, ph = Math.floor(t * 5.5) % 2;
    this.lamps.forEach(L => { const lit = on && (L.i % 2 === ph); L.m.emissiveIntensity = lit ? 1.0 : 0.15; L.gl.material.opacity = lit ? 0.95 : 0; });
  }
  P(x, y, z) { this.root.updateMatrixWorld(true); return this.root.localToWorld(V(x, y, z)); }
  hoodPt(u, v = 0.5) { return this.P((u - 0.5) * 0.9, 0.51 + (v - 0.5) * 0.29 * 0.707, 1.27 - (v - 0.5) * 0.29 * 0.707); }   // u across the word as seen from in front (0 left, 1 right), v from the bottom edge up
}

// ================================================================ scene S: a plain daylight test street with a depot (white and grey)
const S = new THREE.Scene(); S.fog = new THREE.Fog(0xEEF2F6, 30, 150);
const SKYD = [[0, '#86BCEB'], [0.44, '#D9EBF8'], [0.5, '#EEF2F6'], [1, '#EEF2F6']];
const SKYN = [[0, '#0E1434'], [0.38, '#232B5C'], [0.5, '#313A6A'], [1, '#313A6A']];
skyDome(S, SKYD, 300); const domeN = skyDome(S, SKYN, 290); domeN.material.transparent = true; domeN.material.opacity = 0;
const LS = lights(S, { pos: [6, 12, 8], span: 9, sunI: 2.2, hemi: 1.2 });
mesh(new THREE.PlaneGeometry(800, 800), toon(0xE3E7EC), { r: [-Math.PI / 2, 0, 0], p: [0, -0.003, 0], to: S, cast: false });
{ const rt = canvasTex(512, 512, (q, w, h) => { q.fillStyle = '#A9B1BB'; q.fillRect(0, 0, w, h); const r = rnd(4); for (let i = 0; i < 900; i++) { q.fillStyle = `rgba(${r() < 0.5 ? '255,255,255' : '40,46,58'},${0.05 + r() * 0.06})`; q.fillRect(r() * w, r() * h, 3, 3); }
    const X = (x) => (x + 2.8) / 5.6 * w; q.fillStyle = '#F6F7F9'; for (const x of [-2.6, 2.6]) q.fillRect(X(x) - 4, 0, 8, h); q.fillRect(X(0) - 4, 0, 8, h * 0.45); });
  rt.wrapS = rt.wrapT = THREE.RepeatWrapping; rt.repeat.set(1, 50); const rm = new THREE.MeshToonMaterial({ map: rt, gradientMap: GM }), rs = toon(0xA9B1BB);
  const road = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.04, 200), [rs, rs, rm, rs, rs, rs]); road.position.set(0, -0.018, 0); road.receiveShadow = true; S.add(road);
  const sw = toon(0xEEF0F3), cb = toon(0xF8F9FA);
  for (const [x, z0, z1] of [[-3.5, -100, 100], [3.5, -1, 100], [3.5, -100, -13]]) { box(1.4, 0.1, z1 - z0, sw, { p: [x, 0.05, (z0 + z1) / 2], to: S, cast: false }); box(0.1, 0.12, z1 - z0, cb, { p: [x - Math.sign(x) * 0.7, 0.06, (z0 + z1) / 2], to: S, cast: false }); }
  box(1.6, 0.012, 12, toon(0xDDE1E6), { p: [3.6, 0.0, -7], to: S, cast: false });
  const wt = canvasTex(256, 256, (q, w, h) => { q.fillStyle = '#FFFFFF'; q.fillRect(0, 0, w, h); q.fillStyle = '#9FB0C2'; q.fillRect(40, 60, 70, 90); q.fillRect(146, 60, 70, 90); q.fillStyle = '#C9D3DD'; q.fillRect(40, 60, 70, 18); q.fillRect(146, 60, 70, 18); });
  wt.wrapS = wt.wrapT = THREE.RepeatWrapping;
  const bld = (x, z, w, h, d, col) => { const t = wt.clone(); t.needsUpdate = true; t.repeat.set(Math.max(1, Math.round(d / 1.1)), Math.max(1, Math.round(h / 1.1))); const sm = new THREE.MeshToonMaterial({ map: t, color: col, gradientMap: GM }), pm = toon(col);
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [sm, sm, pm, pm, pm, pm]); m.position.set(x, h / 2, z); m.castShadow = m.receiveShadow = true; S.add(m); box(w + 0.1, 0.12, d + 0.1, toon(0xC9CED6), { p: [x, h + 0.06, z], to: S, cast: false }); };
  const r = rnd(11); for (let z = -70; z < 70; z += 0) { const d = 3 + r() * 3, h = 1.8 + r() * 2.4; bld(-5.4 - 1.5, z + d / 2, 3, h, d - 0.25, [0xF4F5F7, 0xE6E9EE, 0xDDE2E8][Math.floor(r() * 3)]); z += d; }
  for (let z = -70; z < 70; z += 0) { const d = 3 + r() * 3, h = 1.8 + r() * 2.4; if (!(z + d > -14 && z < 0)) bld(5.4 + 1.5, z + d / 2, 3, h, d - 0.25, [0xF4F5F7, 0xE6E9EE, 0xDDE2E8][Math.floor(r() * 3)]); z += d; }
  // the depot: a long white shed with two grey roll-up doors facing the street (no sign, no text)
  box(4, 3.0, 13, toon(0xF2F4F6), { p: [7.2, 1.5, -7], to: S }); box(4.1, 0.25, 13.1, toon(0xAEB5BF), { p: [7.2, 2.95, -7], to: S, cast: false });
  const dt = canvasTex(128, 256, (q, w, h) => { q.fillStyle = '#B9C0CA'; q.fillRect(0, 0, w, h); q.fillStyle = '#9AA3AD'; for (let y = 0; y < h; y += 16) q.fillRect(0, y, w, 4); });
  for (const z of [-3.8, -10.2]) { mesh(new THREE.BoxGeometry(0.06, 2.1, 3.4), new THREE.MeshToonMaterial({ map: dt, gradientMap: GM }), { p: [5.2, 1.05, z], to: S }); box(0.08, 0.12, 3.6, toon(0x8A929E), { p: [5.2, 2.16, z], to: S, cast: false }); } }
const streetLamps = []; for (const [x, z] of [[-3.0, -9], [-3.0, 3], [3.0, -15], [3.0, 1], [-3.0, 15], [3.0, 13]]) { const g = new THREE.Group(); g.position.set(x, 0.1, z); S.add(g); cyl(0.035, 0.045, 2.4, toon(0xAEB5BF), { p: [0, 1.2, 0], to: g }, 10); box(0.5, 0.04, 0.06, toon(0xAEB5BF), { p: [-Math.sign(x) * 0.22, 2.38, 0], to: g, cast: false }); box(0.18, 0.05, 0.1, toon(0xF4F5F7), { p: [-Math.sign(x) * 0.42, 2.34, 0], to: g, cast: false }); streetLamps.push(glow(0xFFE8B0, 1.0, { p: [x - Math.sign(x) * 0.42, 2.3, z], to: S, a: 0 })); }
// the counter board over the test lanes (s06)
const gantry = new THREE.Group(); gantry.position.set(0, -0.35, -4.3); S.add(gantry);
for (const sx of [-1, 1]) cyl(0.07, 0.07, 3.7, toon(0x6B7280), { p: [sx * 2.9, 1.85, -0.02], to: gantry }, 12);
box(4.66, 1.82, 0.1, toon(0x7E8796), { p: [0, 2.75, -0.07], to: gantry }); mesh(new THREE.PlaneGeometry(4.5, 1.72), new THREE.MeshBasicMaterial({ map: boardTex }), { p: [0, 2.75, 0], to: gantry, cast: false });
// a small stepladder (grey rails, yellow top step)
const ladder = new THREE.Group(); S.add(ladder); { const lm = toon(0xAEB5BF), ym = toon(0xFFD23F);
  for (const sx of [-1, 1]) { box(0.03, 0.36, 0.03, lm, { p: [sx * 0.13, 0.17, 0.07], r: [0.22, 0, 0], to: ladder }); box(0.03, 0.36, 0.03, lm, { p: [sx * 0.13, 0.17, -0.07], r: [-0.22, 0, 0], to: ladder }); }
  for (const y of [0.11, 0.22]) box(0.28, 0.025, 0.08, lm, { p: [0, y, 0.11 - y * 0.36], to: ladder }); box(0.3, 0.03, 0.18, ym, { p: [0, 0.335, 0], to: ladder }); }
const AH = new Ambulance({ mirror: true }), AM = new Ambulance({ mirror: false }); S.add(AH.root); S.add(AM.root);
const carH = new Car({ base: '#DDE5EC', baseD: '#AEB9C4', col: 0xDDE5EC }), carM = new Car({ base: '#ECE4D2', baseD: '#C9BFA6', col: 0xECE4D2 }), carY = new Car({ base: '#CFE0E6', baseD: '#9FB6BF', col: 0xCFE0E6 });
[carH, carM, carY].forEach(c => S.add(c.root));
// pedestrians on the sidewalk (round people)
const peds = [new Toon({ coat: '#9FB6C8', coatD: '#7F98AD', face: '#F1C8A4', legs: '#59626F', boots: '#3A404B', h: 0.95 }), new Toon({ coat: '#E6DCC4', coatD: '#C9BFA6', face: '#C98E66', legs: '#4A5260', boots: '#3A404B', h: 1.0 }), new Toon({ coat: '#C9CED6', coatD: '#AEB5BF', face: '#F4D2B4', legs: '#2B3A67', boots: '#3A404B', h: 0.85 })];
peds.forEach(p => S.add(p.mesh));
// two clear letter boards (s14, s15): double-sided, so from behind they show the true flipped text
const lbH = new WordTex(1024, 300), lbM = new WordTex(1024, 300);
const mkBoard = (wt) => { const g = new THREE.Group(); const m = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 0.31), new THREE.MeshBasicMaterial({ map: wt.tex, transparent: true, side: THREE.DoubleSide, depthWrite: false })); m.renderOrder = 8; g.add(m);
  for (const sx of [-1, 1]) cyl(0.006, 0.006, 4, toon(0x59626F), { p: [sx * 0.46, 2.15, 0], to: g, cast: false }, 6); S.add(g); return g; };
const boardH = mkBoard(lbH), boardM = mkBoard(lbM);

const night = (k) => { domeN.material.opacity = k; LS.hemi.intensity = lerp(1.2, 0.45, k); LS.sun.intensity = lerp(2.2, 0.35, k); LS.hemi.color.set(0xcfe3ff).lerp(new THREE.Color(0x6070B0), k); LS.sun.color.set(0xfff1d0).lerp(new THREE.Color(0x8FA0D8), k);
  S.fog.color.set(0xEEF2F6).lerp(new THREE.Color(0x2A3160), k); streetLamps.forEach(s => (s.material.opacity = 0.95 * k)); };
function sunAt(L, p) { L.sun.position.set(p.x + 5, p.y + 11, p.z + 7); L.sun.target.position.copy(p); L.sun.target.updateMatrixWorld(); }
function street(t, o = {}) {                         // reset scene S for a shot
  [inv, skp].forEach(c => { c.mesh.visible = false; c.mesh.scale.setScalar(1); c.mesh.rotation.set(0, 0, 0); });
  [AH, AM].forEach(a => (a.root.visible = false)); [carH, carM, carY].forEach(c => (c.root.visible = false)); peds.forEach(p => (p.mesh.visible = false));
  ladder.visible = false; gantry.visible = !!o.gantry; boardH.visible = boardM.visible = false; night(o.night ?? 0);
  AH.state(o.ah ?? {}, t); AM.state(o.am ?? {}, t); if (o.board) drawBoard(o.board);
}
const cards = () => [inv, skp].forEach(c => c.mesh.visible && c.face(cam));
function handW(c, sx, s) {                           // world position of a crew hand (card space -> world)
  const hop = s.hop ?? 0, by = 436 - hop * 50, a = sx < 0 ? (s.armL ?? 0.3) : (s.armR ?? 0.3), x0 = 256 + sx * 110, y0 = by - 56;
  let x1 = x0 + sx * Math.sin(a) * 104, y1 = y0 + Math.cos(a) * 104; const ln = s.lean ?? 0, dx = x1 - 256, dy = y1 - 620; x1 = 256 + dx * Math.cos(ln) - dy * Math.sin(ln); y1 = 620 + dx * Math.sin(ln) + dy * Math.cos(ln);
  const h = c.o.h, lx = ((128 + x1) / 768 - 0.5) * 1.2 * h, ly = (1 - y1 / 640) * h; c.mesh.updateMatrixWorld(true); return c.mesh.localToWorld(V(lx, ly, 0.01));
}
function brush2d(H, P, o = {}) {                      // the inventor's paint brush in screen space, from her hand to the bristle tip
  const [hx, hy] = H, [px, py] = P, ang = Math.atan2(py - hy, px - hx), L = Math.hypot(px - hx, py - hy), sc = o.s ?? 1;
  ctx.save(); ctx.translate(hx, hy); ctx.rotate(ang); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = INK; ctx.lineWidth = 26 * sc; ctx.beginPath(); ctx.moveTo(-30 * sc, 0); ctx.lineTo(L - 70 * sc, 0); ctx.stroke(); ctx.strokeStyle = '#C9A26B'; ctx.lineWidth = 14 * sc; ctx.stroke();
  ctx.fillStyle = '#AEB5BF'; ctx.strokeStyle = INK; ctx.lineWidth = 6 * sc; ctx.beginPath(); ctx.roundRect(L - 74 * sc, -20 * sc, 30 * sc, 40 * sc, 5 * sc); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#3A3430'; ctx.beginPath(); ctx.roundRect(L - 46 * sc, -22 * sc, 30 * sc, 44 * sc, 6 * sc); ctx.fill(); ctx.stroke(); ctx.fillStyle = BLUE; ctx.beginPath(); ctx.roundRect(L - 20 * sc, -22 * sc, 22 * sc, 44 * sc, 8 * sc); ctx.fill(); ctx.stroke();
  ctx.restore(); if (o.hand !== false) { ctx.save(); ctx.fillStyle = '#F0C29C'; ctx.strokeStyle = INK; ctx.lineWidth = 7 * sc; ctx.beginPath(); ctx.arc(hx, hy, 22 * sc, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore(); }
}
function sirenArcs(x, y, t, o = {}) {                // siren sound arcs from the light bar, both sides (no words)
  ctx.save(); ctx.translate(x, y); ctx.lineCap = 'round';
  for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) { const ph = ((t * 2.2 + i / 3) % 1); const r = (o.r ?? 50) + ph * (o.R ?? 120); ctx.globalAlpha = (1 - ph) * (o.a ?? 1); ctx.strokeStyle = i % 2 ? '#2F7BFF' : INK; ctx.lineWidth = o.w ?? 10; ctx.beginPath(); ctx.arc(0, 0, r, sx > 0 ? -0.55 : Math.PI - 0.55, sx > 0 ? 0.35 : Math.PI + 0.35); ctx.stroke(); }
  ctx.restore();
}
function qmark(x, y, k, o = {}) {                     // a question mark popping in a white bubble
  if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot ?? 0.12); ctx.scale(k, k); const r = o.r ?? 46;
  ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.beginPath(); ctx.arc(5, 7, r, 0, 7); ctx.fill(); ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = o.color ?? INK; ctx.font = `900 ${r * 1.5}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('?', 0, r * 0.06); ctx.restore();
}

// ================================================================ the rear-view mirror: a 2D frame on screen; the reflection is the picture of a camera at the mirror looking back, flipped left to right
const mcam = new THREE.PerspectiveCamera(30, 2.4, 0.05, 400);
function mirror(rect, from, to, fov, o = {}) {
  const [x, y, w, h] = rect, rr = h * 0.42;
  ctx.save(); ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.roundRect(x - 14, y - 2, w + 36, h + 40, rr + 14); ctx.fill();
  if (o.stalk !== false) { ctx.fillStyle = '#2B2F38'; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.roundRect(x + w / 2 - 20, y - (o.stalk ?? 140), 40, (o.stalk ?? 140) + 20, 12); ctx.fill(); ctx.stroke(); }
  ctx.fillStyle = '#2B2F38'; ctx.beginPath(); ctx.roundRect(x - 22, y - 22, w + 44, h + 44, rr + 20); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.stroke(); ctx.restore();
  mcam.aspect = w / h; mcam.fov = fov; mcam.updateProjectionMatrix(); mcam.position.copy(from); mcam.up.set(0, 1, 0); mcam.lookAt(to);
  [inv, skp].forEach(c => c.mesh.visible && c.face(mcam)); R.render(S, mcam);
  ctx.save(); ctx.beginPath(); ctx.roundRect(x, y, w, h, rr); ctx.clip();
  if (o.blur) ctx.filter = `blur(${o.blur}px)`; ctx.translate(x + w, y); ctx.scale(-1, 1); ctx.drawImage(gl, 0, 0, W, H, 0, 0, w, h); ctx.filter = 'none'; ctx.setTransform(1, 0, 0, 1, 0, 0);
  // the car's own rear window round the picture, and the driver's eyes at the left of the glass
  ctx.strokeStyle = 'rgba(43,47,56,0.92)'; ctx.lineWidth = h * 0.16; ctx.beginPath(); ctx.roundRect(x + h * 0.02, y + h * 0.02, w - h * 0.04, h - h * 0.04, rr * 0.9); ctx.stroke();
  if (o.eyes) driverEyes(x + (o.eyesX ?? 0.17) * w, y + h * 0.42, h / 400, o.eyes, o.t ?? 0);
  ctx.fillStyle = 'rgba(255,255,255,0.10)'; ctx.beginPath(); ctx.moveTo(x + w * 0.62, y); ctx.lineTo(x + w * 0.74, y); ctx.lineTo(x + w * 0.6, y + h); ctx.lineTo(x + w * 0.48, y + h); ctx.closePath(); ctx.fill();
  if (o.glint > 0) { const gx = x + w * (o.glintX ?? 0.7), gy = y + h * 0.3, k = o.glint; ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(255,255,255,${0.9 * k})`; ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? 18 : 90 * k; ctx.lineTo(gx + Math.cos(a) * r, gy + Math.sin(a) * r); } ctx.closePath(); ctx.fill(); ctx.globalCompositeOperation = 'source-over'; }
  ctx.restore();
}
function driverEyes(cx, cy, s, e, t) {                 // the driver's eyes as seen in the rear-view mirror (skin band, eyes, brows)
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s); ctx.lineJoin = ctx.lineCap = 'round';
  ctx.fillStyle = '#E9B892'; ctx.beginPath(); ctx.roundRect(-150, -150, 300, 300, 60); ctx.fill(); ctx.fillStyle = '#4A3A2E'; ctx.beginPath(); ctx.roundRect(-150, -170, 300, 70, 30); ctx.fill();
  const m = e.mood ?? 'flat', lk = e.look ?? [0, 0];
  [-1, 1].forEach(sx => { const ex = sx * 64, ey = 6, sq = m === 'squint' ? 0.45 : m === 'frown' ? 0.75 : 1, er = m === 'wide' ? 1.25 : 1;
    ctx.fillStyle = '#fff'; ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.beginPath(); ctx.ellipse(ex, ey, 40 * er, 46 * sq * er, 0, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(ex + lk[0] * 14, ey + lk[1] * 12 * sq, (m === 'wide' ? 15 : 20) * Math.min(1, sq * 1.4), 0, 7); ctx.fill();
    const bi = { squint: 0.9, frown: 1.2, wide: -1.4, flat: 0 }[m] ?? 0, bo = { squint: -0.3, frown: -0.5, wide: -1.2, flat: 0 }[m] ?? 0;
    ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(ex - sx * 38, ey - 70 + bi * 16); ctx.lineTo(ex + sx * 42, ey - 70 + bo * 16); ctx.stroke(); });
  if (e.sweat) sweatDrop(ctx, 120, -60 + ((t * 1.3) % 1) * 50, 1.4);
  ctx.restore();
}
function interior(o = {}) {                           // inside the car ahead: roof, pillars, dashboard, wheel, and (over the shoulder) the driver's head from behind
  ctx.save(); ctx.lineJoin = ctx.lineCap = 'round'; ctx.strokeStyle = INK;
  ctx.fillStyle = '#3A404B'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(W, 0); ctx.lineTo(W, o.roof ?? 120); ctx.quadraticCurveTo(W / 2, (o.roof ?? 120) + 40, 0, o.roof ?? 120); ctx.closePath(); ctx.fill(); ctx.lineWidth = 8; ctx.stroke();
  for (const sx of [-1, 1]) { const x0 = sx < 0 ? 0 : W; ctx.beginPath(); ctx.moveTo(x0, 0); ctx.lineTo(x0 - sx * (o.pw ?? 150), 0); ctx.lineTo(x0 - sx * 40, o.dash ?? 1240); ctx.lineTo(x0, o.dash ?? 1240); ctx.closePath(); ctx.fillStyle = '#4A5260'; ctx.fill(); ctx.stroke(); }
  const dy = o.dash ?? 1240; ctx.fillStyle = '#2B2F38'; ctx.beginPath(); ctx.moveTo(0, dy + 40); ctx.quadraticCurveTo(W / 2, dy - 60, W, dy + 40); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill(); ctx.lineWidth = 8; ctx.stroke();
  ctx.fillStyle = '#3A404B'; ctx.beginPath(); ctx.moveTo(0, dy + 70); ctx.quadraticCurveTo(W / 2, dy - 30, W, dy + 70); ctx.lineTo(W, dy + 110); ctx.quadraticCurveTo(W / 2, dy + 10, 0, dy + 110); ctx.closePath(); ctx.fill();
  if (o.wheel) { const [wx, wy, wr] = o.wheel; ctx.lineWidth = wr * 0.2; ctx.strokeStyle = INK; ctx.beginPath(); ctx.arc(wx, wy, wr, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke(); ctx.lineWidth = wr * 0.12; ctx.strokeStyle = '#3A404B'; ctx.stroke();
    if (o.hands) for (const a of [1.18, 1.82]) { const hx = wx + Math.cos(a * Math.PI) * wr, hy = wy + Math.sin(a * Math.PI) * wr; ctx.fillStyle = '#E9B892'; ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.beginPath(); ctx.ellipse(hx, hy, 52, 40, 0, 0, 7); ctx.fill(); ctx.stroke(); } }
  if (o.head) { const [hx, hy, hr] = o.head; ctx.fillStyle = '#59626F'; ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.beginPath(); ctx.ellipse(hx + 30, hy + hr * 1.9, hr * 1.9, hr * 1.0, 0, Math.PI, 0); ctx.fill(); ctx.stroke();
    for (const sx of [-1, 1]) { ctx.fillStyle = '#E9B892'; ctx.beginPath(); ctx.ellipse(hx + sx * hr * 0.98, hy + 10, hr * 0.16, hr * 0.24, 0, 0, 7); ctx.fill(); ctx.stroke(); }
    ctx.fillStyle = '#4A3A2E'; ctx.beginPath(); ctx.arc(hx, hy, hr, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.beginPath(); ctx.ellipse(hx - hr * 0.35, hy - hr * 0.4, hr * 0.35, hr * 0.2, -0.5, 0, 7); ctx.fill(); }
  ctx.restore();
}


// ================================================================ shots (every cut keyed to a word of the take)
const C = { s02: T(1, 'the') - 0.04, s03: T(2, 'if') - 0.07, s04: T(2, 'he') - 0.18, s05: T(3, 'you') - 0.08, s06: T(4, 'the') - 0.1, s07: T(5, 'so') - 0.08, s08a: T(6, 'his') - 0.04, s08b: T(6, 'in') - 0.06,
  s09a: T(7, 'hers') - 0.05, s09b: T(7, 'in') - 0.05, s09c: T(7, 'he') - 0.06, s10: T(8, 'overnight') - 0.07, s11: T(9, 'now') - 0.07, s12: T(10, 'the') - 0.04, s13: T(11, 'a') - 0.05, s14: T(12, 'so') - 0.04, s15: T(13, 'from') - 0.07, s16: T(14, 'next') - 0.06, s17: T(15, 'that') - 0.05 };
const PX = (x, y, z) => project(V(x, y, z), cam);
const PV = (v) => project(v, cam);
const LX = 1.35;                                       // her lane (right as seen from in front); his lane is -LX
const wobble = (t, a = 0.02, f = 1.3) => Math.sin(t * f) * a;

// ---------------------------------------------------------------- frame 0 and the last line: the same three-quarter front view (the replay loops)
const REV0 = 0.83, REV1 = 0.955;                       // the last letter of the mirror-image word (the visual right end) is being painted at frame 0
const revAt = (t, tA, d = 2.4) => lerp(REV0, REV1, clamp((t - tA) / d));
function heroCam(t, tA) { const k = t - tA; look(V(0.25 + 0.03 * k, 0.9 - 0.006 * k, 5.1 - 0.05 * k), V(1.7, 0.36, 0.9), 42); }
function heroShot(t, tA, o = {}) {
  const rv = o.rev ?? revAt(t, tA), k = t - tA;
  street(t, { ah: { eyes: { mood: o.eyes ?? 'cross', blink: blinkAt(t, 0.5) }, mouth: { mood: o.mouth ?? 'o' }, hood: { reveal: rv, wet: 1, drips: 0.3 + 0.1 * k } } });
  AH.place(LX, 0); ladder.visible = true; ladder.position.set(LX + 0.72, 0, 1.62); ladder.rotation.y = -0.5;
  put(inv, S, LX + 0.74, 0.335, 1.62, 0.92); heroCam(t, tA);
  const st = { armL: 1.62 + 0.18 * Math.sin(t * 9), armR: 0.5, mouth: o.invMouth ?? 'grin', look: [-0.8, 0.5], bL: 0.6, bR: 0.6, blink: blinkAt(t, 0.2), lean: -0.12 };
  inv.draw(t, st);
  if (o.sk) { put(skp, S, LX - 0.6, 0, 2.05, 0.95); skp.draw(t, o.sk); }
  cards(); sunAt(LS, V(LX, 0, 1)); paint(S, cam);
  const tip = AH.hoodPt(rv - 0.01, 0.5 + 0.3 * Math.sin(t * 9)), H = handW(inv, -1, st);
  brush2d(PV(H), PV(tip), { s: 1.0 });
  sirenArcs(...PX(LX, 1.25, 0.6).slice(0, 2), t, { a: 0.55, r: 60, R: 90, w: 8 });
}
function s01(t) { heroShot(t, 0); dramatized(); }   // LEAD PLAN 16 (2026-12-06): no headline card on frame 0; the hook is the picture and the first spoken line
function s02(t) {        // the same hood closer, from in front and above: the wet letters fill the frame, a drip runs, the brush lifts, she grins up at us; the eyes swivel from the paint to her
  const t0 = C.s02, t1 = C.s03, lift = ease(seg(t, T(1, 'backwards') - 0.05, T(1, 'backwards') + 0.4)), grin = t > T(1, 'purpose') - 0.17, rv = Math.min(1, revAt(t, 0) + 0.02);
  const sw = t > T(1, 'backwards') + 0.2;
  street(t, { ah: { eyes: { mood: sw ? (grin ? 'happy' : 'smile') : 'cross', look: [0.7, -0.2], blink: grin ? 0 : blinkAt(t, 0.5) }, mouth: { mood: grin ? 'grin' : 'o' }, hood: { reveal: rv, wet: 1, drips: 0.4 + 0.5 * seg(t, t0, t1) } } });
  AH.place(LX, 0); ladder.visible = true; ladder.position.set(LX + 0.66, 0, 1.62); ladder.rotation.y = -0.5;
  put(inv, S, LX + 0.66, 0.335, 1.62, 0.92);
  mv(t, t0, t1, V(LX + 0.12, 1.38, 3.8), V(LX + 0.13, 1.3, 3.62), V(LX + 0.12, 0.36, 1.15), V(LX + 0.12, 0.36, 1.15), 48);
  const st = { armL: lerp(1.62 + 0.18 * Math.sin(t * 9), 2.3, lift), armR: grin ? 2.6 : 0.5, pR: grin ? 'thumb' : undefined, mouth: grin ? 'grin' : 'smile', look: grin ? [-0.2, -0.6] : [-0.8, 0.5], bL: grin ? 1.0 : 0.6, bR: grin ? 1.0 : 0.6, blink: blinkAt(t, 0.2), lean: lerp(-0.22, -0.3, lift) };
  inv.draw(t, st); cards(); sunAt(LS, V(LX, 0, 1)); paint(S, cam);
  const tip0 = AH.hoodPt(Math.min(0.96, rv - 0.01), 0.5 + 0.3 * Math.sin(t * 9)), tip = tip0.clone().lerp(AH.P(0.4, 0.95, 1.65), lift);
  brush2d(PV(handW(inv, -1, st)), PV(tip), { s: 1.15 });
  dramatized();
}
// ---------------------------------------------------------------- line 2: the driver ahead, the stake
const CZ = 7.0;                                         // the car ahead stands here for the interior shots
function insideAhead(t, lane, amb, ambZ, o = {}) {      // over the driver's shoulder in the car ahead: the windshield view, the small rear-view mirror at the top
  const car = lane < 0 ? carM : carH; car.at(lane, CZ, 0); car.root.visible = false; amb.place(lane, ambZ);
  look(V(lane - 0.06, 0.46, CZ - 0.2), V(lane + 0.1, 0.36, CZ + 8), 52); cards(); sunAt(LS, V(lane, 0, CZ + 3)); paint(S, cam);
  interior({ roof: 120, dash: 1250, wheel: [300, 1460, 250], head: [330, 900, 175] });
  mirror([330, 190, 480, 190], V(lane, 0.5, CZ + 0.1), V(lane + 0.1, 0.62, ambZ + 1.0), o.fov ?? 16, { stalk: 70, blur: o.blur ?? 0, eyes: o.eyes, t, eyesX: 0.16 });
}
function s03(t) {        // "If the driver ahead can't read it": inside the car ahead; in the mirror the ambulance is far behind, flashing, its hood too small to read; the driver squints, sweat
  const t0 = C.s03; street(t, { ah: { eyes: { mood: 'worry', look: [0, 0] }, mouth: { mood: 'worry' }, hood: {} } });
  insideAhead(t, LX, AH, 0.4 + 0.25 * (t - t0), { blur: 2.2, eyes: { mood: t > T(2, 'cant') - 0.1 ? 'squint' : 'flat', look: [0.3, 0], sweat: t > T(2, 'read') - 0.1 ? 1 : 0 } });
  dramatized();
}
function s04(t) {        // "he may not pull over": outside, low: the car sits in the lane, the ambulance stuck right behind it, siren arcs, the ambulance worried
  const t0 = C.s04, t1 = C.s05, k = t - t0;
  street(t, { ah: { eyes: { mood: 'worry', look: [0.35, -0.1], sweat: 1, drip: (t * 1.3) % 1 }, mouth: { mood: 'worry' }, hood: {} } });
  AH.place(LX, 0.05 * k); carH.at(LX, 2.25 + 0.05 * k, 0); carH.draw({ mood: 'smile', look: [-0.5, -0.4] });
  mv(t, t0, t1, V(LX + 1.0, 0.6, 5.9), V(LX + 0.9, 0.62, 5.7), V(LX - 0.05, 0.28, 1.2), V(LX - 0.05, 0.28, 1.2), 40);
  sunAt(LS, V(LX, 0, 1.5)); paint(S, cam);
  const lb = PX(LX, 1.25, 0.6 + 0.05 * k); sirenArcs(lb[0], lb[1], t, { r: 70, R: 140, w: 12 });
  dramatized();
}
function s05(t) {        // line 3, the skeptic (second voice) runs in with a paint roller, points at the hood, one brow up; at "Let me fix it" he raises the roller
  const t0 = C.s05, t1 = C.s06, run = 1 - ease(seg(t, t0, t0 + 0.55)), up = t > T(3, 'let') - 0.08, talk = (t > T(3, 'you') - 0.03 && t < T(3, 'backwards') + 0.6) || (t > T(3, 'let') - 0.03 && t < T(3, 'it') + 0.5 && t > T(3, 'let') - 0.03);
  street(t, { ah: { eyes: { mood: up ? 'wide' : 'smile', look: [0.6, -0.3], blink: blinkAt(t, 0.5) }, mouth: { mood: up ? 'o' : 'smile' }, hood: { wet: 0.6 } } });
  AH.place(LX, 0); ladder.visible = true; ladder.position.set(LX + 0.72, 0, 1.62); ladder.rotation.y = -0.5;
  const sx = LX - 0.5 - run * 1.3; put(skp, S, sx, 0, 2.3, 1);
  skp.draw(t, { armR: up ? 0.4 : 1.75, pR: up ? undefined : 'finger', armL: up ? 2.7 : 0.6, pL: 'roller', toolA: up ? 0.1 : 2.6, mouth: talk ? 'talk' : 'flat', bL: -0.4, bR: 1.6, bt: 0.4, look: up ? [0.1, -0.3] : [-0.6, 0.2], hop: run > 0.02 ? Math.abs(Math.sin(t * 16)) * 0.5 : 0, lean: -run * 0.2, blink: blinkAt(t, 0.6) });
  mv(t, t0, t1, V(LX - 0.3, 0.95, 5.0), V(LX - 0.3, 0.92, 4.8), V(LX - 0.25, 0.36, 1.4), V(LX - 0.25, 0.36, 1.4), 42);
  cards(); sunAt(LS, V(LX, 0, 1.5)); paint(S, cam);
  tape('SPELLED BACKWARDS?', W / 2, 250, { size: 76, scale: pop(t, T(3, 'backwards') - 0.06), rot: -0.04 });
  dramatized();
}
// ---------------------------------------------------------------- lines 4 and 5: the two-lane test
function lanes(t, o = {}) {
  street(t, { gantry: o.gantry, board: o.board, ah: { eyes: o.ahE ?? { mood: 'smile', look: [0, -0.2], blink: blinkAt(t, 0.5) }, mouth: { mood: 'smile' }, hood: {} }, am: { eyes: o.amE ?? { mood: 'smile', look: [0, -0.2], blink: blinkAt(t, 1.3) }, mouth: { mood: 'smile' }, hood: {} } });
  AM.place(-LX, 0); AH.place(LX, 0);
}
function s06(t) {        // line 4: wide from above on the two test lanes: his ambulance left (normal word), hers right (mirror image), a car ahead in each lane, the crew between, the counter board
  const t0 = C.s06, t1 = C.s07; lanes(t, { gantry: true, board: { vL: '--', vR: '--' } });
  carM.at(-LX, 2.15, 0); carM.draw({ mood: 'smile', look: [0, -0.3] }); carH.at(LX, 2.15, 0); carH.draw({ mood: 'smile', look: [0, -0.3], blink: blinkAt(t, 0.7) });
  put(skp, S, -0.3, 0, 0.5, 1.15); put(inv, S, 0.32, 0, 0.4, 1.15);
  skp.draw(t, { armL: 2.0, armR: 0.3, pL: 'roller', toolA: 0.2, mouth: 'smug', look: [-0.7, 0.1], bL: 0.5, bR: 0.9, blink: blinkAt(t, 0.6) });
  inv.draw(t, { armL: 0.3, armR: 2.1, pR: 'brush', toolA: 0.2, mouth: 'grin', look: [0.7, 0.1], bL: 0.6, bR: 0.6, blink: blinkAt(t, 0.2) });
  mv(t, t0, t1, V(0.0, 3.4, 9.8), V(0.0, 3.2, 9.2), V(0, 0.3, 0.7), V(0, 0.3, 0.7), 42);
  cards(); sunAt(LS, V(0, 0, 0)); paint(S, cam);
  const a = PV(AM.hoodPt(0.5, 0.5)), b = PV(AH.hoodPt(0.5, 0.5));
  tag('HIS', a[0], a[1] - 250, { scale: pop(t, T(4, 'his') - 0.05), size: 46 }); tag('HERS', b[0], b[1] - 250, { scale: pop(t, T(4, 'her') - 0.05), size: 46 });
  illustrative(1, 1392); dramatized();
}
function s07(t) {        // line 5, the question: two-shot of the crew in front of her hood; the skeptic shrugs, the inventor smirks
  const t0 = C.s07, t1 = C.s08a; street(t, { ah: { eyes: { mood: 'smile', look: [0, 0.2], blink: blinkAt(t, 0.5) }, mouth: { mood: 'smile' }, hood: {} } });
  AH.place(LX, 0); put(skp, S, LX - 0.55, 0, 2.4, 1); put(inv, S, LX + 0.58, 0, 2.35, 1);
  const shrug = t > T(5, 'anyone') - 0.1, late = t > T(5, 'backwards') - 0.1;
  skp.draw(t, { armL: shrug ? 2.1 : 0.3, armR: shrug ? 2.1 : 0.5, pR: shrug ? undefined : 'roller', toolA: 0.3, mouth: shrug ? 'flat' : 'o', bL: shrug ? 1.4 : 0.4, bR: shrug ? 1.4 : 0.9, look: [0.2, 0.1], blink: blinkAt(t, 0.9) });
  inv.draw(t, { armL: late ? 2.5 : 0.3, pL: late ? 'thumb' : undefined, armR: 0.3, pR: 'brush', toolA: 0.25, mouth: late ? 'grin' : 'smug', look: late ? [0, 0] : [-0.7, 0], bL: 0.9, bR: 0.3, blink: blinkAt(t, 0.2) });
  mv(t, t0, t1, V(LX, 0.95, 5.6), V(LX, 0.93, 5.35), V(LX, 0.4, 1.4), V(LX, 0.4, 1.4), 42);
  cards(); sunAt(LS, V(LX, 0, 1.5)); paint(S, cam);
  tape('WHY BACKWARDS?', W / 2, 250, { size: 84, scale: pop(t, T(5, 'why') - 0.1), rot: -0.025 });
  dramatized(1 - seg(t, T(6, 'his') - 0.35, T(6, 'his') - 0.1));
}
// ---------------------------------------------------------------- lines 6 and 7: the mirror test
const MR = [70, 560, 940, 400];                        // the close mirror
function mirrorClose(t, lane, amb, ambZ, o = {}) {
  const car = lane < 0 ? carM : carH; car.at(lane, CZ, 0); car.root.visible = false; amb.place(lane, ambZ);
  look(V(lane - 0.02, 0.5, CZ - 0.1), V(lane, 0.52, CZ + 8), 44); sunAt(LS, V(lane, 0, CZ - 2)); paint(S, cam);
  interior({ roof: 330, dash: 1500, pw: 110 });
  const nz = ambZ + 1.3, mz = CZ + 0.1;
  mirror(MR, V(lane, 0.52, mz), V(lane + 0.22, 0.6, nz), o.fov ?? 18, { stalk: 120, eyes: o.eyes, t, eyesX: 0.15, glint: o.glint ?? 0, glintX: 0.6 });
}
function s08a(t) {       // "His ambulance first": his lane, over the shoulder of the driver ahead; his ambulance closes in behind
  const t0 = C.s08a, t1 = C.s08b; street(t, { am: { eyes: { mood: 'smile', look: [0, 0] }, mouth: { mood: 'smile' }, hood: {} } });
  insideAhead(t, -LX, AM, lerp(-2.0, 2.4, ease(seg(t, t0, t1 + 0.4))), { fov: 18, eyes: { mood: 'flat', look: [0.2, 0] } });
  tag('HIS', 880, 470, { scale: pop(t, t0 + 0.1), size: 46 });
}
function s08b(t) {       // close on the rear-view mirror: his normal word reads backwards in the reflection; the driver frowns, a question mark. Board HIS 0
  const t0 = C.s08b, fr = t > T(6, 'reads') - 0.1;
  street(t, { am: { eyes: { mood: 'smile', look: [0.1, -0.2], blink: blinkAt(t, 1.1) }, mouth: { mood: 'smile' }, hood: {} } });
  mirrorClose(t, -LX, AM, lerp(3.05, 3.45, ease(seg(t, t0, t0 + 2.2))), { eyes: { mood: fr ? 'frown' : 'flat', look: [0.4, 0.1] } });
  const q = pop(t, T(6, 'backwards') - 0.1, 0.3); qmark(MR[0] + 0.15 * MR[2] + 130, MR[1] + 40, q, { r: 50 });
  board2d(t, T(6, 'backwards') - 0.05, { vL: '0', vR: '--' }, { y: 200 });
}
function s09a(t) {       // "Hers next": her lane, the same view; her ambulance closes in
  const t0 = C.s09a, t1 = C.s09b; street(t, { ah: { eyes: { mood: 'smile', look: [0, 0] }, mouth: { mood: 'smile' }, hood: {} } });
  insideAhead(t, LX, AH, lerp(-1.0, 2.2, ease(seg(t, t0 - 0.4, t1 + 0.4))), { fov: 18, eyes: { mood: 'flat', look: [0.2, 0] } });
  tag('HERS', 870, 470, { scale: pop(t, t0 + 0.1), size: 46 });
}
function s09b(t) {       // "In the same mirror, her word reads AMBULANCE": the reflection of her mirror-image word reads right; a glint; the driver's eyes widen
  const t0 = C.s09b, ta = T(7, 'ambulance'), wide = t > ta - 0.12;
  street(t, { ah: { eyes: { mood: wide ? 'happy' : 'smile', look: [0.1, -0.2], blink: wide ? 0 : blinkAt(t, 0.9) }, mouth: { mood: wide ? 'grin' : 'smile' }, hood: {} } });
  mirrorClose(t, LX, AH, lerp(2.2, 3.45, ease(seg(t, t0, ta - 0.1))), { eyes: { mood: wide ? 'wide' : 'squint', look: [0.4, 0.1] }, glint: clamp(1 - Math.abs(t - ta - 0.12) / 0.3) });
}
function s09c(t) {       // "He pulls over": outside, high: the car pulls to the curb, her ambulance sweeps past. Board HERS 1
  const t0 = C.s09c, k = t - t0;
  street(t, { ah: { eyes: { mood: 'happy' }, mouth: { mood: 'grin' }, hood: {} } });
  carH.at(LX + 0.85 * ease(seg(k, 0, 0.75)), 4.4 + 0.55 * k, -0.35 * Math.sin(Math.PI * seg(k, 0, 0.75))); carH.draw({ mood: 'relief', look: [-0.4, 0] });
  AH.place(LX - 0.42 * ease(seg(k, 0, 0.6)), 0.6 + 2.4 * k);
  look(V(LX - 0.6, 3.3, 10.4 + 0.3 * k), V(LX + 0.1, 0.4, 3.6 + 0.6 * k), 40);
  sunAt(LS, V(LX, 0, 3)); paint(S, cam);
  const lb = PV(AH.P(0, 1.2, 0.6)); sirenArcs(lb[0], lb[1], t, { r: 50, R: 110, w: 10 });
  board2d(t, T(7, 'over') - 0.05, { vL: '0', vR: '1' }, { y: 200 });
}
// ---------------------------------------------------------------- lines 8 and 9: the overnight repaint, the sidewalk
function moon(x, y, a) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#F4F1E0'; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(x, y, 62, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = 'rgba(180,176,150,0.6)'; for (const [dx, dy, r] of [[-18, -14, 13], [16, 12, 10], [8, -26, 7]]) { ctx.beginPath(); ctx.arc(x + dx, y + dy, r, 0, 7); ctx.fill(); } ctx.restore(); }
function sunDisc(x, y, a, t) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(t * 0.8); ctx.strokeStyle = '#FFB020'; ctx.lineWidth = 12; ctx.lineCap = 'round'; for (let i = 0; i < 10; i++) { const an = i * Math.PI / 5; ctx.beginPath(); ctx.moveTo(Math.cos(an) * 84, Math.sin(an) * 84); ctx.lineTo(Math.cos(an) * 116, Math.sin(an) * 116); ctx.stroke(); } ctx.fillStyle = '#FFD23F'; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, 0, 66, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore(); }
function s10(t) {        // line 8, time jump: the depot at night, the moon drops and the sun jumps up; in daylight the skeptic stands proud: the side panel and the rear doors carry the mirror-image word too
  const t0 = C.s10, t1 = C.s11, n = 1 - ease(seg(t, t0 + 0.35, t0 + 0.85)), day = n < 0.5, paintK = ease(seg(t, t0, t0 + 0.6));
  street(t, { night: n, am: { eyes: { mood: day ? 'o' : 'flat', look: [0.3, 0] }, mouth: { mood: 'o' }, hood: { mirror: true }, side: day ? { mirror: true, fill: 0.72 } : { swap: paintK, fill: 0.72 }, rear: { mirror: day, fill: 0.7 }, bar: false } });
  AM.place(3.55, -6.5);
  put(skp, S, 2.45, 0, -8.6, 1); const roll = !day;
  skp.draw(t, roll ? { armL: 0.5, armR: 2.2 + 0.4 * Math.sin(t * 12), pR: 'roller', toolA: 0.3, rollC: BLUE, mouth: 'grit', look: [0.8, 0], bL: -0.5, bR: -0.5, sweat: 1 }
    : { armL: 2.4, pL: 'thumb', armR: 2.5, pR: 'roller', toolA: 0.05, rollC: BLUE, mouth: 'grin', look: [0, -0.2], bL: 0.8, bR: 0.8, blink: blinkAt(t, 0.4), hop: Math.max(0, Math.sin((t - t0 - 0.9) * 7)) * 0.15 * (t < t0 + 2.2 ? 1 : 0) });
  mv(t, t0, t1, V(0.7, 1.2, -12.2), V(0.8, 1.15, -11.9), V(3.4, 0.55, -7.5), V(3.4, 0.55, -7.5), 40);
  cards(); sunAt(LS, V(3.5, 0, -7)); paint(S, cam);
  moon(850, 200 + 260 * ease(seg(t, t0 + 0.05, t0 + 0.6)), 1 - seg(t, t0 + 0.45, t0 + 0.65)); sunDisc(220, lerp(470, 190, eback(seg(t, t0 + 0.45, t0 + 0.85))), seg(t, t0 + 0.45, t0 + 0.6), t);
  tape('OVERNIGHT', W / 2, 360, { size: 84, scale: pop(t, T(8, 'overnight') - 0.05), rot: -0.03 });
}
function s11(t) {        // line 9: the sidewalk beside the parked ambulance: round people squint at the mirror-image side; one tilts his head; question marks
  const t0 = C.s11, t1 = C.s12, tc = T(9, 'cant');
  street(t, { am: { eyes: { mood: 'worry', look: [-0.6, 0] }, mouth: { mood: 'worry' }, hood: { mirror: true }, side: { mirror: true, fill: 0.72 }, rear: { mirror: true }, bar: false } });
  AM.place(2.05, 2.6);
  const P = [[3.25, 4.55], [3.7, 3.2], [3.2, 2.0]];
  peds.forEach((p, i) => { p.mesh.visible = true; p.mesh.position.set(P[i][0], 0.1, P[i][1]); });
  mv(t, t0, t1, V(5.0, 1.25, 8.2), V(4.95, 1.2, 7.9), V(2.5, 0.42, 2.4), V(2.5, 0.42, 2.4), 40);
  const tilt = t > tc - 0.05 ? -0.32 * ease(seg(t, tc - 0.05, tc + 0.25)) : 0;
  peds[0].draw(t, { look: [-0.9, 0.1], mouth: t > tc ? 'o' : 'flat', brow: 0.6, blink: blinkAt(t, 0.3), tilt });
  peds[1].draw(t, { look: [-0.9, 0.2], mouth: 'worry', brow: -0.4, blink: blinkAt(t, 1.1) });
  peds[2].draw(t, { look: [-0.8, 0], mouth: t > T(9, 'sides') - 0.1 ? 'o' : 'flat', brow: 0.4, blink: blinkAt(t, 1.9) });
  peds.forEach(p => p.face(cam)); sunAt(LS, V(2.5, 0, 3)); paint(S, cam);
  [[0, tc - 0.05], [1, T(9, 'sidewalk') - 0.05], [2, T(9, 'sides') - 0.05]].forEach(([i, th]) => { const p = PX(P[i][0], peds[i].h + 0.2, P[i][1]); qmark(p[0] + 30, p[1] - 40, pop(t, th, 0.3), { r: 44, rot: 0.15 - i * 0.12 }); });
}
// ---------------------------------------------------------------- line 10: the rule (FEDERAL SPEC 1980; Oregon today)
function frontDrawing(x, y, s) {                      // a clean front view of the ambulance with the word as painted (mirror image)
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
  ctx.fillStyle = '#F7F8FA'; ctx.beginPath(); ctx.roundRect(-170, -150, 340, 290, 18); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#3A4A5E'; ctx.beginPath(); ctx.roundRect(-140, -120, 280, 100, 14); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#2F7BFF'; ctx.fillRect(-90, -172, 180, 22); ctx.strokeRect(-90, -172, 180, 22);
  ctx.fillStyle = '#F08A24'; ctx.fillRect(-170, 20, 340, 16);
  ctx.fillStyle = '#2B2F38'; ctx.beginPath(); ctx.roundRect(-80, 80, 160, 44, 10); ctx.fill(); for (const sx of [-1, 1]) { ctx.fillStyle = '#FFF3C4'; ctx.beginPath(); ctx.arc(sx * 125, 102, 22, 0, 7); ctx.fill(); ctx.stroke(); }
  ctx.fillStyle = '#2B2F38'; for (const sx of [-1, 1]) { ctx.beginPath(); ctx.roundRect(sx * 135 - 25, 140, 50, 46, 10); ctx.fill(); }
  ctx.save(); ctx.translate(0, 58); ctx.scale(-1, 1); ctx.font = '900 42px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = BLUE; ctx.fillText('AMBULANCE', 0, 2); ctx.restore();
  ctx.restore();
}
function sideDrawing(x, y, s) {                       // a clean side view with the word as on the sides and rear (normal)
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
  ctx.fillStyle = '#F7F8FA'; ctx.beginPath(); ctx.roundRect(-190, -150, 270, 270, 12); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(80, 120); ctx.lineTo(80, -60); ctx.lineTo(140, -60); ctx.lineTo(180, 10); ctx.lineTo(190, 10); ctx.lineTo(190, 120); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#3A4A5E'; ctx.beginPath(); ctx.moveTo(92, -48); ctx.lineTo(134, -48); ctx.lineTo(166, 6); ctx.lineTo(92, 6); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#F08A24'; ctx.fillRect(-190, 40, 380, 16); ctx.fillStyle = '#2F7BFF'; ctx.fillRect(100, -78, 50, 16);
  ctx.fillStyle = '#2B2F38'; for (const wx of [-120, 130]) { ctx.beginPath(); ctx.arc(wx, 124, 36, 0, 7); ctx.fill(); ctx.fillStyle = '#C9CED6'; ctx.beginPath(); ctx.arc(wx, 124, 15, 0, 7); ctx.fill(); ctx.fillStyle = '#2B2F38'; }
  ctx.font = '900 40px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = BLUE; ctx.fillText('AMBULANCE', -55, -40);
  ctx.restore();
}
function s12(t) {        // line 10: the spec sheet slaps onto the hood: FRONT: MIRROR IMAGE, SIDES AND REAR: NORMAL; FEDERAL SPEC 1980; above the grille, at least 4 in; Oregon today: same
  const t0 = C.s12, t1 = C.s13, tf = T(10, 'front'), tg = T(10, 'above');
  street(t, { ah: { eyes: { mood: 'smile', look: [0, 0.6], blink: blinkAt(t, 0.5) }, mouth: { mood: 'smile' }, hood: {} } }); AH.place(LX, 0);
  mv(t, t0, t1, V(LX + 0.1, 1.05, 3.6), V(LX + 0.1, 1.0, 3.4), V(LX, 0.55, 1.2), V(LX, 0.55, 1.2), 40); sunAt(LS, V(LX, 0, 1)); paint(S, cam);
  const k = seg(t, t0 + 0.02, t0 + 0.3); if (k > 0) {
    const s = lerp(1.7, 1, eout(k)); ctx.save(); ctx.globalAlpha = clamp(k * 3); ctx.translate(W / 2, 720); ctx.rotate(lerp(-0.12, -0.015, eout(k))); ctx.scale(s, s);
    paper(0, 0, 960, 820, { rot: 0 });
    const DS = 1.2, DY = -70; frontDrawing(-235, DY, DS); sideDrawing(232, DY, DS);
    ctx.font = '900 42px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const fa = seg(t, tf - 0.1, tf + 0.05); if (fa > 0) { ctx.globalAlpha = fa; ctx.fillStyle = RED; ctx.fillText('FRONT:', -235, 250); ctx.fillText('MIRROR IMAGE', -235, 304); }
    const sa = seg(t, T(10, 'only') - 0.1, T(10, 'only') + 0.05); if (sa > 0) { ctx.globalAlpha = sa; ctx.fillStyle = '#111'; ctx.font = '900 38px Inter'; ctx.fillText('SIDES AND REAR:', 232, 250); ctx.fillText('NORMAL', 232, 304); }
    ctx.globalAlpha = 1;
    const ra = ease(seg(t, tg - 0.15, tg + 0.15)); if (ra > 0) { ctx.save(); ctx.translate(-235 + 192 * DS, DY + 58 * DS); ctx.fillStyle = YEL; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.fillRect(-12, -30 * ra, 24, 60 * ra); ctx.strokeRect(-12, -30 * ra, 24, 60 * ra); ctx.fillStyle = INK; for (let i = -2; i <= 2; i++) ctx.fillRect(-12, i * 12 * ra, 12, 3); ctx.restore();
      ctx.strokeStyle = RED; ctx.lineWidth = 6; ctx.beginPath(); ctx.roundRect(-235 - 150 * DS, DY + 36 * DS, 300 * DS, 46 * DS, 8); ctx.globalAlpha = ra; ctx.stroke(); ctx.globalAlpha = 1; }
    ctx.restore();
  }
  tag('FEDERAL SPEC · 1980', W / 2, 232, { scale: pop(t, T(10, 'federal') - 0.05), size: 54 });
  tag('OREGON RULE TODAY: SAME', W / 2, 1560, { scale: pop(t, T(10, 'image') - 0.05), size: 40 });
  tag('ABOVE THE GRILLE · AT LEAST 4 IN', W / 2, 1450, { scale: pop(t, tg - 0.05), size: 42 });
}
// ---------------------------------------------------------------- line 11: the mechanism, schematic top view
function s13(t) {        // a mirror keeps left and right, it flips front to back: the dotted route from the hood word to the mirror to the driver's eyes
  const t0 = C.s13, t1 = C.s14, tl = T(11, 'left'), tf = T(11, 'front');
  street(t, { ah: { eyes: {}, mouth: {}, hood: { hide: true } } }); AH.place(0, 0); carH.at(0, 2.25, 0); carH.draw({ mood: 'smile' });
  const zc = 1.2 + 0.04 * (t - t0); cam.position.set(0, 5.6, zc); cam.up.set(0, 0, 1); cam.lookAt(0, 0, zc); fov(40);
  if (window.CAM) look(V(...window.CAM.slice(0, 3)), V(...window.CAM.slice(3, 6)), window.CAM[6]);
  sunAt(LS, V(0, 0, 1)); paint(S, cam);
  ctx.save(); ctx.fillStyle = 'rgba(244,246,248,0.35)'; ctx.fillRect(0, 0, W, H); ctx.restore();
  const hood = PX(0, 0.62, 1.3), mir = PX(0, 0.55, 2.4), eye = PX(0.08, 0.55, 2.08);
  ctx.save(); ctx.fillStyle = BLUE; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.roundRect(hood[0] - 120, hood[1] - 16, 240, 32, 8); ctx.fill(); ctx.stroke();       // the word on the hood, seen from above (schematic)
  ctx.fillStyle = '#2B2F38'; ctx.beginPath(); ctx.roundRect(mir[0] - 70, mir[1] - 14, 140, 28, 12); ctx.fill(); ctx.fillStyle = '#BFE6FF'; ctx.fillRect(mir[0] - 58, mir[1] + 2, 116, 8); ctx.restore();
  ctx.save(); ctx.translate(eye[0], eye[1]); ctx.fillStyle = '#fff'; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(0, 0, 34, 22, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(0, -6, 11, 0, 7); ctx.fill(); ctx.restore();
  const k1 = seg(t, t0 + 0.05, t0 + 0.9); routeDots([[hood[0] - 60, hood[1] - 20], [mir[0] - 30, mir[1] + 16]], clamp(k1 * 2), { r: 10, gap: 30 }); routeDots([[mir[0] + 30, mir[1] + 16], [eye[0], eye[1] + 24]], clamp(k1 * 2 - 1), { r: 10, gap: 30 });
  const lk = pop(t, tl - 0.05, 0.25), rk = pop(t, T(11, 'right') - 0.05, 0.25);
  tag('LEFT', mir[0] - 290, mir[1] + 150, { scale: lk, size: 48 }); tag('RIGHT', mir[0] + 290, mir[1] + 150, { scale: rk, size: 48 });
  if (rk > 0) { ctx.save(); ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(mir[0] - 170, mir[1] + 150); ctx.lineTo(mir[0] + 160, mir[1] + 150); ctx.stroke(); for (const sx of [-1, 1]) { ctx.beginPath(); ctx.moveTo(mir[0] + sx * 170 - sx * 26, mir[1] + 128); ctx.lineTo(mir[0] + sx * 170, mir[1] + 150); ctx.lineTo(mir[0] + sx * 170 - sx * 26, mir[1] + 172); ctx.stroke(); } ctx.restore(); }
  const sw = ease(seg(t, tf - 0.15, tf + 0.45)), fk = pop(t, T(11, 'flips') - 0.1, 0.25), yF = lerp(mir[1] - 150, hood[1] - 30, sw), yB = lerp(hood[1] - 30, mir[1] - 150, sw), xo = Math.sin(sw * Math.PI) * 170;
  tag('FRONT', mir[0] + 330 + xo, yF, { scale: fk, size: 46, rule: RED }); tag('BACK', mir[0] + 330 - xo, yB, { scale: fk, size: 46, rule: '#59626F' });
  if (fk > 0) { ctx.save(); ctx.globalAlpha = fk; ctx.strokeStyle = RED; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.setLineDash([4, 18]); ctx.beginPath(); ctx.moveTo(mir[0] + 330, mir[1] - 110); ctx.lineTo(mir[0] + 330, hood[1] - 70); ctx.stroke(); ctx.restore(); }
  tag('FRONT ↔ BACK · SCHEMATIC', W / 2, 1490, { scale: pop(t, T(11, 'flips') - 0.05), size: 46 });
}
// ---------------------------------------------------------------- line 12, the co-creation shot: two clear letter boards; the camera swings round to the driver's reflected viewpoint behind them; neither board turns
const BX = 0.62, BY = 2.0, BZ = 1.55;
function boards(t, tLift) {
  const u = ease(seg(t, tLift, tLift + 0.45));
  [[boardM, AM, -BX], [boardH, AH, BX]].forEach(([b, a, x]) => { const h0 = a.hoodPt(0.5, 0.5); b.visible = true; b.position.set(lerp(h0.x, x, u), lerp(h0.y, BY, u), lerp(h0.z, BZ, u)); b.rotation.set(lerp(-Math.PI / 4, 0, u), 0, 0); b.children.slice(1).forEach(c => (c.visible = u > 0.95)); });
  lbM.draw({ mirror: false, frame: true, fill: 0.62 }); return u;
}
function s14(t) {
  const t0 = C.s14, t1 = C.s15, tl = t0 + 0.05;
  street(t, { ah: { eyes: { mood: 'smile', look: [0, -0.6] }, mouth: { mood: 'o' }, hood: { hide: t > tl + 0.02 } }, am: { eyes: { mood: 'smile', look: [0, -0.6] }, mouth: { mood: 'o' }, hood: { hide: t > tl + 0.02 } } });
  AM.place(-BX, 0); AH.place(BX, 0); lbH.draw({ mirror: true, frame: true, fill: 0.62 }); boards(t, tl);
  const sw = ease(seg(t, T(12, 'paint') - 0.1, T(12, 'behind') + 0.2)), ph = sw * Math.PI, Rr = 5.3, c = V(0, 1.75, 1.2);
  look(V(c.x + Rr * Math.sin(ph), 2.45 + 1.6 * Math.sin(ph), c.z + Rr * Math.cos(ph)), V(0, 1.68 - 0.5 * Math.sin(ph), 1.35), 48);
  sunAt(LS, V(0, 0, 1)); paint(S, cam);
  const pm = PX(boardM.position.x, BY - 0.27, BZ), ph_ = PX(boardH.position.x, BY - 0.27, BZ), ok = sw < 0.08 || sw > 0.92;
  if (ok && t > tl + 0.45) { tag('HIS', pm[0], pm[1] + 10, { size: 40 }); tag('HERS', ph_[0], ph_[1] + 10, { size: 40 }); }
  tag('SCHEMATIC', W / 2, 150, { scale: pop(t, t0 + 0.1), size: 46 });
}
function s15(t) {        // line 13: close from behind her board: AMBULANCE reads right, the letters glow red one by one at "right way round"; the inventor's thumb up beyond it
  const t0 = C.s15, t1 = C.s16, tr = T(13, 'right') - 0.1;
  street(t, { ah: { eyes: { mood: 'happy' }, mouth: { mood: 'grin' }, hood: { hide: true } }, am: { eyes: {}, mouth: {}, hood: { hide: true } } });
  AM.place(-BX, 0); AH.place(BX, 0); boards(t, -10);
  const red = clamp((t - tr) / 0.5) * 9; lbH.draw({ mirror: true, frame: true, fill: 0.62, red, glow: true });
  put(inv, S, BX + 0.3, 0.335, 4.4, 1.0); ladder.visible = true; ladder.position.set(BX + 0.3, 0, 4.4); ladder.rotation.y = 0.3;
  const up = t > T(13, 'letters') - 0.1; inv.draw(t, { armL: up ? 2.6 : 0.4, pL: up ? 'thumb' : undefined, armR: 0.4, pR: 'brush', toolA: 0.3, mouth: up ? 'grin' : 'smile', look: [-0.3, -0.6], bL: 0.8, bR: 0.8, blink: blinkAt(t, 0.2) });
  mv(t, t0, t1, V(BX + 0.45, 2.38, -1.25), V(BX + 0.38, 2.3, -1.0), V(BX + 0.05, 1.78, 1.55), V(BX + 0.05, 1.78, 1.55), 42);
  cards(); sunAt(LS, V(BX, 0, 1)); paint(S, cam);
  const lb = PV(AH.P(0, 1.2, 0.6)); sirenArcs(lb[0], lb[1], t, { r: 60, R: 110, w: 10, a: 0.8 });
}
// ---------------------------------------------------------------- line 14, the share moment, and line 15, the loop
function s16(t) {        // a driver's view at your own rear-view mirror: an ambulance fills it, the hood reads AMBULANCE; tape READS PERFECTLY
  const t0 = C.s16, tf = T(14, 'fills'), lane = -LX;
  street(t, { ah: { eyes: { mood: 'smile', look: [0.2, -0.1], blink: blinkAt(t, 0.8) }, mouth: { mood: 'smile' }, hood: {} } });
  const az = lerp(1.2, 3.9, ease(seg(t, t0, tf + 0.45))); carY.at(lane, CZ, 0); carY.root.visible = false; AH.place(lane, az);
  look(V(lane - 0.05, 0.5, CZ - 0.12), V(lane, 0.48, CZ + 8), 50); sunAt(LS, V(lane, 0, CZ - 2)); paint(S, cam);
  interior({ roof: 200, dash: 1330, pw: 130, wheel: [540, 1820, 430], hands: true });
  mirror([90, 420, 900, 390], V(lane, 0.52, CZ + 0.1), V(lane + 0.04, 0.66, az + 1.3), 19, { stalk: 210 });
  tape('READS PERFECTLY', W / 2, 240, { size: 80, scale: pop(t, T(14, 'perfectly') - 0.08), rot: -0.025 });
}
function s17(t) {        // the loop: the frame-0 composition again; the skeptic holds a hand mirror up to the hood, reads it, a grudging nod
  const t0 = C.s17, tm = T(15, 'mirror'), up = ease(seg(t, t0 + 0.2, t0 + 0.7)), nod = t > tm - 0.1 ? Math.max(0, Math.sin((t - tm + 0.1) * 12)) * (t < tm + 0.6 ? 1 : 0) : 0;
  const sk = { armL: 0.4, armR: lerp(0.5, 2.55, up), mouth: t > tm - 0.1 ? 'smug' : 'flat', look: [0.85, 0.1], bL: 0.6, bR: -0.2, bt: 0.5, lean: 0.08 + 0.06 * nod, blink: blinkAt(t, 0.6) };
  heroShot(t, t0, { sk, rev: lerp(REV0 - 0.12, REV0, clamp((t - t0) / (LAST - t0))) });
  const H = PV(handW(skp, 1, sk)), mx = 215, my = lerp(H[1] - 60, 470, up);
  if (up > 0.05) { ctx.save(); ctx.globalAlpha = clamp(up * 2); ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(H[0], H[1]); ctx.lineTo(mx + 40, my + 70); ctx.lineWidth = 26; ctx.stroke(); ctx.strokeStyle = '#C9A26B'; ctx.lineWidth = 14; ctx.stroke(); ctx.translate(mx, my); ctx.rotate(-0.12); ctx.strokeStyle = INK;
    ctx.fillStyle = '#59626F'; ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.beginPath(); ctx.ellipse(0, 0, 128, 82, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#E8F4FF'; ctx.beginPath(); ctx.ellipse(0, 0, 112, 68, 0, 0, 7); ctx.fill();
    ctx.font = '900 36px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = BLUE; ctx.fillText('AMBULANCE', 0, 2); ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.beginPath(); ctx.ellipse(-50, -38, 30, 9, -0.3, 0, 7); ctx.fill(); ctx.restore();
    ctx.save(); ctx.fillStyle = '#E7B48D'; ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(H[0], H[1], 22, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore(); }
  endCard(t);
}
function endCard(t) {    // fade to white, the route line closes into a circle, the stamp WHERE IT GOES alone, then NEXT
  const e = seg(t, LAST + 0.06, LAST + 0.32); if (e <= 0) return;
  ctx.save(); ctx.globalAlpha = clamp(e * 1.6); ctx.fillStyle = '#F4F6F8'; ctx.fillRect(0, 0, W, H); ctx.restore();
  const pts = []; for (let i = 0; i <= 50; i++) { const ang = -Math.PI / 2 + i / 50 * Math.PI * 2; pts.push([W / 2 + Math.cos(ang) * 330, 760 + Math.sin(ang) * 330]); }
  routeDots(pts, seg(t, LAST + 0.06, LAST + 0.45), { r: 11, gap: 40 });
  stamp('WHERE IT GOES', W / 2, 760, seg(t, LAST + 0.22, LAST + 0.5), { size: 92, rot: -0.08 });
  const n = eout(seg(t, LAST + 1.8, LAST + 2.1)); if (n > 0) {
    ctx.save(); ctx.globalAlpha = n; ctx.translate(0, (1 - n) * 60);
    tag('NEXT: A TRUCK THAT LIFTS', W / 2, 1200, { size: 50 }); tag('ITS OWN WHEELS', W / 2, 1306, { size: 50 });
    ctx.font = '900 34px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const label = 'TOMORROW · SUBSCRIBE', lw = ctx.measureText(label).width + 56;
    ctx.fillStyle = RED; ctx.beginPath(); ctx.roundRect(W / 2 - lw / 2, 1400, lw, 58, 29); ctx.fill(); ctx.fillStyle = '#FFFFFF'; ctx.fillText(label, W / 2, 1431); ctx.restore();
  }
}

// ---------------------------------------------------------------- timeline
const SHOTS = [[0, s01], [C.s02, s02], [C.s03, s03], [C.s04, s04], [C.s05, s05], [C.s06, s06], [C.s07, s07], [C.s08a, s08a], [C.s08b, s08b], [C.s09a, s09a], [C.s09b, s09b], [C.s09c, s09c],
  [C.s10, s10], [C.s11, s11], [C.s12, s12], [C.s13, s13], [C.s14, s14], [C.s15, s15], [C.s16, s16], [C.s17, s17]];
export function frame(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); ctx.filter = 'none';
  let k = 0; for (let i = 0; i < SHOTS.length; i++) if (t >= SHOTS[i][0]) k = i; SHOTS[k][1](t);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
  let fl = 0; for (let i = 1; i < SHOTS.length; i++) { const c = SHOTS[i][0]; if (t >= c && t < c + 0.1) fl = Math.max(fl, (1 - (t - c) / 0.1) * 0.2); }
  finish(t, { flash: t > LAST + 0.06 ? 0 : fl });
}
window.frame = frame; window.DUR = TM.dur; window.CUTS = C; window.ready = true;
