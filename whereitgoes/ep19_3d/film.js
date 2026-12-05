// Where It Goes 19 (3D): the road zipper (scenario WIG-C9), CONTEST PILOT film 3.
// Dramatized: the Where It Goes test crew (the inventor and the skeptic), the contest, the drift tests and the counter are invented; the mechanism shots are schematic. Facts in sources.md.
import { THREE, W, H, ctx, clamp, lerp, seg, ease, eout, ein, eback, V, vlerp, rnd, toon, mesh, box, cyl, sph, cone, lights, skyDome, project, setCaptions, finish, paint, camera, aim, canvasTex, GM, glow, glowTex } from './core.js';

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

// ================================================================ the wall: steel-clad blocks with a T-shaped top, pinned into one chain
const BL = 0.3, BP = 0.312, DUM = new THREE.Object3D(); DUM.rotation.order = 'YXZ';
const PROFILE = [[-0.095, 0], [0.095, 0], [0.095, 0.045], [0.064, 0.078], [0.064, 0.19], [0.094, 0.19], [0.094, 0.246], [-0.094, 0.246], [-0.094, 0.19], [-0.064, 0.19], [-0.064, 0.078], [-0.095, 0.045]];
const blockGeo = (() => {
  const s = new THREE.Shape(); s.moveTo(...PROFILE[0]); PROFILE.slice(1).forEach(q => s.lineTo(...q)); s.closePath();
  let g = new THREE.ExtrudeGeometry(s, { depth: BL, bevelEnabled: false }); if (g.index) g = g.toNonIndexed(); g.translate(0, 0, -BL / 2);
  const pos = g.attributes.position, col = new Float32Array(pos.count * 3), c = new THREE.Color();
  for (let i = 0; i < pos.count; i += 3) {
    const ys = [pos.getY(i), pos.getY(i + 1), pos.getY(i + 2)], zs = [pos.getZ(i), pos.getZ(i + 1), pos.getZ(i + 2)], y = (ys[0] + ys[1] + ys[2]) / 3;
    const cap = Math.abs(zs[0] - zs[1]) < 1e-4 && Math.abs(zs[1] - zs[2]) < 1e-4;
    c.set(cap ? 0xC3C9D1 : y > 0.188 ? 0xE6E9EE : y < 0.05 ? 0x98A1AD : 0xBDC4CD);
    for (let k = 0; k < 3; k++) { col[(i + k) * 3] = c.r; col[(i + k) * 3 + 1] = c.g; col[(i + k) * 3 + 2] = c.b; }
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); return g;
})();
const blockMat = toon(0xffffff, { vertexColors: true });
const pinGeo = new THREE.CylinderGeometry(0.024, 0.024, 0.03, 10), pinMat = toon(0x59626F, { emissive: 0xFF8A2A, emissiveIntensity: 0 });
const hzCanvas = (n = 256) => canvasTex(n, n, (q, w, h) => { q.fillStyle = YEL; q.fillRect(0, 0, w, h); q.fillStyle = '#111'; for (let i = -h; i < w + h; i += 64) { q.beginPath(); q.moveTo(i, h); q.lineTo(i + 32, h); q.lineTo(i + 32 + h, 0); q.lineTo(i + h, 0); q.closePath(); q.fill(); } });
const endTex = hzCanvas(); endTex.wrapS = endTex.wrapT = THREE.RepeatWrapping; endTex.repeat.set(4, 4);
const endGeo = (() => { const s = new THREE.Shape(); s.moveTo(...PROFILE[0]); PROFILE.slice(1).forEach(q => s.lineTo(...q)); s.closePath(); return new THREE.ShapeGeometry(s); })();

// the path of the wall through the zipper truck, in the truck's frame: u is the depth behind its front bumper
const ZL = 4.2, UA = 0.4, UB = ZL - 0.4, HO = 0.5, LIFT = 0.09;
const sS = (u) => { const s = clamp((u - UA) / (UB - UA)); return s * s * (3 - 2 * s); };
const pX = (u) => -HO + 2 * HO * sS(u);
const pY = (u) => LIFT * ease(seg(u, UA - 0.15, UA + 0.4)) * (1 - ease(seg(u, UB - 0.4, UB + 0.15)));
const ARC = (() => { const N = 800, us = [UA], ss = [UA]; let s = UA, pu = UA; for (let i = 1; i <= N; i++) { const u = UA + (UB - UA) * i / N; s += Math.hypot(u - pu, pX(u) - pX(pu), pY(u) - pY(pu)); pu = u; us.push(u); ss.push(s); } return { us, ss, SB: s }; })();
function uOfS(s) {
  if (s <= UA) return s; if (s >= ARC.SB) return UB + (s - ARC.SB);
  let a = 0, b = ARC.ss.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (ARC.ss[m] < s) a = m; else b = m; }
  return lerp(ARC.us[a], ARC.us[b], (s - ARC.ss[a]) / (ARC.ss[b] - ARC.ss[a]));
}
function chainPose(zA, o, P) {                  // one block of the chain: unmoved ahead of the truck, along the S inside it, a lane over behind it
  if (o.zt == null) { P.x = o.xAll ?? o.x1; P.y = 0; P.z = zA; P.yaw = 0; P.pitch = 0; P.u = -99; return P; }
  const s = o.zt - zA, u = uOfS(s), xc = (o.x0 + o.x1) / 2, e = 0.01; P.u = u;
  if (u < UA - 0.15) { P.x = o.x0; P.y = 0; P.z = zA; P.yaw = 0; P.pitch = 0; return P; }
  P.x = xc + pX(u); P.y = pY(u); P.z = o.zt - u;
  P.yaw = Math.atan2(-(pX(u + e) - pX(u - e)) / (2 * e), 1); P.pitch = Math.atan((pY(u + e) - pY(u - e)) / (2 * e)); return P;
}
function drawBlockFace(g, s) {                  // a small face on the side of a block (256 x 192, transparent ground)
  g.clearRect(0, 0, 256, 192); g.save(); g.lineJoin = g.lineCap = 'round'; g.strokeStyle = INK;
  const m = s.mood ?? 'smile', lk = s.look ?? [0, 0], ey = 76;
  const Bw = { smile: [0, 0], wince: [-0.9, 0.5], whoa: [1.4, 1.1], worry: [1.2, -0.3], grit: [-1, 0.5], grin: [0.4, 0.4], wink: [0.3, 0.3], sleepy: [-0.4, -0.4], proud: [-0.6, 0.6], flat: [-0.4, -0.4], strain: [-1.1, 0.5], o: [1, 0.8], smug: [-0.3, 0.6] }[m] ?? [0, 0];
  [-1, 1].forEach(sx => {
    const ex = 128 + sx * 52, sq = m === 'wince' || m === 'strain', wk = (m === 'wink' && sx > 0) || (s.blink ?? 0) > 0.5;
    if (sq) { g.lineWidth = 11; g.beginPath(); g.moveTo(ex + sx * 22, ey - 17); g.lineTo(ex - sx * 16, ey); g.lineTo(ex + sx * 22, ey + 17); g.stroke(); }
    else if (wk) { g.lineWidth = 11; g.beginPath(); g.moveTo(ex - 23, ey + 2); g.quadraticCurveTo(ex, ey + 20, ex + 23, ey + 2); g.stroke(); }
    else {
      const wy = m === 'sleepy' || m === 'smug' ? 0.55 : 1, er = (m === 'whoa' || m === 'o') ? 1.16 : 1, cy = ey + (1 - wy) * 12;
      g.fillStyle = '#fff'; g.beginPath(); g.ellipse(ex, cy, 28 * er, 32 * er * wy, 0, 0, 7); g.fill(); g.lineWidth = 7; g.stroke();
      const pr = (s.pupil ?? (m === 'whoa' ? 0.62 : 1)) * 13.5; g.fillStyle = INK; g.beginPath(); g.arc(ex + lk[0] * 12, cy + lk[1] * 12 * wy, pr * Math.min(1, wy * 1.5), 0, 7); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(ex + lk[0] * 12 + 4, cy + lk[1] * 12 * wy - 5, 4, 0, 7); g.fill();
      if (wy < 1) { g.lineWidth = 8; g.beginPath(); g.moveTo(ex - 29, cy - 15); g.lineTo(ex + 29, cy - 15); g.stroke(); }
    }
    const bi = Bw[0] + (s.br ?? 0), bo = Bw[1] + (s.br ?? 0), by = ey - 46;
    g.lineWidth = 12; g.beginPath(); g.moveTo(ex - sx * 18, by - bi * 11); g.lineTo(ex + sx * 26, by - bo * 11); g.stroke();
  });
  g.fillStyle = 'rgba(255,120,110,0.5)'; [-1, 1].forEach(sx => { g.beginPath(); g.ellipse(128 + sx * 88, 116, 17, 10, 0, 0, 7); g.fill(); });
  const my = 150; g.lineWidth = 9; g.fillStyle = '#7A2E2E'; g.beginPath();
  if (m === 'grin' || m === 'proud' || m === 'wink') { g.moveTo(128 - 40, my - 14); g.quadraticCurveTo(128, my + 40, 128 + 40, my - 14); g.closePath(); g.fill(); g.stroke(); g.save(); g.clip(); g.fillStyle = '#fff'; g.fillRect(80, my - 18, 96, 12); g.restore(); }
  else if (m === 'o') { g.ellipse(128, my, 14, 18, 0, 0, 7); g.fill(); g.stroke(); }
  else if (m === 'whoa') { g.ellipse(128, my + 2, 21, 28, 0, 0, 7); g.fill(); g.stroke(); }
  else if (m === 'grit' || m === 'strain' || m === 'wince') { g.fillStyle = '#fff'; g.roundRect(128 - 36, my - 16, 72, 32, 10); g.fill(); g.stroke(); g.lineWidth = 5; g.beginPath(); for (const x of [-18, 0, 18]) { g.moveTo(128 + x, my - 16); g.lineTo(128 + x, my + 16); } g.moveTo(92, my); g.lineTo(164, my); g.stroke(); }
  else if (m === 'worry') { g.arc(128, my + 26, 26, 1.2 * Math.PI, 1.8 * Math.PI); g.stroke(); }
  else if (m === 'flat' || m === 'sleepy') { g.moveTo(108, my); g.lineTo(148, my); g.stroke(); }
  else if (m === 'smug') { g.moveTo(100, my + 2); g.quadraticCurveTo(134, my + 18, 160, my - 12); g.stroke(); }
  else { g.arc(128, my - 26, 32, 0.2 * Math.PI, 0.8 * Math.PI); g.stroke(); }
  const drops = [[226, 40, 0.8], [30, 58, 0.7], [232, 120, 0.6]];
  for (let i = 0; i < (s.sweat ?? 0) && i < 3; i++) sweatDrop(g, drops[i][0], drops[i][1] + (s.drip ?? 0) * 26, drops[i][2]);
  g.restore();
}
class BlockFace {
  constructor() {
    this.c = document.createElement('canvas'); this.c.width = 256; this.c.height = 192; this.g = this.c.getContext('2d');
    this.tex = new THREE.CanvasTexture(this.c); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 8;
    const mat = new THREE.MeshBasicMaterial({ map: this.tex, transparent: true, alphaTest: 0.05 });
    this.root = new THREE.Group(); this.root.rotation.order = 'YXZ'; this.planes = [];
    for (const sx of [-1, 1]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.27, 0.2), mat); p.position.set(sx * 0.097, 0.13, 0); p.rotation.y = sx * Math.PI / 2; p.renderOrder = 3; this.root.add(p); this.planes.push(p); }
    this.key = '';
  }
  draw(s) { const k = JSON.stringify(s); if (k === this.key) return; this.key = k; drawBlockFace(this.g, s); this.tex.needsUpdate = true; }
}
class Wall {
  constructor(scene, n, nf = 6) {
    this.n = n; this.cnt = n; this.m = new THREE.InstancedMesh(blockGeo, blockMat, n); this.m.castShadow = this.m.receiveShadow = true; this.m.frustumCulled = false; scene.add(this.m);
    this.pm = new THREE.InstancedMesh(pinGeo, pinMat, n); this.pm.frustumCulled = false; scene.add(this.pm);
    this.faces = []; for (let i = 0; i < nf; i++) { const f = new BlockFace(); scene.add(f.root); this.faces.push(f); }
    this.end = new THREE.Mesh(endGeo, new THREE.MeshToonMaterial({ map: endTex, gradientMap: GM, side: THREE.DoubleSide })); this.endG = new THREE.Group(); this.endG.rotation.order = 'YXZ'; this.end.position.z = -BL / 2 - 0.003; this.endG.add(this.end); scene.add(this.endG);
    this.P = []; for (let i = 0; i < n; i++) this.P.push({ x: 0, y: 0, z: 0, yaw: 0, pitch: 0, u: 0 });
  }
  layout(o) {                                   // o: x0, x1 (the new line, one lane over), z0 (the rest z of block 0, the front-most), count, zt (the truck front) or null, xAll
    const cnt = this.cnt = Math.min(this.n, o.count ?? this.n), z0 = o.z0 ?? 30; this.o = o;
    for (let i = 0; i < cnt; i++) { const P = chainPose(z0 - i * BP, o, this.P[i]); DUM.position.set(P.x, P.y, P.z); DUM.rotation.set(P.pitch, P.yaw, 0); DUM.updateMatrix(); this.m.setMatrixAt(i, DUM.matrix); }
    for (let i = 0; i < cnt - 1; i++) { const a = this.P[i], b = this.P[i + 1]; DUM.position.set((a.x + b.x) / 2, (a.y + b.y) / 2 + 0.255, (a.z + b.z) / 2); DUM.rotation.set(0, 0, 0); DUM.updateMatrix(); this.pm.setMatrixAt(i, DUM.matrix); }
    this.m.count = cnt; this.pm.count = Math.max(0, cnt - 1); this.m.instanceMatrix.needsUpdate = true; this.pm.instanceMatrix.needsUpdate = true;
    const E = this.P[cnt - 1]; this.endG.visible = !!o.endCap; this.endG.position.set(E.x, E.y, E.z); this.endG.rotation.set(E.pitch, E.yaw, 0);
    this.m.visible = this.pm.visible = true; this.setFaces([]);
  }
  setFaces(list) {
    this.faces.forEach((f, k) => { const it = list[k]; if (!it || it[0] < 0 || it[0] >= this.cnt) { f.root.visible = false; return; }
      const P = this.P[it[0]], b = it[1].big ?? 1; f.root.visible = true; f.root.position.set(P.x, P.y, P.z); f.root.rotation.set(P.pitch, P.yaw, 0);
      f.planes.forEach(p => { p.scale.set(b, b, 1); p.visible = it[1].side ? Math.sign(p.position.x) === it[1].side : true; }); f.draw(it[1]); });
  }
  hide() { this.m.visible = this.pm.visible = this.endG.visible = false; this.faces.forEach(f => (f.root.visible = false)); }
  at(z) { return Math.round(((this.o?.z0 ?? 30) - z) / BP); }      // the index of the block resting at z
  pos(i, dy = 0.13) { const P = this.P[i]; return V(P.x, P.y + dy, P.z); }
}

