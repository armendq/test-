// Where It Goes 18 (3D): the runaway truck and the gravel escape lane (scenario WIG-C3), CONTEST PILOT film 2.
// Dramatized: the Where It Goes test crew (the inventor and the skeptic), the contest, the two lanes side by side and the speed readouts are invented. Facts in sources.md.
import { THREE, W, H, ctx, clamp, lerp, seg, ease, eout, ein, eback, V, vlerp, rnd, toon, mesh, box, cyl, sph, cone, lights, skyDome, project, setCaptions, finish, paint, camera, aim, canvasTex, GM } from './core.js';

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

// ---------------------------------------------------------------- the hero: a red truck with a face on its cab (no logo, no plate, no company name)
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
const ribTex = (c1, c2) => { const t = canvasTex(256, 64, (q, w, h) => { q.fillStyle = c1; q.fillRect(0, 0, w, h); q.fillStyle = c2; for (let x = 6; x < w; x += 32) q.fillRect(x, 0, 5, h); q.fillStyle = 'rgba(255,255,255,0.14)'; q.fillRect(0, 6, w, 6); q.fillStyle = 'rgba(0,0,0,0.25)'; q.fillRect(0, h - 8, w, 8); }); return t; };
class Truck {
  constructor(o = {}) {
    o = this.o = Object.assign({ kind: 'semi', base: RED, baseD: '#A51B21', col: 0xD7262E, colD: 0xB81F26, pale: 0xC22027 }, o);
    this.c = document.createElement('canvas'); this.c.width = 512; this.c.height = 512; this.cg = this.c.getContext('2d');
    this.tex = new THREE.CanvasTexture(this.c); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 8;
    const R = this.root = new THREE.Group(), B = this.body = new THREE.Group(); R.add(B);
    const side = toon(o.pale), roof = toon(0xF2F3F5), dark = toon(0x2B2F38), face = new THREE.MeshBasicMaterial({ map: this.tex });
    const cab = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 0.8), [side, side, roof, dark, face, side]); cab.position.set(0, 0.86, 0); cab.castShadow = cab.receiveShadow = true; B.add(cab);
    for (const sx of [-1, 1]) { box(0.02, 0.3, 0.4, toon(0x23272F), { p: [sx * 0.505, 1.04, 0.06], to: B, cast: false }); box(0.1, 0.24, 0.05, dark, { p: [sx * 0.62, 1.04, 0.37], to: B }); box(0.14, 0.03, 0.03, dark, { p: [sx * 0.55, 1.08, 0.37], to: B, cast: false }); cyl(0.045, 0.045, 0.62, toon(0xC9CED6), { p: [sx * 0.4, 1.5, -0.47], to: B }, 10); }
    box(1.04, 0.1, 0.12, dark, { p: [0, 0.39, 0.42], to: B });
    this.wheels = []; this.glows = [];
    const addW = (x, z, to, r = 0.25) => { const w = makeWheel(r, 0.2, o.kind === 'semi' ? 0xD7262E : 0); w.position.set(x, r, z); to.add(w); this.wheels.push(w); return w; };
    for (const sx of [-1, 1]) { const w = addW(sx * 0.47, 0.1, R); const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexN, transparent: true, depthWrite: false, opacity: 0 })); s.scale.set(0.8, 0.8, 1); s.position.set(sx * 0.5, 0.26, 0.3); s.renderOrder = 4; R.add(s); this.glows.push(s); this.hubs = (this.hubs ?? []).concat([w.userData.hub]); }
    if (o.kind === 'semi') {
      box(0.84, 0.14, 1.5, dark, { p: [0, 0.36, -0.7], to: B }); for (const sx of [-1, 1]) addW(sx * 0.47, -0.95, R);
      const Tr = this.trail = new THREE.Group(); Tr.position.set(0, 0, -0.62); R.add(Tr);
      const sT = new THREE.MeshToonMaterial({ map: ribTex(o.base, o.baseD), gradientMap: GM }); sT.map.wrapS = THREE.RepeatWrapping; sT.map.repeat.set(3, 1);
      const rear = new THREE.MeshToonMaterial({ gradientMap: GM, map: canvasTex(256, 300, (q, w, h) => { q.fillStyle = o.base; q.fillRect(0, 0, w, h); q.strokeStyle = o.baseD; q.lineWidth = 8; q.strokeRect(10, 10, w / 2 - 14, h - 60); q.strokeRect(w / 2 + 4, 10, w / 2 - 14, h - 60); q.fillStyle = '#C9CED6'; q.fillRect(w / 2 - 16, 130, 8, 60); q.fillRect(w / 2 + 8, 130, 8, 60); hazard(q, 0, h - 44, w, 44, 14); }) });
      const tb = new THREE.Mesh(new THREE.BoxGeometry(1.06, 1.25, 2.9), [sT, sT, roof, dark, toon(o.colD), rear]); tb.position.set(0, 0.5 + 0.625, -1.5); tb.castShadow = tb.receiveShadow = true; Tr.add(tb);
      box(0.8, 0.1, 2.5, dark, { p: [0, 0.45, -1.6], to: Tr }); for (const sx of [-1, 1]) for (const z of [-2.05, -2.6]) addW(sx * 0.47, z, Tr);
    } else if (o.kind === 'dump') {
      box(0.84, 0.14, 2.1, dark, { p: [0, 0.36, -0.95], to: B }); for (const sx of [-1, 1]) for (const z of [-1.05, -1.6]) addW(sx * 0.47, z, R);
      const bed = new THREE.Group(); bed.position.set(0, 0.46, -1.2); B.add(bed); const bm = toon(0xB9C0C9);
      box(1.04, 0.08, 1.7, bm, { p: [0, 0.04, 0], to: bed }); for (const sx of [-1, 1]) box(0.06, 0.55, 1.7, bm, { p: [sx * 0.49, 0.32, 0], to: bed }); box(1.04, 0.72, 0.06, bm, { p: [0, 0.4, 0.82], to: bed }); box(1.04, 0.5, 0.06, toon(0xA7AFBA), { p: [0, 0.3, -0.84], r: [0.25, 0, 0], to: bed });
      box(1.04, 0.06, 0.5, bm, { p: [0, 0.78, 1.05], to: bed });
    } else {
      box(0.84, 0.14, 1.9, dark, { p: [0, 0.36, -0.85], to: B }); for (const sx of [-1, 1]) addW(sx * 0.47, -1.25, R);
      box(0.98, 0.12, 1.4, toon(0xB9C0C9), { p: [0, 0.5, -1.15], to: B }); box(0.12, 0.12, 1.5, toon(0x59626F), { p: [0, 1.0, -1.35], r: [0.62, 0, 0], to: B }); box(0.5, 0.5, 0.3, toon(0x7E8796), { p: [0, 0.8, -0.62], to: B });
      this.drum = cyl(0.16, 0.16, 0.5, toon(0x2B2F38), { p: [0, 0.74, -0.95], r: [0, 0, Math.PI / 2], to: B }, 12); cyl(0.07, 0.07, 0.1, toon(0xFFD23F), { p: [0, 1.41, 0.05], to: B }, 10);
    }
    this.key = ''; this.draw({});
  }
  draw(s) { const k = JSON.stringify(s); if (k === this.key) return; this.key = k; drawTruckFront(this.cg, s, this.o); this.tex.needsUpdate = true; }
  spin(a) { this.wheels.forEach(w => (w.rotation.x = a)); }
  glow(k) { this.glows.forEach(g => { g.material.opacity = clamp(k); g.visible = k > 0.01; }); this.hubs.forEach(h => h.material.color.set(k > 0.3 ? 0xFF6A2A : 0xC9CED6)); }
  facePos(dy = 0, dz = 0.4) { this.root.updateMatrixWorld(true); return this.root.localToWorld(V(0, 0.86 + dy, dz)); }
  wheelPos(sx = 1, dy = 0) { this.root.updateMatrixWorld(true); return this.root.localToWorld(V(sx * 0.5, 0.25 + dy, 0.12)); }
  reset() { this.root.position.set(0, 0, 0); this.root.rotation.set(0, 0, 0); this.root.scale.setScalar(1); this.body.position.set(0, 0, 0); this.body.rotation.set(0, 0, 0); if (this.trail) this.trail.rotation.set(0, 0, 0); this.glow(0); this.root.visible = true; }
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
const inv = new Crew({ woman: true, hair: '#6B3F22', skin: '#F0C29C', h: 0.9 });
const skp = new Crew({ hair: '#2E2420', skin: '#E7B48D', stache: true, h: 0.95 });
const hero = new Truck({});
const GREY = { base: '#AEB5BF', baseD: '#7E8796', col: 0xAEB5BF, colD: 0x8A929E, pale: 0xA7AFBA };
const tow = new Truck(Object.assign({ kind: 'tow' }, GREY));
const dumpA = new Truck(Object.assign({ kind: 'dump' }, GREY)), dumpB = new Truck(Object.assign({ kind: 'dump' }, GREY));

// ---------------------------------------------------------------- loose stones: instanced round and angular gravel
const roundGeo = new THREE.SphereGeometry(1, 8, 6), angGeo = new THREE.IcosahedronGeometry(1, 0), DUM = new THREE.Object3D();
const PAL = [0xF2F3F5, 0xE1E5EA, 0xD0D5DC, 0xBFC5CD, 0xAEB5BF, 0xE9ECF0, 0xD9DDE3];
class Inst {
  constructor(n, geo, seed = 1, pal = PAL) { const m = this.m = new THREE.InstancedMesh(geo, toon(0xffffff), n); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; this.n = n; this.k = 0; const r = rnd(seed), c = new THREE.Color(); for (let i = 0; i < n; i++) m.setColorAt(i, c.set(pal[Math.floor(r() * pal.length)])); m.instanceColor.needsUpdate = true; m.count = 0; }
  begin() { this.k = 0; return this; }
  put(x, y, z, s, rx = 0, ry = 0, rz = 0, fy = 1) { if (this.k >= this.n || s <= 0) return; DUM.position.set(x, y, z); DUM.rotation.set(rx, ry, rz); DUM.scale.set(s, s * fy, s); DUM.updateMatrix(); this.m.setMatrixAt(this.k++, DUM.matrix); }
  end() { this.m.count = this.k; this.m.instanceMatrix.needsUpdate = true; }
}
const SPRAY = new Inst(260, roundGeo, 5), PILE = new Inst(700, roundGeo, 7), ANG = new Inst(900, angGeo, 9);
const puffs = []; for (let i = 0; i < 30; i++) puffs.push(sph(0.2, new THREE.MeshToonMaterial({ color: 0xF4F5F7, gradientMap: GM, transparent: true, opacity: 0.8, depthWrite: false }), { cast: false, recv: false }, 10));
function smoke(scene, t, srcs, o = {}) {       // soft white puffs trailing from points (brake smoke, dust)
  const n = o.n ?? 7, d = o.drift ?? V(0, 1.0, -0.6); let k = 0;
  srcs.forEach((p, jx) => { for (let i = 0; i < n && k < puffs.length; i++, k++) { const u = ((t * (o.rate ?? 1.1) + i / n + jx * 0.31) % 1), b = puffs[k]; if (b.parent !== scene) scene.add(b); b.visible = true;
    b.position.set(p.x + d.x * u + (o.spread ?? 0) * (jx % 2 ? 1 : -1) * u + 0.12 * Math.sin(i * 2.3 + jx), p.y + d.y * u, p.z + d.z * u + 0.1 * Math.cos(i * 1.7)); b.scale.setScalar((o.s ?? 1) * (0.5 + 2.0 * u)); b.material.opacity = (o.a ?? 0.92) * (1 - u * u) * Math.min(1, u * 8); b.material.color.set(o.color ?? 0xAEB5BF); } });
  for (; k < puffs.length; k++) puffs[k].visible = false;
}
const noSmoke = () => puffs.forEach(p => (p.visible = false));
const SKY = [[0, '#86BCEB'], [0.44, '#D9EBF8'], [0.5, '#F2F6FA'], [1, '#F2F6FA']];
function peaks(scene, list) { list.forEach(([x, z, r, h, c]) => { cone(r, h, toon(c ?? 0xE4E8EE), { p: [x, h / 2 - 0.5, z], r: [0, x * 0.37, 0], to: scene, cast: false }, 5); cone(r * 0.42, h * 0.36, toon(0xFFFFFF), { p: [x, h * 0.82 - 0.5 + 0.02, z], r: [0, x * 0.37, 0], to: scene, cast: false }, 5); }); }
const use = (scene, ...o) => o.forEach(x => { if (x.parent !== scene) scene.add(x); x.visible = true; });
const hide = (...o) => o.forEach(x => (x.visible = false));
const asphaltTex = (c, dash) => { const t = canvasTex(256, 512, (q, w, h) => { q.fillStyle = c; q.fillRect(0, 0, w, h); const r = rnd(3); for (let i = 0; i < 500; i++) { q.fillStyle = `rgba(${r() < 0.5 ? '255,255,255' : '40,46,58'},${0.05 + r() * 0.06})`; q.fillRect(r() * w, r() * h, 3, 3); } q.fillStyle = '#F4F5F7'; q.fillRect(10, 0, 8, h); q.fillRect(w - 18, 0, 8, h); if (dash) q.fillRect(w / 2 - 5, 40, 10, 180); }); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };

// ---------------------------------------------------------------- the wheelbarrow (3D)
const barrow = new THREE.Group(); { const tray = new THREE.Group(); barrow.add(tray); barrow.userData.tray = tray;
  const tm = toon(0x7E8796); box(0.62, 0.05, 0.42, tm, { p: [0, 0.3, 0], to: tray }); for (const sz of [-1, 1]) box(0.62, 0.24, 0.04, tm, { p: [0, 0.42, sz * 0.21], r: [sz * -0.22, 0, 0], to: tray });
  box(0.04, 0.26, 0.42, tm, { p: [0.33, 0.42, 0], r: [0, 0, -0.4], to: tray }); box(0.04, 0.24, 0.42, tm, { p: [-0.31, 0.42, 0], r: [0, 0, 0.2], to: tray });
  for (const sz of [-1, 1]) { box(0.75, 0.04, 0.04, toon(0xC9A26B), { p: [-0.5, 0.36, sz * 0.2], r: [0, 0, -0.12], to: tray }); box(0.04, 0.3, 0.04, toon(0x59626F), { p: [-0.22, 0.14, sz * 0.18], to: tray }); }
  const hz = mesh(new THREE.BoxGeometry(0.64, 0.05, 0.02), new THREE.MeshToonMaterial({ map: canvasTex(256, 20, (q, w, h) => hazard(q, 0, 0, w, h, 10)), gradientMap: GM }), { p: [0, 0.53, 0.235], to: tray });
  const wh = makeWheel(0.15, 0.08); wh.rotation.y = Math.PI / 2; wh.position.set(0.42, 0.15, 0); barrow.add(wh); barrow.userData.load = new Inst(40, roundGeo, 12); tray.add(barrow.userData.load.m); }
function setBarrow(tip, load = 1) {             // tip in radians (the tray rotates over its wheel), load 0..1
  const tr = barrow.userData.tray; tr.position.set(0.42, 0.15, 0); tr.rotation.set(0, 0, -tip);
  tr.children.forEach(c => { if (c.userData.o0 === undefined) c.userData.o0 = c.position.clone(); c.position.copy(c.userData.o0).add(V(-0.42, -0.15, 0)); });
  const L = barrow.userData.load.begin(), r = rnd(4), n = Math.round(40 * load); for (let i = 0; i < n; i++) L.put((r() - 0.5) * 0.5, 0.36 + r() * 0.14 + (0.25 - Math.abs((i % 8) / 8 - 0.5)) * 0.25, (r() - 0.5) * 0.3, 0.05 + r() * 0.035, 0, 0, 0, 0.8); L.end();
}