// ================================================================ the zipper truck: long, low, white and grey, a cab at each end (no logo, no plate, no text)
class Zipper {
  constructor() {
    const R = this.root = new THREE.Group(); this.mats = [];
    const M = (c, o = {}) => { const m = toon(c, o); this.mats.push(m); return m; };
    const white = M(0xF6F7F9), grey = M(0xAEB5BF), dark = M(0x2B2F38), mid = M(0x8A929E), lamp = M(0xFFF3C4), amber = M(0xFFB020, { emissive: 0xFF9A10, emissiveIntensity: 0.4 });
    const hz = canvasTex(512, 32, (q, w, h) => hazard(q, 0, 0, w, h, 14)); hz.wrapS = THREE.RepeatWrapping; hz.repeat.set(3, 1); const hzM = new THREE.MeshToonMaterial({ map: hz, gradientMap: GM }); this.mats.push(hzM);
    this.glass = new THREE.MeshBasicMaterial({ color: 0xBFE6FF, transparent: true, opacity: 0.2, depthWrite: false, side: THREE.DoubleSide });
    this.glows = [];
    for (const [z0, dir, cx] of [[0, 1, 0.4], [-ZL, -1, -0.4]]) {        // a low chassis beam across each end; the cab sits on one corner (front right, rear left), so the wall runs in and out in the open
      const zc = z0 - dir * 0.28, cz = z0 - dir * 0.36;
      box(1.56, 0.2, 0.56, white, { p: [0, 0.5, zc], to: R }); box(1.58, 0.05, 0.58, grey, { p: [0, 0.41, zc], to: R, cast: false });
      mesh(new THREE.BoxGeometry(1.5, 0.08, 0.03), hzM, { p: [0, 0.5, z0 + dir * 0.005], to: R, cast: false }); box(1.44, 0.06, 0.06, dark, { p: [0, 0.4, z0 + dir * 0.02], to: R });
      for (const sx of [-1, 1]) { cyl(0.055, 0.055, 0.03, lamp, { p: [sx * 0.62, 0.52, z0 + dir * 0.01], r: [Math.PI / 2, 0, 0], to: R, cast: false }, 16); this.glows.push(glow(0xFFF1C8, 0.3, { p: [sx * 0.62, 0.52, z0 + dir * 0.06], to: R, a: 0.85 })); }
      box(0.76, 0.22, 0.72, white, { p: [cx, 0.71, cz], to: R }); box(0.76, 0.06, 0.72, white, { p: [cx, 1.31, cz], to: R });
      for (const sx of [-1, 1]) for (const dz of [-1, 1]) box(0.06, 0.5, 0.06, white, { p: [cx + sx * 0.35, 1.06, cz + dz * 0.33], to: R });
      box(0.76, 0.5, 0.04, grey, { p: [cx, 1.06, cz - dir * 0.34], to: R }); box(0.04, 0.5, 0.72, grey, { p: [cx + Math.sign(cx) * 0.36, 1.06, cz], to: R });
      const gf = new THREE.Mesh(new THREE.PlaneGeometry(0.66, 0.48), this.glass); gf.position.set(cx, 1.06, cz + dir * 0.34); gf.renderOrder = 6; R.add(gf);
      const gs = new THREE.Mesh(new THREE.PlaneGeometry(0.64, 0.48), this.glass); gs.position.set(cx - Math.sign(cx) * 0.37, 1.06, cz); gs.rotation.y = Math.PI / 2; gs.renderOrder = 6; R.add(gs);
      cyl(0.05, 0.05, 0.08, amber, { p: [cx + Math.sign(cx) * 0.25, 1.38, cz], to: R }, 12); this.glows.push(glow(0xFFB84A, 0.3, { p: [cx + Math.sign(cx) * 0.25, 1.39, cz], to: R, a: 0.7 }));
    }
    for (const sx of [-1, 1]) { box(0.1, 0.1, ZL - 1.1, grey, { p: [sx * 0.73, 0.78, -ZL / 2], to: R, cast: false }); box(0.08, 0.1, ZL - 1.1, white, { p: [sx * 0.75, 0.48, -ZL / 2], to: R }); for (const z of [-1.25, -2.1, -2.95]) box(0.06, 0.3, 0.06, grey, { p: [sx * 0.75, 0.63, z], to: R }); }
    for (const z of [-0.62, -3.58]) box(1.5, 0.05, 0.08, mid, { p: [0, 0.84, z], to: R, cast: false });
    this.wheels = []; for (const z of [-0.32, -1.5, -2.7, -ZL + 0.32]) for (const sx of [-1, 1]) { const w = makeWheel(0.2, 0.14); w.position.set(sx * 0.7, 0.2, z); R.add(w); this.wheels.push(w); w.traverse(o => o.material && this.mats.push(o.material)); }
    this.rollers = []; const rm = M(0x2B2F38), hm = M(0xFFD23F), rodm = M(0x7E8796);
    for (let u = UA + 0.12; u < UB - 0.05; u += 0.2) {
      const e = 0.01, th = Math.atan2(-(pX(u + e) - pX(u - e)) / (2 * e), 1), nx = Math.cos(th), nz = -Math.sin(th);
      for (const sd of [-1, 1]) {
        const g = new THREE.Group(); g.rotation.order = 'YXZ'; g.rotation.set(0, th, Math.PI / 2); const sp = new THREE.Group(); g.add(sp);
        cyl(0.042, 0.042, 0.028, rm, { to: sp, cast: false }, 14); box(0.03, 0.032, 0.07, hm, { to: sp, cast: false });
        const rod = box(0.018, 1, 0.018, rodm, { to: R, cast: false }), stub = box(0.05, 0.016, 0.016, rodm, { to: R, cast: false }); R.add(g);
        this.rollers.push({ g, sp, rod, stub, u, sd, nx, nz });
      }
    }
    this.spread(0); this.root.traverse(o => { if (o.isMesh) o.userData.op = o.material.opacity; });
  }
  spread(k) {                                   // k = 1: the rollers stand open; 0: they grip under the lip of the T-shaped top
    for (const r of this.rollers) { const off = 0.08 + 0.09 * k, y = pY(r.u) + 0.148, x = pX(r.u) + r.sd * r.nx * off, z = -r.u + r.sd * r.nz * off;
      r.g.position.set(x, y, z); const xo = pX(r.u) + r.sd * r.nx * (off + 0.05), zo = -r.u + r.sd * r.nz * (off + 0.05);
      r.rod.position.set(xo, (y + 0.8) / 2, zo); r.rod.scale.set(1, 0.8 - y, 1); r.stub.position.set((x + xo) / 2, y, (z + zo) / 2); r.stub.rotation.y = Math.atan2(r.nz, r.nx) * -1; }
  }
  place(zt, xc = 0.5) { this.root.position.set(xc, 0, zt); this.wheels.forEach(w => (w.rotation.x = zt / 0.2)); this.rollers.forEach(r => (r.sp.rotation.y = -zt / 0.042)); }
  ghost(k) {                                    // 1 solid, toward 0 the body fades and the conveyor stays solid
    const rollerMats = new Set(); this.rollers.forEach(r => { r.g.traverse(o => o.material && rollerMats.add(o.material)); rollerMats.add(r.rod.material); });
    this.mats.forEach(m => { if (rollerMats.has(m)) return; m.transparent = k < 0.999; m.opacity = k; m.depthWrite = k > 0.6; });
    this.glass.opacity = 0.2 * k; this.glows.forEach(g => (g.material.opacity = 0.8 * k)); this.rollers.forEach(r => (r.rod.visible = r.stub.visible = false));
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
function sparks(x, y, t, t0, n = 14, seed = 5) {     // bright sparks in screen space
  const a = t - t0; if (a < 0 || a > 0.7) return; const r = rnd(seed); ctx.save(); ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) { const ang = -Math.PI * (0.1 + r() * 0.8), sp = 500 + r() * 800, tl = 0.12, b = a - r() * 0.15; if (b < 0) continue; const px = x + Math.cos(ang) * sp * b, py = y + Math.sin(ang) * sp * b + 900 * b * b;
    ctx.globalAlpha = clamp(1 - b / 0.55); ctx.strokeStyle = i % 3 ? '#FFB020' : '#FFF4C8'; ctx.lineWidth = 11; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px - Math.cos(ang) * sp * tl * 0.4, py - Math.sin(ang) * sp * tl * 0.4 - 900 * b * tl * 0.5); ctx.stroke(); }
  ctx.globalAlpha = clamp(1 - a / 0.25); ctx.fillStyle = '#FFF4C8'; ctx.beginPath(); ctx.arc(x, y, 60 + 60 * a, 0, 7); ctx.fill(); ctx.restore();
}

// ================================================================ the counter board (CARS THAT CROSS); every readout on it is ILLUSTRATIVE
const BC = document.createElement('canvas'); BC.width = 1100; BC.height = 420; const bgc = BC.getContext('2d');
const boardTex = new THREE.CanvasTexture(BC); boardTex.colorSpace = THREE.SRGBColorSpace; boardTex.anisotropy = 8; let boardKey = '';
function drawBoard(st) {
  const k = JSON.stringify(st); if (k === boardKey) return; boardKey = k; const g = bgc, w = 1100, h = 420;
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, w, h); g.strokeStyle = INK; g.lineWidth = 20; g.strokeRect(10, 10, w - 20, h - 20); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineCap = g.lineJoin = 'round';
  g.fillStyle = INK; g.font = '900 66px Inter'; g.fillText('CARS THAT CROSS', w / 2, 74); g.fillStyle = RED; g.fillRect(40, 116, w - 80, 8);
  g.fillStyle = '#C9CED6'; g.fillRect(w / 2 - 4, 150, 8, h - 180);
  [[-1, 'TUBES', st.vL], [1, 'WALL', st.vR]].forEach(([sx, hd, v]) => { const x = w / 2 + sx * w / 4; g.fillStyle = '#4A5260'; g.font = '900 54px Inter'; g.fillText(hd, x, 178);
    const cy = 300; if (v === undefined || v === '--') { g.fillStyle = '#C9CED6'; g.fillRect(x - 90, cy - 9, 70, 18); g.fillRect(x + 20, cy - 9, 70, 18); }
    else { g.fillStyle = v === '1' ? RED : '#111'; g.font = '900 170px Inter'; g.fillText(v, x - (v === '0' ? 50 : 0), cy + 6);
      if (v === '0') { g.strokeStyle = GRN; g.lineWidth = 22; g.beginPath(); g.moveTo(x + 40, cy); g.lineTo(x + 76, cy + 38); g.lineTo(x + 140, cy - 46); g.stroke(); } } });
  boardTex.needsUpdate = true;
}
function board2d(t, t0, st, o = {}) {           // the board as a card at the top of the frame, its ILLUSTRATIVE chip attached under it
  drawBoard(st); const k = pop(t, t0, 0.25); if (k <= 0) return; const bw = o.w ?? 620, bh = bw * 420 / 1100, x = W / 2, y = o.y ?? 196;
  ctx.save(); ctx.translate(x, y); ctx.rotate(-0.015); ctx.scale(k, k); ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.fillRect(-bw / 2 + 8, -bh / 2 + 10, bw, bh); ctx.drawImage(BC, -bw / 2, -bh / 2, bw, bh); ctx.restore();
  if (k > 0.5) chip('ILLUSTRATIVE', x - bw / 2, y + bh / 2 + 52, 1, { bg: 'rgba(17,17,17,0.66)' });
}

// ================================================================ scene B: the bridge deck (six lanes), the red suspension tower in light fog
const B = new THREE.Scene(); B.fog = new THREE.Fog(0xEEF2F6, 12, 85);
const SKYD = [[0, '#86BCEB'], [0.44, '#D9EBF8'], [0.5, '#EEF2F6'], [1, '#EEF2F6']];
const SKYN = [[0, '#A9B5E0'], [0.3, '#F0C3CA'], [0.45, '#FBDCC4'], [0.5, '#F6E4DC'], [1, '#F6E4DC']];
skyDome(B, SKYD, 300); const domeN = skyDome(B, SKYN, 290); domeN.material.transparent = true; domeN.material.opacity = 0;
const LB = lights(B, { pos: [6, 12, 8], span: 10, sunI: 2.2, hemi: 1.2 });
mesh(new THREE.PlaneGeometry(900, 900), toon(0xD3DEE7), { r: [-Math.PI / 2, 0, 0], p: [0, -16, -60], to: B, cast: false });
const X0 = 0, X1 = 1, XC = 0.5, TWZ = -30, TX = 4.6, TTOP = 14.0;
{ const dt = canvasTex(1024, 512, (q, w, h) => { q.fillStyle = '#9AA3AD'; q.fillRect(0, 0, w, h); const r = rnd(3); for (let i = 0; i < 1400; i++) { q.fillStyle = `rgba(${r() < 0.5 ? '255,255,255' : '40,46,58'},${0.05 + r() * 0.06})`; q.fillRect(r() * w, r() * h, 3, 3); }
    const X = (x) => (x + 3.5) / 7 * w; q.fillStyle = '#F4F5F7'; for (const x of [-3, 3]) q.fillRect(X(x) - 5, 0, 10, h); for (const x of [-2, -1, 0, 1, 2]) q.fillRect(X(x) - 4, 40, 8, h * 0.36); });
  dt.wrapS = dt.wrapT = THREE.RepeatWrapping; dt.repeat.set(1, 170 / 3.2); const dm = new THREE.MeshToonMaterial({ map: dt, gradientMap: GM }), ds = toon(0xB9C0CA);
  const deck = new THREE.Mesh(new THREE.BoxGeometry(7, 0.3, 170), [ds, ds, dm, ds, ds, ds]); deck.position.set(0, -0.15, -40); deck.receiveShadow = true; B.add(deck);
  for (const sx of [-1, 1]) { box(0.7, 0.16, 170, toon(0xE1E5EA), { p: [sx * 3.85, 0.08, -40], to: B, cast: false }); box(0.3, 1.5, 170, toon(0xC9CED6), { p: [sx * 4.3, -0.85, -40], to: B, cast: false });
    for (const y of [0.5, 0.9]) box(0.05, 0.05, 170, toon(0xB9C0CA), { p: [sx * 4.18, y, -40], to: B, cast: false }); }
  const posts = new THREE.InstancedMesh(new THREE.BoxGeometry(0.05, 0.76, 0.05), toon(0xB9C0CA), 340); let k = 0; for (const sx of [-1, 1]) for (let z = 44; z > -124; z -= 1.0) { DUM.position.set(sx * 4.18, 0.54, z); DUM.rotation.set(0, 0, 0); DUM.updateMatrix(); posts.setMatrixAt(k++, DUM.matrix); } posts.count = k; B.add(posts);
  const tm = toon(0xC8432F), TW = new THREE.Group(); TW.position.set(0, 0, TWZ); B.add(TW);
  for (const sx of [-1, 1]) { box(1.0, 19.5, 1.3, tm, { p: [sx * TX, -6.25, 0], to: TW }); box(0.86, 6, 1.12, tm, { p: [sx * TX, 6.5, 0], to: TW }); box(0.72, 4.4, 0.96, tm, { p: [sx * TX, 11.7, 0], to: TW }); box(0.95, 0.5, 1.2, tm, { p: [sx * TX, TTOP - 0.15, 0], to: TW });
    for (const dx of [-0.2, 0.2]) box(0.07, 15, 0.02, toon(0xA8361F), { p: [sx * TX + dx, 3.5, 0.66], to: TW, cast: false }); }
  for (const [y, h] of [[-4, 1.0], [3.7, 0.8], [7.7, 0.7], [11.0, 0.6], [13.45, 0.7]]) box(2 * TX - 0.6, h, 0.75, tm, { p: [0, y, 0], to: TW });
  const cy = (z) => z > TWZ ? 1.2 + (TTOP - 1.2) * Math.pow((z - 46) / (TWZ - 46), 2) : 1.2 + (TTOP - 1.2) * Math.pow((z + 106) / (TWZ + 106), 2);
  for (const sx of [-1, 1]) { const pts = []; for (let z = 46; z >= -106; z -= 2) pts.push(V(sx * TX, cy(z), z)); B.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 200, 0.08, 6), tm)); }
  const sus = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.022, 0.022, 1, 6), tm, 220); k = 0;
  for (const sx of [-1, 1]) for (let z = 44; z > -104; z -= 1.5) { if (Math.abs(z - TWZ) < 1) continue; const h = cy(z) + 0.1; DUM.position.set(sx * TX, h / 2 - 0.1, z); DUM.rotation.set(0, 0, 0); DUM.scale.set(1, h, 1); DUM.updateMatrix(); sus.setMatrixAt(k++, DUM.matrix); }
  DUM.scale.set(1, 1, 1); sus.count = k; B.add(sus); }
const mists = [[-7, -2.5, -33, 30, 7, 0.55], [8, -1.5, -27, 26, 6, 0.5], [0, -6, -22, 40, 8, 0.6], [-3, 2.2, -46, 34, 6, 0.4], [6, 5, -36, 22, 5, 0.3], [-5, 8, -38, 20, 4, 0.25]].map(([x, y, z, sw, sh, a]) => {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xFFFFFF, transparent: true, opacity: a, depthWrite: false })); s.position.set(x, y, z); s.scale.set(sw, sh, 1); s.userData.x0 = x; B.add(s); return s; });
const zip = new Zipper(); B.add(zip.root);
{ const sw = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.016, 8, 20), toon(0x2B2F38)); sw.position.set(0.5, 0.86, -0.1); sw.rotation.set(-1.25, 0, 0); zip.root.add(sw); zip.mats.push(sw.material); }
const wall = new Wall(B, 400, 7);
const cars = []; for (let i = 0; i < 18; i++) { const c = CARC[(i * 5) % CARC.length]; const car = new Car({ base: c[0], baseD: c[1], col: c[2] }); B.add(car.root); car.root.visible = false; cars.push(car); }
const CB = { hemi: new THREE.Color(0xcfe3ff), sun: new THREE.Color(0xfff1d0), fog: new THREE.Color(0xEEF2F6) }, CN = { hemi: new THREE.Color(0xE9E4EE), sun: new THREE.Color(0xFFE2C8), fog: new THREE.Color(0xF4E8E4) };
function dawn(k) { domeN.material.opacity = k; LB.hemi.color.copy(CB.hemi).lerp(CN.hemi, k); LB.sun.color.copy(CB.sun).lerp(CN.sun, k); LB.sun.intensity = lerp(2.2, 1.85, k); B.fog.color.copy(CB.fog).lerp(CN.fog, k); }
function sunAt(L, p) { L.sun.position.set(p.x + 5, p.y + 11, p.z + 7); L.sun.target.position.copy(p); L.sun.target.updateMatrixWorld(); }
const VZ = 0.42;                                     // the zipper's crawl (units per second; a lane is one unit)
function bridge(t, o = {}) {                        // o: zt (the truck's front) or null, ghost, spread, z0, count, endCap, faces, cars, dawn, pinGlow
  [inv, skp].forEach(c => { c.mesh.visible = false; c.mesh.scale.setScalar(1); c.mesh.rotation.set(0, 0, 0); });
  if (o.zt == null) zip.root.visible = false; else { zip.root.visible = true; zip.place(o.zt, XC); }
  zip.ghost(o.ghost ?? 1); zip.spread(o.spread ?? 0);
  wall.layout({ x0: X0, x1: X1, z0: o.z0 ?? 30, count: o.count, zt: o.zt, xAll: o.xAll ?? X1, endCap: o.endCap }); wall.setFaces(o.faces ?? []);
  cars.forEach(c => (c.root.visible = false)); (o.cars ?? []).forEach((s, i) => { if (i >= cars.length) return; const c = cars[i]; c.at(s.x, s.z, s.dir < 0 ? Math.PI : (s.yaw ?? 0)); c.draw(s.f ?? { mood: 'smile' }); });
  dawn(o.dawn ?? 0); pinMat.emissiveIntensity = o.pinGlow ?? 0; pinMat.color.set((o.pinGlow ?? 0) > 0.2 ? 0xFFB347 : 0x59626F);
  mists.forEach((m, i) => (m.position.x = m.userData.x0 + Math.sin(t * 0.25 + i * 1.7) * 1.2));
}
function routeS(zt, o = {}) {                       // the dotted route line: the wall's path through the S and along the new line
  const pts = []; for (let u = o.u0 ?? 0.95; u <= (o.u1 ?? ZL + 18); u += 0.2) { const p = project(V(XC + pX(u), pY(u) + (o.y ?? 0.33), zt - u), cam); if (p[2] < 1) pts.push([p[0], p[1]]); }
  routeDots(pts, o.k ?? 1, { r: o.r ?? 9, gap: o.gap ?? 30, a: o.a ?? 1 });
}
const invInCab = (s = 0.62, x = 0.48) => put(inv, zip.root, x, 0.62, -0.34, s);