// ---------------------------------------------------------------- the counter board (one canvas, shown on the boards of three sets)
const BC = document.createElement('canvas'); BC.width = 1100; BC.height = 400; const bgc = BC.getContext('2d');
const boardTex = new THREE.CanvasTexture(BC); boardTex.colorSpace = THREE.SRGBColorSpace; boardTex.anisotropy = 8; let boardKey = '';
function drawBoard(st) {
  const k = JSON.stringify(st); if (k === boardKey) return; boardKey = k; const g = bgc, w = 1100, h = 400;
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, w, h); g.strokeStyle = INK; g.lineWidth = 20; g.strokeRect(10, 10, w - 20, h - 20); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineCap = g.lineJoin = 'round';
  const tick = (x, y, s) => { g.strokeStyle = GRN; g.lineWidth = s * 0.2; g.beginPath(); g.moveTo(x - s * 0.34, y); g.lineTo(x - s * 0.08, y + s * 0.28); g.lineTo(x + s * 0.4, y - s * 0.32); g.stroke(); };
  const cross = (x, y, s) => { g.strokeStyle = RED; g.lineWidth = s * 0.2; g.beginPath(); g.moveTo(x - s * 0.3, y - s * 0.3); g.lineTo(x + s * 0.3, y + s * 0.3); g.moveTo(x + s * 0.3, y - s * 0.3); g.lineTo(x - s * 0.3, y + s * 0.3); g.stroke(); };
  if (st.mode === 'result') {
    [['SMOOTH RAMP: ROLLED BACK', false], ['GRAVEL BED: STOPPED', true]].forEach(([tx, ok], i) => { if (i >= (st.n ?? 2)) return; const y = 124 + i * 152; g.font = '900 58px Inter'; g.textAlign = 'left'; g.fillStyle = ok ? '#111' : '#4A5260'; g.fillText(tx, 46, y + 4); (ok ? tick : cross)(1018, y, 76); });
    g.fillStyle = '#C9CED6'; g.fillRect(40, 196, w - 80, 6);
  } else if (st.mode === 'penn') {
    g.fillStyle = RED; g.fillRect(20, 20, w - 40, 96); g.fillStyle = '#fff'; g.font = '900 60px Inter'; g.fillText('ROUND RIVER GRAVEL', w / 2, 72);
    [['SINKS DEEPER,', 0], ['SLOWS HARDER', 1]].forEach(([tx, i]) => { if (i >= (st.n ?? 2)) return; g.font = '900 92px Inter'; g.fillStyle = '#111'; g.textAlign = 'left'; g.fillText(tx, 70, 190 + i * 124); tick(980, 186 + i * 124, 100); });
  } else {
    const y0 = st.title ? 104 : 0;
    if (st.title) { g.fillStyle = INK; g.font = '900 64px Inter'; g.fillText(st.title, w / 2, 66); g.fillStyle = RED; g.fillRect(40, 104, w - 80, 8); }
    g.fillStyle = '#C9CED6'; g.fillRect(w / 2 - 4, y0 + 30, 8, h - y0 - 60);
    [[-1, st.hL, st.vL], [1, st.hR, st.vR]].forEach(([sx, hd, v]) => { const x = w / 2 + sx * w / 4;
      g.fillStyle = '#4A5260'; g.font = '900 52px Inter'; g.fillText(hd ?? '', x, y0 + 72);
      const cy = y0 + (h - y0) / 2 + 40;
      if (v === 'x') cross(x, cy, 150); else if (v === '--') { g.fillStyle = '#C9CED6'; g.fillRect(x - 90, cy - 9, 70, 18); g.fillRect(x + 20, cy - 9, 70, 18); }
      else if (v !== undefined) { g.fillStyle = sx > 0 && st.title ? RED : '#111'; g.font = `900 ${st.big ?? 190}px Inter`; const tw = g.measureText(v).width; g.fillText(v, x - (st.unit ? 60 : 0), cy); if (st.unit) { g.font = '900 52px Inter'; g.fillStyle = '#4A5260'; g.textAlign = 'left'; g.fillText(st.unit, x - 60 + tw / 2 + 14, cy + 46); g.textAlign = 'center'; } } });
  }
  boardTex.needsUpdate = true;
}
function makeBoard(scene, x, y, z, s = 1, posts = 2.45) {
  const b = new THREE.Group(); b.position.set(x, 0, z); scene.add(b);
  for (const sx of [-1, 1]) cyl(0.07 * s, 0.07 * s, y + 0.8 * s, toon(0x6B7280), { p: [sx * posts * s, (y + 0.8 * s) / 2, -0.02], to: b }, 12);
  box(4.56 * s, 1.72 * s, 0.1, toon(0x7E8796), { p: [0, y, -0.06], to: b }); mesh(new THREE.PlaneGeometry(4.4 * s, 1.6 * s), new THREE.MeshBasicMaterial({ map: boardTex }), { p: [0, y, 0], to: b, cast: false }); return b;
}

// ================================================================ scene A: the test site, two escape lanes side by side under the counter board
const A = new THREE.Scene(); A.fog = new THREE.Fog(0xEEF3F8, 45, 190); skyDome(A, SKY, 300);
lights(A, { pos: [7, 13, 9], span: 13, sunI: 2.2, hemi: 1.25 });
mesh(new THREE.PlaneGeometry(600, 600), toon(0xEEF0F3), { r: [-Math.PI / 2, 0, 0], p: [0, -0.003, 0], to: A, cast: false });
const ZE = -6, ZR = 1.5, RH = 1.7, SX = -1.45, GX = 1.45, LW = 1.3, SLOPE = Math.atan(RH / (ZR - ZE)), ZP = ZR + 1.5;
const rampY = (z) => RH * clamp((z - ZE) / (ZR - ZE));
const STX = SX - LW / 2 - 0.47, STZ = ZR + 0.9;
{ const sh = new THREE.Shape(); sh.moveTo(-ZE, 0); sh.lineTo(-ZR, RH); sh.lineTo(-ZP, RH); sh.lineTo(-ZP, 0); sh.closePath();
  const ramp = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: LW, bevelEnabled: false }), [toon(0xD5D9DF), toon(0xAEB5BF)]); ramp.rotation.y = Math.PI / 2; ramp.position.set(SX - LW / 2, 0, 0); ramp.castShadow = ramp.receiveShadow = true; A.add(ramp);
  const L = Math.hypot(ZR - ZE, RH), hzT = canvasTex(512, 24, (q, w, h) => hazard(q, 0, 0, w, h, 12)); hzT.wrapS = THREE.RepeatWrapping; hzT.repeat.set(7, 1); const hzM = new THREE.MeshToonMaterial({ map: hzT, gradientMap: GM });
  for (const sx of [-1, 1]) { box(0.07, 0.012, L, toon(0xFFFFFF), { p: [SX + sx * (LW / 2 - 0.09), RH / 2 + 0.008, (ZE + ZR) / 2], r: [-SLOPE, 0, 0], to: A, cast: false });
    mesh(new THREE.BoxGeometry(0.03, 0.2, L), hzM, { p: [SX + sx * (LW / 2 + 0.012), RH / 2 - 0.11, (ZE + ZR) / 2], r: [-SLOPE, 0, 0], to: A, cast: false });
    mesh(new THREE.BoxGeometry(0.03, 0.2, ZP - ZR), hzM, { p: [SX + sx * (LW / 2 + 0.012), RH - 0.11, (ZR + ZP) / 2], to: A, cast: false }); }
  box(LW + 0.04, RH, 0.04, toon(0xD5D9DF), { p: [SX, RH / 2, ZP + 0.02], to: A }); mesh(new THREE.BoxGeometry(LW + 0.06, 0.2, 0.03), hzM, { p: [SX, RH - 0.11, ZP + 0.045], to: A, cast: false });
  box(0.9, RH, 1.7, toon(0xF7F8FA), { p: [STX, RH / 2, STZ], to: A }); const hz2 = hzT.clone(); hz2.repeat.set(1.4, 1); mesh(new THREE.BoxGeometry(0.92, 0.16, 1.72), new THREE.MeshToonMaterial({ map: hz2, gradientMap: GM }), { p: [STX, RH - 0.09, STZ], to: A, cast: false }); box(0.84, 0.02, 1.64, toon(0xF7F8FA), { p: [STX, RH + 0.001, STZ], to: A, cast: false });      // the judge's stand beside the top of the ramp
}
box(LW, 0.06, ZR - ZE, toon(0x8F98A5), { p: [GX, 0, (ZE + ZR) / 2], to: A });
for (const sx of [-1, 1]) box(0.07, 0.09, ZR - ZE + 0.07, toon(0xFFFFFF), { p: [GX + sx * (LW / 2 + 0.035), 0.045, (ZE + ZR) / 2], to: A });
box(LW + 0.14, 0.09, 0.07, toon(0xFFFFFF), { p: [GX, 0.045, ZR + 0.035], to: A });
box(LW + 0.5, 0.03, 5.2, toon(0xB9C0CA), { p: [GX, 0, ZR + 2.7], to: A });
box(5.4, 0.03, 4.4, toon(0xA7AFBA), { p: [0, 0, ZE - 2.2], to: A });
{ const tx = asphaltTex('#9AA3AD', true); tx.repeat.set(1, 14); mesh(new THREE.BoxGeometry(2.6, 0.04, 70), new THREE.MeshToonMaterial({ map: tx, gradientMap: GM }), { p: [0, 35 * Math.sin(0.2) - 0.01, ZE - 4.3 - 35 * Math.cos(0.2)], r: [0.2, 0, 0], to: A });
  box(60, 0.5, 70, toon(0xF4F5F7), { p: [0, 35 * Math.sin(0.2) - 0.3, ZE - 4.3 - 35 * Math.cos(0.2) - 0.1], r: [0.2, 0, 0], to: A, cast: false }); }
peaks(A, [[-22, -62, 15, 24], [15, -80, 22, 34, 0xDDE2E9], [38, -58, 14, 20], [-44, -80, 20, 30, 0xDDE2E9], [-6, -120, 34, 50, 0xD5DBE3], [60, -100, 26, 36, 0xD5DBE3], [-70, -60, 18, 22]]);
const roadPos = (d, x = 0) => V(x, d * Math.sin(0.2), ZE - 4.3 - d * Math.cos(0.2));
const gantry = makeBoard(A, 0, 3.12, ZE - 0.3);
const BED = new Inst(3200, roundGeo, 21), BOW = new Inst(150, roundGeo, 23); A.add(BED.m); A.add(BOW.m);
const bedRest = (() => { const r = rnd(88), a = []; for (let i = 0; i < 3200; i++) { const s = 0.034 + r() * 0.028; a.push([GX + (r() - 0.5) * (LW - 0.08), 0.035 + s * 0.4, ZE + r() * (ZR - ZE), s, r() * 6]); } return a; })();
const rutStrip = []; for (const sx of [-1, 1]) rutStrip.push(box(0.26, 0.01, 1, toon(0x7E8796), { p: [GX + sx * 0.47, 0.034, 0], to: A, cast: false }));
function bedUpdate(front = -99, sink = 0, o = {}) {           // the gravel surface: ruts behind the wheels, a bow wave ahead of the bumper
  const rut0 = ZE - 0.1, wave = (o.wave ?? 1) * sink / 0.2; BED.begin();
  for (const [x, y, z, s, a] of bedRest) { const dx = Math.abs(Math.abs(x - GX) - 0.47), d = z - front;
    if (front > -90 && z > rut0 && d < 0.05 && dx < 0.15) continue;
    let yy = y, xx = x; if (front > -90 && d < 0.05 && z > rut0 && dx < 0.3) { yy += 0.05 * sink / 0.2; }
    if (front > -90 && d > -0.1 && d < 1.3) yy += wave * 0.2 * Math.exp(-Math.pow((d - 0.3) / 0.42, 2)) * Math.exp(-Math.pow((x - GX) / 0.6, 2));
    BED.put(xx, yy, z, s, 0, a, 0, 0.72); }
  BED.end();
  rutStrip.forEach(r => { const len = Math.max(0.01, Math.min(front, ZR) - rut0); r.visible = front > -90; r.scale.z = len; r.position.z = rut0 + len / 2; });
  const r = rnd(41), n = Math.round(150 * clamp(wave)); BOW.begin();
  for (let i = 0; i < n; i++) { const u = r(), ang = (r() - 0.5) * 2.6, rad = 0.1 + r() * 0.55, s = 0.05 + r() * 0.045; BOW.put(GX + Math.sin(ang) * rad * 1.05, 0.05 + (1 - rad / 0.65) * 0.34 * wave * (0.5 + 0.5 * u), front + 0.1 + Math.cos(ang) * rad * 0.75, s, 0, r() * 6, 0, 0.75); }
  BOW.end();
}
function sprayStones(tt, o = {}) {                            // stones thrown by the front wheels during the gravel run, at run time tt
  const r = rnd(301), N = o.n ?? 200; SPRAY.begin();
  for (let i = 0; i < N; i++) { const tb = G0 + r() * (G1 - G0 - 0.15), side = r() < 0.5 ? -1 : 1, vx = side * (0.5 + r() * 1.7), vy = 1.4 + r() * 2.2, vz = 0.4 + r() * 1.6, s = 0.04 + r() * 0.04, a = tt - tb;
    if (a < 0 || a > 1.1) continue; const g = gravelRun(tb), k = Math.pow(g.sp, 0.7) * (o.pow ?? 1), y = 0.1 + vy * k * a - 4.2 * a * a; if (y < 0.03 || k < 0.08) continue;
    SPRAY.put(GX + side * 0.5 + vx * k * a, y, g.z + 0.25 + vz * k * a, s, a * 9, a * 7, 0); }
  SPRAY.end();
}
// the two runs (film time in, truck state out)
const S0 = T(6, 'first') + 0.44, S1 = T(6, 'stop') + 0.03, SZ0 = ZE - 0.45, SZ1 = 1.0, RB0 = T(7, 'rolls') - 0.04;
function rampRun(tt) {
  if (tt < S0) return { z: SZ0 - (S0 - tt) * 6.9 };
  if (tt < RB0) return { z: lerp(SZ0, SZ1, 1 - Math.pow(1 - seg(tt, S0, S1), 2)) };
  return { z: SZ1 - 0.5 * 4.6 * Math.pow(tt - RB0, 2), back: true };
}
function placeOnRamp(z, x = SX) { const yF = rampY(z + 0.1), yR = rampY(z - 0.95), p = Math.atan2(yF - yR, 1.05); hero.root.position.set(x, lerp(yR, yF, 0.9), z); hero.root.rotation.set(-p, 0, 0); hero.spin(z * 4); }
const G0 = T(8, 'wheels') - 0.22, G1 = T(8, 'stones') + 0.92, GZ0 = ZE - 0.45, GZ1 = -1.6;
function gravelRun(tt) {
  if (tt < G0) return { z: GZ0 - (G0 - tt) * 4.85, sink: 0, sp: 1, u: 0 };
  const u = seg(tt, G0, G1), z = lerp(GZ0, GZ1, 1 - Math.pow(1 - u, 2.2)); return { z, sink: 0.2 * ease(clamp((z - GZ0) / 1.9)), sp: Math.pow(1 - u, 1.2), u };
}
function placeInBed(tt, o = {}) { const g = gravelRun(tt); hero.root.position.set(GX, -g.sink, g.z); hero.root.rotation.set(0.03 * g.sp * g.sink / 0.2, 0, 0); hero.spin(g.z * 4); bedUpdate(g.z + 0.5, g.sink); if (o.spray !== false) sprayStones(tt, o); return g; }
const speedL = (t) => (t < S0 + 0.85 ? 90 : t < T(6, 'truck') - 0.08 ? 60 : t < S1 ? 30 : 0);
const speedR = (t) => (t < G0 + 0.3 ? 90 : t < T(8, 'sink') + 0.35 ? 60 : t < G1 ? 30 : 0);
function boardAt(t) {
  if (t < C.s09a) return { hL: 'SMOOTH RAMP', hR: 'GRAVEL BED', vL: '--', vR: '--', unit: 'MPH' };
  if (t < RB0) return { hL: 'SMOOTH RAMP', hR: 'GRAVEL BED', vL: String(speedL(t)), vR: '--', unit: 'MPH' };
  if (t < C.s13a) return { hL: 'SMOOTH RAMP', hR: 'GRAVEL BED', vL: 'x', vR: '--', unit: 'MPH' };
  if (t < C.s15b) return { hL: 'SMOOTH RAMP', hR: 'GRAVEL BED', vL: 'x', vR: String(speedR(t)), unit: 'MPH' };
  return { mode: 'result', n: t < T(9, 'stays') - 0.1 ? 1 : 2 };
}
function speedTape(t, v, tChange, y = 250, chipY = 1452) { tape(`${v} MPH`, W / 2, y, { size: 112, scale: 0.86 + 0.14 * pop(t, tChange, 0.18), rot: -0.025 }); illustrative(1, chipY); }
function noBrakes(t, o = {}) { const [x, y] = project(hero.facePos(o.dy ?? 0.72, 0.3), cam); tag('NO BRAKES', clamp(x + (o.dx ?? 0), 190, W - 190), Math.max(o.minY ?? 70, y) + 4 * Math.sin(t * 30), { bg: RED, color: '#FFFFFF', rule: '#111', size: o.size ?? 54, rot: -0.05 + 0.02 * Math.sin(t * 23), scale: o.scale ?? 1 }); }
function arena(t, o = {}) {
  use(A, hero.root, inv.mesh, skp.mesh, SPRAY.m); hero.reset(); hide(inv.mesh, skp.mesh); [inv, skp].forEach(c => { c.mesh.scale.setScalar(1); c.mesh.rotation.set(0, 0, 0); });
  tow.root.visible = false; gantry.position.x = 0; gantry.visible = true; noSmoke(); SPRAY.begin().end(); if (!o.keepBed) bedUpdate(); drawBoard(o.board ?? boardAt(t));
}
const put = (c, x, y, z, s = 1) => { c.mesh.visible = true; c.mesh.position.set(x, y, z); c.mesh.scale.setScalar(s); };

// ================================================================ shots
const C = { s02: T(1, 'mountain') + 0.06, s03: T(2, 'a') - 0.07, s04: T(2, 'if') - 0.02, s05: T(3, 'gravel') - 0.16, s06: T(4, 'the') - 0.19, s07a: T(4, 'a') - 0.05, s07b: T(4, 'and') - 0.06, s08: T(5, 'so') - 0.14,
  s09a: T(6, 'smooth') - 0.1, s09b: T(6, 'the') - 0.12, s10: T(6, 'stop') + 0.28, s11: T(7, 'rolls') - 0.19, s12: T(7, 'all') - 0.08, s13a: T(8, 'now') - 0.1, s13b: T(8, 'wheels') - 0.12, s14: T(8, 'and'), s15a: T(9, 'it') - 0.16, s15b: T(9, 'and') - 0.06,
  s16a: T(10, 'the') - 0.13, s16b: T(10, 'crushed') - 0.18, s17: T(11, 'round') - 0.11, s17b: T(11, 'it') - 0.09, s18a: T(12, 'in') - 0.13, s18b: T(12, 'slowed') - 0.08, s19a: T(13, 'engineers') - 0.16, s19b: T(13, 'rolling') + 0.06, s19c: T(13, 'times') + 0.3,
  s20a: T(14, 'getting') - 0.1, s20b: T(14, 'stuck') - 0.17, s21a: T(15, 'the') - 0.13, s21b: T(15, 'californias') - 0.1, s21c: T(15, 'would') - 0.14 };