// ================================================================ scene X: the closed test deck, two test lanes under the counter board
const X = new THREE.Scene(); X.fog = new THREE.Fog(0xEEF3F8, 30, 150); skyDome(X, SKYD, 300);
const LX = lights(X, { pos: [6, 12, 8], span: 11, sunI: 2.2, hemi: 1.25 });
mesh(new THREE.PlaneGeometry(600, 600), toon(0xEEF0F3), { r: [-Math.PI / 2, 0, 0], p: [0, -0.003, 0], to: X, cast: false });
const XL = -1.25, XR = 1.25;
{ const rt = canvasTex(256, 512, (q, w, h) => { q.fillStyle = '#9AA3AD'; q.fillRect(0, 0, w, h); const r = rnd(5); for (let i = 0; i < 500; i++) { q.fillStyle = `rgba(${r() < 0.5 ? '255,255,255' : '40,46,58'},${0.05 + r() * 0.06})`; q.fillRect(r() * w, r() * h, 3, 3); } q.fillStyle = '#F4F5F7'; q.fillRect(8, 0, 9, h); q.fillRect(w - 17, 0, 9, h); });
  rt.wrapS = rt.wrapT = THREE.RepeatWrapping; rt.repeat.set(1, 11); const rm = new THREE.MeshToonMaterial({ map: rt, gradientMap: GM });
  for (const x of [XL, XR]) mesh(new THREE.BoxGeometry(1.9, 0.04, 24), rm, { p: [x, -0.01, -4], to: X });
  box(0.6, 0.05, 24, toon(0xD5D9DF), { p: [0, 0, -4], to: X });
  const hz = canvasTex(512, 64, (q, w, h) => hazard(q, 0, 0, w, h, 20)); mesh(new THREE.BoxGeometry(5.2, 0.32, 0.12), new THREE.MeshToonMaterial({ map: hz, gradientMap: GM }), { p: [0, 0.16, -15.8], to: X });
  const r = rnd(9); for (let i = 0; i < 9; i++) { const h = 1.5 + r() * 3; box(3 + r() * 4, h, 3 + r() * 3, toon(i % 2 ? 0xE4E8EE : 0xD8DDE4), { p: [-24 + i * 6 + r() * 2, h / 2, -40 - r() * 20], to: X, cast: false }); } }
const gantry = new THREE.Group(); gantry.position.set(0, 0, -6.5); X.add(gantry);
for (const sx of [-1, 1]) cyl(0.07, 0.07, 3.7, toon(0x6B7280), { p: [sx * 2.55, 1.85, -0.02], to: gantry }, 12);
box(4.66, 1.82, 0.1, toon(0x7E8796), { p: [0, 2.75, -0.07], to: gantry }); mesh(new THREE.PlaneGeometry(4.5, 1.72), new THREE.MeshBasicMaterial({ map: boardTex }), { p: [0, 2.75, 0], to: gantry, cast: false });
class Tubes {                                        // yellow plastic lane tubes in sockets, each bends in three joints
  constructor(scene, x, za, zb, gap) { this.items = []; const ym = toon(0xFFD23F), wm = toon(0xFFFFFF), sm = toon(0x3A404B);
    for (let z = za; z >= zb - 1e-6; z -= gap) { const root = new THREE.Group(); root.position.set(x, 0.01, z); scene.add(root); cyl(0.042, 0.046, 0.014, sm, { to: root, cast: false }, 12);
      let par = root; const segs = []; for (let k = 0; k < 3; k++) { const s = new THREE.Group(); s.position.y = k ? 0.066 : 0.007; par.add(s); cyl(0.02, 0.02, 0.067, ym, { p: [0, 0.033, 0], to: s }, 10); if (k === 2) { cyl(0.0215, 0.0215, 0.016, wm, { p: [0, 0.045, 0], to: s, cast: false }, 10); sph(0.02, ym, { p: [0, 0.067, 0], to: s }, 10); } segs.push(s); par = s; }
      this.items.push({ root, segs, x, z }); } }
  bend(it, a) { it.segs.forEach(s => (s.rotation.x = a / 3)); }
}
const tubes = new Tubes(X, XL, 7.6, -12, 0.5);
const twall = new Wall(X, 64, 5); twall.o = { z0: 7.5 };
const tcar = new Car({ base: '#F6F7F9', baseD: '#C9CED6', col: 0xF6F7F9, test: true }); X.add(tcar.root);
const plantTube = new THREE.Group(); { const ym = toon(0xFFD23F); cyl(0.02, 0.02, 0.2, ym, { p: [0, 0.1, 0], to: plantTube }, 10); cyl(0.0215, 0.0215, 0.016, toon(0xFFFFFF), { p: [0, 0.18, 0], to: plantTube }, 10); X.add(plantTube); }
function deckX(t, o = {}) {
  [inv, skp].forEach(c => { c.mesh.visible = false; c.mesh.scale.setScalar(1); c.mesh.rotation.set(0, 0, 0); });
  twall.layout({ zt: null, xAll: XR, z0: 7.5, count: 64 }); twall.setFaces(o.faces ?? []);
  tubes.items.forEach(it => tubes.bend(it, 0)); tcar.root.visible = false; plantTube.visible = false; gantry.visible = o.gantry !== false; drawBoard(o.board ?? {});
}
// the drift runs (film time in, car pose out): the car drives toward the camera side (+z)
const TV = 1.15, TC1 = T(6, 'right') + 0.02, TC2 = T(7, 'glances') + 0.04;
function runTubes(t) { const k = (tt) => ease(seg(tt, TC1 - 1.15, TC1 + 1.15)), x = (tt) => XL + 0.45 - 0.9 * k(tt), d = (x(t + 0.02) - x(t - 0.02)) / 0.04; return { x: x(t), z: 1.2 + TV * (t - TC1), yaw: Math.atan2(d, TV) }; }
function runWall(t) { const x = (tt) => tt < TC2 ? lerp(XR + 0.64, XR + 0.36, ease(seg(tt, TC2 - 1.7, TC2))) : XR + 0.36 + 0.16 * eout(seg(tt, TC2, TC2 + 0.9)), d = (x(t + 0.02) - x(t - 0.02)) / 0.04;
  return { x: x(t), z: 1.0 + TV * (t - TC2), yaw: Math.atan2(t > TC2 && t < TC2 + 0.12 ? 0.25 : d, TV) * (t > TC2 && t < TC2 + 0.5 ? 1.6 : 1) }; }
function tubeBends(t) {
  const c0 = runTubes(t), under = (it, tt) => { const c = runTubes(tt), dx = it.x - c.x, dz = it.z - c.z, cs = Math.cos(c.yaw), sn = Math.sin(c.yaw), lx = dx * cs - dz * sn, lz = dx * sn + dz * cs; return Math.abs(lx) < 0.27 && lz > -0.45 && lz < 0.5; };
  for (const it of tubes.items) { if (Math.abs(it.z - c0.z) > 2.5) continue; let a = 0;
    if (under(it, t)) a = 1.45; else for (let k = 1; k <= 60; k++) { if (under(it, t - k / 40)) { const b = k / 40; a = 1.45 * Math.exp(-3.2 * b) * Math.cos(11 * b); break; } }
    tubes.bend(it, a); }
}

// ---------------------------------------------------------------- props on the bridge for the mechanism shots
const ruler = mesh(new THREE.BoxGeometry(1, 0.014, 0.13), new THREE.MeshToonMaterial({ gradientMap: GM, map: canvasTex(512, 64, (q, w, h) => { q.fillStyle = YEL; q.fillRect(0, 0, w, h); q.fillStyle = '#111'; for (let x = 4; x < w; x += 32) q.fillRect(x, 0, 5, (x / 32) % 2 ? 22 : 38); q.strokeStyle = '#111'; q.lineWidth = 6; q.strokeRect(3, 3, w - 6, h - 6); }) }), { to: B, cast: false });
ruler.visible = false;
const sOfU = (u) => { if (u <= UA) return u; if (u >= UB) return ARC.SB + u - UB; const i = clamp(Math.floor((u - UA) / (UB - UA) * 800), 0, 799), a = ARC.us[i], b = ARC.us[i + 1]; return lerp(ARC.ss[i], ARC.ss[i + 1], (u - a) / (b - a)); };
const ZE = 0.0, CNTE = Math.round((30 - ZE) / BP) + 1;          // the dawn run: the wall's last block rests at ZE
const ztDawn = (t) => ZE - 1.3 + 0.62 * (t - T(9, 'before') + 0.1);
const jointPos = (W_, i) => { const a = W_.P[i], b = W_.P[i + 1]; return V((a.x + b.x) / 2, (a.y + b.y) / 2 + 0.262, (a.z + b.z) / 2); };
function pinGlows(W_, i0, i1, k) {
  if (k <= 0) return; ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = Math.max(0, i0); i < Math.min(W_.cnt - 1, i1); i++) { const p = project(jointPos(W_, i), cam); if (p[2] > 1 || p[0] < -50 || p[0] > W + 50 || p[1] < -50 || p[1] > H + 50) continue;
    const d = cam.position.distanceTo(jointPos(W_, i)), r = clamp(70 / d, 8, 60) * (0.8 + 0.2 * Math.sin(i * 1.7 + performance.now() * 0)); const gr = ctx.createRadialGradient(p[0], p[1], 0, p[0], p[1], r);
    gr.addColorStop(0, `rgba(255,236,170,${0.95 * k})`); gr.addColorStop(0.35, `rgba(255,170,60,${0.6 * k})`); gr.addColorStop(1, 'rgba(255,120,30,0)'); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, 7); ctx.fill(); }
  ctx.restore();
}

// ================================================================ shots (every cut keyed to a word of the take)
const C = { s02: T(1, 'swallows') - 0.08, s03: T(2, 'its') - 0.08, s04: T(2, 'rush') - 0.06, s05: T(3, 'move') - 0.1, s06: T(4, 'the') - 0.1, s07a: T(4, 'his') - 0.1, s07b: T(4, 'her') - 0.08, s08: T(5, 'so') - 0.1,
  s09a: T(6, 'tubes') - 0.1, s09b: T(6, 'a') - 0.06, s10a: T(7, 'now') - 0.1, s10b: T(7, 'car') - 0.08, s11a: T(8, 'each') - 0.1, s11b: T(8, 'the') - 0.1, s12a: T(9, 'before') - 0.1, s12b: T(9, 'two') - 0.08,
  s13a: T(10, 'it') - 0.1, s13b: T(10, 'over') - 0.1, s14a: T(11, 'underneath') - 0.1, s14b: T(12, 'they') - 0.08, s15: T(13, 'the') - 0.08, s16a: T(14, 'that') - 0.08, s16b: T(14, 'a') - 0.08, s17: T(15, 'the') - 0.1 };