function s06(t) {        // line 4: wide, the two escape lanes under the counter board, the crew between them, the truck still coming far up the road
  const t0 = C.s06, t1 = C.s07a; arena(t);
  hero.root.position.copy(roadPos(lerp(10, 7, seg(t, t0, t1)))); hero.root.rotation.set(0.2, 0, 0); hero.root.scale.setScalar(1.5); hero.glow(1); hero.draw({ mood: 'alarm', sweat: 2 }); hero.spin(t * 20);
  put(skp, -0.42, 0, -0.7, 1.7); put(inv, 0.44, 0, -0.5, 1.7);
  mv(t, t0, t1, V(0.55, 7.3, 9.4), V(0.5, 7.0, 9.0), V(0, 0.95, -2.5), V(0, 0.9, -2.5), 46);
  skp.draw(t, { armL: 2.1, armR: 0.3, pR: 'clip', mouth: 'smug', look: [-0.7, 0.1], bL: 0.5, bR: 0.9, blink: blinkAt(t, 0.6) }); skp.face(cam);
  inv.draw(t, { armL: 0.3, armR: 2.1, mouth: 'grin', look: [0.7, 0.1], bL: 0.6, bR: 0.6, blink: blinkAt(t, 0.2) }); inv.face(cam);
  smoke(A, t, [hero.wheelPos(-1), hero.wheelPos(1)], { n: 5, drift: V(0, 1.6, -2.2), s: 1.6 });
  paint(A, cam);
  const [lx, ly] = project(V(SX, rampY(-2.5), -2.5), cam), [rx, ry] = project(V(GX, 0.1, -2.5), cam);
  tag('SMOOTH RAMP', clamp(lx, 220, 520), ly, { scale: pop(t, T(4, 'crew') - 0.05), size: 44, rule: '#9AA3AD' });
  tag('GRAVEL BED', clamp(rx, 560, 860), ry, { scale: pop(t, T(4, 'builds') - 0.02), size: 44 });
  dramatized();
}
function s07a(t) {       // "a smooth uphill lane": the skeptic sweeps his ramp spotless
  const t0 = C.s07a, t1 = C.s07b; arena(t); hero.root.visible = false;
  const z = -0.6, sw = Math.sin(t * 9); put(skp, SX + 0.1, rampY(z), z, 1);
  mv(t, t0, t1, V(SX + 1.35, rampY(z) + 1.75, z + 3.3), V(SX + 1.25, rampY(z) + 1.7, z + 3.05), V(SX - 0.05, rampY(z) + 0.3, z), V(SX - 0.05, rampY(z) + 0.3, z), 40);
  skp.draw(t, { armL: 0.5 + 0.25 * sw, armR: 0.9 + 0.3 * sw, pR: 'broom', toolA: 0.5 + 0.3 * sw, mouth: 'smug', look: [0.5, 0.7], bL: 0.7, bR: 0.9, blink: blinkAt(t, 0.6), lean: 0.05 * sw }); skp.face(cam);
  paint(A, cam);
  for (let i = 0; i < 5; i++) { const [x, y] = project(V(SX - 0.4 + i * 0.22, rampY(z + 0.9 - i * 0.5) + 0.03, z + 0.9 - i * 0.5), cam), k = Math.abs(Math.sin(t * 4 + i * 1.3)); ctx.save(); ctx.translate(x, y); ctx.fillStyle = '#FFFFFF'; ctx.globalAlpha = k; ctx.beginPath(); for (let j = 0; j < 8; j++) { const a = j * Math.PI / 4, r = j % 2 ? 6 : 26 * k; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.fill(); ctx.restore(); }
  tag('SMOOTH RAMP', W / 2, 300, { scale: pop(t, T(4, 'smooth') - 0.05), size: 58, rule: '#9AA3AD' });
  dramatized();
}
function s07b(t) {       // "and a bed of deep gravel": the inventor rakes her gravel flat
  const t0 = C.s07b, t1 = C.s08; arena(t); hero.root.visible = false;
  const z = -0.6, sw = Math.sin(t * 8); put(inv, GX - 0.1, 0.08, z, 1);
  mv(t, t0, t1, V(-0.55, 1.25, 2.9), V(-0.4, 1.2, 2.65), V(GX - 0.15, 0.3, z), V(GX - 0.15, 0.3, z), 40);
  inv.draw(t, { armL: 0.8 + 0.3 * sw, armR: 0.5 + 0.2 * sw, pL: 'rake', toolA: 0.55 + 0.3 * sw, mouth: 'grin', look: [-0.5, 0.7], bL: 0.6, bR: 0.6, blink: blinkAt(t, 0.2), lean: -0.05 * sw }); inv.face(cam);
  const r = rnd(9); SPRAY.begin(); for (let i = 0; i < 26; i++) { const a = ((t * 1.6 + r()) % 1), x = GX - 0.55 - r() * 0.2 + (r() - 0.5) * 0.2, vz = (r() - 0.5) * 1.2; SPRAY.put(x - a * 0.35, 0.1 + 1.3 * a - 2.6 * a * a, z + 0.35 + vz * a, 0.05 + r() * 0.03, a * 8, a * 5, 0); } SPRAY.end();
  paint(A, cam);
  tag('GRAVEL BED', W / 2, 300, { scale: pop(t, T(4, 'bed') - 0.05), size: 58 });
  dramatized();
}
function s08(t) {        // line 5, the question: the skeptic shrugs at us, the inventor smirks
  const t0 = C.s08, t1 = C.s09a; arena(t);
  hero.root.position.copy(roadPos(lerp(9, 4.5, seg(t, t0, t1)))); hero.root.rotation.set(0.2, 0, 0); hero.root.scale.setScalar(1.2); hero.glow(1); hero.draw({ mood: 'alarm', sweat: 3 }); hero.spin(t * 20);
  put(skp, -0.36, 0, 4.3, 1); put(inv, 0.34, 0, 4.05, 1);
  mv(t, t0, t1, V(0.0, 1.0, 7.7), V(0.0, 0.98, 7.3), V(0.0, 0.52, 4.2), V(0.0, 0.5, 4.2), 38);
  const shrug = t > T(5, 'ruin') - 0.1, late = t > T(5, 'on') - 0.05;
  skp.draw(t, { armL: shrug ? 2.1 : 0.3, armR: shrug ? 2.1 : 0.4, pR: shrug ? undefined : 'clip', mouth: shrug ? 'flat' : 'o', bL: shrug ? 1.4 : 0.4, bR: shrug ? 1.4 : 0.9, look: [0, 0.1], blink: blinkAt(t, 0.9) }); skp.face(cam);
  inv.draw(t, { armL: 0.3, armR: late ? 2.5 : 0.3, pR: late ? 'thumb' : undefined, mouth: late ? 'grin' : 'smug', look: late ? [0, 0] : [-0.7, 0], bL: 0.3, bR: 0.9, blink: blinkAt(t, 0.2) }); inv.face(cam);
  smoke(A, t, [hero.wheelPos(-1), hero.wheelPos(1)], { n: 5, drift: V(0, 1.6, -2.2), s: 1.5 });
  paint(A, cam);
  tape('WHY RUIN A ROAD?', W / 2, 300, { size: 84, scale: pop(t, T(5, 'why') - 0.1), rot: -0.025 });
  dramatized(1 - seg(t, T(5, 'purpose') + 0.7, T(5, 'purpose') + 0.95));
}
function s09a(t) {       // line 6a: the truck swerves off the mountain road onto the smooth lane
  const t0 = C.s09a, t1 = C.s09b; arena(t); const r = rampRun(t), x = lerp(0, SX, ease(seg(r.z, -15, ZE - 0.2)));
  placeOnRamp(r.z, x); hero.root.rotation.y = -0.22 * Math.sin(seg(r.z, -15, ZE - 0.2) * Math.PI); hero.glow(1); hero.body.rotation.z = 0.05 * Math.sin(seg(r.z, -15, ZE) * Math.PI);
  mv(t, t0, t1, V(SX + 0.9, 2.3, 2.6), V(SX + 0.8, 2.5, 3.1), V(SX + 0.85, 1.4, -6.0), V(SX + 0.75, 1.4, -6.0), 40);
  hero.draw({ mood: t < T(6, 'first') ? 'alarm' : 'grit', look: [-0.5, -0.3], sweat: 3, drip: (t * 0.9) % 1 });
  smoke(A, t, [hero.wheelPos(-1), hero.wheelPos(1)], { n: 6, drift: V(0, 1.0, -1.6), s: 1.2 });
  paint(A, cam);
  illustrative();
}
function s09b(t) {       // line 6b: the hill slows the truck: 60, 30
  const t0 = C.s09b, t1 = C.s10; arena(t); const r = rampRun(t); placeOnRamp(r.z); hero.glow(0.7);
  put(skp, STX + 0.27, RH, STZ + 0.25, 1);
  mv(t, t0, t1, V(SX + 0.2, RH + 1.7, ZP + 4.4), V(SX + 0.15, RH + 1.6, ZP + 4.2), V(SX - 0.35, RH + 0.15, 0.3), V(SX - 0.35, RH + 0.25, 0.8), 44);
  const v = speedL(t);
  hero.draw({ mood: v > 30 ? 'grit' : 'worry', look: [0, -0.5], sweat: 2, drip: (t * 0.9) % 1 });
  skp.draw(t, { armL: 2.6, armR: 2.6, mouth: 'grin', look: [0.7, 0.3], bL: 0.9, bR: 0.9, hop: Math.abs(Math.sin(t * 10)) * 0.5 }); skp.face(cam);
  smoke(A, t, [hero.wheelPos(-1), hero.wheelPos(1)], { n: 5, drift: V(0, 0.9, -1.0), s: 1.0, a: 0.6 });
  paint(A, cam);
  speedTape(t, v, v === 60 ? S0 + 0.85 : (v === 30 ? T(6, 'truck') - 0.08 : S1), 196);
}
function s10(t) {        // the truck stops at the top: 0, relief; the skeptic chalks SMOOTH 1
  const t0 = C.s10, t1 = C.s11; arena(t); placeOnRamp(SZ1); hero.body.position.y = 0.012 * Math.sin((t - t0) * 9) * Math.exp(-(t - t0) * 3);
  put(skp, STX + 0.27, RH, STZ + 0.25, 1);
  mv(t, t0, t1, V(SX - 0.34, RH + 1.2, ZP + 4.0), V(SX - 0.34, RH + 1.15, ZP + 3.7), V(SX - 0.34, RH + 0.42, 1.4), V(SX - 0.34, RH + 0.42, 1.4), 40);
  const wr = t > T(7, 'no') - 0.05;
  hero.draw({ mood: wr ? 'worry' : 'relief', look: [0, 0.8], sweat: wr ? 2 : 1, pupil: 0.8 });
  skp.draw(t, { armL: 2.5 - 0.2 * Math.sin(t * 15), armR: 0.3, pL: 'chalk', mouth: 'grin', look: [0.2, -0.7], bL: 0.8, bR: 0.8, blink: blinkAt(t, 0.9) }); skp.face(cam);
  paint(A, cam);
  speedTape(t, 0, S1, 232); chalkLabel('SMOOTH 1', W / 2, 400, seg(t, t0 + 0.15, T(7, 'no')), { size: 76 });
  if (wr) noBrakes(t, { scale: pop(t, T(7, 'no') - 0.05), dy: -0.52, size: 50 });
}
function s11(t) {        // line 7: no brakes to hold it: the eyes go wide, it rolls backwards, the chalk snaps
  const t0 = C.s11, t1 = C.s12; arena(t); const r = rampRun(t); placeOnRamp(r.z);
  put(skp, STX + 0.27, RH, STZ + 0.25, 1);
  mv(t, t0, t1, V(SX - 0.34, RH + 1.15, ZP + 3.7), V(SX - 0.34, RH + 1.25, ZP + 3.7), V(SX - 0.34, RH + 0.42, 1.4), V(SX - 0.32, RH + 0.1, 0.4), 40);
  const go = t > RB0;
  hero.draw({ mood: 'alarm', look: [0, go ? 0.3 : 0.9], pupil: go ? 0.4 : 0.7, sweat: 3, drip: (t * 1.2) % 1 });
  skp.draw(t, { armL: go ? 1.9 : 2.5, armR: 0.3, pL: go ? 'chalk2' : 'chalk', mouth: go ? 'jaw' : 'grin', pupil: go ? 0.6 : 1, look: go ? [0.8, 0.4] : [0.2, -0.7], bL: go ? 1.5 : 0.8, bR: go ? 1.5 : 0.8, sweat: go ? 1 : 0 }); skp.face(cam);
  paint(A, cam);
  chalkLabel('SMOOTH 1', W / 2, 300, 1, { size: 76, strike: go ? seg(t, RB0 + 0.1, RB0 + 0.4) : 0 }); if (!go) illustrative();
  noBrakes(t, { dy: -0.52, size: 46 });
  tag('NO BRAKES: IT ROLLS BACK · CALTRANS 1986', W / 2, 1452, { scale: pop(t, RB0), size: 38 });
}
function s12(t) {        // "All the way down": the trailer comes down backwards, swinging; the skeptic dives out of the way
  const t0 = C.s12, t1 = C.s13a; arena(t); const kk = seg(t, t0, t1); placeOnRamp(lerp(0.3, -5.6, kk * kk * 0.6 + kk * 0.4));
  hero.trail.rotation.y = 0.2 * Math.sin((t - t0) * 7); hero.root.rotation.y = 0.05 * Math.sin((t - t0) * 7 + 1);
  const dv = ease(seg(t, t0 + 0.3, t0 + 0.8)); put(skp, SX + 0.2 + dv * 1.35, 0.02 + Math.sin(dv * Math.PI) * 0.45, ZE - 4.3, 1);
  mv(t, t0, t1, V(SX + 0.75, 1.0, ZE - 7.7), V(SX + 0.8, 0.95, ZE - 7.5), V(SX + 0.55, 0.62, ZE - 2), V(SX + 0.6, 0.6, ZE - 2), 42);
  hero.draw({ mood: 'alarm', sweat: 3 });
  skp.draw(t, { armL: 2.6, armR: 2.6, mouth: 'jaw', pupil: 0.55, look: [dv > 0.1 ? 0.8 : 0, -0.5], bL: 1.6, bR: 1.6, sweat: 3, lean: dv * 1.25 }); skp.face(cam);
  smoke(A, t, [hero.root.localToWorld(V(-0.4, 0.2, -3.4)), hero.root.localToWorld(V(0.4, 0.2, -3.4))], { n: 5, drift: V(0, 0.6, 1.2), s: 1.1, a: 0.5 });
  paint(A, cam);
  tag('NO BRAKES: IT ROLLS BACK · CALTRANS 1986', W / 2, 1452, { size: 38 });
}
function s13a(t) {       // line 8: now the gravel: second run, the truck charges into the bed
  const t0 = C.s13a, t1 = C.s13b; arena(t, { keepBed: true }); const g = gravelRun(t), x = lerp(0, GX, ease(seg(g.z, -15, ZE - 0.2)));
  placeInBed(t); hero.root.position.x = x; hero.root.rotation.y = 0.22 * Math.sin(seg(g.z, -15, ZE - 0.2) * Math.PI); hero.glow(1);
    mv(t, t0, t1, V(GX - 0.9, 2.3, 2.6), V(GX - 0.8, 2.5, 3.1), V(GX - 0.85, 1.6, -6.0), V(GX - 0.75, 1.6, -6.0), 40);
  hero.draw({ mood: 'alarm', look: [0.5, -0.3], sweat: 3, drip: (t * 0.9) % 1, pupil: 0.45 });
  smoke(A, t, [hero.wheelPos(-1), hero.wheelPos(1)], { n: 6, drift: V(0, 1.0, -1.6), s: 1.2 });
  paint(A, cam);
  illustrative();
}
function s13b(t) {       // "The wheels sink": close on a front wheel going down into the stones
  const t0 = C.s13b, t1 = C.s14; arena(t, { keepBed: true }); const g = placeInBed(t, { pow: 1.2 }); hero.glow(0.8);
  const w = V(GX + 0.5, 0.12, g.z + 0.12);
  { const u = ease(seg(t, t0, t1)); look(V(w.x + lerp(0.85, 0.75, u), lerp(1.6, 1.45, u), w.z + lerp(2.5, 2.25, u)), V(w.x - 0.2, -0.08, w.z), 34); }
  hero.draw({ mood: 'o', look: [0.6, 0.9], sweat: 2, pupil: 0.7 });
  paint(A, cam);
  const v = speedR(t); speedTape(t, v, v === 60 ? G0 + 0.3 : T(8, 'sink') + 0.35, 262);
}
function s14(t) {        // "and the stones drag on every tire": three-quarter view, in to the hubs behind a bow wave of stones
  const t0 = C.s14, t1 = C.s15a; arena(t, { keepBed: true }); const g = placeInBed(t); hero.glow(0.5 * g.sp);
  put(inv, GX - 0.98, 0, GZ1 + 1.25, 1);
  { const u = ease(seg(t, t0, t1)); look(V(GX + lerp(2.3, 2.0, u), lerp(1.75, 1.6, u), GZ1 + 3.7), V(GX - 0.3, 0.12, lerp(g.z, GZ1, 0.6) + 0.1), 44); }
  const stop = g.u >= 1;
  hero.draw({ mood: stop ? 'dazed' : 'grit', look: [0, 0.4], sweat: stop ? 1 : 2, spin: t * 6, dust: g.u > 0.5 ? 1 : 0 });
  inv.draw(t, { armL: 2.5, armR: 2.5, mouth: 'grin', look: [0.8, 0.1], bL: 0.8, bR: 0.8, hop: stop ? Math.abs(Math.sin(t * 10)) * 0.5 : 0 }); inv.face(cam);
  if (!stop) smoke(A, t, [hero.wheelPos(-1, -0.1), hero.wheelPos(1, -0.1)], { n: 6, drift: V(0, 0.8, -0.8), s: 1.0, a: 0.55, color: 0xE1E5EA });
  paint(A, cam);
  const v = speedR(t); speedTape(t, v, v === 0 ? G1 : T(8, 'sink') + 0.35, 262, 1418);
  tag('TRUCKS SINK AT LEAST 12 IN · CALTRANS 1986', W / 2, 1500, { scale: pop(t, T(8, 'drag') - 0.05), size: 37 });
}
function s15a(t) {       // line 9: it stops. The face, dazed and happy, buried to the hubs
  const t0 = C.s15a, t1 = C.s15b; arena(t, { keepBed: true }); placeInBed(G1 + 1, { spray: false });
  const f = hero.facePos(); mv(t, t0, t1, f.clone().add(V(-0.55, 0.5, 3.3)), f.clone().add(V(-0.45, 0.45, 3.0)), f.clone().add(V(0, -0.28, 0)), f.clone().add(V(0, -0.3, 0)), 40);
  hero.draw({ mood: t < T(9, 'stops') + 0.25 ? 'dazed' : 'relief', spin: t * 5, sweat: 1, dust: 1 });
  paint(A, cam);
  speedTape(t, 0, G1);
}
function s15b(t) {       // "And it stays": the board gives the result; the skeptic pushes and nothing moves
  const t0 = C.s15b, t1 = C.s16a; arena(t, { keepBed: true }); placeInBed(G1 + 1, { spray: false });
  gantry.position.x = GX - 0.35; put(skp, GX + 0.76, 0.04, GZ1 + 0.72, 1); put(inv, GX - 1.0, 0, GZ1 + 1.3, 1);      // the board is slid over the gravel lane for this shot
  mv(t, t0, t1, V(GX - 0.2, 1.0, 5.7), V(GX - 0.2, 1.0, 5.4), V(GX - 0.2, 0.52, -0.5), V(GX - 0.2, 0.5, -0.5), 44);
  hero.draw({ mood: 'grin', look: [0.5, 0.3], dust: 1, blink: blinkAt(t, 0.4) });
  skp.draw(t, { armL: 1.5, armR: -1.2, lean: -0.45, mouth: 'grit', bL: -0.4, bR: -0.4, squint: 0.6, look: [-0.8, 0.2], sweat: 3, flush: 1 }); skp.face(cam);
  inv.draw(t, { armL: 0.3, armR: 2.5, pR: 'thumb', mouth: 'grin', look: [0.3, 0], bL: 0.7, bR: 0.7, blink: blinkAt(t, 0.2) }); inv.face(cam);
  paint(A, cam);
  tag('BED BUILT LONG ENOUGH FOR THE ENTRY SPEED', W / 2, 1436, { scale: pop(t, T(9, 'stays') - 0.1), size: 36 }); tag('CALTRANS 1986', W / 2, 1498, { scale: pop(t, T(9, 'stays') - 0.02), size: 32, rule: '#9AA3AD' });
}

// ================================================================ scene O: the steep mountain road and the smooth side lane (lines 1 to 3)
const O = new THREE.Scene(); O.fog = new THREE.Fog(0xEEF3F8, 60, 220); skyDome(O, SKY, 300);
lights(O, { pos: [8, 14, 10], span: 14, sunI: 2.2, hemi: 1.25 });
const SL = 0.21, ZJ = -3.2, YL = -ZJ * Math.tan(SL), ZJL = ZJ / Math.cos(SL), LX = 0.55, roadG = new THREE.Group(); roadG.rotation.x = SL; O.add(roadG);
{ const tx = asphaltTex('#9AA3AD', true); tx.repeat.set(1, 18); mesh(new THREE.BoxGeometry(2.8, 0.06, 80), new THREE.MeshToonMaterial({ map: tx, gradientMap: GM }), { p: [0, -0.03, ZJL - 40], to: roadG });
  const tb = asphaltTex('#9AA3AD', true); tb.repeat.set(1, 5); mesh(new THREE.BoxGeometry(2.8, 0.06, 24), new THREE.MeshToonMaterial({ map: tb, gradientMap: GM }), { p: [-Math.sin(0.55) * 12, -0.035, ZJL + Math.cos(0.55) * 12], r: [0, -0.55, 0], to: roadG });      // the road bends away downhill; the smooth lane runs straight on
  cyl(1.4, 1.4, 0.06, toon(0x9AA3AD), { p: [0, -0.034, ZJL], to: roadG }, 24);
  box(160, 0.6, 120, toon(0xF1F2F4), { p: [0, -0.38, -31], to: roadG, cast: false });
  for (let i = 0; i < 16; i++) { box(0.09, 0.5, 0.09, toon(0xFFFFFF), { p: [1.62, 0.25, -6.5 - i * 2.6], to: roadG }); }
  box(0.05, 0.14, 42, toon(0xD5D9DF), { p: [1.62, 0.42, -26.5], to: roadG });
  const r = rnd(17); for (let i = 0; i < 12; i++) { const h = 1.4 + r() * 2.6; box(1.6 + r() * 1.6, h, 2.6 + r() * 2, toon(i % 2 ? 0xDDE1E7 : 0xCFD4DB), { p: [-2.9 - r() * 0.8, h / 2 - 0.2, -7 - i * 3.8], r: [0, (r() - 0.5) * 0.4, 0], to: roadG }); } }
{ box(2.3, 0.08, 18, toon(0xC6CCD4), { p: [LX, YL - 0.04, ZJ + 9], to: O }); box(2.34, 6, 18.04, toon(0xF7F8FA), { p: [LX, YL - 0.085 - 3, ZJ + 9.02], to: O });
  for (const sx of [-1, 1]) box(0.08, 0.012, 18, toon(0xFFFFFF), { p: [LX + sx * 1.04, YL + 0.006, ZJ + 9], to: O, cast: false }); }
peaks(O, [[-24, -70, 18, 30], [12, -95, 26, 44, 0xDDE2E9], [36, -66, 16, 24], [-52, -90, 22, 34, 0xDDE2E9], [70, -100, 28, 40, 0xD5DBE3], [-12, -130, 30, 56, 0xD5DBE3]]);
O.add(barrow); O.add(PILE.m);
const laneAt = (lx, z, y = 0) => V(LX + lx, YL + y, z);
const pileRest = (() => { const r = rnd(55), a = []; for (let i = 0; i < 700; i++) { const ang = r() * 6.283, rad = Math.sqrt(r()), k = i / 700, R = 0.3 + k * 0.8, s = 0.03 + r() * 0.024; a.push([Math.cos(ang) * rad * R * 0.85, (1 - rad) * (0.08 + 0.26 * (1 - k)) + s * 0.4, Math.sin(ang) * rad * R * 1.25, s, r() * 6]); } return a; })();
function pileUpdate(n, lx = -0.6, z = 1.2) { const c = laneAt(lx, z); PILE.begin(); for (let i = 0; i < n && i < 700; i++) { const [x, y, zz, s, a] = pileRest[i]; PILE.put(c.x + x, c.y + y, c.z + zz, s, 0, a, 0, 0.75); } PILE.end(); return c; }
function opening(t, zl, o = {}) {              // the hero on the steep road at local z, wheels smoking
  use(O, inv.mesh, skp.mesh, SPRAY.m, barrow, PILE.m); if (hero.root.parent !== roadG) roadG.add(hero.root); hero.reset(); hero.root.position.set(o.x ?? -0.15, 0, zl); hero.root.scale.setScalar(o.s ?? 1.5); hero.glow(1); hero.spin(t * 22);
  hero.body.position.y = 0.012 * Math.sin(t * 43); hero.body.rotation.z = 0.012 * Math.sin(t * 31);
  hide(inv.mesh, skp.mesh); [inv, skp].forEach(c => { c.mesh.scale.setScalar(1); c.mesh.rotation.set(0, 0, 0); }); SPRAY.begin().end(); O.updateMatrixWorld(true);
  if (o.smoke !== false) smoke(O, t, [hero.wheelPos(-1), hero.wheelPos(1)], { n: 8, drift: V(0, 2.3, -1.2), spread: 1.5, s: 1.4, rate: 1.4, a: 0.8 }); else noSmoke();
}
function pour(t, from, to, n = 30, seed = 3, o = {}) {       // loose stones falling in an arc from one point to another
  const r = rnd(seed); for (let i = 0; i < n; i++) { const a = ((t * (o.rate ?? 1.5) + r()) % 1), jx = (r() - 0.5) * 0.22, jz = (r() - 0.5) * 0.3, s = 0.035 + r() * 0.03, h = o.h ?? 0.25;
    SPRAY.put(lerp(from.x, to.x, a) + jx * a, lerp(from.y, to.y, a) + h * 4 * a * (1 - a) - (o.drop ?? 0) * a * a, lerp(from.z, to.z, a) + jz * a, s, a * 9, a * 6, 0); }
}
function s01(t) {        // frame 0: the brakeless truck comes down the mountain road at us; the inventor tips gravel onto the smooth side lane
  const t1 = C.s02, k = seg(t, 0, t1); opening(t, lerp(-4.2, -3.5, k), { x: -0.3 });
  const ip = laneAt(0.98, 1.7), bp = laneAt(0.4, 1.85); put(inv, ip.x, ip.y, ip.z, 1); barrow.position.copy(bp); barrow.rotation.set(0, Math.PI, 0); setBarrow(0.6 + 0.08 * Math.sin(t * 9), 1 - 0.5 * k);
  const pc = pileUpdate(Math.round(lerp(260, 380, k)), -0.45, 1.9);
  mv(t, 0, t1, V(1.1, 1.3, 15.0), V(1.1, 1.3, 14.4), V(0.44, 1.27, 0), V(0.44, 1.27, 0), 21);
  hero.draw({ mood: 'alarm', look: [0.25, 0.75], sweat: 3, drip: (t * 0.9) % 1, pupil: 0.5 });
  inv.draw(t, { armL: 1.9, armR: -0.8, lean: -0.22, mouth: 'grin', look: [-0.7, 0.5], bL: 0.7, bR: 0.7, squint: 0.2 }); inv.face(cam);
  SPRAY.begin(); pour(t, V(bp.x - 0.72, bp.y + 0.42, bp.z), V(pc.x + 0.1, pc.y + 0.12, pc.z), 34, 3, { h: 0.12 }); SPRAY.end();
  paint(O, cam);
  const f = project(hero.facePos(-0.6, 0.5), cam), m1 = project(V(-0.05, YL + 0.05, ZJ + 0.6), cam), e = project(V(pc.x, pc.y + 0.3, pc.z), cam);
  const e2 = project(laneAt(-0.5, 5.5, 0.05), cam), e3 = project(laneAt(-0.35, 11, 0.05), cam); routeDots([[f[0], f[1] + 20], [m1[0], m1[1]], [e[0], e[1]], [e2[0], e2[1]], [e3[0], e3[1]]], 1, { r: 10, gap: 32 });
  noBrakes(t, { dy: 0.74, size: 62 });
  tape('A RUNAWAY TRUCK,', W / 2, 150, { size: 78 }); tape('A GRAVEL TRAP', W / 2, 262, { size: 78, rot: 0.015 });
  dramatized();
}
function s02(t) {        // close on the inventor shovelling, grinning; stones bounce on the clean asphalt; the truck grows behind her
  const t0 = C.s02, t1 = C.s03, k = seg(t, t0, t1); opening(t, lerp(-10.5, -6.8, k), { x: -0.3 });
  const ip = laneAt(0.4, 1.9); put(inv, ip.x, ip.y, ip.z, 1); barrow.visible = false; const pc = pileUpdate(Math.round(lerp(380, 520, k)), -0.45, 1.5);
  mv(t, t0, t1, V(ip.x - 0.35, ip.y + 0.8, ip.z + 3.0), V(ip.x - 0.33, ip.y + 0.78, ip.z + 2.75), V(ip.x - 0.24, ip.y + 0.42, ip.z), V(ip.x - 0.24, ip.y + 0.43, ip.z), 40);
  const sw = Math.sin((t - t0) * 7.5), back = t > T(1, 'gravel') - 0.05;
  const peek = back && t < T(1, 'gravel') + 0.5;
  inv.draw(t, { armL: 0.9 + 0.5 * sw, armR: 0.5 + 0.2 * sw, pL: 'shovel', toolA: 0.75 - 0.45 * sw, load: sw < 0.2, mouth: peek ? 'o' : 'grin', look: peek ? [-0.9, -0.7] : (back ? [0, 0] : [-0.5, 0.7]), pupil: peek ? 0.65 : 1, bL: peek ? 1.5 : 0.6, bR: peek ? 1.5 : (back ? 1.2 : 0.6), squint: back && !peek ? 0.3 : 0, blink: peek || back ? 0 : blinkAt(t, 0.25), lean: -0.06 * sw }); inv.face(cam);
  hero.draw({ mood: 'alarm', look: [0.4, 0.7], sweat: 3, drip: (t * 0.9) % 1, pupil: 0.5 });
  SPRAY.begin(); pour(t, V(ip.x - 0.55, ip.y + 0.45, ip.z + 0.1), V(pc.x, pc.y + 0.1, pc.z + 0.25), 16, 8, { h: 0.2, rate: 1.2 });
  const r = rnd(31); for (let i = 0; i < 14; i++) { const a = ((t * 1.3 + r()) % 1), d = r() * 6.28; SPRAY.put(pc.x + Math.cos(d) * (0.4 + a * 0.6), pc.y + 0.04 + Math.abs(Math.sin(a * Math.PI * 2)) * 0.2 * (1 - a), pc.z + 0.5 + Math.sin(d) * 0.3 + a * 0.6, 0.03 + r() * 0.02, a * 12, 0, a * 9); } SPRAY.end();
  paint(O, cam);
  noBrakes(t, { dy: 0.8, size: 40 });
  dramatized();
}
function s03(t) {        // line 2: the truck's face, close: pupils shrink, the brake drums glow red, smoke
  const t0 = C.s03, t1 = C.s04, k = seg(t, t0, t1); opening(t, lerp(-12, -9.5, k), { x: 0 }); barrow.visible = false; pileUpdate(0);
  const nb = t > T(2, 'no') - 0.08, f = hero.facePos(0, 0.4), sh = V(0.02 * Math.sin(t * 37), 0.02 * Math.sin(t * 29), 0);
  mv(t, t0, t1, f.clone().add(V(0.9, 0.55, 5.6)).add(sh), f.clone().add(V(0.6, 0.4, 4.7)).add(sh), f.clone().add(V(0, -0.42, 0)), f.clone().add(V(0, -0.46, 0)), 38);
  hero.draw({ mood: nb ? 'grit' : 'alarm', look: [0, nb ? 0.9 : 0.3], pupil: lerp(0.7, 0.28, seg(t, t0 + 0.2, T(2, 'coming') + 0.2)), sweat: nb ? 3 : 2, drip: (t * 1.1) % 1 });
  hero.glows.forEach(g => g.scale.setScalar(0.8 + (nb ? 0.5 : 0.15) + 0.08 * Math.sin(t * 25)));
  paint(O, cam); hero.glows.forEach(g => g.scale.setScalar(0.8));
  noBrakes(t, { dy: 0.74, size: 66, scale: nb ? 1 + 0.25 * Math.exp(-(t - T(2, 'no') + 0.08) * 7) : 1 });
  dramatized();
}
function s04(t) {        // "If she's wrong, nothing stops it": the inventor, thumbs up, in front of her gravel
  const t0 = C.s04, t1 = C.s05, k = seg(t, t0, t1); opening(t, lerp(-11.5, -9.2, k), { x: -0.5 }); barrow.visible = true;
  const ip = laneAt(0.25, 3.3), bp = laneAt(0.75, 1.5); put(inv, ip.x, ip.y, ip.z, 1); barrow.position.copy(bp); barrow.rotation.set(0, Math.PI + 0.6, 0); setBarrow(0.05, 0); pileUpdate(700, -0.25, 1.6);
  mv(t, t0, t1, V(ip.x + 0.2, ip.y + 0.86, ip.z + 2.5), V(ip.x + 0.16, ip.y + 0.83, ip.z + 2.3), V(ip.x - 0.05, ip.y + 0.6, ip.z), V(ip.x - 0.05, ip.y + 0.6, ip.z), 38);
  const bad = t > T(2, 'nothing') - 0.08;
  inv.draw(t, { armL: 2.6, armR: 0.4, pL: 'thumb', mouth: bad ? 'smug' : 'grin', look: bad ? [-0.8, -0.3] : [0.2, 0], bL: bad ? 0.1 : 0.6, bR: bad ? 1.2 : 0.6, blink: blinkAt(t, 0.3), sweat: bad ? 1 : 0 }); inv.face(cam);
  hero.draw({ mood: 'alarm', look: [0.3, 0.6], sweat: 3, drip: (t * 0.9) % 1, pupil: 0.4 });
  paint(O, cam);
  noBrakes(t, { dy: 0.8, size: 36 });
  tag('STOPS THE TRUCK', W / 2, 452, { scale: pop(t, t0 + 0.06), size: 62, tick: true, rule: GRN, rot: 0.02 });
  tag('NOTHING DOES', W / 2, 572, { scale: pop(t, T(2, 'nothing') - 0.08), size: 62, cross: true, rot: -0.02 });
  dramatized();
}
function s05(t) {        // line 3, the skeptic: one brow up, pointing at the gravel with his clipboard
  const t0 = C.s05, t1 = C.s06, k = seg(t, t0, t1); opening(t, lerp(-13, -10.5, k), { x: 0.3 }); barrow.visible = false;
  const sp = laneAt(0.38, 3.6); put(skp, sp.x, sp.y, sp.z, 1); pileUpdate(700, -0.3, 2.3);
  mv(t, t0, t1, V(sp.x - 0.1, sp.y + 0.9, sp.z + 2.45), V(sp.x - 0.12, sp.y + 0.87, sp.z + 2.2), V(sp.x - 0.14, sp.y + 0.48, sp.z), V(sp.x - 0.14, sp.y + 0.47, sp.z), 36);
  const talk = (t > T(3, 'gravel') - 0.03 && t < T(3, 'gravel') + 0.5) || (t > T(3, 'itll') - 0.03 && t < T(3, 'stuck') + 0.6), late = t > T(3, 'itll') - 0.1;
  skp.draw(t, { armL: 1.15, armR: 0.5, pL: 'clip', mouth: talk ? 'talk' : 'flat', bL: -0.4, bR: 1.6, bt: 0.4, look: late ? [0, 0] : [-0.8, 0.6], blink: blinkAt(t, 0.6) }); skp.face(cam);
  hero.draw({ mood: 'alarm', sweat: 3 });
  paint(O, cam);
  tape("IT'LL GET STUCK!", W / 2, 250, { size: 78, scale: pop(t, T(3, 'itll') - 0.08), rot: -0.04 });
  dramatized();
}

// ================================================================ scene U: under the wheels (lines 10 and 11): crushed stone locks, round stone rolls
const U = new THREE.Scene(); U.background = new THREE.Color(0xEDF0F4); lights(U, { pos: [3, 9, 8], span: 9, sunI: 2.0, hemi: 1.35, sky: 0xffffff, ground: 0xc4cad3 });
function stoneFace(kind) {                     // a tiny face for a stone
  return canvasTex(128, 128, (g) => { g.lineCap = g.lineJoin = 'round'; g.strokeStyle = '#111'; g.fillStyle = '#111';
    const eye = (x, y, r, px = 0, py = 0, pr = 0.5) => { g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.lineWidth = 5; g.stroke(); g.fillStyle = '#111'; g.beginPath(); g.arc(x + px, y + py, r * pr, 0, 7); g.fill(); };
    if (kind === 'clench') { g.lineWidth = 9; g.beginPath(); g.moveTo(22, 40); g.lineTo(50, 54); g.lineTo(22, 68); g.moveTo(106, 40); g.lineTo(78, 54); g.lineTo(106, 68); g.stroke();
      g.fillStyle = '#fff'; g.beginPath(); g.roundRect(34, 82, 60, 24, 8); g.fill(); g.lineWidth = 6; g.stroke(); g.lineWidth = 4; g.beginPath(); for (const x of [49, 64, 79]) { g.moveTo(x, 82); g.lineTo(x, 106); } g.stroke(); }
    else if (kind === 'calm') { eye(40, 52, 15, 2, 3); eye(88, 52, 15, 2, 3); g.lineWidth = 7; g.beginPath(); g.moveTo(48, 92); g.lineTo(80, 92); g.stroke(); g.beginPath(); g.moveTo(24, 26); g.lineTo(54, 34); g.moveTo(104, 26); g.lineTo(74, 34); g.lineWidth = 8; g.stroke(); }
    else if (kind === 'worry') { eye(40, 54, 17, 0, -4, 0.4); eye(88, 54, 17, 0, -4, 0.4); g.lineWidth = 8; g.beginPath(); g.moveTo(22, 34); g.lineTo(52, 22); g.moveTo(106, 34); g.lineTo(76, 22); g.stroke(); g.lineWidth = 7; g.beginPath(); g.moveTo(44, 98); for (let i = 1; i <= 5; i++) g.lineTo(44 + i * 8, 98 + (i % 2 ? -7 : 7)); g.stroke(); }
    else if (kind === 'whee') { eye(40, 50, 19, 0, 0, 0.3); eye(88, 50, 19, 0, 0, 0.3); g.fillStyle = '#6E2328'; g.beginPath(); g.ellipse(64, 96, 15, 19, 0, 0, 7); g.fill(); g.lineWidth = 6; g.stroke(); }
    else { g.lineWidth = 6; for (const x of [40, 88]) { g.beginPath(); for (let a = 0; a < 11; a += 0.4) { const r = 2 + a * 1.5; a ? g.lineTo(x + Math.cos(a) * r, 52 + Math.sin(a) * r) : g.moveTo(x, 52); } g.stroke(); } g.lineWidth = 7; g.beginPath(); g.moveTo(42, 94); g.bezierCurveTo(54, 108, 62, 82, 72, 96); g.quadraticCurveTo(80, 104, 88, 92); g.stroke(); } });
}
const FACES = { clench: stoneFace('clench'), calm: stoneFace('calm'), worry: stoneFace('worry'), whee: stoneFace('whee'), dizzy: stoneFace('dizzy') };
const CXL = -3.0, CXR = 3.0, SR = 0.27;
function makeCell(cx, round, seed) {
  const r = rnd(seed), list = [];
  for (let row = 0; row < 8; row++) for (let col = -5; col <= 5; col++) { const x = cx + col * 0.56 + (row % 2 ? 0.28 : 0), y = -SR - row * 0.47; if (Math.abs(x - cx) > 2.9) continue;
    const g = new THREE.Group(), col3 = (round ? [0xF4F5F7, 0xE6E9EE, 0xEEF0F3, 0xDDE1E7] : [0xC3C9D1, 0xB3BAC4, 0xD0D5DC, 0xA7AFBA])[Math.floor(r() * 4)];
    const m = mesh(round ? roundGeo : angGeo, toon(col3), { to: g }); if (round) m.scale.set(SR * 1.02, SR * 0.96, SR * 0.9); else { m.scale.set(SR * 1.2, SR * 1.08, SR * 0.95); m.rotation.set(r() * 6, r() * 6, r() * 6); }
    const fm = new THREE.MeshBasicMaterial({ map: FACES.calm, transparent: true, depthWrite: false }); const f = mesh(new THREE.PlaneGeometry(SR * 1.25, SR * 1.25), fm, { p: [0, 0, SR * 1.0], to: g, cast: false, recv: false }); f.renderOrder = 4; f.visible = row < 5;
    g.position.set(x, y, 0); U.add(g); list.push({ g, f: fm, x, y, row, col, j: [r() - 0.5, r() - 0.5, r() * 6.28, r()], m }); }
  return list;
}
const cellL = makeCell(CXL, false, 71), cellR = makeCell(CXR, true, 72);
const backL = new Inst(140, angGeo, 81, [0xB3BAC4, 0xA7AFBA, 0xC3C9D1]), backR = new Inst(140, roundGeo, 82, [0xE1E5EA, 0xD5D9DF, 0xEEF0F3]); U.add(backL.m); U.add(backR.m);
{ const r = rnd(83); for (const [B, cx] of [[backL, CXL], [backR, CXR]]) { B.begin(); for (let i = 0; i < 140; i++) B.put(cx + (r() - 0.5) * 6.4, -0.25 - r() * 4.2, -0.5 - r() * 0.3, 0.3 + r() * 0.08, r() * 6, r() * 6, r() * 6, 0.9); B.end(); } }
box(0.16, 5.2, 1.6, toon(0xFFFFFF), { p: [0, -2.2, 0], to: U }); mesh(new THREE.BoxGeometry(0.2, 0.2, 1.64), new THREE.MeshToonMaterial({ map: canvasTex(256, 24, (q, w, h) => hazard(q, 0, 0, w, h, 12)), gradientMap: GM }), { p: [0, 0.5, 0], to: U });
mesh(new THREE.PlaneGeometry(30, 12), toon(0xD9DEE5), { p: [0, -5.6, -0.9], to: U, cast: false });
function makeTire(cx) {
  const g = new THREE.Group(), w = new THREE.Group(); g.add(w); cyl(1, 1, 0.9, toon(0x23272F), { r: [Math.PI / 2, 0, 0], to: w }, 40); cyl(0.56, 0.56, 0.94, toon(0xC9CED6), { r: [Math.PI / 2, 0, 0], to: w }, 24); cyl(0.2, 0.2, 1.0, toon(0xD7262E), { r: [Math.PI / 2, 0, 0], to: w }, 16);
  for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283; box(0.17, 0.07, 0.94, toon(0x3A404B), { p: [Math.cos(a) * 1.0, Math.sin(a) * 1.0, 0], r: [0, 0, a + Math.PI / 2], to: w, cast: false }); }
  for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; cyl(0.05, 0.05, 0.98, toon(0x7E8796), { p: [Math.cos(a) * 0.38, Math.sin(a) * 0.38, 0], r: [Math.PI / 2, 0, 0], to: w }, 8); }
  g.position.set(cx, 1, 0); g.userData.w = w; U.add(g); return g;
}
const tireL = makeTire(CXL), tireR = makeTire(CXR);
box(9.5, 0.5, 1.2, toon(0xD7262E), { p: [0, 3.05, -0.2], to: U }); box(9.6, 0.16, 0.5, toon(0x2B2F38), { p: [0, 2.2, -0.1], to: U });
const sparks = []; for (let i = 0; i < 14; i++) sparks.push(mesh(new THREE.PlaneGeometry(0.34, 0.34), new THREE.MeshBasicMaterial({ map: canvasTex(64, 64, (g) => { g.fillStyle = '#fff'; g.strokeStyle = '#111'; g.lineWidth = 3; g.beginPath(); for (let j = 0; j < 8; j++) { const a = j * Math.PI / 4, r = j % 2 ? 9 : 30; g.lineTo(32 + Math.cos(a) * r, 32 + Math.sin(a) * r); } g.closePath(); g.fill(); g.stroke(); }), transparent: true, depthTest: false }), { to: U, cast: false, recv: false }));
// the wedge the round stones pile into, ahead of the tire (the tire rolls toward +x)
const DROP = 0.9, wedge = [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [0, 2]].map(([c, k]) => [CXR + 1.14 + c * 0.54, SR + k * 0.47]), berm = [[CXR - 1.2, SR], [CXR - 1.74, SR], [CXR - 1.47, SR + 0.47]];
function cells(t) {
  // crushed: loose and tumbling until "locks", then one wall that carries the tire
  const lk = T(10, 'locks') - 0.06, k = eout(seg(t, lk, lk + 0.22)), hold = seg(t, T(10, 'holds') - 0.1, T(10, 'holds') + 0.2);
  cellL.forEach((s, i) => { const loose = 1 - k, wob = Math.sin(t * 7 + s.j[2]) * 0.05 * loose, top = s.row === 0 && Math.abs(s.x - CXL) < 0.9;
    s.g.position.set(s.x + (s.j[0] * 0.3 + (s.x - CXL) * 0.16 + wob) * loose, s.y + (s.j[1] * 0.2 - s.row * 0.1 + wob) * loose - (top ? 0.03 * hold : 0), 0); s.g.rotation.z = (s.j[0] * 2.2 + wob * 4) * loose; s.g.scale.setScalar(1 + 0.07 * k + 0.05 * Math.sin(clamp((t - lk) / 0.25) * Math.PI));
    s.f.map = k > 0.3 ? FACES.clench : (s.j[3] < 0.5 ? FACES.calm : FACES.worry); });
  const fall = seg(t, C.s16b, lk + 0.1), bounce = t > lk ? Math.exp(-(t - lk) * 5) * Math.abs(Math.sin((t - lk) * 11)) * 0.16 : 0;
  tireL.position.y = 1 + lerp(0.5, -0.02, ein(fall)) + bounce - 0.02 * hold; tireL.userData.w.rotation.z = -t * 2.2;
  sparks.forEach((sp, i) => { const u = seg(t, lk + (i % 5) * 0.03, lk + 0.3 + (i % 5) * 0.03); sp.visible = u > 0 && u < 1 && t < C.s17 + 0.2; sp.position.set(CXL - 1.26 + (i % 5) * 0.56 + (i > 4 ? 0.28 : 0) + (i > 9 ? -0.28 : 0), -0.5 - Math.floor(i / 5) * 0.47, 0.7); sp.scale.setScalar(Math.sin(u * Math.PI) * 1.3); sp.rotation.z = i; });
  // round: they slip ("barely locks"), then roll aside and pile into a wedge ahead of the tire while it drops in
  const slip = seg(t, T(11, 'barely') - 0.1, T(11, 'locks') + 0.5), r0 = T(11, 'rolls') - 0.12, dig = ease(seg(t, r0 + 0.15, T(11, 'dig') + 0.35));
  const tc = V(CXR, 1 - DROP * dig, 0); let wi = 0, bi = 0;
  cellR.forEach((s, i) => { const d0 = Math.hypot(s.x - CXR, s.y - (1 - DROP)), inPath = d0 < 1.0 + SR * 0.75; let x = s.x, y = s.y, rot = 0, face = FACES.calm;
    const wob = Math.sin(t * 9 + s.j[2]) * 0.035 * Math.sin(slip * Math.PI); x += wob * (s.row < 2 ? 1 : 0.3); rot = wob * 4; if (slip > 0 && slip < 1 && s.row < 3) face = FACES.worry;
    if (inPath) { const ahead = s.x >= CXR - 0.3, tgt = ahead ? wedge[wi++ % wedge.length] : berm[bi++ % berm.length], u = ease(seg(t, r0 + s.row * 0.22 + Math.abs(s.x - CXR) * 0.1, r0 + 0.75 + s.row * 0.22 + Math.abs(s.x - CXR) * 0.1));
      x = lerp(x, tgt[0], u); y = lerp(y, tgt[1], u) + Math.sin(u * Math.PI) * 0.3; rot += (ahead ? -1 : 1) * u * 7.5; if (u > 0.02) face = u < 0.98 ? FACES.whee : FACES.dizzy;
      const dx = x - tc.x, dy = y - tc.y, dd = Math.hypot(dx, dy); if (dd < 1.0 + SR && dd > 0.001) { x = tc.x + dx / dd * (1.0 + SR); y = tc.y + dy / dd * (1.0 + SR); } }
    s.g.position.set(x, y, 0); s.g.rotation.z = rot; s.f.map = face; });
  tireR.position.y = tc.y + 0.02 * Math.sin(t * 9) * Math.sin(slip * Math.PI); tireR.userData.w.rotation.z = -t * 2.2 - dig * 1.5;
}
function s16a(t) {       // line 10: the trick is the stone. The stop frozen in mid-motion; the camera swings down to the wheels
  const t0 = C.s16a, t1 = C.s16b, TF = G0 + 0.95; arena(t, { keepBed: true, board: { mode: 'result', n: 2 } }); const g = placeInBed(TF, { pow: 1.3, n: 260 }); hero.glow(0.6);
  put(inv, GX - 0.98, 0, g.z + 1.7, 1);
  const u = ease(seg(t, t0 + 0.1, t1 + 0.05));
  look(vlerp(V(GX + 2.3, 1.75, g.z + 4.2), V(GX + 2.5, 0.6, g.z + 1.0), u), vlerp(V(GX - 0.2, 0.35, g.z + 0.2), V(GX + 0.5, 0.05, g.z + 0.15), u), lerp(44, 28, u));
  hero.draw({ mood: 'grit', look: [0.3, 0.6], sweat: 2, dust: 1 });
  inv.draw(t, { armL: 0.4, armR: 2.6, pR: 'finger', mouth: 'grin', look: [0.8, 0.6], bL: 0.8, bR: 0.8 }); inv.face(cam);
  paint(A, cam);
  const fr = seg(t, t0, t0 + 0.25); if (fr < 1) { ctx.fillStyle = `rgba(255,255,255,${0.5 * (1 - fr)})`; ctx.fillRect(0, 0, W, H); }
}
function underCam(t, cx, t0, o = {}) { const u = ease(seg(t, t0, t0 + 0.55)); look(V(cx + (o.x0 ?? 0.3) * (1 - u) + (o.dx ?? 0), lerp(o.y0 ?? 1.3, -0.35, u) + (o.dy ?? 0), o.d ?? 8), V(cx + (o.dx ?? 0), lerp(o.l0 ?? 0.4, -1.2, u) + (o.dy ?? 0), 0), o.f ?? 40); }
function s16b(t) {       // crushed rock locks together and holds a truck up
  cells(t); underCam(t, CXL, C.s16b);
  paint(U, cam);
  tag('CRUSHED: LOCKS', W / 2, 300, { scale: pop(t, T(10, 'locks') - 0.06), size: 70 });
}
function s17(t) {        // line 11: the same view under the other wheel: round river gravel barely locks
  cells(t); const u = ease(seg(t, C.s17, C.s17 + 0.5)); look(V(lerp(CXL, CXR, u), -0.35, 8), V(lerp(CXL, CXR, u), -1.2, 0), 40);
  paint(U, cam);
  if (u < 1) tag('CRUSHED: LOCKS', W / 2 - u * 1500, 300, { size: 70 });
}
function s17b(t) {       // it rolls aside, and the wheels dig in
  cells(t); const u = ease(seg(t, C.s17b, C.s18a)); look(V(CXR + 0.55, -0.3, lerp(7.6, 7.2, u)), V(CXR + 0.55, -1.0, 0), 40);
  paint(U, cam);
  tag('ROUND: ROLLS', W / 2, 300, { scale: pop(t, T(11, 'rolls') - 0.06), size: 70 });
}

// ================================================================ scene P: the Pennsylvania test lanes (line 12): the same dump truck in round river gravel and in crushed gravel
const P = new THREE.Scene(); P.fog = new THREE.Fog(0xEEF3F8, 40, 170); skyDome(P, SKY, 300); lights(P, { pos: [6, 13, 9], span: 12, sunI: 2.2, hemi: 1.25 });
mesh(new THREE.PlaneGeometry(500, 500), toon(0xEEF0F3), { r: [-Math.PI / 2, 0, 0], p: [0, -0.003, 0], to: P, cast: false });
const PX = 1.12, PZ0 = -8, PZ1 = 2.5;
for (const sx of [-1, 1]) { box(1.36, 0.06, PZ1 - PZ0, toon(sx < 0 ? 0x9AA3AD : 0x858E9B), { p: [sx * PX, 0, (PZ0 + PZ1) / 2], to: P }); for (const e of [-1, 1]) box(0.07, 0.16, PZ1 - PZ0, toon(0xFFFFFF), { p: [sx * PX + e * 0.715, 0.08, (PZ0 + PZ1) / 2], to: P }); }
box(5, 0.03, 5, toon(0xA7AFBA), { p: [0, 0, PZ0 - 2.5], to: P });
peaks(P, [[-26, -60, 15, 22], [18, -78, 22, 32, 0xDDE2E9], [44, -58, 14, 20], [-50, -84, 20, 30, 0xDDE2E9], [0, -120, 34, 46, 0xD5DBE3]]);
const pBoard = makeBoard(P, 0, 2.95, PZ0 - 0.6, 0.86);
const PR = new Inst(2600, roundGeo, 31, [0xF4F5F7, 0xE9ECF0, 0xEEF0F3, 0xDDE1E7]); P.add(PR.m);
const pRest = (() => { const r = rnd(66), a = { R: [], C: [] }; for (let i = 0; i < 2600; i++) a.R.push([-PX + (r() - 0.5) * 1.3, PZ0 + r() * (PZ1 - PZ0), 0.036 + r() * 0.026, r() * 6]); for (let i = 0; i < 900; i++) a.C.push([PX + (r() - 0.5) * 1.3, PZ0 + r() * (PZ1 - PZ0), 0.05 + r() * 0.035, r() * 6, r() * 6]); return a; })();
const pRut = []; for (const sx of [-1, 1]) for (const e of [-1, 1]) pRut.push(box(0.26, 0.012, 1, toon(sx < 0 ? 0x6B7480 : 0x7A8390), { p: [sx * PX + e * 0.47, 0.034, 0], to: P, cast: false }));
const PT0 = C.s18a + 0.15, pennRun = (t, round) => { const u = seg(t, PT0, round ? PT0 + 2.3 : PT0 + 3.3), z1 = round ? -3.6 : -0.9, z = t < PT0 ? PZ0 - 0.45 - (PT0 - t) * 4.6 : lerp(PZ0 - 0.45, z1, 1 - Math.pow(1 - u, 2.1)); return { z, u, sink: (round ? 0.21 : 0.07) * ease(clamp((z - PZ0 + 0.45) / 1.8)), sp: Math.pow(1 - u, 1.2) }; };
function penn(t) {
  use(P, dumpA.root, dumpB.root, inv.mesh, skp.mesh, ANG.m, SPRAY.m); hide(inv.mesh, skp.mesh); [inv, skp].forEach(c => { c.mesh.scale.setScalar(1); c.mesh.rotation.set(0, 0, 0); }); noSmoke();
  const a = pennRun(t, true), b = pennRun(t, false);
  dumpA.reset(); dumpB.reset(); dumpA.root.position.set(-PX, -a.sink, a.z); dumpA.root.rotation.x = 0.03 * a.sp; dumpA.spin(a.z * 4); dumpB.root.position.set(PX, -b.sink, b.z); dumpB.spin(b.z * 4);
  PR.begin(); for (const [x, z, s, an] of pRest.R) { const d = z - (a.z + 0.5), dx = Math.abs(Math.abs(x + PX) - 0.47); if (d < 0.05 && z > PZ0 && dx < 0.16) continue; PR.put(x, 0.035 + s * 0.4 + (d > -0.1 && d < 1.2 ? a.sink / 0.2 * 0.2 * Math.exp(-Math.pow((d - 0.3) / 0.4, 2)) * Math.exp(-Math.pow((x + PX) / 0.6, 2)) : 0) + (d < 0.05 && dx < 0.3 ? 0.05 : 0), z, s, 0, an, 0, 0.72); } PR.end();
  ANG.begin(); for (const [x, z, s, an, a2] of pRest.C) { const d = z - (b.z + 0.5), dx = Math.abs(Math.abs(x - PX) - 0.47); ANG.put(x, 0.04 + s * 0.45 - (d < 0.05 && z > PZ0 && dx < 0.13 ? 0.035 : 0), z, s, an, a2, an * 2, 0.8); } ANG.end();
  pRut.forEach((r, i) => { const round = i < 2, z = (round ? a.z : b.z) + 0.5, len = Math.max(0.01, z - PZ0); r.scale.z = len; r.position.z = PZ0 + len / 2; r.visible = round; });
  const rr = rnd(12); SPRAY.begin(); for (let i = 0; i < 120; i++) { const round = i % 3 !== 0, g0 = round ? a : b, tb = PT0 + rr() * (round ? 2.1 : 3.0), ag = t - tb, side = rr() < 0.5 ? -1 : 1, vx = side * (0.4 + rr() * 1.4), vy = 1.3 + rr() * 2, vz = 0.4 + rr() * 1.4, s = 0.035 + rr() * 0.03; if (ag < 0 || ag > 1) continue; const g1 = pennRun(tb, round), k = Math.pow(g1.sp, 0.7) * (round ? 1 : 0.55), y = 0.1 + vy * k * ag - 4.2 * ag * ag; if (y < 0.03) continue; SPRAY.put((round ? -PX : PX) + side * 0.5 + vx * k * ag, y, g1.z + 0.25 + vz * k * ag, s, ag * 9, ag * 7, 0); } SPRAY.end();
  dumpA.draw({ mood: a.u >= 1 ? 'dazed' : 'grit', spin: t * 5, sweat: a.u >= 1 ? 1 : 2, look: [0, 0.5], dust: a.u > 0.6 ? 1 : 0 }); dumpB.draw({ mood: b.u >= 1 ? 'smile' : 'o', look: [-0.6, 0.2], blink: blinkAt(t, 0.3) });
  drawBoard({ mode: 'penn', n: t < T(12, 'slowed') - 0.05 ? 0 : (t < T(12, 'harder') - 0.05 ? 1 : 2) });
  return { a, b };
}
function pennTags(t) {
  tag('PENN STATE FULL-SCALE TESTS', W / 2, 1436, { scale: pop(t, T(12, 'pennsylvania') + 0.1), size: 38 }); tag('300 FT RAMPS · REPORT 1988', W / 2, 1500, { scale: pop(t, T(12, 'tests')), size: 34, rule: '#9AA3AD' });
}
function s18a(t) {       // line 12: two test lanes, the same dump truck in each
  const t0 = C.s18a, t1 = C.s18b; penn(t);
  mv(t, t0, t1, V(0.2, 3.3, 7.2), V(0.1, 3.1, 6.7), V(0, 0.75, -3.6), V(0, 0.7, -3.6), 44);
  paint(P, cam);
  const [lx, ly] = project(V(-PX, 0.1, 1.6), cam), [rx, ry] = project(V(PX, 0.1, 1.6), cam);
  tag('ROUND RIVER GRAVEL', 286, Math.min(1130, ly), { scale: pop(t, t0 + 0.12), size: 37 }); tag('CRUSHED GRAVEL', 806, Math.min(1130, ry), { scale: pop(t, T(12, 'pennsylvania') + 0.2), size: 37, rule: '#9AA3AD' });
  pennTags(t);
}
function s18b(t) {       // the round lane: deeper ruts, a shorter stop
  const t0 = C.s18b, t1 = C.s19a; const { a } = penn(t);
  put(inv, 0.0, 0, -2.3, 1.15);
  mv(t, t0, t1, V(0.2, 2.6, 7.2), V(0.15, 2.5, 6.8), V(0.05, 0.85, -2.6), V(0.05, 0.8, -2.6), 44);
  inv.draw(t, { armL: 2.4, armR: 0.3, pL: 'finger', mouth: 'grin', look: [-0.8, 0.4], bL: 0.8, bR: 0.8, blink: blinkAt(t, 0.2), hop: Math.abs(Math.sin(t * 9)) * 0.25 }); inv.face(cam);
  paint(P, cam);
  pennTags(t);
}