const PX = (x, y, z) => project(V(x, y, z), cam);

// ---------------------------------------------------------------- frame 0 and the last line: the same high three-quarter view (the replay loops)
function heroTraffic(t, zt, tA) { const k = t - tA; return [
  { x: -1.5, z: zt + 0.9 + 0.12 * k, f: { mood: 'grit', look: [0.6, 0.2], sweat: 1, drip: (t * 1.2) % 1 } }, { x: -2.5, z: zt - 0.7 + 0.16 * k, f: { mood: 'flat', look: [0.7, 0] } },
  { x: -1.5, z: zt - 2.1 + 0.12 * k, f: { mood: 'worry', look: [0.6, 0] } }, { x: -0.55, z: zt - ZL - 1.05, f: { mood: 'smile', look: [0.6, 0] } },
  { x: 0.48, z: zt - ZL - 3.1 + 0.25 * k, f: { mood: 'grin', look: [0, 0] } }, { x: -2.5, z: zt - 4.3 + 0.16 * k, f: { mood: 'grit' } }, { x: -0.55, z: zt - ZL - 2.5, f: { mood: 'smile' } },
  { x: 1.56, z: zt - 6 - 0.9 * k, dir: -1 }, { x: 2.5, z: zt - 1.0 - 0.9 * k, dir: -1 }, { x: 1.56, z: zt + 3.6 - 0.9 * k, dir: -1 }, { x: 2.5, z: zt - 10 - 0.9 * k, dir: -1 } ]; }
function heroShot(t, tA, o = {}) {
  const k = t - tA, zt = VZ * k;
  bridge(t, { zt, cars: heroTraffic(t, zt, tA), faces: [[wall.at(1.2), { mood: 'worry', look: [0.6, -0.5], big: 1.2, side: -1, sweat: 1, drip: (t * 1.3) % 1 }], [wall.at(0.3), { mood: k > 1.05 ? 'whoa' : 'worry', look: [0.3, -0.7], big: 1.2, side: -1 }],
    [wall.at(-2.2), { mood: 'grin', look: [-0.5, -0.2], side: -1 }], [wall.at(-5.0), { mood: 'grin', look: [-0.6, -0.3], big: 1.1, side: -1 }], [wall.at(-6.8), { mood: 'proud', look: [-0.5, -0.2], side: -1 }]] });
  look(V(-0.8 + 0.07 * k, 2.45 - 0.025 * k, zt + 6.8 + 0.06 * k), V(0.05 + 0.02 * k, 0.5, zt - 2.2), 40);
  sunAt(LB, V(XC, 0, zt - 2)); invInCab();
  inv.draw(t, o.sk ? { armL: 0.9, armR: 2.5 + 0.15 * Math.sin(t * 11), pR: 'thumb', mouth: 'grin', look: [0.4, -0.3], bL: 0.6, bR: 0.6, blink: blinkAt(t, 0.2) }
    : { armL: 0.9, armR: k > 0.95 ? 2.6 + 0.25 * Math.sin(t * 13) : 0.9, fR: k > 0.95 ? 5 : -1, mouth: 'grin', look: k > 0.95 ? [0.5, -0.2] : [-0.4, 0.7], bL: 0.6, bR: 0.6, blink: blinkAt(t, 0.2) }); inv.face(cam);
  if (o.sk) { put(skp, zip.root, -0.98, 0.4, -0.2, 0.64); const p = 0.06 * Math.sin(t * 24); skp.draw(t, { armL: -1.0 + p, armR: 1.3 + p, fL: 5, fR: 5, mouth: 'grit', flush: seg(t, tA, tA + 0.8), sweat: 3, lean: -0.34, look: [-0.4, 0.9], bL: -0.5, bR: -0.5, bt: 0.7 }); skp.face(cam); }
  paint(B, cam); routeS(zt, { u0: 1.0 });
}
function s01(t) { heroShot(t, 0); tape('A TRUCK THAT MOVES', W / 2, 132, { size: 70 }); tape('A CONCRETE WALL', W / 2, 236, { size: 70, rot: 0.015 }); dramatized(); }
function s02(t) {        // close on the lead block lifted under the truck's front; the inventor waves down from the cab
  const t0 = C.s02, t1 = C.s03, zt = VZ * t, iL = wall.at(VZ * 2.5 - UA + 0.15), sL = zt - (30 - iL * BP), up = sL > UA - 0.15;
  bridge(t, { zt, cars: heroTraffic(t, zt, 0), faces: [[iL, { mood: sL > UA + 0.25 ? 'grin' : up ? 'whoa' : 'worry', look: up ? [0.3, -0.8] : [0.6, -0.6], big: 1.3, side: -1, sweat: up ? 0 : 2, drip: (t * 1.4) % 1 }], [iL - 2, { mood: 'grin', look: [0.5, -0.6], side: -1 }], [iL + 2, { mood: 'worry', look: [0.6, -0.5], side: -1, sweat: 1 }], [iL + 5, { mood: 'o', look: [0.7, -0.4], side: -1 }]] });
  invInCab(); const wave = t > T(1, 'concrete') - 0.3;
  inv.draw(t, { armL: 0.9, armR: wave ? 2.4 + 0.3 * Math.sin(t * 14) : 0.9, fR: wave ? 5 : -1, mouth: wave ? 'grin' : 'smile', look: [-0.6, 0.9], bL: 0.7, bR: 0.7, blink: blinkAt(t, 0.4) });
  const p = V(X0, 0, 30 - iL * BP);
  mv(t, t0, t1, V(p.x - 1.0, 1.3, p.z + 1.75), V(p.x - 0.92, 1.25, p.z + 1.62), V(p.x + 0.05, -0.07, p.z + 0.32), V(p.x + 0.05, -0.07, p.z + 0.28), 42);
  inv.face(cam); sunAt(LB, p); paint(B, cam); dramatized();
}
function s03(t) {        // line 2: low, ahead of the jam: commuters with headlights honk beside the old wall line; the zipper comes behind them; the red tower in the fog
  const t0 = C.s03, t1 = C.s04, zt = VZ * t, k = t - t0;
  const q = (x, dz, m, l) => ({ x, z: zt + dz + 0.14 * k, f: { mood: m, look: l, sweat: m === 'grit' ? 2 : 0, drip: (t * 1.2) % 1 } });
  const cs = [q(-0.55, 1.6, 'grit', [0.4, 0.2]), q(-0.55, 2.95, 'flat', [0.6, 0.1]), q(-0.55, 4.3, 'grit', [0.2, 0]), q(-1.5, 1.2, 'worry', [0.7, 0]), q(-1.5, 2.55, 'grit', [0.3, 0.1]), q(-1.5, 3.9, 'alarm', [0, 0]), q(-2.5, 2.0, 'flat', [0.6, 0]), q(-2.5, 3.35, 'grit', [0.5, 0.2]),
    { x: 1.56, z: zt - 3 - 0.9 * k, dir: -1 }, { x: 2.5, z: zt + 1 - 0.9 * k, dir: -1 }];
  bridge(t, { zt, cars: cs, faces: [[wall.at(zt + 3.2), { mood: 'smug', look: [-0.6, 0], side: -1 }]] });
  invInCab(); inv.draw(t, { armL: 0.9, armR: 0.9, mouth: 'grin', look: [0, 0.3], bL: 0.6, bR: 0.6 });
  mv(t, t0, t1, V(-1.1, 1.35, zt + 11.0), V(-1.0, 1.4, zt + 10.6), V(-0.2, 0.35, zt - 2), V(-0.15, 0.38, zt - 2), 40);
  inv.face(cam); sunAt(LB, V(-1, 0, zt + 4)); paint(B, cam);
  [[2, T(2, 'golden') - 0.05], [5, T(2, 'gate') + 0.02], [0, T(2, 'bridge') - 0.05], [7, T(2, 'golden') + 0.2], [4, T(2, 'bridge') + 0.35]].forEach(([i, th]) => { const p = PX(cs[i].x + 0.2, 0.5, cs[i].z + 0.45); honk(p[0] + 20, p[1] - 20, t, th, { rot: -0.6 }); });
  dramatized();
}
function s04(t) {        // "rush hour needs the lane it leaves behind": a jammed commuter sweats while the zipper crawls past it; the strip beside it opens
  const t0 = C.s04, t1 = C.s05, zt = VZ * t, k = t - t0, cz = 0.0, wow = t > T(2, 'behind') - 0.12;
  const cs = [{ x: -0.55, z: cz, f: { mood: wow ? 'o' : 'worry', look: wow ? [0.9, -0.1] : [0.3, 0.3], sweat: wow ? 1 : 3, drip: (t * 1.3) % 1, pupil: wow ? 0.6 : 1 } }, { x: -0.55, z: cz - 1.35, f: { mood: 'grit', look: [0.6, 0] } },
    { x: -1.5, z: cz - 0.5 + 0.05 * k, f: { mood: 'flat', look: [0.5, 0] } }, { x: -1.5, z: cz + 0.95 + 0.05 * k, f: { mood: 'grit' } }, { x: -2.5, z: cz - 1.9, f: { mood: 'worry' } }, { x: -0.55, z: cz - 2.7, f: { mood: 'grit' } }];
  bridge(t, { zt, cars: cs, faces: [[wall.at(cz - 1.0), { mood: 'grin', look: [-0.8, 0], side: -1 }], [wall.at(cz + 1.0), { mood: 'whoa', look: [-0.7, 0.1], side: -1 }]] });
  invInCab(); inv.draw(t, { armL: 0.9, armR: 0.9, mouth: 'grin', look: [-0.8, 0.4], bL: 0.6, bR: 0.6 });
  mv(t, t0, t1, V(-1.5, 0.95, cz + 2.4), V(-1.45, 0.93, cz + 2.3), V(0.12, 0.1, cz - 0.15), V(0.12, 0.1, cz - 0.25), 40);
  inv.face(cam); sunAt(LB, V(0, 0, cz)); paint(B, cam);
  if (t > T(2, 'lane') - 0.1) { const pts = []; for (let z = zt - ZL - 0.1; z > zt - ZL - 14; z -= 0.3) { const p = PX(0.5, 0.02, z); if (p[2] < 1) pts.push([p[0], p[1]]); } routeDots(pts, seg(t, T(2, 'lane') - 0.1, T(2, 'behind') + 0.4), { r: 9, gap: 28 }); }
  dramatized();
}
function s05(t) {        // line 3, the skeptic (second voice) runs in with an armful of yellow tubes and holds one up at us
  const t0 = C.s05, t1 = C.s06, zt = VZ * t, k = t - t0;
  bridge(t, { zt, cars: heroTraffic(t, zt, 0).slice(0, 7), faces: [[wall.at(zt + 1.0), { mood: 'worry', look: [0.8, 0], side: 1 }]] });
  invInCab(); inv.draw(t, { armL: 0.9, armR: 0.9, mouth: 'grin', look: [0, 0.3], bL: 0.6, bR: 0.6 });
  const run = 1 - ease(seg(t, t0, t0 + 0.5)), up = t > T(3, 'just') - 0.08, talk = (t > T(3, 'move') - 0.03 && t < T(3, 'wall') + 0.4) || (t > T(3, 'just') - 0.03 && t < T(3, 'tubes') + 0.45);
  const sx = 0.6 + run * 1.1, sz = zt + 2.9; put(skp, B, sx, 0, sz, 1);
  skp.draw(t, { armL: 0.9, pL: 'tubes', armR: up ? 2.75 : 0.5, pR: up ? 'tube' : undefined, mouth: talk ? 'talk' : 'flat', bL: -0.4, bR: 1.6, bt: 0.4, look: up ? [0.1, -0.2] : [-0.5, 0.2], hop: run > 0.02 ? Math.abs(Math.sin(t * 16)) * 0.5 : 0, lean: -run * 0.2, blink: blinkAt(t, 0.6) });
  mv(t, t0, t1, V(0.8, 1.02, sz + 2.35), V(0.76, 1.0, sz + 2.15), V(0.6, 0.66, sz), V(0.6, 0.66, sz), 38);
  inv.face(cam); skp.face(cam); sunAt(LB, V(0.6, 0, sz)); paint(B, cam);
  tape('PLASTIC TUBES!', W / 2, 250, { size: 84, scale: pop(t, T(3, 'plastic') - 0.08), rot: -0.04 });
  dramatized();
}