// ================================================================ scene E: rolling resistance as effort (line 13): one truck wheel on concrete, then in pea gravel
const E = new THREE.Scene(); E.background = new THREE.Color(0xEEF1F4); E.fog = new THREE.Fog(0xEEF1F4, 30, 90); lights(E, { pos: [5, 11, 9], span: 9, sunI: 2.1, hemi: 1.3 });
const EF = -0.9;                                               // the floor in front of the bench: the bed is 36 inches deep
mesh(new THREE.PlaneGeometry(200, 200), toon(0xE6E9EE), { r: [-Math.PI / 2, 0, 0], p: [0, EF, 0], to: E, cast: false });
{ const ct = canvasTex(512, 128, (q, w, h) => { q.fillStyle = '#C9CED6'; q.fillRect(0, 0, w, h); q.fillStyle = 'rgba(0,0,0,0.12)'; for (let x = 0; x < w; x += 128) q.fillRect(x, 0, 5, h); const r = rnd(2); for (let i = 0; i < 300; i++) { q.fillStyle = `rgba(255,255,255,${0.1 + r() * 0.15})`; q.fillRect(r() * w, r() * h, 3, 3); } }); ct.wrapS = THREE.RepeatWrapping; ct.repeat.set(2, 1);
  mesh(new THREE.BoxGeometry(6, 0.9, 1.9), new THREE.MeshToonMaterial({ map: ct, gradientMap: GM }), { p: [-3, EF / 2, 0], to: E });
  const gt = canvasTex(1024, 256, (q, w, h) => { q.fillStyle = '#B9C0CA'; q.fillRect(0, 0, w, h); const r = rnd(7); for (let i = 0; i < 1500; i++) { q.fillStyle = ['#F2F3F5', '#E1E5EA', '#D0D5DC', '#C3C9D1'][Math.floor(r() * 4)]; q.beginPath(); q.ellipse(r() * w, r() * h, 9 + r() * 5, 7 + r() * 4, r() * 3, 0, 7); q.fill(); q.strokeStyle = 'rgba(27,27,47,0.25)'; q.lineWidth = 1.5; q.stroke(); } });
  mesh(new THREE.BoxGeometry(6, 0.9, 1.9), [toon(0xC3C9D1), toon(0xC3C9D1), toon(0xB9C0CA), toon(0x8F98A5), new THREE.MeshToonMaterial({ map: gt, gradientMap: GM }), toon(0xC3C9D1)], { p: [3, EF / 2 - 0.02, 0], to: E });
  box(0.08, 1.0, 1.98, toon(0xFFFFFF), { p: [0, EF / 2 + 0.03, 0], to: E }); box(12.2, 0.1, 0.08, toon(0xFFFFFF), { p: [0, 0.03, -0.99], to: E }); }
const PEA = new Inst(2400, roundGeo, 41, [0xF4F5F7, 0xE9ECF0, 0xE1E5EA, 0xD5D9DF]); E.add(PEA.m);
const peaRest = (() => { const r = rnd(99), a = []; for (let i = 0; i < 2400; i++) a.push([0.06 + r() * 3.6, (r() - 0.5) * 1.8, 0.03 + r() * 0.018, r() * 6]); return a; })();
const eWheel = new THREE.Group(); { const w = makeWheel(0.5, 0.34); w.rotation.y = Math.PI / 2; eWheel.add(w); eWheel.userData.w = w; E.add(eWheel); }
const eBoard = makeBoard(E, 1.2, 2.12, -1.5, 0.72, 2.6);
const ruler = new THREE.Group(); { mesh(new THREE.BoxGeometry(0.16, 0.9, 0.03), new THREE.MeshBasicMaterial({ map: canvasTex(64, 360, (q, w, h) => { q.fillStyle = '#FFD23F'; q.fillRect(0, 0, w, h); q.fillStyle = '#111'; for (let i = 0; i <= 36; i++) q.fillRect(0, h - 2 - i * (h - 4) / 36, i % 12 === 0 ? w : (i % 6 === 0 ? w * 0.6 : w * 0.32), i % 12 === 0 ? 5 : 3); }) }), { p: [0, EF / 2, 0], to: ruler }); E.add(ruler); }
function effort(t, wx, sink, o = {}) {
  use(E, inv.mesh, skp.mesh, SPRAY.m); hide(inv.mesh, skp.mesh); [inv, skp].forEach(c => { c.mesh.scale.setScalar(1); c.mesh.rotation.set(0, 0, 0); }); noSmoke();
  eWheel.position.set(wx, 0.5 - sink, 0.15); eWheel.userData.w.rotation.x = 0; eWheel.rotation.z = -(o.roll ?? wx / 0.5);
  PEA.begin(); for (const [x, z, s, a] of peaRest) { const d = x - wx, inTrack = Math.abs(z - 0.15) < 0.2; let y = 0.012 + s * 0.4;
    if (inTrack && wx > 0) { if (d < 0.1 && d > -wx - 0.2 && x > 0.1) y -= 0.05 * clamp(sink / 0.1); if (d > 0.0 && d < 0.75) y += sink * 1.9 * Math.exp(-Math.pow((d - 0.42) / 0.2, 2)); }
    PEA.put(x, y, z, s, 0, a, 0, 0.75); } PEA.end(); ruler.position.set(o.rx ?? 2.35, 0, 0.98); SPRAY.begin().end(); eBoard.visible = !!o.x25;
  drawBoard({ title: 'ROLLING RESISTANCE', hL: 'CONCRETE', hR: 'PEA GRAVEL', vL: '×1', vR: o.x25 ? '×25' : undefined, big: 150 });
}
function s19a(t) {       // line 13: the skeptic rolls a truck wheel across concrete with one finger
  const t0 = C.s19a, t1 = C.s19b, wx = lerp(-3.3, -0.85, seg(t, t0, t1)); effort(t, wx, 0);
  put(skp, wx - 0.86, 0, 0.05, 1);
  look(V(wx - 0.2, 0.95, 5.5), V(wx - 0.3, 0.42, 0), 40);
  skp.draw(t, { armL: 0.3, armR: 1.5, pR: 'finger', mouth: 'o', look: [0.3, -0.5], bL: 0.9, bR: 0.9, squint: 0.2, blink: blinkAt(t, 0.9), hop: Math.abs(Math.sin(t * 9)) * 0.15 }); skp.face(cam);
  paint(E, cam);
  tape('CONCRETE ×1', W / 2, 300, { size: 92, scale: pop(t, t0 + 0.1), rot: -0.02 });
}
function s19b(t) {       // the same wheel in pea gravel: he strains and sweats, it barely moves
  const t0 = C.s19b, t1 = C.s19c, k = seg(t, t0, t1), wx = lerp(0.72, 1.0, eout(k)), sink = 0.13 * eout(clamp(k * 3)); effort(t, wx, sink, { roll: 1.4 + wx * 1.2 });
  const push = Math.sin(t * 11) * 0.03; put(skp, wx - 0.84 + push, 0.0, 0.05, 1);
  look(V(wx - 0.3, 0.8, lerp(5.0, 4.7, k)), V(wx - 0.36, 0.4, 0), 40);
  skp.draw(t, { armL: -1.25, armR: 1.35, lean: 0.42 + push * 2, mouth: 'grit', look: [0.8, 0.2], bL: -0.5, bR: -0.5, squint: 0.7, sweat: 3, flush: 1 }); skp.face(cam);
  const r = rnd(5); SPRAY.begin(); for (let i = 0; i < 10; i++) { const a = ((t * 1.7 + r()) % 1); SPRAY.put(wx + 0.45 + a * 0.4, 0.2 + 0.5 * a - 1.3 * a * a, 0.15 + (r() - 0.5) * 0.4, 0.035, a * 9, 0, a * 5); } SPRAY.end();
  paint(E, cam);
  const tk = T(13, 'twenty-five') - 0.06, sc = eout(seg(t, tk, tk + 0.28));
  tape('PEA GRAVEL', W / 2, 232, { size: 84, scale: pop(t, t0 + 0.1), rot: -0.02 });
  if (t > tk) { ctx.save(); ctx.beginPath(); ctx.rect(W / 2 - 240, 300, 480, 170); ctx.clip(); tape('×25', W / 2, 385 + (1 - sc) * 190, { size: 124, color: RED, rot: -0.02 }); ctx.restore(); }
}
function s19c(t) {       // wider: the inventor in a trench beside the ruler; the board gives the table
  const t0 = C.s19c, t1 = C.s20a, k = seg(t, t0, t1); effort(t, 1.0, 0.13, { roll: 2.6, x25: true, rx: 2.42 });
  put(skp, 0.2, 0.0, 0.05, 1); put(inv, 1.95, EF, 1.2, 1);
  mv(t, t0, t1, V(1.2, 0.3, 8.7), V(1.2, 0.28, 8.4), V(1.2, -0.2, 0), V(1.2, -0.21, 0), 40);
  skp.draw(t, { armL: 0.2, armR: 1.0, lean: 0.5, mouth: 'jaw', look: [0.2, 0.6], bL: 0.6, bR: 0.6, squint: 0.5, sweat: 3, flush: 0.7 }); skp.face(cam);
  inv.draw(t, { armL: 0.3, armR: 2.2, pR: 'finger', mouth: 'grin', look: [0.7, -0.5], bL: 0.7, bR: 0.7, blink: blinkAt(t, 0.2) }); inv.face(cam);
  paint(E, cam);
  const [rx, ry] = project(V(2.42, 0.02, 0.98), cam);
  tag('36 IN MIN DEPTH', clamp(rx + 10, 250, 800), ry - 44, { scale: pop(t, t0 + 0.25), size: 44 });
  tag('DESIGN COEFFICIENTS · CALTRANS 1986', W / 2, 1452, { scale: pop(t, t0 + 0.4), size: 38, rule: '#9AA3AD' });
}