// ---------------------------------------------------------------- lines 4 to 8 on the closed test deck
function s06(t) {        // line 4: wide from above: his tubes left, her wall right, the counter board over both, the crew between
  const t0 = C.s06, t1 = C.s07a; deckX(t, { board: { vL: '--', vR: '--' }, faces: [[twall.at(3.0), { mood: 'smile', look: [-0.5, -0.3], side: -1 }]] });
  put(skp, X, -0.2, 0, -0.9, 1.45); put(inv, X, 0.22, 0, -1.1, 1.45);
  mv(t, t0, t1, V(0.0, 5.6, 11.2), V(0.0, 5.35, 10.7), V(0, 0.9, -2.6), V(0, 0.9, -2.6), 44);
  skp.draw(t, { armL: 2.1, armR: 0.3, pL: 'tube', mouth: 'smug', look: [-0.7, 0.1], bL: 0.5, bR: 0.9, blink: blinkAt(t, 0.6) }); skp.face(cam);
  inv.draw(t, { armL: 0.3, armR: 2.1, fR: 5, mouth: 'grin', look: [0.7, 0.1], bL: 0.6, bR: 0.6, blink: blinkAt(t, 0.2) }); inv.face(cam);
  sunAt(LX, V(0, 0, -1)); paint(X, cam);
  const a = PX(XL, 0.25, -3.5), b = PX(XR, 0.3, -3.5);
  tag('TUBES', clamp(a[0], 200, 520), a[1], { scale: pop(t, T(4, 'crew') - 0.05), size: 52 }); tag('WALL', clamp(b[0], 560, 880), b[1], { scale: pop(t, T(4, 'both') - 0.05), size: 52 });
  illustrative(1, 1392); dramatized();
}
function s07a(t) {       // "his yellow tubes": the skeptic plants a tube in its socket by hand and wipes his brow
  const t0 = C.s07a, t1 = C.s07b, tz = 4.6, tp = t0 + 0.6; deckX(t, { board: { vL: '--', vR: '--' } });
  const it = tubes.items.find(i => Math.abs(i.z - tz) < 0.01); it.root.visible = false; plantTube.visible = true; plantTube.position.set(XL, 0.01 + 0.24 * (1 - eout(seg(t, t0 + 0.1, tp))), tz);
  put(skp, X, XL - 0.33, 0, tz + 0.06, 1); const wipe = t > tp + 0.2;
  skp.draw(t, { armL: wipe ? 2.85 : 0.4, armR: wipe ? 0.3 : 1.15, mouth: wipe ? 'o' : 'grit', look: wipe ? [0.2, -0.5] : [0.8, 0.8], bL: wipe ? 1.0 : -0.3, bR: wipe ? 1.0 : 1.2, sweat: wipe ? 2 : 1, lean: wipe ? 0 : 0.12, blink: wipe ? 1 : 0 });
  mv(t, t0, t1, V(XL - 0.78, 0.92, tz + 2.15), V(XL - 0.72, 0.88, tz + 2.0), V(XL - 0.12, 0.42, tz), V(XL - 0.12, 0.42, tz), 40);
  skp.face(cam); sunAt(LX, V(XL, 0, tz)); paint(X, cam); it.root.visible = true;
  tag('TUBES', W / 2, 330, { scale: pop(t, T(4, 'yellow') - 0.05), size: 58 }); dramatized();
}
function s07b(t) {       // "her steel and concrete wall": the inventor pats her wall, a block winks
  const t0 = C.s07b, t1 = C.s08, wz = 3.0, iw = twall.at(wz);
  deckX(t, { board: { vL: '--', vR: '--' }, faces: [[iw + 1, { mood: t > T(4, 'concrete') - 0.05 ? 'wink' : 'smile', look: [-0.6, -0.4], side: -1, big: 1.15 }], [iw - 2, { mood: 'proud', look: [-0.5, -0.3], side: -1 }], [iw + 4, { mood: 'grin', look: [-0.6, -0.3], side: -1 }]] });
  put(inv, X, XR - 0.36, 0, wz + 0.12, 1); const pat = Math.abs(Math.sin((t - t0) * 9));
  inv.draw(t, { armL: 0.4, armR: 1.35 + 0.3 * pat, fR: 5, mouth: 'grin', look: [0.7, 0.4], bL: 0.7, bR: 0.7, blink: blinkAt(t, 0.2) });
  mv(t, t0, t1, V(XR - 1.3, 1.05, wz + 2.4), V(XR - 1.25, 1.02, wz + 2.25), V(XR + 0.05, 0.28, wz - 0.4), V(XR + 0.05, 0.28, wz - 0.4), 40);
  inv.face(cam); sunAt(LX, V(XR, 0, wz)); paint(X, cam);
  tag('WALL', W / 2, 330, { scale: pop(t, T(4, 'steel') - 0.05), size: 58 }); dramatized();
}
function s08(t) {        // line 5, the question: the skeptic shrugs at us, the inventor smirks; the wall runs away between them
  const t0 = C.s08, t1 = C.s09a; deckX(t, { gantry: false, board: { vL: '--', vR: '--' }, faces: [[twall.at(4.4), { mood: 'smile', look: [0, -0.3], side: -1 }]] });
  put(skp, X, XR - 0.5, 0, 5.4, 1); put(inv, X, XR + 0.48, 0, 5.2, 1);
  mv(t, t0, t1, V(XR, 1.05, 8.7), V(XR, 1.0, 8.35), V(XR, 0.55, 5.0), V(XR, 0.52, 5.0), 38);
  const shrug = t > T(5, 'build') - 0.1, late = t > T(5, 'move') - 0.05;
  skp.draw(t, { armL: shrug ? 2.1 : 0.3, armR: shrug ? 2.1 : 0.9, pR: shrug ? undefined : 'tube', mouth: shrug ? 'flat' : 'o', bL: shrug ? 1.4 : 0.4, bR: shrug ? 1.4 : 0.9, look: [0, 0.1], blink: blinkAt(t, 0.9) }); skp.face(cam);
  inv.draw(t, { armL: 0.3, armR: late ? 2.5 : 0.3, pR: late ? 'thumb' : undefined, mouth: late ? 'grin' : 'smug', look: late ? [0, 0] : [-0.7, 0], bL: 0.3, bR: 0.9, blink: blinkAt(t, 0.2) }); inv.face(cam);
  sunAt(LX, V(XR, 0, 4)); paint(X, cam);
  tape('WHY MOVE A WALL?', W / 2, 300, { size: 84, scale: pop(t, T(5, 'why') - 0.1), rot: -0.025 });
  dramatized(1 - seg(t, T(5, 'day') + 0.25, T(5, 'day') + 0.5));
}
function s09a(t) {       // line 6: "Tubes first": the drowsy test car drifts toward the line of tubes
  const t0 = C.s09a, t1 = C.s09b; deckX(t, { board: { vL: '--', vR: '--' } }); const c = runTubes(t); tcar.at(c.x, c.z, c.yaw); tubeBends(t);
  tcar.draw({ mood: 'flat', look: [0.4, 0.6] });
  mv(t, t0, t1, V(XL + 0.05, 1.45, c.z + 3.0), V(XL + 0.0, 1.4, c.z + 2.8), V(XL + 0.25, 0.0, c.z + 0.5), V(XL + 0.15, 0.0, c.z + 0.5), 40);
  sunAt(LX, V(XL, 0, c.z)); paint(X, cam);
  tag('TUBES', W / 2, 330, { scale: pop(t, t0 + 0.05), size: 56 });
}
function s09b(t) {       // "rolls right over them": the tubes bend flat and spring back; the car ends in the other lane. Board TUBES 1
  const t0 = C.s09b, t1 = C.s10a; deckX(t, {}); const c = runTubes(t); tcar.at(c.x, c.z, c.yaw); tubeBends(t);
  const over = t > TC1 - 0.3; tcar.draw({ mood: over ? 'alarm' : 'flat', look: over ? [-0.6, -0.3] : [0.4, 0.6], sweat: over ? 2 : 0, pupil: over ? 0.45 : 1 });
  mv(t, t0, t1, V(XL - 0.75, 1.6, c.z + 2.7), V(XL - 0.85, 1.65, c.z + 2.6), V(XL - 0.05, 0.0, c.z + 0.5), V(XL - 0.2, 0.0, c.z + 0.5), 40);
  sunAt(LX, V(XL, 0, c.z)); paint(X, cam);
  board2d(t, t0 + 0.05, { vL: t > T(6, 'them') - 0.05 ? '1' : '--', vR: '--' });
  const p = PX(XL - 0.45, 0.05, c.z + 1.5); tag('ONCOMING LANE', clamp(p[0], 290, 790), clamp(p[1], 620, 1080), { scale: pop(t, T(6, 'over') - 0.05), size: 50 });
}
const wallFaces = (t) => { const ic = twall.at(1.4), hit = t > TC2 - 0.05 && t < TC2 + 0.7; return [[ic, { mood: t < TC2 - 0.5 ? 'smile' : hit ? 'wince' : 'grin', look: [0.7, 0.3], side: -1, big: 1.15 }], [ic + 3, { mood: hit ? 'o' : 'smile', look: [0.8, 0.2], side: -1 }], [ic - 4, { mood: 'proud', look: [0.6, 0.1], side: -1 }]]; };
function s10a(t) {       // line 7: "Now the wall": the same car drifts at the wall
  const t0 = C.s10a, t1 = C.s10b; deckX(t, { board: { vL: '1', vR: '--' }, faces: wallFaces(t) }); const c = runWall(t); tcar.at(c.x, c.z, c.yaw);
  tcar.draw({ mood: 'flat', look: [-0.5, 0.6] });
  mv(t, t0, t1, V(XR - 0.6, 1.55, c.z + 3.0), V(XR - 0.55, 1.5, c.z + 2.8), V(XR + 0.3, 0.0, c.z + 0.5), V(XR + 0.3, 0.0, c.z + 0.5), 40);
  sunAt(LX, V(XR, 0, c.z)); paint(X, cam);
  tag('WALL', W / 2, 330, { scale: pop(t, T(7, 'wall') - 0.05), size: 56 });
}
function s10b(t) {       // "glances off, away from oncoming traffic": sparks; it rolls on in its own lane, relieved. Board WALL 0; the 1997 crash tests apart
  const t0 = C.s10b, t1 = C.s11a; deckX(t, { faces: wallFaces(t) }); const c = runWall(t); tcar.at(c.x, c.z, c.yaw);
  const hit = t > TC2 - 0.02, rel = t > TC2 + 0.75;
  tcar.draw({ mood: !hit ? 'flat' : rel ? 'relief' : 'alarm', look: [-0.6, -0.2], pupil: hit && !rel ? 0.45 : 1, sweat: hit ? (rel ? 1 : 3) : 0 });
  mv(t, t0, t1, V(XR - 0.45, 1.45, c.z + 2.6), V(XR - 0.55, 1.55, c.z + 2.75), V(XR + 0.3, 0.0, c.z + 0.6), V(XR + 0.35, 0.0, c.z + 0.6), 40);
  sunAt(LX, V(XR, 0, c.z)); paint(X, cam);
  const sp = PX(XR + 0.1, 0.2, 1.43); sparks(sp[0], sp[1], t, TC2, 26, 7); sparks(sp[0] + 20, sp[1] + 10, t, TC2 + 0.12, 16, 9);
  board2d(t, t0 + 0.05, { vL: '1', vR: t > T(7, 'off') - 0.05 ? '0' : '--' });
  tag('CRASH TESTS 1997:', W / 2, 1478, { scale: pop(t, T(7, 'away') - 0.08), size: 44, rot: -0.01 }); tag('CAR AND PICKUP AT 62 MPH', W / 2, 1572, { scale: pop(t, T(7, 'away') + 0.02), size: 44, rot: 0.01 });
}
function s11a(t) {       // line 8: the skeptic pushes one block with both hands, red in the face; it does not move
  const t0 = C.s11a, t1 = C.s11b, bz = 2.2, ib = twall.at(bz), p = Math.sin(t * 22) * 0.05;
  deckX(t, { board: { vL: '1', vR: '0' }, faces: [[ib, { mood: t > T(8, 'pounds') ? 'sleepy' : 'smug', look: [-0.8, -0.2], side: -1, big: 1.2 }]] });
  put(skp, X, XR - 0.46, 0, bz - 0.3, 1);
  skp.draw(t, { armL: -1.25 + p, armR: 1.5 + p, fL: 5, fR: 5, mouth: 'grit', flush: seg(t, t0, t0 + 0.8), sweat: t > T(8, 'fifteen') ? 3 : 1, lean: 0.36, look: [0.8, 0.3], bL: -0.5, bR: -0.5, bt: 0.8 });
  mv(t, t0, t1, V(XR - 0.95, 0.95, bz + 1.75), V(XR - 0.9, 0.9, bz + 1.6), V(XR - 0.2, 0.3, bz - 0.1), V(XR - 0.2, 0.3, bz - 0.1), 40);
  skp.face(cam); sunAt(LX, V(XR, 0, bz)); paint(X, cam);
  tag('1,500 LB EACH', W / 2, 330, { scale: pop(t, T(8, 'fifteen') - 0.05), size: 64 });
}
function s11b(t) {       // "The wall has thousands": pull back along the wall across the bridge to the tower
  const t0 = C.s11b, t1 = C.s12a, k = ease(seg(t, t0, t1 + 0.25)), bz = -2, d = t - t0;
  bridge(t, { zt: null, xAll: X1, faces: [[wall.at(bz), { mood: 'proud', look: [-0.6, -0.3], side: -1, big: 1.15 }], [wall.at(bz - 1.6), { mood: 'grin', side: -1 }], [wall.at(bz - 3.5), { mood: 'smile', side: -1 }], [wall.at(bz - 6), { mood: 'grin', side: -1 }]],
    cars: [{ x: -0.5, z: -7 + 1.4 * d, f: { mood: 'smile' } }, { x: -1.5, z: -10 + 1.4 * d, f: { mood: 'smile' } }, { x: 1.56, z: -4 - 1.4 * d, dir: -1 }, { x: 2.5, z: -12 - 1.4 * d, dir: -1 }, { x: -2.5, z: -15 + 1.4 * d, f: { mood: 'smile' } }] });
  look(vlerp(V(X1 - 0.42, 0.42, bz + 0.85), V(X1 - 0.75, 2.6, bz + 5.5), k), vlerp(V(X1 + 0.02, 0.16, bz - 0.8), V(X1 + 0.15, 0.4, bz - 26), k), 40);
  sunAt(LB, V(0.5, 0, bz - 2)); paint(B, cam);
  tag('3,517 BLOCKS', W / 2, 330, { scale: pop(t, T(8, 'thousands') - 0.05), size: 64 });
}