// ================================================================ the way out (line 14) and the last word (line 15), back at the test site
const anchor = new THREE.Group(); { box(0.62, 0.5, 0.62, toon(0xC9CED6), { p: [0, 0.25, 0], to: anchor }); mesh(new THREE.TorusGeometry(0.11, 0.03, 8, 16), toon(0x59626F), { p: [0, 0.56, 0], r: [0, Math.PI / 2, 0], to: anchor }); mesh(new THREE.BoxGeometry(0.64, 0.1, 0.64), new THREE.MeshToonMaterial({ map: canvasTex(256, 32, (q, w, h) => hazard(q, 0, 0, w, h, 12)), gradientMap: GM }), { p: [0, 0.44, 0], to: anchor }); A.add(anchor); anchor.visible = false; }
const ropes = []; for (let i = 0; i < 2; i++) ropes.push(cyl(0.036, 0.036, 1, toon(i ? 0x4A5260 : 0x1b1b2f), { to: A, cast: false }, 8));
function rope(i, a, b) { const m = ropes[i], d = b.clone().sub(a); m.visible = true; m.position.copy(a).addScaledVector(d, 0.5); m.scale.set(1, d.length(), 1); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.clone().normalize()); }
const MARB = new Inst(150, new THREE.SphereGeometry(1, 14, 10), 51, [0xFFFFFF, 0xDDEBF5, 0xC9D8E6, 0xEEF3F8, 0xD7262E, 0xE9ECF0, 0xBFD3E3]); A.add(MARB.m);
function towing(t, pull) {                     // the red truck in the bed, the tow truck on the pavement chained to its anchor block
  arena(t, { keepBed: true, board: { mode: 'result', n: 2 } }); const z = GZ1 + pull * 0.55, sink = 0.2 - pull * 0.09;
  hero.root.position.set(GX, -sink, z); hero.root.rotation.set(-0.03 * pull, 0, 0); hero.spin(z * 4); bedUpdate(z + 0.5, 0.2, { wave: 1 - pull * 0.4 });
  use(A, tow.root, anchor, ...ropes); tow.reset(); tow.root.scale.setScalar(0.72); const str = 0.03 * Math.sin(t * 26);
  gantry.visible = false; tow.root.position.set(GX - 0.05, 0, ZR + 1.75); tow.body.rotation.x = 0.06 + str; tow.spin(-t * 9); anchor.position.set(GX + 1.0, 0, ZR + 2.3); A.updateMatrixWorld(true);
  rope(0, tow.root.localToWorld(V(0, 1.42, -1.95)), hero.root.localToWorld(V(0, 0.42, 0.5))); rope(1, tow.root.localToWorld(V(0.5, 0.45, 0.2)), anchor.localToWorld(V(-0.1, 0.56, 0)));
  tow.draw({ mood: 'grit', sweat: 3, drip: (t * 1.3) % 1, look: [0, 0.4] }); if (tow.drum) tow.drum.rotation.x = t * 7;
}
function s20a(t) {       // line 14: getting out takes a tow truck
  const t0 = C.s20a, t1 = C.s20b, k = seg(t, t0, t1); towing(t, ease(k) * 0.5);
  const st = t > T(14, 'truck') - 0.05; put(skp, GX - 0.98, 0, ZR + 2.4, 1);
  mv(t, t0, t1, V(GX - 1.4, 3.0, ZR + 8.6), V(GX - 1.3, 2.9, ZR + 8.3), V(GX, 0.42, ZR + 1.1), V(GX, 0.4, ZR + 1.1), 40);
  hero.draw({ mood: 'flat', look: [-0.3, 0.6], dust: 1, sweat: 1 });
  skp.draw(t, { armL: 2.0, armR: 0.4, pL: 'finger', mouth: st ? 'talk' : 'smug', look: [-0.6, -0.3], bL: 1.0, bR: 0.2, dust: 1, blink: blinkAt(t, 0.9) }); skp.face(cam);
  paint(A, cam);
  const [sx, sy] = project(skp.mesh.position.clone().add(V(0, 1.12, 0)), cam);
  tag('STUCK!', clamp(sx + 40, 200, 880), sy, { scale: pop(t, T(14, 'truck') - 0.05), size: 60, rot: -0.05 });
}
function s20b(t) {       // "Stuck is the whole design": the dusty skeptic points, the inventor nods
  const t0 = C.s20b, t1 = C.s21a, k = seg(t, t0, t1); towing(t, 0.5 + ease(k) * 0.5);
  put(skp, GX - 0.42, 0, ZR + 5.3, 1); put(inv, GX + 0.36, 0, ZR + 5.05, 1);
  mv(t, t0, t1, V(GX - 0.05, 1.0, ZR + 8.7), V(GX - 0.05, 0.98, ZR + 8.35), V(GX - 0.03, 0.52, ZR + 5.2), V(GX - 0.03, 0.5, ZR + 5.2), 38);
  const late = t > T(14, 'design') - 0.05;
  hero.draw({ mood: 'relief', dust: 1, sweat: 1 });
  skp.draw(t, { armL: 0.3, armR: late ? 0.4 : 2.3, pR: late ? undefined : 'finger', mouth: late ? 'flat' : 'o', look: late ? [0.8, 0.1] : [0, 0], bL: late ? -0.3 : 1.2, bR: late ? 0.9 : 1.2, dust: 1, blink: blinkAt(t, 0.9) }); skp.face(cam);
  inv.draw(t, { armL: 0.3, armR: 0.3, mouth: 'grin', look: [-0.6, 0.1 + 0.5 * Math.sin(t * 9)], bL: 0.7, bR: 0.7, hop: Math.abs(Math.sin(t * 9)) * 0.22, blink: blinkAt(t, 0.2) }); inv.face(cam);
  paint(A, cam);
  tape('STUCK = THE DESIGN', W / 2, 300, { size: 82, scale: pop(t, T(14, 'stuck') - 0.06), rot: -0.025 });
}
function quoteCard(t, t0) {                    // the 1986 design guide, word for word; MARBLES stays under tape until it is spoken
  const k = pop(t, t0, 0.3); if (k <= 0) return; const cw = 960, ch = 452, cy = 318;
  ctx.save(); ctx.translate(W / 2, cy); ctx.rotate(-0.012); ctx.scale(k, k);
  ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.fillRect(-cw / 2 + 10, -ch / 2 + 12, cw, ch); ctx.fillStyle = '#FFFFFF'; ctx.fillRect(-cw / 2, -ch / 2, cw, ch); ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.strokeRect(-cw / 2, -ch / 2, cw, ch); ctx.fillStyle = RED; ctx.fillRect(-cw / 2, -ch / 2, 16, ch);
  ctx.font = '900 50px Inter'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; const x0 = -cw / 2 + 52, lines = ['“IDEALLY, MARBLES WOULD BE', 'THE ANSWER. HOWEVER,', 'ECONOMIC LIMITATIONS', 'PRESCRIBE SOMETHING ELSE.”'];
  lines.forEach((ln, i) => { ctx.fillStyle = '#111'; ctx.fillText(ln, x0, -ch / 2 + 70 + i * 72); });
  const pre = ctx.measureText('“IDEALLY, ').width, mw = ctx.measureText('MARBLES').width, said = t >= T(15, 'marbles') - 0.03;
  ctx.fillStyle = '#FFFFFF'; ctx.fillRect(x0 + pre - 4, -ch / 2 + 40, mw + 8, 62); ctx.fillStyle = RED; ctx.fillText('MARBLES', x0 + pre, -ch / 2 + 70);
  if (!said) { ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.fillRect(x0 + pre - 5, -ch / 2 + 45, mw + 14, 60); ctx.fillStyle = YEL; ctx.fillRect(x0 + pre - 10, -ch / 2 + 38, mw + 14, 60); ctx.save(); ctx.beginPath(); ctx.rect(x0 + pre - 10, -ch / 2 + 38, mw + 14, 60); ctx.clip(); ctx.fillStyle = 'rgba(17,17,17,0.9)'; for (let i = 0; i < 6; i++) { ctx.beginPath(); const sx = x0 + pre - 30 + i * 62; ctx.moveTo(sx + 8, -ch / 2 + 98); ctx.lineTo(sx + 30, -ch / 2 + 98); ctx.lineTo(sx + 52, -ch / 2 + 38); ctx.lineTo(sx + 30, -ch / 2 + 38); ctx.closePath(); ctx.fill(); } ctx.restore(); }
  else { const u = seg(t, T(15, 'marbles') - 0.03, T(15, 'marbles') + 0.3); if (u < 1) { ctx.save(); ctx.translate(x0 + pre + mw / 2, -ch / 2 + 68 - u * 150); ctx.rotate(-0.5 * u); ctx.globalAlpha = 1 - u; ctx.fillStyle = YEL; ctx.fillRect(-mw / 2 - 10, -30, mw + 14, 60); ctx.beginPath(); ctx.rect(-mw / 2 - 10, -30, mw + 14, 60); ctx.clip(); ctx.fillStyle = 'rgba(17,17,17,0.9)'; for (let i = 0; i < 6; i++) { ctx.beginPath(); const sx = -mw / 2 - 30 + i * 62; ctx.moveTo(sx + 8, 30); ctx.lineTo(sx + 30, 30); ctx.lineTo(sx + 52, -30); ctx.lineTo(sx + 30, -30); ctx.closePath(); ctx.fill(); } ctx.restore(); } }
  ctx.font = '800 36px Inter'; ctx.fillStyle = '#4A5260'; ctx.fillText('· CALTRANS DESIGN GUIDE, 1986', x0, ch / 2 - 52);
  ctx.restore();
}
const MX = GX, MZ = ZR + 3.6;
function marbleScene(t) {
  arena(t, { board: { mode: 'result', n: 2 } }); gantry.visible = false; hero.root.position.set(MX, 0, MZ - 2.0); hero.spin(0);
  const p0 = T(15, 'would') - 0.05, n = Math.round(150 * seg(t, p0, p0 + 0.9)), r = rnd(77), src = V(MX - 0.4, 0.4, MZ + 0.56); MARB.begin();
  for (let i = 0; i < n; i++) { const tb = p0 + i / 150 * 0.9, a = t - tb, vx = 0.6 + r() * 2.6, vz = (r() - 0.3) * 1.8, s = 0.045 + r() * 0.02, tf = 0.29; if (a < 0) { r(); continue; }
    let x, y, z; if (a < tf) { x = src.x + vx * a * 0.5; y = src.y - 4.6 * a * a; z = src.z + vz * a * 0.4; } else { const b = a - tf, dec = (1 - Math.exp(-b * 1.6)) / 1.6; x = src.x + vx * tf * 0.5 + vx * dec; z = src.z + vz * tf * 0.4 + vz * dec + 0.25 * dec; y = s + Math.abs(Math.sin(b * 9)) * 0.16 * Math.exp(-b * 3.2); }
    MARB.put(x, Math.max(s, y), z, s, a * 6, 0, a * 5); }
  MARB.end(); return n;
}
function s21a(t) {       // line 15: the ideal filling... the inventor drags in a sack; the truck eyes it
  const t0 = C.s21a, t1 = C.s21b, k = seg(t, t0, t1); marbleScene(t);
  put(inv, MX - 0.72 - (1 - ease(k)) * 0.5, 0, MZ + 0.5, 1);
  mv(t, t0, t1, V(MX, 1.15, MZ + 7.2), V(MX, 1.1, MZ + 6.9), V(MX, 0.47, MZ + 0.5), V(MX, 0.47, MZ + 0.5), 40);
  hero.draw({ mood: 'worry', look: [-0.7, 0.7], pupil: 0.8 });
  inv.draw(t, { armL: 0.3, armR: 1.2, pR: 'sack', sackA: 0.2 * Math.sin(t * 8), mouth: 'grin', look: [0.7, 0.2], bL: 0.7, bR: 0.7, lean: 0.12, blink: blinkAt(t, 0.2), hop: Math.abs(Math.sin(t * 8)) * 0.12 }); inv.face(cam);
  const wk = ease(seg(t, t0 + 0.45, t1)); put(skp, MX + 0.78 + (1 - wk) * 1.3, 0, MZ + 0.7, 1); skp.draw(t, { armL: 0.5, armR: 0.3, pL: 'clip', mouth: 'flat', look: [-0.8, 0.3], bL: -0.3, bR: 1.3, dust: 1, hop: wk < 1 ? Math.abs(Math.sin(t * 9)) * 0.2 : 0 }); skp.face(cam);
  paint(A, cam);
}
function s21b(t) {       // "California's engineers wrote": the quote card; MARBLES still under tape
  const t0 = C.s21b, t1 = C.s21c; marbleScene(t);
  put(inv, MX - 0.72, 0, MZ + 0.5, 1); put(skp, MX + 0.78, 0, MZ + 0.7, 1);
  mv(t, t0, t1, V(MX, 1.1, MZ + 6.9), V(MX, 1.1, MZ + 6.75), V(MX, 0.47, MZ + 0.5), V(MX, 0.47, MZ + 0.5), 40);
  hero.draw({ mood: 'gulp', look: [-0.7, 0.6], sweat: 1 });
  inv.draw(t, { armL: 0.3, armR: 1.6, pR: 'sack', sackA: 0.3, mouth: 'grin', look: [0.6, -0.6], bL: 0.8, bR: 0.8, blink: blinkAt(t, 0.2) }); inv.face(cam);
  skp.draw(t, { armL: 0.5, armR: 0.3, pL: 'clip', mouth: 'flat', look: [-0.3, -0.9], bL: -0.3, bR: 1.3, dust: 1, blink: blinkAt(t, 0.9) }); skp.face(cam);
  paint(A, cam);
  quoteCard(t, t0 + 0.05);
}
function s21c(t) {       // "would be marbles": she pours, the truck stares, the skeptic slips on one
  const t0 = C.s21c; marbleScene(t);
  const slip = ease(seg(t, T(15, 'marbles') + 0.38, T(15, 'marbles') + 0.72));
  put(inv, MX - 0.72, 0, MZ + 0.5, 1); put(skp, MX + 0.78 + slip * 0.1, slip * 0.28 * Math.sin(slip * Math.PI) + slip * 0.1, MZ + 0.7, 1);
  mv(t, t0, LAST + 0.3, V(MX, 1.1, MZ + 6.75), V(MX, 1.08, MZ + 6.5), V(MX, 0.47, MZ + 0.5), V(MX, 0.46, MZ + 0.5), 40);
  hero.draw({ mood: slip > 0.2 ? 'alarm' : 'o', look: [slip > 0.2 ? 0.7 : -0.2, 0.9], pupil: 0.6 });
  inv.draw(t, { armL: 0.3, armR: 1.6, pR: 'sack', sackA: lerp(0.3, 2.2, ease(seg(t, t0, t0 + 0.2))), mouth: 'grin', look: [0.6, 0.6], bL: 0.9, bR: 0.9 }); inv.face(cam);
  skp.draw(t, { armL: slip > 0 ? 2.7 : 0.5, armR: slip > 0 ? 2.5 : 0.3, pL: slip > 0 ? undefined : 'clip', mouth: slip > 0 ? 'jaw' : 'o', look: [-0.4, slip > 0 ? -0.6 : 0.8], pupil: slip > 0 ? 0.55 : 1, bL: 1.5, bR: 1.5, dust: 1, lean: slip * 1.2, sweat: slip > 0 ? 2 : 0 }); skp.face(cam);
  paint(A, cam);
  quoteCard(t, C.s21b + 0.05);
  endCard(t);
}
function endCard(t) {    // the WHERE IT GOES stamp alone about 1.5 s, then NEXT
  const e = seg(t, LAST + 0.06, LAST + 0.5); if (e <= 0) return;
  ctx.save(); ctx.globalAlpha = clamp(e * 2.4); ctx.fillStyle = '#F4F6F8'; ctx.fillRect(0, 0, W, H); ctx.restore();
  const pts = []; for (let i = 0; i <= 50; i++) { const ang = -Math.PI / 2 + i / 50 * Math.PI * 2; pts.push([W / 2 + Math.cos(ang) * 330, 760 + Math.sin(ang) * 330]); }
  routeDots(pts, e, { r: 11, gap: 40 });
  stamp('WHERE IT GOES', W / 2, 760, seg(t, LAST + 0.3, LAST + 0.6), { size: 92, rot: -0.08 });
  const n = eout(seg(t, LAST + 1.62, LAST + 1.95)); if (n > 0) {
    ctx.save(); ctx.globalAlpha = n; ctx.translate(0, (1 - n) * 60);
    tag('NEXT: A TRUCK THAT MOVES', W / 2, 1200, { size: 50 }); tag('A CONCRETE WALL', W / 2, 1310, { size: 50 });
    ctx.font = '900 34px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const label = 'TOMORROW · SUBSCRIBE', lw = ctx.measureText(label).width + 56;
    ctx.fillStyle = RED; ctx.beginPath(); ctx.roundRect(W / 2 - lw / 2, 1395, lw, 58, 29); ctx.fill(); ctx.fillStyle = '#FFFFFF'; ctx.fillText(label, W / 2, 1426); ctx.restore();
  }
}

// ---------------------------------------------------------------- timeline
const SHOTS = [[0, s01], [C.s02, s02], [C.s03, s03], [C.s04, s04], [C.s05, s05], [C.s06, s06], [C.s07a, s07a], [C.s07b, s07b], [C.s08, s08], [C.s09a, s09a], [C.s09b, s09b], [C.s10, s10], [C.s11, s11], [C.s12, s12], [C.s13a, s13a], [C.s13b, s13b], [C.s14, s14], [C.s15a, s15a], [C.s15b, s15b],
  [C.s16a, s16a], [C.s16b, s16b], [C.s17, s17], [C.s17b, s17b], [C.s18a, s18a], [C.s18b, s18b], [C.s19a, s19a], [C.s19b, s19b], [C.s19c, s19c], [C.s20a, s20a], [C.s20b, s20b], [C.s21a, s21a], [C.s21b, s21b], [C.s21c, s21c]];
const SOFT = new Set([C.s17, C.s21b, C.s21c]);                 // one continuous view: no white flash on these joins
export function frame(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  let k = 0; for (let i = 0; i < SHOTS.length; i++) if (t >= SHOTS[i][0]) k = i; SHOTS[k][1](t);
  let fl = 0; for (let i = 1; i < SHOTS.length; i++) { const c = SHOTS[i][0]; if (!SOFT.has(c) && t >= c && t < c + 0.1) fl = Math.max(fl, (1 - (t - c) / 0.1) * 0.2); }
  finish(t, { flash: fl });
}
window.frame = frame; window.DUR = TM.dur; window.CUTS = C; window.ready = true;