// ---------------------------------------------------------------- lines 9 to 13: before the rush, the move, the mechanism (schematic)
function s12a(t) {       // line 9: dawn; tape BEFORE THE RUSH; the two workers roll the zipper up to the end of the wall
  const t0 = C.s12a, t1 = C.s12b, zt = ztDawn(t), d = t - t0;
  bridge(t, { zt, count: CNTE, endCap: true, dawn: ease(seg(t, t0, t0 + 0.55)), faces: [[CNTE - 1, { mood: 'sleepy', look: [0.6, 0.6], side: -1, big: 1.2 }], [CNTE - 4, { mood: 'sleepy', side: -1 }]],
    cars: [{ x: -1.5, z: zt + 7 + 1.2 * d, f: { mood: 'sleepy' } }, { x: 2.5, z: zt + 3 - 1.3 * d, dir: -1 }] });
  invInCab(); put(skp, zip.root, 0.3, 0.66, -0.36, 0.6);
  inv.draw(t, { armL: 0.9, armR: 0.9, mouth: 'grin', look: [-0.5, 0.6], bL: 0.6, bR: 0.6, blink: blinkAt(t, 0.2) }); skp.draw(t, { armL: 0.4, armR: 0.9, pR: 'clip', mouth: 'flat', look: [-0.7, 0.4], bL: 0.6, bR: 0.6, blink: blinkAt(t, 1.2) });
  mv(t, t0, t1, V(-2.3, 1.15, ZE + 4.6), V(-2.15, 1.2, ZE + 4.4), V(0.25, 0.6, ZE - 2.2), V(0.3, 0.62, ZE - 2.0), 40);
  inv.face(cam); skp.face(cam); sunAt(LB, V(0, 0, ZE - 1)); paint(B, cam);
  tape('BEFORE THE RUSH', W / 2, 300, { size: 84, scale: pop(t, T(9, 'rush') - 0.1), rot: -0.025 });
}
function s12b(t) {       // "two workers drive the zipper onto the wall": close on the cab, the end block goes in under the front
  const t0 = C.s12b, t1 = C.s13a, zt = ztDawn(t), on = T(9, 'onto'), bump = t > on ? 0.025 * Math.sin((t - on) * 30) * Math.exp(-(t - on) * 4) : 0, sE = zt - ZE;
  bridge(t, { zt, count: CNTE, endCap: true, dawn: 1, faces: [[CNTE - 1, { mood: sE > 0.15 ? 'whoa' : 'sleepy', look: [0.4, -0.8], side: -1, big: 1.25 }], [CNTE - 3, { mood: sE > 0.15 ? 'o' : 'sleepy', side: -1 }]] });
  zip.root.position.y = bump; invInCab(); put(skp, zip.root, 0.3, 0.66, -0.36, 0.6); const drv = t > T(9, 'drive') - 0.05, hit = t > on;
  inv.draw(t, { armL: 0.9, armR: 0.9, mouth: drv ? 'grin' : 'smile', look: [0.1, 0.2], bL: 0.6, bR: 0.6, blink: blinkAt(t, 0.2) });
  skp.draw(t, { armL: 0.4, armR: 1.0, pR: 'clip', mouth: hit ? 'o' : 'flat', look: hit ? [-0.4, 0.9] : [-0.8, 0], bL: 1.2, bR: 1.2, sweat: hit ? 1 : 0, blink: blinkAt(t, 1.2) });
  const f = V(XC, 1.0, zt);
  mv(t, t0, t1, f.clone().add(V(-0.45, 0.3, 2.7)), f.clone().add(V(-0.38, 0.24, 2.4)), f.clone().add(V(-0.05, -0.2, -0.4)), f.clone().add(V(-0.05, -0.22, -0.4)), 38);
  inv.face(cam); skp.face(cam); sunAt(LB, V(XC, 0, zt)); paint(B, cam);
}
function s13a(t) {       // line 10: "It crawls along": from high behind: the wall feeds in at the front and leaves at the back a lane over
  const t0 = C.s13a, t1 = C.s13b, zt = VZ * t;
  bridge(t, { zt, dawn: 0.75, cars: [{ x: -0.55, z: zt - ZL - 1.2, f: { mood: 'o' } }, { x: -1.5, z: zt - 2.6 + 0.2 * (t - t0), f: { mood: 'sleepy' } }, { x: -0.55, z: zt + 2.6, f: { mood: 'flat' } }, { x: -2.5, z: zt - 5 + 0.2 * (t - t0), f: { mood: 'o' } }],
    faces: [[wall.at(zt - 2.0), { mood: 'whoa', side: 1 }], [wall.at(zt - ZL - 1.2), { mood: 'grin', side: 1 }]] });
  invInCab(); inv.draw(t, { armL: 0.9, armR: 0.9, mouth: 'grin', look: [0, -0.8], bL: 0.6, bR: 0.6 });
  mv(t, t0, t1, V(XC + 0.45, 6.2, zt - ZL - 2.9), V(XC + 0.4, 6.0, zt - ZL - 2.6), V(XC, 0, zt - 1.5), V(XC, 0, zt - 1.4), 40);
  inv.face(cam); sunAt(LB, V(XC, 0, zt - 2)); paint(B, cam); routeS(zt, { u0: -1.5, u1: ZL + 5, a: 0.9 });
}
function s13b(t) {       // "slides over, about ten feet": from high in front: the old line, the new wall, a ruler between them; the waiting commuters look
  const t0 = C.s13b, t1 = C.s14a, zt = VZ * t, rz = zt - ZL - 1.25, ta = T(10, 'about'), sawIt = t > ta - 0.2;
  bridge(t, { zt, dawn: 0.65, cars: [{ x: -0.55, z: rz - 0.7, f: { mood: sawIt ? 'grin' : 'o', look: [0.9, -0.2] } }, { x: -0.55, z: rz - 2.1, f: { mood: 'o', look: [0.9, 0] } }, { x: -1.5, z: rz - 1.2, f: { mood: sawIt ? 'grin' : 'o', look: [0.9, 0] } }, { x: -2.5, z: rz - 2.4, f: { mood: 'o', look: [0.9, 0] } }] });
  const rk = ease(seg(t, ta - 0.35, ta + 0.1)); ruler.visible = rk > 0.01; ruler.scale.set(Math.max(0.01, rk), 1, 1); ruler.position.set(X0 + 0.5 * rk, 0.02, rz);
  mv(t, t0, t1, V(XC - 0.55, 2.4, rz + 1.9), V(XC - 0.5, 2.3, rz + 1.8), V(XC - 0.1, 0, rz - 0.5), V(XC - 0.1, 0, rz - 0.5), 40);
  sunAt(LB, V(XC, 0, rz)); paint(B, cam); ruler.visible = false;
  const pts = []; for (let z = zt - ZL - 0.3; z > zt - ZL - 12; z -= 0.3) { const p = PX(X0, 0.02, z); if (p[2] < 1) pts.push([p[0], p[1]]); } routeDots(pts, 1, { r: 6, gap: 22, color: '#FFFFFF', a: 0.85 });
  const a = PX(X0 + 0.5, 0.05, rz); tag('ABOUT 10 FT', clamp(a[0], 260, 820), a[1] - 90, { scale: pop(t, ta - 0.05), size: 58 });
}
function s14a(t) {       // line 11, schematic: under the see-through truck, rows of wheels close in under the T-shaped top of the end block
  const t0 = C.s14a, t1 = C.s14b, zt = ZE + 1.8 + 0.1 * (t - t0), grab = 1 - ease(seg(t, T(11, 'wheels') - 0.15, T(11, 'grab') + 0.2));
  bridge(t, { zt, count: CNTE, endCap: true, dawn: 0.5, ghost: 0.16, spread: grab });
  const E = wall.P[CNTE - 1], ep = V(E.x, E.y + 0.13, E.z);
  mv(t, t0, t1, V(ep.x - 0.3, 0.4, ep.z - 1.15), V(ep.x - 0.22, 0.36, ep.z - 0.95), V(ep.x + 0.02, 0.12, ep.z - 0.1), V(ep.x + 0.02, 0.12, ep.z - 0.1), 40);
  sunAt(LB, ep); paint(B, cam);
  const tk = seg(t, T(11, 't-shaped') - 0.12, T(11, 't-shaped') + 0.3); if (tk > 0) { const o = wall.endG; o.updateMatrixWorld(true); ctx.save(); ctx.strokeStyle = RED; ctx.lineWidth = 9; ctx.lineJoin = 'round'; ctx.globalAlpha = clamp(tk * 3);
    ctx.beginPath(); PROFILE.concat([PROFILE[0]]).forEach((q, i) => { const p = project(o.localToWorld(V(q[0], q[1], -BL / 2 - 0.01)), cam); i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); }); ctx.stroke(); ctx.restore(); }
  tag('T-SHAPED TOP · SCHEMATIC', W / 2, 330, { scale: pop(t, T(11, 't-shaped') - 0.05), size: 50 });
}
const J14 = wall.at(10.0), ZJ14 = 30 - J14 * BP;
function s14b(t) {       // line 12, the co-creation shot: the truck turns see-through; one block stays fixed in the frame while it rises, swings along the S and settles a lane over
  const t0 = C.s14b, t1 = C.s15, ta = t0 + 0.05, tb = T(12, 'down') + 0.25, zt = ZJ14 + lerp(sOfU(0.0), sOfU(UB + 0.2), (t - ta) / (tb - ta));
  const gh = lerp(1, 0.1, ease(seg(t, t0, t0 + 0.6)));
  bridge(t, { zt, dawn: 0.4, ghost: gh, faces: [] }); const P = wall.P[J14];
  wall.setFaces([[J14, { mood: P.u < UA + 0.2 ? 'whoa' : P.u < UB - 0.2 ? 'grin' : 'proud', look: [0.4, -0.3], big: 1.25, side: -1 }], [J14 - 1, { mood: P.u > 1.2 ? 'whoa' : 'worry', look: [0.6, -0.4], side: -1 }], [J14 - 3, { mood: 'worry', look: [0.6, -0.4], side: -1 }]]);
  look(V(P.x - 1.25, 2.1, P.z + 1.25), V(P.x + 0.05, 0.1, P.z - 0.15), 40);
  sunAt(LB, V(P.x, 0, P.z)); paint(B, cam);
  routeS(zt, { u0: 0.0, u1: ZL + 0.6, y: 0.27, k: ease(seg(t, T(12, 'swing') - 0.25, T(12, 'curve') + 0.1)), r: 8, gap: 26 });
  tag('S-CURVE CONVEYOR · SCHEMATIC', W / 2, 330, { scale: pop(t, T(12, 's-shaped') - 0.05), size: 48 });
}
let J15 = 0;
function s15(t) {        // line 13: the steel pins between the blocks glow; pull back: the whole wall follows like a zipper
  const t0 = C.s15, t1 = C.s16a, zt = VZ * t; J15 = wall.at(VZ * t0 + 1.1);
  const gk = ease(seg(t, T(13, 'pinned') - 0.1, T(13, 'pinned') + 0.3));
  bridge(t, { zt, dawn: 0.25, pinGlow: gk * 1.5, faces: [[J15, { mood: gk > 0.5 ? 'grin' : 'smile', side: -1, look: [0.3, -0.5], big: 1.15 }], [J15 + 1, { mood: gk > 0.5 ? 'wink' : 'smile', side: -1, look: [-0.3, -0.5], big: 1.15 }]] });
  invInCab(); inv.draw(t, { armL: 0.9, armR: 0.9, mouth: 'grin', look: [-0.4, 0.7], bL: 0.6, bR: 0.6 });
  const P = jointPos(wall, J15), pull = ease(seg(t, T(13, 'so') - 0.25, t1 + 0.15));
  look(vlerp(V(P.x - 0.5, 0.82, P.z + 0.62), V(XC - 2.1, 3.7, zt + 4.0), pull), vlerp(V(P.x, 0.2, P.z - 0.1), V(XC + 0.15, 0.3, zt - 2.2), pull), 40);
  inv.face(cam); sunAt(LB, V(XC, 0, zt - 1)); paint(B, cam);
  pinGlows(wall, J15 - 40, J15 + 40, gk);
  tape('LIKE A ZIPPER', W / 2, 300, { size: 84, scale: pop(t, T(13, 'whole') - 0.1), rot: -0.025 });
}

// ---------------------------------------------------------------- line 14, the share moment, and line 15, the loop
const yawOf = (f, t) => Math.atan2((f(t + 0.02) - f(t - 0.02)) / 0.04, 1.2);
function s16a(t) {       // "That extra lane on your morning drive?": a commuter rolls into the new lane, grinning, the fresh wall beside it
  const t0 = C.s16a, t1 = C.s16b, d = t - t0, cz = 2 + 1.2 * d, fx = (tt) => lerp(-0.55, 0.45, ease(seg(tt, t0 + 0.1, t0 + 1.3))), cx = fx(t);
  bridge(t, { zt: null, xAll: X1, dawn: 0.1, cars: [{ x: cx, z: cz, yaw: yawOf(fx, t), f: { mood: 'grin', look: [0.4, 0.2] } }, { x: -0.55, z: cz - 1.7 + 0.1 * d, f: { mood: 'smile', look: [0.5, 0] } }, { x: -1.5, z: cz - 0.7, f: { mood: 'smile' } }, { x: 1.56, z: cz + 3 - 2.4 * d, dir: -1 }, { x: -2.5, z: cz - 2.4, f: { mood: 'grin' } }],
    faces: [[wall.at(cz + 0.4), { mood: 'grin', look: [-0.6, 0], side: -1 }], [wall.at(cz - 1.3), { mood: 'proud', look: [-0.6, 0], side: -1 }]] });
  look(V(cx - 0.75, 1.25, cz + 2.5), V(cx + 0.35, 0.05, cz + 0.2), 40);
  sunAt(LB, V(cx, 0, cz)); paint(B, cam);
  tape('YOUR EXTRA LANE', W / 2, 300, { size: 80, scale: pop(t, T(14, 'extra') - 0.08), rot: -0.025 });
}
function s16b(t) {       // "A truck carried it there": pull up: four lanes into the city now, two out; the dotted route line along the wall
  const t0 = C.s16b, t1 = C.s17, u = ease(seg(t, t0, t1 + 0.3)), z0 = 2 + 1.2 * (t - C.s16a), v = 1.2 * (t - t0);
  const cs = []; [[-2.5, [-1.2, -3.6, -6.4, -9.5]], [-1.5, [0.2, -2.4, -5.1, -8.2]], [-0.55, [-1.0, -3.3, -6.0]], [0.45, [0.0, -2.8, -5.6, -8.8]]].forEach(([x, zs]) => zs.forEach((z, i) => cs.length < 15 && cs.push({ x, z: z0 + z + v * 0 , f: { mood: i % 2 ? 'smile' : 'grin' } })));
  cs.push({ x: 1.56, z: z0 - 1 - 2.4 * (t - t0), dir: -1 }, { x: 2.5, z: z0 - 6 - 2.4 * (t - t0), dir: -1 }, { x: 1.56, z: z0 - 9 - 2.4 * (t - t0), dir: -1 });
  bridge(t, { zt: null, xAll: X1, dawn: 0.0, cars: cs });
  look(vlerp(V(-0.45, 0.95, z0 + 2.7), V(0.0, 7.2, z0 + 7.2), u), vlerp(V(0.45, 0.3, z0 - 0.5), V(0.3, 0, z0 - 9), u), 40);
  sunAt(LB, V(0.5, 0, z0 - 4)); paint(B, cam);
  const pts = []; for (let z = z0 - 1; z > z0 - 40; z -= 0.3) { const p = PX(X1, 0.3, z); if (p[2] < 1) pts.push([p[0], p[1]]); } routeDots(pts, ease(seg(t, t0 + 0.15, t1 - 0.2)), { r: 9, gap: 30 });
}
function s17(t) { heroShot(t, C.s17, { sk: true }); endCard(t); }
function endCard(t) {    // fade to white, the route line closes into a circle, the stamp WHERE IT GOES alone, then NEXT
  const e = seg(t, LAST + 0.06, LAST + 0.32); if (e <= 0) return;
  ctx.save(); ctx.globalAlpha = clamp(e * 1.6); ctx.fillStyle = '#F4F6F8'; ctx.fillRect(0, 0, W, H); ctx.restore();
  const pts = []; for (let i = 0; i <= 50; i++) { const ang = -Math.PI / 2 + i / 50 * Math.PI * 2; pts.push([W / 2 + Math.cos(ang) * 330, 760 + Math.sin(ang) * 330]); }
  routeDots(pts, seg(t, LAST + 0.06, LAST + 0.45), { r: 11, gap: 40 });
  stamp('WHERE IT GOES', W / 2, 760, seg(t, LAST + 0.22, LAST + 0.5), { size: 92, rot: -0.08 });
  const n = eout(seg(t, LAST + 1.8, LAST + 2.1)); if (n > 0) {
    ctx.save(); ctx.globalAlpha = n; ctx.translate(0, (1 - n) * 60);
    tag('NEXT: AMBULANCE,', W / 2, 1200, { size: 54 }); tag('WRITTEN BACKWARDS', W / 2, 1312, { size: 54 });
    ctx.font = '900 34px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const label = 'TOMORROW · SUBSCRIBE', lw = ctx.measureText(label).width + 56;
    ctx.fillStyle = RED; ctx.beginPath(); ctx.roundRect(W / 2 - lw / 2, 1400, lw, 58, 29); ctx.fill(); ctx.fillStyle = '#FFFFFF'; ctx.fillText(label, W / 2, 1431); ctx.restore();
  }
}

// ---------------------------------------------------------------- timeline
const SHOTS = [[0, s01], [C.s02, s02], [C.s03, s03], [C.s04, s04], [C.s05, s05], [C.s06, s06], [C.s07a, s07a], [C.s07b, s07b], [C.s08, s08], [C.s09a, s09a], [C.s09b, s09b], [C.s10a, s10a], [C.s10b, s10b], [C.s11a, s11a], [C.s11b, s11b],
  [C.s12a, s12a], [C.s12b, s12b], [C.s13a, s13a], [C.s13b, s13b], [C.s14a, s14a], [C.s14b, s14b], [C.s15, s15], [C.s16a, s16a], [C.s16b, s16b], [C.s17, s17]];
const SOFT = new Set([C.s16b]);
export function frame(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  let k = 0; for (let i = 0; i < SHOTS.length; i++) if (t >= SHOTS[i][0]) k = i; SHOTS[k][1](t);
  let fl = 0; for (let i = 1; i < SHOTS.length; i++) { const c = SHOTS[i][0]; if (!SOFT.has(c) && t >= c && t < c + 0.1) fl = Math.max(fl, (1 - (t - c) / 0.1) * 0.2); }
  finish(t, { flash: t > LAST + 0.06 ? 0 : fl });
}
window.frame = frame; window.DUR = TM.dur; window.CUTS = C; window.ready = true;
