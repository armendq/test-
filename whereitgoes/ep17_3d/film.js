// Where It Goes 17 (3D): New York subway cars shoved into the sea to become reefs (scenario WIG-B2), first CONTEST PILOT film.
// Dramatized: the Where It Goes test crew (the inventor and the skeptic), the contest and the side-by-side lanes are invented. Facts in sources.md.
import { THREE, W, H, ctx, clamp, lerp, seg, ease, eout, ein, eback, V, vlerp, rnd, toon, mesh, box, cyl, sph, cone, lights, skyDome, project, setCaptions, finish, paint, camera, aim, canvasTex, GM } from './core.js';

const TM = await (await fetch('./timing.json')).json();
setCaptions(await (await fetch('./captions.json')).json());
const T = (l, w) => { const v = TM.w[`${l}:${w}`]; if (v === undefined) throw new Error(`no word ${l}:${w}`); return v; };
const cam = camera(38);
const fov = (f) => { cam.fov = f; cam.updateProjectionMatrix(); };
const mv = (t, t0, t1, p0, p1, l0, l1, f = 38) => { const u = ease(seg(t, t0, t1)); aim(cam, vlerp(p0, p1, u), vlerp(l0, l1, u)); fov(f); };
const pop = (t, t0, d = 0.22) => (t < t0 ? 0 : eback(seg(t, t0, t0 + d)));
const blinkAt = (t, ph = 0) => (((t * 0.8 + ph) % 2.9) < 0.12 ? 1 : 0);
const INK = '#1b1b2f', RED = '#D7262E', YEL = '#FFD23F', GRN = '#1E8A4C';
const LAST = 59.14;                                            // end of the last spoken word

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
function routeDots(pts, k, o = {}) {           // the dotted route line in screen space (signature)
  if (k <= 0 || pts.length < 2) return; let L = 0; const seglen = []; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seglen.push(d); L += d; }
  const stop = L * k, gap = o.gap ?? 34; ctx.save(); ctx.fillStyle = o.color ?? RED; ctx.globalAlpha = o.a ?? 1;
  let acc = 0, next = 0;
  for (let i = 1; i < pts.length && acc < stop; i++) { const d = seglen[i - 1]; while (next <= acc + d && next <= stop) { const u = (next - acc) / d; ctx.beginPath(); ctx.arc(lerp(pts[i - 1][0], pts[i][0], u), lerp(pts[i - 1][1], pts[i][1], u), o.r ?? 9, 0, 7); ctx.fill(); next += gap; } acc += d; }
  ctx.restore();
}
function paper(x, y, w, h, o = {}) {           // a white calendar sheet with a big title
  const s = o.scale ?? 1; if (s <= 0.001) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot ?? 0.03); ctx.scale(s, s * (o.flip ?? 1));
  ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.fillRect(-w / 2 + 10, -h / 2 + 12, w, h);
  ctx.fillStyle = '#FFFFFF'; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.strokeRect(-w / 2, -h / 2, w, h);
  ctx.fillStyle = RED; ctx.fillRect(-w / 2, -h / 2, w, 46); ctx.fillStyle = '#FFFFFF'; for (const sx of [-1, 1]) { ctx.beginPath(); ctx.arc(sx * w * 0.3, -h / 2 + 23, 10, 0, 7); ctx.fill(); }
  ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = `900 ${o.ts ?? 120}px Inter`; ctx.fillText(o.title ?? '', 0, 23 + (o.sub ? -24 : 0));
  if (o.sub) { ctx.font = '800 40px Inter'; ctx.fillStyle = '#4A5260'; ctx.fillText(o.sub, 0, h / 2 - 50); }
  ctx.restore();
}
function hazard(g, x, y, w, h, sw = 16) {      // yellow and black hazard tape on a canvas
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.fillStyle = YEL; g.fillRect(x, y, w, h); g.fillStyle = '#111';
  for (let i = -h; i < w + h; i += sw * 2) { g.beginPath(); g.moveTo(x + i, y + h); g.lineTo(x + i + sw, y + h); g.lineTo(x + i + sw + h, y); g.lineTo(x + i + h, y); g.closePath(); g.fill(); }
  g.restore();
}
function sweatDrop(g, x, y, r = 1) { g.beginPath(); g.moveTo(x, y - 30 * r); g.quadraticCurveTo(x + 22 * r, y + 4 * r, x, y + 18 * r); g.quadraticCurveTo(x - 22 * r, y + 4 * r, x, y - 30 * r); g.fillStyle = '#9ED8FF'; g.fill(); g.lineWidth = 5 * r; g.strokeStyle = INK; g.stroke(); g.fillStyle = 'rgba(255,255,255,0.8)'; g.beginPath(); g.ellipse(x - 6 * r, y - 2 * r, 4 * r, 7 * r, -0.3, 0, 7); g.fill(); }

// ---------------------------------------------------------------- the hero: a stripped subway car with a face (no logo, no route sign, no number)
function growthDots(q, w, h, k, seed) {        // mussels (dark) and oysters (pale) on steel
  if (k <= 0) return; const r = rnd(seed); q.fillStyle = `rgba(96,122,88,${0.3 * k})`; q.fillRect(0, 0, w, h);
  const n = Math.round(w * h / 1300 * k);
  for (let i = 0; i < n; i++) { const x = r() * w, y = r() * h, a = r() * 3;
    if (r() < 0.62) { q.fillStyle = '#1E2633'; q.beginPath(); q.ellipse(x, y, 10, 5, a, 0, 7); q.fill(); q.fillStyle = 'rgba(130,150,200,0.55)'; q.beginPath(); q.ellipse(x - 2, y - 1, 4, 1.6, a, 0, 7); q.fill(); }
    else { q.fillStyle = '#DAD3BF'; q.beginPath(); q.ellipse(x, y, 10 + r() * 6, 7 + r() * 4, a, 0, 7); q.fill(); q.strokeStyle = 'rgba(110,100,80,0.8)'; q.lineWidth = 2; q.stroke(); } }
}
function sideTex(steel, growth, seed) {
  return canvasTex(1024, 300, (q, w, h) => {
    if (steel) { const gr = q.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#E9ECF0'); gr.addColorStop(0.5, '#C4CAD2'); gr.addColorStop(1, '#AEB5BF'); q.fillStyle = gr; q.fillRect(0, 0, w, h); q.fillStyle = 'rgba(255,255,255,0.45)'; for (let y = 160; y < h - 34; y += 16) q.fillRect(0, y, w, 4); }
    else { q.fillStyle = RED; q.fillRect(0, 0, w, h); q.fillStyle = 'rgba(255,255,255,0.12)'; q.fillRect(0, 20, w, 14); }
    q.fillStyle = steel ? '#8A929E' : '#A51B21'; q.fillRect(0, 0, w, 20); q.fillStyle = '#2B2F38'; q.fillRect(0, h - 34, w, 34);
    const hole = '#262B33';
    for (const u of [0.21, 0.5, 0.79]) { q.fillStyle = hole; q.fillRect(u * w - 40, 40, 80, h - 74); q.strokeStyle = steel ? '#7E8692' : '#8E161B'; q.lineWidth = 6; q.strokeRect(u * w - 40, 40, 80, h - 74); }
    for (const u of [0.07, 0.315, 0.395, 0.605, 0.685, 0.93]) { q.fillStyle = hole; q.beginPath(); q.roundRect(u * w - 34, 54, 68, 92, 10); q.fill(); }
    growthDots(q, w, h, growth, seed);
  });
}
const SIDE = { red: sideTex(false, 0, 1), redG: sideTex(false, 1, 2), steel: sideTex(true, 0, 3), steelG: sideTex(true, 0.45, 4) };
const FW = 512, FH = 568;
function drawFront(g, s, o) {
  g.clearRect(0, 0, FW, FH); g.save(); g.lineJoin = g.lineCap = 'round';
  if (o.steel) { const gr = g.createLinearGradient(0, 0, FW, 0); gr.addColorStop(0, '#A9B1BC'); gr.addColorStop(0.45, '#F2F4F7'); gr.addColorStop(1, '#B3BAC4'); g.fillStyle = gr; g.fillRect(0, 0, FW, FH); g.fillStyle = 'rgba(110,118,130,0.25)'; for (let x = 10; x < FW; x += 32) g.fillRect(x, 0, 6, FH); }
  else { g.fillStyle = RED; g.fillRect(0, 0, FW, FH); g.fillStyle = 'rgba(255,255,255,0.13)'; g.fillRect(0, 24, FW, 16); }
  g.fillStyle = o.steel ? '#8A929E' : '#A51B21'; g.fillRect(0, 0, FW, 24);
  g.fillStyle = '#2B2F38'; g.fillRect(0, FH - 58, FW, 58); g.fillStyle = '#454D5A'; g.fillRect(0, FH - 58, FW, 9);
  growthDots(g, FW, FH, s.growth ?? 0, 9);
  const m = s.mood ?? 'smile', lk = s.look ?? [0, 0], ey = 200;
  const B = { alarm: [1, 1], worry: [1.1, -0.2], wince: [0.9, -0.5], gulp: [1, 0.1], grin: [-0.2, 0.3], proud: [-0.5, 0.5], smug: [-0.4, 0.2], puff: [-0.5, 0.2], smile: [0, 0], flat: [-0.4, -0.4], sad: [1, -0.3] }[m] ?? [0, 0];
  const cheek = m === 'puff' ? 1.9 : 1;
  [-1, 1].forEach(sx => { g.fillStyle = 'rgba(255,140,130,0.55)'; g.beginPath(); g.ellipse(256 + sx * 178, 370, 46 * cheek, 28 * cheek, 0, 0, 7); g.fill(); });
  [-1, 1].forEach(sx => {
    const ex = 256 + sx * 116;
    g.fillStyle = '#23272F'; g.beginPath(); g.roundRect(ex - 90, ey - 96, 180, 192, 28); g.fill();
    if (o.shades) {
      g.fillStyle = '#121419'; g.beginPath(); g.roundRect(ex - 98, ey - 66, 196, 140, 44); g.fill(); g.lineWidth = 8; g.strokeStyle = '#3A3F4A'; g.stroke();
      g.fillStyle = 'rgba(255,255,255,0.42)'; g.beginPath(); g.moveTo(ex - 60, ey - 60); g.lineTo(ex - 20, ey - 60); g.lineTo(ex - 76, ey + 40); g.lineTo(ex - 96, ey + 10); g.closePath(); g.fill();
      if ((s.crack ?? 0) > 0 && sx < 0) { g.strokeStyle = '#FFFFFF'; g.lineWidth = 6; g.beginPath(); const cxk = ex + 10, cyk = ey; [[-70, -50], [60, -55], [70, 40], [-50, 60], [-90, 0]].forEach(([dx, dy]) => { g.moveTo(cxk, cyk); g.lineTo(cxk + dx * 0.55, cyk + dy * 0.5 + 8); g.lineTo(cxk + dx, cyk + dy); }); g.stroke(); }
    } else if ((s.blink ?? 0) > 0.5) { g.strokeStyle = '#FFFFFF'; g.lineWidth = 14; g.beginPath(); g.moveTo(ex - 60, ey + 10); g.quadraticCurveTo(ex, ey + 44, ex + 60, ey + 10); g.stroke(); }
    else {
      const wy = m === 'wince' ? 0.3 : (m === 'flat' ? 0.62 : 1);
      g.fillStyle = '#FFFFFF'; g.beginPath(); g.ellipse(ex, ey + 4 + (1 - wy) * 30, 76, 84 * wy, 0, 0, 7); g.fill();
      const pr = (s.pupil ?? (m === 'alarm' ? 0.5 : 1)) * 30, py = ey + 4 + (1 - wy) * 30 + lk[1] * 38 * wy;
      g.fillStyle = '#111'; g.beginPath(); g.arc(ex + lk[0] * 34, py, pr * Math.min(1, wy * 1.6), 0, 7); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(ex + lk[0] * 34 + pr * 0.35, py - pr * 0.4, Math.max(3, pr * 0.3), 0, 7); g.fill();
      if (m === 'flat') { g.fillStyle = RED; g.fillRect(ex - 80, ey - 90, 160, 64 + (1 - wy) * 40); }   // half-shut lids
    }
    const by = ey - 128 - (m === 'alarm' ? 6 : 0), inner = ex - sx * 66, outer = ex + sx * 66, ofs = sx < 0 ? (s.bL ?? 0) : (s.bR ?? 0);
    g.strokeStyle = '#111'; g.lineWidth = 24; g.beginPath(); g.moveTo(outer, by - (B[1] + ofs) * 26); g.lineTo(inner, by - (B[0] + ofs) * 26); g.stroke();
  });
  const my = 418; g.lineWidth = 14; g.strokeStyle = '#111'; g.fillStyle = '#6E2328'; g.beginPath();
  if (m === 'grin' || m === 'proud') { const wd = m === 'proud' ? 112 : 92; g.moveTo(256 - wd, my - 34); g.quadraticCurveTo(256, my + 110, 256 + wd, my - 34); g.closePath(); g.fill(); g.stroke(); g.save(); g.clip(); g.fillStyle = '#FFFFFF'; g.fillRect(150, my - 40, 212, 30); g.restore(); g.beginPath(); g.moveTo(256 - wd, my - 34); g.quadraticCurveTo(256, my + 110, 256 + wd, my - 34); g.closePath(); g.stroke(); }
  else if (m === 'o') { g.ellipse(256, my, 34, 42, 0, 0, 7); g.fill(); g.stroke(); }
  else if (m === 'alarm') { g.ellipse(256, my + 8, 46, 62, 0, 0, 7); g.fill(); g.stroke(); }
  else if (m === 'puff') { g.ellipse(256, my + 4, 16, 18, 0, 0, 7); g.fill(); g.stroke(); }
  else if (m === 'worry' || m === 'sad') { g.arc(256, my + 70, 66, 1.22 * Math.PI, 1.78 * Math.PI); g.stroke(); }
  else if (m === 'wince') { g.fillStyle = '#FFFFFF'; g.roundRect(256 - 84, my - 34, 168, 64, 20); g.fill(); g.stroke(); g.beginPath(); for (const x of [-42, 0, 42]) { g.moveTo(256 + x, my - 34); g.lineTo(256 + x, my + 30); } g.moveTo(256 - 84, my - 2); g.lineTo(256 + 84, my - 2); g.lineWidth = 6; g.stroke(); }
  else if (m === 'gulp') { g.moveTo(256 - 70, my); for (let i = 1; i <= 8; i++) g.lineTo(256 - 70 + i * 17.5, my + (i % 2 ? -12 : 12)); g.stroke(); }
  else if (m === 'smug') { g.moveTo(256 - 80, my + 8); g.quadraticCurveTo(256 + 10, my + 46, 256 + 86, my - 26); g.stroke(); }
  else if (m === 'flat') { g.moveTo(256 - 64, my + 8); g.lineTo(256 + 64, my + 8); g.stroke(); }
  else { g.arc(256, my - 40, 74, 0.2 * Math.PI, 0.8 * Math.PI); g.stroke(); }
  const drops = [[478, 110, 1.1], [38, 150, 0.9], [484, 300, 0.8]];
  for (let i = 0; i < (s.sweat ?? 0) && i < 3; i++) sweatDrop(g, drops[i][0], drops[i][1] + (s.drip ?? 0) * 60, drops[i][2] * 1.3);
  g.restore();
}
class Car {
  constructor(o = {}) {
    this.o = o; const L = this.L = o.L ?? 3.4, Hh = this.Hh = o.H ?? 1.0, D = this.D = o.D ?? 0.9;
    this.c = document.createElement('canvas'); this.c.width = FW; this.c.height = FH; this.cg = this.c.getContext('2d');
    this.tex = new THREE.CanvasTexture(this.c); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 8;
    this.side = toon(0xffffff, { map: o.steel ? SIDE.steel : SIDE.red });
    const end = toon(o.steel ? 0xC3C9D1 : 0xC22027), roof = toon(o.steel ? 0xB8BFC8 : 0x9AA3AD), bot = toon(0x2B2F38);
    this.root = new THREE.Group();
    this.body = new THREE.Mesh(new THREE.BoxGeometry(L, Hh, D), [new THREE.MeshBasicMaterial({ map: this.tex }), end, roof, bot, this.side, this.side]);
    this.body.position.y = Hh / 2; this.body.castShadow = this.body.receiveShadow = true; this.root.add(this.body);
    box(L * 0.9, 0.06, D * 0.5, roof, { p: [0, Hh + 0.03, 0], to: this.root });
    this.key = ''; this.draw({});
  }
  draw(s) { const k = JSON.stringify(s); if (k === this.key) return; this.key = k; drawFront(this.cg, s, this.o); this.tex.needsUpdate = true; }
  setSide(tex) { if (this.side.map !== tex) { this.side.map = tex; this.side.needsUpdate = true; } }
  frontPos(dy = 0.5) { this.root.updateMatrixWorld(true); return this.root.localToWorld(V(this.L / 2, this.Hh * dy, 0)); }
}

// ---------------------------------------------------------------- the Where It Goes test crew (drawn cards, expressive faces)
class Crew {
  constructor(o = {}) {
    this.o = Object.assign({ skin: '#F2C8A2', hair: '#5A3A26', woman: false, h: 1.0, jacket: '#59626F', civ: false }, o);
    this.c = document.createElement('canvas'); this.c.width = 1024; this.c.height = 1280; this.g = this.c.getContext('2d');
    this.tex = new THREE.CanvasTexture(this.c); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 8;
    const h = this.o.h; this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(h * 0.8, h), new THREE.MeshBasicMaterial({ map: this.tex, transparent: true, alphaTest: 0.03, side: THREE.DoubleSide }));
    this.mesh.geometry.translate(0, h / 2, 0); this.mesh.renderOrder = 5; this.key = '';
  }
  face(cam) { const p = this.mesh.getWorldPosition(new THREE.Vector3()); this.mesh.rotation.set(0, Math.atan2(cam.position.x - p.x, cam.position.z - p.z), 0); }
  draw(t, s = {}) {
    const key = JSON.stringify(s) + '|' + Math.floor(t * 8); if (key === this.key) return; this.key = key;
    const o = this.o, g = this.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 1024, 1280); g.setTransform(2, 0, 0, 2, 0, 0);
    g.save(); g.lineJoin = g.lineCap = 'round'; g.strokeStyle = INK;
    const jr = rnd(Math.floor(t * 8) * 7919 + 13), j = () => (jr() - 0.5) * 1.6;
    const sh = (fill, fn, lw = 9) => { g.beginPath(); fn(); g.fillStyle = fill; g.fill(); g.lineWidth = lw; g.strokeStyle = INK; g.stroke(); };
    g.translate(256, 620); g.rotate(s.lean ?? 0); g.translate(-256, -620);
    const cx = 256, hop = s.hop ?? 0, by = 436 - hop * 50, hy = by - 214, ey = hy + 14;
    [-1, 1].forEach(sx => sh(o.civ ? '#3A3F4A' : '#2B2F38', () => g.ellipse(cx + sx * 52 + j(), 600 - hop * 50, 46, 24, 0, 0, 7), 8));
    const hands = {};
    const arm = (sx, a) => { const x0 = cx + sx * 110, y0 = by - 56, L = 104, x1 = x0 + sx * Math.sin(a) * L, y1 = y0 + Math.cos(a) * L;
      g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1 + j(), y1 + j()); g.lineWidth = 46; g.strokeStyle = INK; g.stroke(); g.lineWidth = 30; g.strokeStyle = o.jacket; g.stroke(); hands[sx] = [x1, y1]; };
    arm(-1, s.armL ?? 0.3); arm(1, s.armR ?? 0.3);
    g.beginPath(); g.ellipse(cx, by, 132, 146, 0, 0, 7); g.fillStyle = o.jacket; g.fill();
    if (!o.civ) { g.save(); g.clip(); g.fillStyle = YEL; g.fillRect(cx - 140, by - 150, 116, 300); g.fillRect(cx + 24, by - 150, 116, 300);
      for (const yy of [by - 4, by + 64]) { hazard(g, cx - 140, yy, 116, 30, 13); hazard(g, cx + 24, yy, 116, 30, 13); }
      g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(cx - 140, by + 100, 280, 60); g.restore();
      g.beginPath(); g.moveTo(cx - 24, by - 140); g.lineTo(cx - 24, by + 144); g.moveTo(cx + 24, by - 140); g.lineTo(cx + 24, by + 144); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); }
    else { g.fillStyle = o.coatD ?? 'rgba(0,0,0,0.15)'; g.fillRect(cx - 6, by - 140, 12, 280); }
    g.beginPath(); g.ellipse(cx, by, 132, 146, 0, 0, 7); g.lineWidth = 9; g.strokeStyle = INK; g.stroke();
    // hands and props
    const prop = (sx, p) => { const [x, y] = hands[sx];
      if (p === 'clip') { sh('#B07A48', () => g.roundRect(x - 42, y - 96, 84, 110, 10), 7); sh('#FFFFFF', () => g.roundRect(x - 32, y - 84, 64, 90, 6), 4); g.fillStyle = '#C9CED6'; for (let i = 0; i < 4; i++) g.fillRect(x - 24, y - 70 + i * 18, 48 - (i % 2) * 14, 7); sh('#9AA3AD', () => g.roundRect(x - 16, y - 104, 32, 18, 5), 5); }
      if (p === 'watch') { sh('#FFFFFF', () => g.arc(x, y - 44, 34, 0, 7), 8); sh('#9AA3AD', () => g.roundRect(x - 8, y - 92, 16, 16, 4), 5); g.beginPath(); g.moveTo(x, y - 44); g.lineTo(x + 16 * Math.sin(t * 6), y - 44 - 22 * Math.cos(t * 6)); g.lineWidth = 6; g.strokeStyle = RED; g.stroke(); }
      if (p === 'chalk') { sh('#FFFFFF', () => g.roundRect(x - 7, y - 50, 14, 40, 5), 5); }
      sh(o.skin, () => g.arc(x, y, 21, 0, 7), 7);
      if (p === 'thumb') sh(o.skin, () => g.roundRect(x - 9, y - 44, 18, 34, 8), 6);
      const f = sx < 0 ? (s.fL ?? -1) : (s.fR ?? -1);
      if (f >= 0) { for (let i = 0; i < 5; i++) { if (i >= f) continue; const ang = -0.9 + i * 0.45; sh(o.skin, () => { g.save(); g.translate(x + Math.sin(ang) * 16, y - Math.cos(ang) * 16); g.rotate(ang); g.roundRect(-6, -26, 12, 26, 6); g.restore(); }, 5); } }
    };
    prop(-1, s.pL); prop(1, s.pR);
    // head
    if (o.woman && !s.mask) sh(o.hair, () => g.ellipse(cx + 116, hy + 40, 34, 74, -0.35, 0, 7), 8);
    if (s.mask) sh('#2B2F38', () => g.arc(cx, hy, 114, 0, 7), 9);
    sh(o.skin, () => g.arc(cx + j() * 0.4, hy, 100, 0, 7), 9);
    if (!s.mask) {
      if (o.woman) sh(o.hair, () => { g.moveTo(cx - 100, hy + 6); g.quadraticCurveTo(cx - 94, hy - 74, cx - 10, hy - 70); g.quadraticCurveTo(cx - 56, hy - 46, cx - 70, hy + 14); g.closePath(); }, 7);
      else if (!o.civ) [-1, 1].forEach(sx => sh(o.hair, () => g.roundRect(cx + sx * 93 - 11, hy - 46, 22, 62, 8), 6));
      else sh(o.hair, () => { g.arc(cx, hy - 6, 102, Math.PI * 1.05, Math.PI * 1.95); g.quadraticCurveTo(cx + 20, hy - 56, cx - 100, hy - 30); g.closePath(); }, 7);
      if (!o.civ) {
        sh(o.hat ?? '#F7F7F5', () => { g.arc(cx, hy - 50, 104, Math.PI, 0); g.closePath(); }, 9);
        g.save(); g.beginPath(); g.arc(cx, hy - 50, 100, Math.PI, 0); g.closePath(); g.clip(); hazard(g, cx - 110, hy - 92, 220, 26, 12); g.restore();
        g.beginPath(); g.moveTo(cx, hy - 154); g.lineTo(cx, hy - 52); g.lineWidth = 6; g.stroke();
        sh(o.hat ?? '#F7F7F5', () => g.roundRect(cx - 128, hy - 62, 256, 22, 10), 8);
      }
    }
    // eyes, brows
    const lk = s.look ?? [0, 0], pr = 11 * (s.pupil ?? 1);
    [-1, 1].forEach(sx => { const ex = cx + sx * 38;
      if ((s.blink ?? 0) > 0.5) { g.beginPath(); g.moveTo(ex - 17, ey + 2); g.quadraticCurveTo(ex, ey + 13, ex + 17, ey + 2); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); }
      else { const sq = s.squint ?? 0; g.fillStyle = '#fff'; g.beginPath(); g.ellipse(ex, ey + sq * 8, 21, 25 * (1 - sq * 0.5), 0, 0, 7); g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
        g.fillStyle = INK; g.beginPath(); g.arc(ex + lk[0] * 9, ey + lk[1] * 9 + sq * 8, pr, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(ex + lk[0] * 9 + 4, ey + lk[1] * 9 - 4 + sq * 8, Math.max(2, pr * 0.34), 0, 7); g.fill();
        if (o.woman) { g.lineWidth = 5; g.beginPath(); g.moveTo(ex + sx * 16, ey - 20); g.lineTo(ex + sx * 27, ey - 29); g.moveTo(ex + sx * 21, ey - 13); g.lineTo(ex + sx * 33, ey - 18); g.stroke(); } }
    });
    if (s.mask) { sh('rgba(170,225,255,0.34)', () => g.roundRect(cx - 88, ey - 42, 176, 86, 32), 12); g.fillStyle = 'rgba(255,255,255,0.55)'; g.beginPath(); g.ellipse(cx - 48, ey - 24, 22, 7, -0.4, 0, 7); g.fill();
      g.lineWidth = 12; g.beginPath(); g.moveTo(cx - 88, ey); g.lineTo(cx - 106, ey - 4); g.moveTo(cx + 88, ey); g.lineTo(cx + 106, ey - 4); g.stroke();
      g.lineWidth = 16; g.strokeStyle = INK; g.beginPath(); g.moveTo(cx + 60, hy + 70); g.quadraticCurveTo(cx + 118, hy + 70, cx + 118, hy - 20); g.lineTo(cx + 124, hy - 150); g.stroke(); g.lineWidth = 9; g.strokeStyle = YEL; g.stroke(); g.strokeStyle = INK; }
    [-1, 1].forEach(sx => { const ex = cx + sx * 38, base = ey - (s.mask ? 58 : 38), raise = (sx < 0 ? s.bL : s.bR) ?? 0, bt = s.bt ?? 0;
      g.lineWidth = o.woman ? 8 : 11; g.strokeStyle = INK; g.beginPath(); g.moveTo(ex + sx * 20, base - raise * 15); g.lineTo(ex - sx * 20, base - raise * 15 + bt * 9); g.stroke(); });
    g.fillStyle = 'rgba(255,120,110,0.45)'; [-1, 1].forEach(sx => { g.beginPath(); g.ellipse(cx + sx * 64, hy + 48, 16, 10, 0, 0, 7); g.fill(); });
    g.beginPath(); g.arc(cx, hy + 36, 9, 0.1 * Math.PI, 0.9 * Math.PI); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
    if (o.stache) sh(o.hair, () => { g.moveTo(cx - 34, hy + 58); g.quadraticCurveTo(cx - 18, hy + 40, cx, hy + 50); g.quadraticCurveTo(cx + 18, hy + 40, cx + 34, hy + 58); g.quadraticCurveTo(cx, hy + 62, cx - 34, hy + 58); }, 5);
    const my = hy + (o.stache ? 74 : 66), m = s.mouth ?? 'smile'; g.lineWidth = 8; g.strokeStyle = INK; g.fillStyle = '#7A2E2E'; g.beginPath();
    if (m === 'talk') { const op = 0.3 + 0.7 * Math.abs(Math.sin(t * 17)); g.ellipse(cx, my + 4, 20, 6 + 14 * op, 0, 0, 7); g.fill(); g.stroke(); }
    else if (m === 'grin') { g.moveTo(cx - 32, my - 6); g.quadraticCurveTo(cx, my + 38, cx + 32, my - 6); g.closePath(); g.fill(); g.stroke(); g.save(); g.clip(); g.fillStyle = '#fff'; g.fillRect(cx - 34, my - 8, 68, 9); g.restore(); }
    else if (m === 'o') { g.ellipse(cx, my + 6, 13, 17, 0, 0, 7); g.fill(); g.stroke(); }
    else if (m === 'jaw') { g.roundRect(cx - 24, my - 6, 48, 96, 22); g.fill(); g.stroke(); g.fillStyle = '#D9686E'; g.beginPath(); g.ellipse(cx, my + 72, 16, 10, 0, 0, 7); g.fill(); }
    else if (m === 'worry') { g.arc(cx, my + 26, 22, 1.2 * Math.PI, 1.8 * Math.PI); g.stroke(); }
    else if (m === 'flat') { g.moveTo(cx - 20, my + 6); g.lineTo(cx + 20, my + 6); g.stroke(); }
    else if (m === 'smug') { g.moveTo(cx - 24, my + 8); g.quadraticCurveTo(cx + 4, my + 20, cx + 28, my - 6); g.stroke(); }
    else { g.arc(cx, my - 10, 26, 0.18 * Math.PI, 0.82 * Math.PI); g.stroke(); }
    const drops = [[cx + 104, hy - 30, 0.9], [cx - 108, hy - 4, 0.75], [cx + 114, hy + 36, 0.7]];
    for (let i = 0; i < (s.sweat ?? 0) && i < 3; i++) sweatDrop(g, drops[i][0], drops[i][1], drops[i][2]);
    g.restore(); this.tex.needsUpdate = true;
  }
}
const inv = new Crew({ woman: true, hair: '#6B3F22', skin: '#F0C29C', h: 0.9 });
const skp = new Crew({ hair: '#2E2420', skin: '#E7B48D', stache: true, h: 0.95 });
const hero = new Car({});
const steel = new Car({ steel: true, shades: true, L: 3.9, H: 1.06, D: 0.95 });

// ---------------------------------------------------------------- small drawn cards: a gull, a flatfish
class Card {
  constructor(w, h, size, fn) { this.c = document.createElement('canvas'); this.c.width = w; this.c.height = h; this.g = this.c.getContext('2d'); this.fn = fn;
    this.tex = new THREE.CanvasTexture(this.c); this.tex.colorSpace = THREE.SRGBColorSpace; this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(size * w / h, size), new THREE.MeshBasicMaterial({ map: this.tex, transparent: true, alphaTest: 0.03, side: THREE.DoubleSide })); this.mesh.geometry.translate(0, size / 2, 0); this.mesh.renderOrder = 6; this.key = ''; }
  draw(s) { const k = JSON.stringify(s); if (k === this.key) return; this.key = k; this.g.clearRect(0, 0, this.c.width, this.c.height); this.g.save(); this.g.lineJoin = this.g.lineCap = 'round'; this.g.strokeStyle = INK; this.fn(this.g, s); this.g.restore(); this.tex.needsUpdate = true; }
  face(cam) { const p = this.mesh.getWorldPosition(new THREE.Vector3()); this.mesh.rotation.set(0, Math.atan2(cam.position.x - p.x, cam.position.z - p.z), 0); }
}
const gull = new Card(256, 256, 0.34, (g, s) => {
  g.lineWidth = 7; g.fillStyle = '#FFFFFF'; g.beginPath(); g.ellipse(128, 150, 70, 46, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#B9C0C9'; g.beginPath(); g.moveTo(100, 140); g.quadraticCurveTo(150, 60 - (s.flap ?? 0) * 60, 210, 120); g.quadraticCurveTo(160, 150, 100, 140); g.fill(); g.stroke();
  g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(80, 100, 38, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#F2A33A'; g.beginPath(); g.moveTo(44, 100); g.lineTo(8, 112); g.lineTo(46, 116); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#111'; g.beginPath(); g.arc(72 + (s.look ?? 0) * 6, 92, 7, 0, 7); g.fill();
  g.fillStyle = '#F2A33A'; for (const x of [110, 150]) { g.fillRect(x, 192, 8, 36); }
});
const flatfish = new Card(512, 320, 0.36, (g, s) => {
  g.lineWidth = 9; g.fillStyle = '#B9A47E'; g.beginPath(); g.ellipse(256, 190, 200, 96, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#A38E68'; for (const [x, y, r] of [[170, 210, 14], [250, 236, 10], [330, 200, 13], [200, 160, 9], [300, 250, 8]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  g.fillStyle = '#B9A47E'; g.beginPath(); g.moveTo(450, 190); g.lineTo(505, 140); g.lineTo(505, 240); g.closePath(); g.fill(); g.stroke();
  for (const ex of [130, 182]) { g.fillStyle = '#fff'; g.beginPath(); g.arc(ex, 128, 26, 0, 7); g.fill(); g.lineWidth = 7; g.stroke(); g.fillStyle = '#111'; g.beginPath(); g.arc(ex + 6, 134, 11, 0, 7); g.fill();
    g.fillStyle = '#9C8862'; g.beginPath(); g.arc(ex, 128, 27, Math.PI * 1.05, Math.PI * 1.95 + 0.02); g.closePath(); g.fill(); g.beginPath(); g.moveTo(ex - 27, 128); g.lineTo(ex + 27, 128); g.lineWidth = 6; g.stroke(); }
  g.fillStyle = '#6E2328'; g.lineWidth = 7; g.beginPath(); const yo = s.yawn ?? 0; g.ellipse(96, 200, 16 + yo * 6, 6 + yo * 22, 0.2, 0, 7); g.fill(); g.stroke();
});

// ---------------------------------------------------------------- fish (3D)
function makeFish(kind) {
  const g = new THREE.Group(), c = kind === 'tog' ? 0x5D5A49 : 0x3A4352, k = kind === 'tog' ? [1, 0.62, 0.34] : [1, 0.5, 0.28];
  sph(0.5, toon(c), { s: k, to: g }, 16);
  const tail = new THREE.Group(); tail.position.set(-0.46, 0, 0); g.add(tail);
  cone(0.24, 0.34, toon(c), { r: [0, 0, -Math.PI / 2], p: [-0.14, 0, 0], s: [1, 1, 0.22], to: tail }, 10);
  cone(0.16, 0.3, toon(c), { p: [-0.05, 0.27, 0], s: [1.6, 1, 0.18], r: [0, 0, 0.5], to: g }, 8);
  for (const sz of [-1, 1]) { sph(0.075, toon(0xFFFFFF), { p: [0.3, 0.07, sz * 0.1], to: g, cast: false }, 10); sph(0.042, toon(0x111111), { p: [0.34, 0.07, sz * 0.135], to: g, cast: false }, 8); }
  g.userData.tail = tail; g.userData.kind = kind; return g;
}
function swim(f, t, i, x, y, z, dir = 1, s = 0.2) { f.visible = true; f.position.set(x, y + 0.03 * Math.sin(t * 2.2 + i), z); f.scale.setScalar(s); f.rotation.set(0, dir > 0 ? 0 : Math.PI, 0.05 * Math.sin(t * 3 + i)); f.userData.tail.rotation.y = 0.45 * Math.sin(t * 11 + i * 1.7); }

// ================================================================ scene S: the barge at sea, bright daylight
const S = new THREE.Scene(); S.fog = new THREE.Fog(0xEEF3F8, 40, 160); skyDome(S, [[0, '#86BCEB'], [0.44, '#D9EBF8'], [0.5, '#F2F6FA'], [1, '#F2F6FA']], 300);
lights(S, { pos: [7, 12, 8], span: 9, sunI: 2.2, hemi: 1.25 });
const waveTex = canvasTex(512, 512, (q, w, h) => { q.fillStyle = '#A7C9DA'; q.fillRect(0, 0, w, h); q.strokeStyle = 'rgba(255,255,255,0.55)'; q.lineWidth = 5; const r = rnd(5); for (let i = 0; i < 40; i++) { const x = r() * w, y = r() * h, L = 20 + r() * 40; q.beginPath(); q.moveTo(x, y); q.quadraticCurveTo(x + L / 2, y - 7, x + L, y); q.stroke(); } });
waveTex.wrapS = waveTex.wrapT = THREE.RepeatWrapping; waveTex.repeat.set(60, 60);
const sea = mesh(new THREE.PlaneGeometry(600, 600), new THREE.MeshToonMaterial({ map: waveTex, gradientMap: GM }), { r: [-Math.PI / 2, 0, 0], to: S, cast: false });
const barge = new THREE.Group(); S.add(barge);
box(8, 1.4, 4.2, toon(0x7E8796), { p: [-4, 0.0, 0], to: barge }); box(8, 0.02, 4.2, toon(0xC9CED6), { p: [-4, 0.71, 0], to: barge });
const hzTex = canvasTex(512, 32, (q, w, h) => hazard(q, 0, 0, w, h, 14)); hzTex.wrapS = THREE.RepeatWrapping; hzTex.repeat.set(4, 1);
mesh(new THREE.BoxGeometry(0.06, 0.12, 4.2), new THREE.MeshToonMaterial({ map: hzTex, gradientMap: GM }), { p: [-0.03, 0.76, 0], to: barge });
mesh(new THREE.BoxGeometry(8, 0.12, 0.06), new THREE.MeshToonMaterial({ map: hzTex, gradientMap: GM }), { p: [-4, 0.76, 2.1], to: barge });
for (let i = 0; i < 6; i++) box(0.5, 0.36, 0.5, toon(i % 2 ? 0xB9C0C9 : 0xD5D9DF), { p: [-5.5 - (i % 3) * 0.7, 0.9, -1.4 + Math.floor(i / 3) * 0.8], to: barge });
const DECK = 0.72; const pivot = new THREE.Group(); pivot.position.set(0, DECK, 0); S.add(pivot);
const splash = []; for (let i = 0; i < 46; i++) splash.push(sph(0.08, toon(0xFFFFFF), { to: S, cast: false }, 8));
const ring = mesh(new THREE.RingGeometry(0.8, 1.0, 40), new THREE.MeshBasicMaterial({ color: 0xFFFFFF, transparent: true, opacity: 0.8, side: THREE.DoubleSide }), { r: [-Math.PI / 2, 0, 0], to: S, cast: false });
S.add(gull.mesh);
function tipCar(a, slide = 0) {             // the hero over the barge edge: a = tilt (rad, nose down), slide = how far past the edge
  pivot.add(hero.root); hero.root.position.set(0.2 + slide, 0, 0); hero.root.rotation.set(0, 0, 0); hero.root.scale.set(1, 1, 1);
  pivot.position.set(0, DECK, 0); pivot.rotation.set(0, 0, -a); hero.setSide(SIDE.red); S.updateMatrixWorld(true);
}
function splashAt(t, t0, at) {
  splash.forEach((s, i) => { const r = rnd(i * 31 + 7), u = seg(t, t0 + r() * 0.12, t0 + 0.9 + r() * 0.5), ang = r() * 6.283, sp = 0.6 + r() * 1.8, up = 2.5 + r() * 3.5;
    s.visible = u > 0 && u < 1; s.position.set(at.x + Math.cos(ang) * sp * u, Math.max(0, up * u - 4.9 * u * u * 1.4), at.z + Math.sin(ang) * sp * u); s.scale.setScalar(0.6 + r() * 1.6); });
  const u = seg(t, t0, t0 + 1.6); ring.visible = u > 0 && u < 1; ring.position.set(at.x, 0.02, at.z); ring.scale.setScalar(0.6 + 3 * eout(u)); ring.material.opacity = 0.85 * (1 - u);
}

// ================================================================ scene F: the sea floor arena (pale clear water)
const AQUA = 0xCDE6EB;
const F = new THREE.Scene(); F.background = new THREE.Color(AQUA); F.fog = new THREE.Fog(AQUA, 8, 32);
lights(F, { sky: 0xF4FDFF, ground: 0xCDBF9C, hemi: 1.35, sunI: 1.8, pos: [3, 14, 7], span: 9 });
const sandTex = canvasTex(512, 512, (q, w, h) => { q.fillStyle = '#E8E1CC'; q.fillRect(0, 0, w, h); q.strokeStyle = 'rgba(196,184,152,0.55)'; q.lineWidth = 5; for (let i = 0; i < 14; i++) { q.beginPath(); for (let x = 0; x <= w; x += 16) { const y = i * 37 + 10 + 9 * Math.sin(x / 40 + i * 1.3); x ? q.lineTo(x, y) : q.moveTo(x, y); } q.stroke(); } });
sandTex.wrapS = sandTex.wrapT = THREE.RepeatWrapping; sandTex.repeat.set(40, 40);
mesh(new THREE.PlaneGeometry(240, 240), new THREE.MeshToonMaterial({ map: sandTex, gradientMap: GM }), { r: [-Math.PI / 2, 0, 0], to: F, cast: false });
const lanes = new THREE.Group(); F.add(lanes);
for (const x of [0, -1.7, 1.7]) for (let i = 0; i < 30; i++) sph(0.045, toon(i % 2 ? 0x1b1b2f : 0xFFD23F), { p: [x, 0.05, -3.2 + i * 0.25], to: lanes }, 10);
const LX = -0.85, RX = 0.85;                                   // lane centers: bare sand on the left, the subway car on the right
const BC = document.createElement('canvas'); BC.width = 1024; BC.height = 560; const bgc = BC.getContext('2d');
const boardTex = new THREE.CanvasTexture(BC); boardTex.colorSpace = THREE.SRGBColorSpace; boardTex.anisotropy = 8; let boardKey = '';
function drawBoard(st) {
  const k = JSON.stringify(st); if (k === boardKey) return; boardKey = k; const g = bgc, w = 1024, h = 560;
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = st.mode === 'score' ? '#2F3A36' : '#FFFFFF'; g.fillRect(0, 0, w, h); g.strokeStyle = INK; g.lineWidth = 22; g.strokeRect(11, 11, w - 22, h - 22);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  if (st.mode === 'score') {
    g.save(); g.beginPath(); g.rect(0, 0, 70 + (w - 140) * (st.write ?? 1), h); g.clip(); g.fillStyle = '#F4F4EE'; g.font = '900 116px Inter'; g.fillText('OLD 1 : NEW 0', w / 2, h / 2 + 10); g.restore();
    g.fillStyle = 'rgba(244,244,238,0.25)'; g.fillRect(60, h - 90, 300, 14);
  } else {
    const y0 = st.title ? 120 : 0;
    if (st.title) { g.fillStyle = INK; g.font = '900 64px Inter'; g.fillText(st.title, w / 2, 70); g.fillStyle = RED; g.fillRect(40, 118, w - 80, 8); }
    g.fillStyle = '#C9CED6'; g.fillRect(w / 2 - 4, y0 + 30, 8, h - y0 - 60);
    [[-1, st.hL, st.vL, st.sL, '#111'], [1, st.hR, st.vR, st.sR, RED]].forEach(([sx, hd, v, sub, col]) => { const x = w / 2 + sx * w / 4;
      g.fillStyle = '#4A5260'; g.font = '900 56px Inter'; g.fillText(hd ?? '', x, y0 + 74);
      g.fillStyle = col; g.font = `900 ${st.big ?? 200}px Inter`; g.fillText(v ?? '', x, y0 + (h - y0) / 2 + 36 - (sub ? 14 : 0));
      if (sub) { g.fillStyle = '#6B7280'; g.font = '800 36px Inter'; g.fillText(sub, x, h - 58); } });
  }
  boardTex.needsUpdate = true;
}
const board = new THREE.Group(); board.position.set(0, 0, -2.75); F.add(board);
cyl(0.06, 0.06, 1.1, toon(0x6B7280), { p: [0, 0.55, 0], to: board }, 12); box(2.62, 1.5, 0.08, toon(0x2B2F38), { p: [0, 1.78, -0.05], to: board });
const boardFace = mesh(new THREE.PlaneGeometry(2.5, 1.367), new THREE.MeshBasicMaterial({ map: boardTex }), { p: [0, 1.78, 0.0], to: board, cast: false });
const fishes = []; for (let i = 0; i < 40; i++) { const f = makeFish(i % 5 === 1 ? 'tog' : 'bass'); F.add(f); fishes.push(f); }
F.add(flatfish.mesh);
const bub = []; for (let i = 0; i < 26; i++) bub.push(sph(0.03, new THREE.MeshBasicMaterial({ color: 0xFFFFFF, transparent: true, opacity: 0.75 }), { to: F, cast: false }, 8));
const rayTex = canvasTex(64, 256, (q, w, h) => { const gr = q.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,255,255,0.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = gr; q.fillRect(0, 0, w, h); });
const rays = []; for (let i = 0; i < 6; i++) { const r = mesh(new THREE.PlaneGeometry(1.2, 14), new THREE.MeshBasicMaterial({ map: rayTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.5, fog: false }), { p: [-5 + i * 2.1, 6, -7 - (i % 3) * 2], r: [0, 0, 0.3 - (i % 2) * 0.1], to: F, cast: false }); rays.push(r); }
const casters = []; for (let i = 0; i < 4; i++) casters.push(cyl(0.09, 0.09, 0.08, toon(0x2B2F38), { to: F }, 14));
const puff = []; for (let i = 0; i < 24; i++) puff.push(sph(0.09, new THREE.MeshToonMaterial({ color: 0xEFE8D4, gradientMap: GM, transparent: true, opacity: 0.85 }), { to: F, cast: false }, 8));
function resetF(o = {}) {
  F.add(hero.root); hero.root.position.set(RX, 0, 0); hero.root.rotation.set(0, -Math.PI / 2, 0); hero.root.scale.set(1, 1, 1); hero.setSide(o.grown === false ? SIDE.red : SIDE.redG);
  F.add(steel.root); steel.root.visible = !!o.steel; steel.root.position.set(LX, 0, -0.2); steel.root.rotation.set(0, -Math.PI / 2, 0); steel.root.scale.set(1, 1, 1); steel.setSide(SIDE.steel);
  F.add(inv.mesh); F.add(skp.mesh); inv.mesh.visible = skp.mesh.visible = false; inv.mesh.scale.setScalar(1); skp.mesh.scale.setScalar(1);
  lanes.visible = board.visible = o.lanes !== false; flatfish.mesh.visible = false; fishes.forEach(f => (f.visible = false)); bub.forEach(b => (b.visible = false)); puff.forEach(p => (p.visible = false));
  hero.root.visible = true;
}
function bubbles(t, pts, n = 6) { let k = 0; pts.forEach((p, j) => { for (let i = 0; i < n && k < bub.length; i++, k++) { const u = ((t * 0.45 + i / n + j * 0.37) % 1), b = bub[k]; b.visible = true; b.position.set(p.x + 0.06 * Math.sin(t * 3 + i * 2), p.y + u * 1.6, p.z + 0.04 * Math.cos(t * 2 + i)); b.scale.setScalar(0.6 + (i % 3) * 0.4); b.material.opacity = 0.8 * (1 - u); } }); }
// fish spots around a car standing in a lane (sides, roof, near the doors); never in front of the face
const SPOTS = (() => { const r = rnd(77), a = []; for (let i = 0; i < 40; i++) { const side = i % 4 === 3 ? 0 : (i % 2 ? 1 : -1); a.push(side === 0 ? [(r() - 0.5) * 0.7, 1.12 + r() * 0.4, (r() - 0.5) * 3.0, r() < 0.5 ? 1 : -1] : [side * (0.6 + r() * 0.35), 0.2 + r() * 0.85, (r() - 0.5) * 3.2, side]); } return a; })();
function fishAt(t, cx, n, arrive = 1, o = {}) {
  for (let i = 0; i < n && i < fishes.length; i++) { const [dx, y, z, d] = SPOTS[i], f = fishes[i], k = clamp(arrive * n - i), sp = o.scale ?? 0.2;
    if (k <= 0) { f.visible = false; continue; }
    const far = 1 - eout(k); swim(f, t, i, cx + dx + d * far * 3.5, y + far * 0.8, (o.z ?? 0) + z + Math.sin(t * 0.5 + i) * 0.1, d > 0 ? -1 : 1, sp); }
}

// ================================================================ scene M: the tabletop map (line 4)
const M = new THREE.Scene(); M.background = new THREE.Color(0xE9ECF0); lights(M, { pos: [3, 11, 6], span: 6, sunI: 1.7, hemi: 1.35, sky: 0xffffff, ground: 0xb0b8c4 });
box(9, 0.2, 9, toon(0xF5F6F8), { p: [0, -0.1, 0], to: M });
const px = (lon) => (lon + 91) * 34 + 100, py = (lat) => (47 - lat) * 42.7 + 70;
const LAND = [[-90, 47.5], [-84, 46.5], [-82.5, 45.3], [-80, 44.5], [-76.3, 44.2], [-74.7, 45], [-71.5, 45], [-70.8, 45.3], [-69.2, 47.4], [-67.8, 47.1], [-67, 44.8], [-70.2, 43.6], [-70.9, 42.3], [-70, 41.8], [-71.5, 41.4], [-73.7, 40.9], [-74, 40.5], [-74.1, 39.8], [-74.4, 39.4], [-74.9, 38.9], [-75.1, 38.4], [-75.6, 37.6], [-76, 37], [-75.9, 36.6], [-75.5, 35.3], [-76.6, 34.7], [-77.9, 33.9], [-79.2, 33.2], [-79.9, 32.7], [-80.9, 32], [-81.4, 31], [-81.5, 30.3], [-80.6, 28.4], [-80.1, 26.5], [-80.4, 25.2], [-81.2, 25.3], [-81.8, 26.5], [-82.7, 27.9], [-82.8, 29], [-84, 30], [-85.4, 29.7], [-86.5, 30.4], [-88, 30.4], [-89.5, 30.2], [-90, 29.5]];
const STATES = {
  NJ: [[-75.56, 39.6], [-74.9, 38.93], [-74.4, 39.4], [-74.1, 39.8], [-74, 40.5], [-73.9, 41.0], [-74.7, 41.35], [-75.1, 40.6]],
  DE: [[-75.79, 39.72], [-75.5, 39.6], [-75.05, 38.8], [-75.1, 38.45], [-75.7, 38.45]],
  MD: [[-79.48, 39.72], [-75.79, 39.72], [-75.7, 38.45], [-75.1, 38.45], [-75.25, 38.03], [-76, 37.95], [-76.3, 38.5], [-77, 38.4], [-77.5, 39.1], [-78.3, 39.4], [-79.48, 39.2]],
  VA: [[-83.6, 36.6], [-75.9, 36.55], [-76, 37], [-75.6, 37.6], [-75.6, 37.95], [-76.3, 38], [-77, 38.4], [-77.5, 39.1], [-78.3, 39.4], [-79, 38.6], [-80.3, 37.5], [-81.8, 37.2]],
  SC: [[-83.35, 35], [-80.9, 35.1], [-79.7, 34.8], [-78.55, 33.85], [-79.2, 33.2], [-79.9, 32.7], [-80.9, 32.05], [-81.4, 32.6], [-82.2, 33.6], [-83.1, 34.5]],
  GA: [[-85.6, 35], [-83.35, 35], [-83.1, 34.5], [-82.2, 33.6], [-81.4, 32.6], [-80.9, 32.05], [-81.4, 31], [-81.5, 30.7], [-82, 30.5], [-84.9, 30.7], [-85, 31], [-85.6, 34.98]],
  NY: [[-79.76, 42], [-75.4, 42], [-74.7, 41.35], [-73.9, 41.0], [-73.7, 40.9], [-72, 41.1], [-73.5, 41.2], [-73.4, 42], [-73.3, 45], [-74.7, 45], [-76.3, 44.2], [-79, 43.3], [-79.76, 42.3]],
};
const ORDER = ['NJ', 'DE', 'MD', 'VA', 'SC', 'GA'];
const REEF = { NJ: [-73.6, 39.7], DE: [-74.6, 38.65], MD: [-74.7, 38.1], VA: [-75.3, 37.0], SC: [-78.6, 32.9], GA: [-80.2, 31.4] };
const MC = document.createElement('canvas'); MC.width = 1024; MC.height = 1280; const mg = MC.getContext('2d'); const mapTex = new THREE.CanvasTexture(MC); mapTex.colorSpace = THREE.SRGBColorSpace; mapTex.anisotropy = 8; let mapKey = -1;
function drawMap(n) {
  if (n === mapKey) return; mapKey = n; const g = mg; g.fillStyle = '#EAF2F6'; g.fillRect(0, 0, 1024, 1280);
  g.strokeStyle = 'rgba(160,190,205,0.45)'; g.lineWidth = 3; for (let i = 0; i < 12; i++) { g.beginPath(); g.moveTo(0, i * 110); g.lineTo(1024, i * 110); g.stroke(); }
  const poly = (pts, fill, lw = 6) => { g.beginPath(); pts.forEach(([lo, la], i) => (i ? g.lineTo(px(lo), py(la)) : g.moveTo(px(lo), py(la)))); g.closePath(); g.fillStyle = fill; g.fill(); g.lineWidth = lw; g.strokeStyle = '#9AA3AD'; g.stroke(); };
  poly(LAND, '#F7F8FA', 8); poly(STATES.NY, '#9AA3AD', 5);
  ORDER.forEach((s, i) => poly(STATES[s], i < n ? RED : '#E1E5EA', 5));
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 40px Inter';
  ORDER.forEach((s, i) => { const pts = STATES[s]; const cx = pts.reduce((a, p) => a + px(p[0]), 0) / pts.length, cy = pts.reduce((a, p) => a + py(p[1]), 0) / pts.length; g.fillStyle = i < n ? '#FFFFFF' : '#9AA3AD'; g.fillText(s, cx + (s === 'DE' ? 70 : s === 'NJ' ? 50 : 0), cy + (s === 'MD' ? -12 : 0)); });
  g.fillStyle = '#FFFFFF'; g.font = '900 34px Inter'; g.fillText('NY', px(-75.6), py(42.9));
  g.fillStyle = INK; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 12 : 28; g.lineTo(px(-74) + Math.cos(a) * r, py(40.7) + Math.sin(a) * r); } g.closePath(); g.fill();
  mapTex.needsUpdate = true;
}
const mapPlane = mesh(new THREE.PlaneGeometry(4, 5), new THREE.MeshBasicMaterial({ map: mapTex }), { r: [-Math.PI / 2, 0, 0], p: [0, 0.01, 0], to: M, cast: false });
const mw = (lon, lat, y = 0.04) => V((px(lon) / 1024 - 0.5) * 4, y, (py(lat) / 1280 - 0.5) * 5);
const minis = []; for (let i = 0; i < 12; i++) { const g = new THREE.Group(); box(0.2, 0.07, 0.08, toon(0xD7262E), { p: [0, 0.035, 0], to: g }); M.add(g); minis.push(g); }
function routePts(s) { const [lo, la] = REEF[s]; const a = [-73.6, 40.2], m = [lerp(a[0], lo, 0.5) + 0.8, lerp(a[1], la, 0.5)]; const pts = []; for (let i = 0; i <= 16; i++) { const u = i / 16, b0 = (1 - u) * (1 - u), b1 = 2 * u * (1 - u), b2 = u * u; pts.push([b0 * a[0] + b1 * m[0] + b2 * lo, b0 * a[1] + b1 * m[1] + b2 * la]); } return pts; }

// ================================================================ scene K: macro of the steel wall (line 13)
const K = new THREE.Scene(); K.background = new THREE.Color(AQUA); K.fog = new THREE.Fog(AQUA, 3, 12); lights(K, { sky: 0xF4FDFF, ground: 0xB9AE90, hemi: 1.3, sunI: 1.7, pos: [2, 8, 6], span: 4 });
const wallTex = canvasTex(1024, 768, (q, w, h) => { q.fillStyle = RED; q.fillRect(0, 0, w, h); q.fillStyle = 'rgba(0,0,0,0.08)'; for (let i = 0; i < 9; i++) q.fillRect(0, i * 88, w, 6); q.fillStyle = '#9E1A20'; for (let x = 40; x < w; x += 92) for (let y = 30; y < h; y += 88) { q.beginPath(); q.arc(x, y, 7, 0, 7); q.fill(); }
  q.fillStyle = '#262B33'; q.beginPath(); q.roundRect(-60, 140, 260, 340, 26); q.fill(); q.fillStyle = 'rgba(255,255,255,0.12)'; q.fillRect(0, 0, w, 40); });
mesh(new THREE.PlaneGeometry(6, 4.5), new THREE.MeshToonMaterial({ map: wallTex, gradientMap: GM }), { p: [0, 2.25, 0], to: K, cast: false });
const shells = []; { const r = rnd(301); for (let i = 0; i < 120; i++) { const mus = i % 3 !== 2, g = new THREE.Group();
  if (mus) { sph(0.5, toon(0x1E2633), { s: [1, 0.42, 0.34], to: g }, 14); sph(0.5, toon(0x3B4C6E), { s: [0.86, 0.3, 0.36], p: [0, 0.06, 0.02], to: g }, 12); }
  else { sph(0.5, toon(0xDAD3BF), { s: [1, 0.8, 0.22], to: g }, 12); sph(0.42, toon(0xBDB49A), { s: [0.8, 0.6, 0.22], p: [0.02, 0.04, 0.05], to: g }, 10); }
  const x = -0.55 + r() * 1.3, y = 1.4 + r() * 1.8; g.position.set(x, y, 0.06); g.rotation.set(0, 0, r() * 6.28); g.userData = { s: (mus ? 0.13 : 0.17) * (0.8 + r() * 0.45), d: r(), mus, x, y };
  if (i % 13 === 0) { for (const sx of [-1, 1]) { sph(0.11, toon(0xFFFFFF), { p: [0.12 * sx, 0.05, 0.2], to: g, cast: false }, 8); sph(0.06, toon(0x111111), { p: [0.12 * sx, 0.04, 0.29], to: g, cast: false }, 8); } }
  K.add(g); shells.push(g); } }
const kfish = []; for (let i = 0; i < 6; i++) { const f = makeFish(i % 2 ? 'tog' : 'bass'); K.add(f); kfish.push(f); }

// ================================================================ scene I: the same carriage, in service and on the sea floor (line 15)
const I = new THREE.Scene(); const iSky = skyDome(I, [[0, '#86BCEB'], [0.44, '#D9EBF8'], [0.5, '#F2F6FA'], [1, '#F2F6FA']], 200);
lights(I, { pos: [6, 10, 4], span: 8, sunI: 1.3, hemi: 2.3, sky: 0xffffff, ground: 0xd8dde3 });
const IL = 8, IW = 2.4, IH = 2.3, IZ = -2.2;                  // interior length along z, width, height, center z
function wallCanvas(under, doors) {
  return canvasTex(2048, 588, (q, w, h) => {
    q.fillStyle = under ? '#C9C0A8' : '#E9ECF0'; q.fillRect(0, 0, w, h); q.fillStyle = under ? '#B3AA90' : '#D5DAE0'; q.fillRect(0, h * 0.62, w, h * 0.38);
    if (under) growthDots(q, w, h, 0.55, 51);
    q.fillStyle = under ? 'rgba(255,255,255,0.35)' : '#FFFFFF'; q.fillRect(0, 50, w, 44); q.fillStyle = under ? 'rgba(215,38,46,0.35)' : RED; q.fillRect(30, 68, w - 60, 8);
    for (let i = 0; i < 8; i++) { const x = 120 + i * 260; q.beginPath(); q.arc(x, 72, 17, 0, 7); q.fillStyle = under ? 'rgba(255,255,255,0.6)' : '#FFFFFF'; q.fill(); q.lineWidth = 7; q.strokeStyle = under ? 'rgba(215,38,46,0.4)' : RED; q.stroke(); }
    q.globalCompositeOperation = 'destination-out';
    const doorU = doors ? [0.18, 0.5, 0.82] : [];
    for (let i = 0; i < 7; i++) { const u = 0.05 + i * 0.15; if (doorU.some(d => Math.abs(d - u) < 0.06)) continue; q.beginPath(); q.roundRect(u * w - 90, 130, 180, 190, 18); q.fill(); }
    for (const d of doorU) q.fillRect(d * w - 95, 120, 190, h);
    q.globalCompositeOperation = 'source-over';
  });
}
const IWALL = { lS: wallCanvas(false, false), rS: wallCanvas(false, true), lU: wallCanvas(true, false), rU: wallCanvas(true, true) };
const wallL = mesh(new THREE.PlaneGeometry(IL, IH), new THREE.MeshToonMaterial({ map: IWALL.lS, gradientMap: GM, transparent: true, alphaTest: 0.5, side: THREE.DoubleSide }), { p: [-IW / 2, IH / 2, IZ], r: [0, Math.PI / 2, 0], to: I });
const wallR = mesh(new THREE.PlaneGeometry(IL, IH), new THREE.MeshToonMaterial({ map: IWALL.rS, gradientMap: GM, transparent: true, alphaTest: 0.5, side: THREE.DoubleSide }), { p: [IW / 2, IH / 2, IZ], r: [0, -Math.PI / 2, 0], to: I });
const iFloor = mesh(new THREE.PlaneGeometry(IW, IL), toon(0xBFC5CD), { r: [-Math.PI / 2, 0, 0], p: [0, 0.001, IZ], to: I, cast: false });
const iCeil = mesh(new THREE.PlaneGeometry(IW, IL), toon(0xF4F5F7), { r: [Math.PI / 2, 0, 0], p: [0, IH, IZ], to: I, cast: false });
const lampsI = []; for (let i = 0; i < 4; i++) lampsI.push(box(0.25, 0.03, 1.3, new THREE.MeshBasicMaterial({ color: 0xFFFFFF }), { p: [0, IH - 0.02, IZ + 2.8 - i * 1.9], to: I, cast: false }));
const endWall = box(IW, IH, 0.06, toon(0xDDE1E6), { p: [0, IH / 2, IZ - IL / 2], to: I });
for (const z of [0.2, -2.0, -4.2]) cyl(0.03, 0.03, IH, toon(0xC9CED6), { p: [0.0, IH / 2, z], to: I }, 10);
const seats = []; for (const sx of [-1, 1]) for (const z of sx < 0 ? [0.3, -2.2, -4.7] : [-0.6, -3.6]) seats.push(box(0.42, 0.42, 1.5, toon(0x8E98A6), { p: [sx * (IW / 2 - 0.22), 0.21, z], to: I }));
const outside = new THREE.Group(); I.add(outside);
box(3.5, 0.9, 12, toon(0xDDE1E6), { p: [IW / 2 + 1.75 + 0.05, -0.45 + 0.02, IZ], to: outside }); box(0.12, 0.02, 12, toon(0xFFD23F), { p: [IW / 2 + 0.12, 0.03, IZ], to: outside });
box(0.2, 3, 12, toon(0xF2F3F5), { p: [IW / 2 + 3.6, 1.5, IZ], to: outside });
for (let i = 0; i < 5; i++) box(1.6, 2 + (i % 3) * 1.2, 1.6, toon(0xD5D9DF), { p: [-IW / 2 - 4 - (i % 2) * 2, 1 + (i % 3) * 0.6, IZ + 4 - i * 2.4], to: outside });
const pax = [{ coat: '#7E8796', hair: '#3A2A20', p: [0.55, 0, -0.9] }, { coat: '#C9CED6', hair: '#8A5A3A', p: [-0.35, 0, -1.7], woman: true }, { coat: '#4A5260', hair: '#1E1E1E', p: [0.3, 0, -2.8] }, { coat: '#9AA3AD', hair: '#5A3A26', p: [-0.2, 0, 0.0], woman: true }].map((o, i) => { const c = new Crew({ civ: true, jacket: o.coat, hair: o.hair, woman: o.woman, skin: ['#F2C8A2', '#C98E66', '#E7B48D', '#8D5A3C'][i], h: 1.7 }); c.p = o.p; I.add(c.mesh); return c; });
const ifish = []; for (let i = 0; i < 12; i++) { const f = makeFish(i % 3 === 1 ? 'tog' : 'bass'); I.add(f); ifish.push(f); }
const colonies = []; for (const sx of [-1, 1]) for (let i = 0; i < 8; i++) { const g = new THREE.Group(), r = rnd(i * 13 + (sx > 0 ? 5 : 1)); for (let k = 0; k < 9; k++) { const mus = k % 3 !== 2; sph(0.5, toon(mus ? 0x1E2633 : 0xDAD3BF), { p: [(r() - 0.5) * 0.3, (r() - 0.5) * 0.18, 0], s: mus ? [0.12, 0.05, 0.05] : [0.1, 0.08, 0.03], r: [0, 0, r() * 6], to: g, cast: false }, 8); }
  const u = (120 + i * 260) / 2048; g.position.set(sx * (IW / 2 - 0.03), IH - 72 / 588 * IH, IZ + (sx < 0 ? (u - 0.5) : (0.5 - u)) * IL); g.rotation.y = sx < 0 ? Math.PI / 2 : -Math.PI / 2; I.add(g); colonies.push(g); }
function setI(under) {
  wallL.material.map = under ? IWALL.lU : IWALL.lS; wallR.material.map = under ? IWALL.rU : IWALL.rS; wallL.material.needsUpdate = wallR.material.needsUpdate = true;
  iFloor.material.color.set(under ? 0xD9D0B4 : 0xBFC5CD); iCeil.material.color.set(under ? 0xBFC9C4 : 0xF4F5F7); lampsI.forEach(l => (l.visible = !under));
  seats.forEach(s => (s.visible = !under)); outside.visible = !under; iSky.visible = !under;
  I.background = under ? new THREE.Color(AQUA) : null; I.fog = under ? new THREE.Fog(AQUA, 3, 14) : null;
  pax.forEach(p => (p.mesh.visible = !under)); ifish.forEach(f => (f.visible = false)); colonies.forEach(c => (c.visible = under));
}

// ================================================================ shots
const off = (...o) => o.forEach(x => x.parent && x.parent.remove(x));
function inS(...o) { o.forEach(x => { S.add(x); x.visible = true; x.scale.setScalar(1); }); }
function s01(t) {        // frame 0: the enormous red car tipping off the barge edge toward us, the tiny inventor shoving, the tape promise
  const k = ease(seg(t, 0, 1.8)); tipCar(lerp(0.36, 0.44, k), lerp(0.05, 0.12, k));
  inS(inv.mesh); off(skp.mesh); inv.mesh.position.set(lerp(-1.62, -1.5, k), DECK, 0.66);
  gull.mesh.visible = true; hero.root.updateMatrixWorld(true); gull.mesh.position.copy(hero.root.localToWorld(V(0.9, 1.0, 0.12)));
  mv(t, 0, 1.8, V(6.5, 0.66, 3.25), V(6.3, 0.66, 3.15), V(0.82, 0.42, 0.2), V(0.82, 0.42, 0.2), 52);
  hero.draw({ mood: 'alarm', look: [0.15, 0.85], sweat: 3, drip: (t * 0.7) % 1 });
  inv.draw(t, { armL: -1.45, armR: 1.45, lean: -0.3, mouth: 'grin', look: [-0.8, 0.2], bL: 0.6, bR: 0.6, squint: 0.3 }); inv.face(cam);
  gull.draw({ look: 1 }); gull.face(cam); splash.forEach(s => (s.visible = false)); ring.visible = false;
  paint(S, cam);
  const [nx, ny] = project(hero.frontPos(0.0), cam); routeDots([[nx, ny], [nx + 30, ny + 90], [nx + 40, 1180]], 1, { r: 9 });
  tape('A SUBWAY CAR,', W / 2, 238, { size: 72 }); tape('DROPPED INTO THE SEA', W / 2, 348, { size: 64, rot: 0.015 });
  dramatized();
}
function s02(t) {        // the car's face, close: pupils shrink, sweat, the gull bails out
  const t0 = 1.79, t1 = 3.7, k = ease(seg(t, t0, t1)); tipCar(lerp(0.3, 0.5, k), 0.2);
  inS(inv.mesh); off(skp.mesh); inv.mesh.position.set(-1.5, DECK, 0.66); inv.draw(t, { armL: -1.45, armR: 1.45, lean: -0.3, mouth: 'grin', look: [-0.8, 0.2] }); inv.face(cam);
  const f = hero.frontPos(0.5); mv(t, t0, t1, f.clone().add(V(2.3, 0.45, -1.3)), f.clone().add(V(2.0, 0.35, -1.15)), f.clone().add(V(0, -0.22, 0)), f.clone().add(V(0, -0.24, 0)), 40);
  hero.draw({ mood: t < T(1, 'sea') ? 'alarm' : 'worry', look: [0.5, 0.2], pupil: lerp(0.6, 0.3, seg(t, t0, 2.6)), sweat: 3, drip: (t * 0.8) % 1 });
  const gk = seg(t, 2.35, 3.3); hero.root.updateMatrixWorld(true); const gp = hero.root.localToWorld(V(1.3, 1.0, -0.1)); gull.mesh.visible = true; gull.mesh.position.set(gp.x + gk * 0.8, gp.y + Math.sin(gk * Math.PI) * 0.4 + gk * 0.8, gp.z - gk * 0.6);
  gull.draw({ flap: gk > 0 ? Math.abs(Math.sin(t * 20)) : 0, look: 1 }); gull.face(cam);
  paint(S, cam); dramatized();
}
function s03(t) {        // line 2: the inventor, sure of herself, the car tipping behind her; two outcomes flip in
  const t0 = 3.7, t1 = 6.45; tipCar(0.55, 0.3);
  inS(inv.mesh); off(skp.mesh); inv.mesh.position.set(-1.25, DECK, 1.45);
  mv(t, t0, t1, V(-2.35, 1.5, 3.85), V(-2.25, 1.45, 3.6), V(-0.75, 1.05, 0.9), V(-0.75, 1.03, 0.9), 40);
  const bad = t > T(2, 'not') - 0.1;
  inv.draw(t, { armL: 0.4, armR: bad ? 0.5 : 2.6, pR: bad ? undefined : 'thumb', mouth: bad ? 'smug' : 'grin', look: bad ? [0.6, -0.2] : [0.3, 0], bL: bad ? 0.2 : 0.6, bR: 0.6, blink: blinkAt(t, 0.3) }); inv.face(cam);
  hero.draw({ mood: 'worry', look: [-0.8, -0.3], sweat: 2 }); gull.mesh.visible = false;
  paint(S, cam);
  tag('FISH MOVE IN', W / 2, 300, { scale: pop(t, T(2, 'fish') - 0.1), size: 52, tick: true, rule: GRN, rot: 0.02 });
  tag('DUMPED A TRAIN', W / 2, 420, { scale: pop(t, T(2, 'not') - 0.05), size: 52, cross: true, rot: -0.02 });
  dramatized();
}
function s04(t) {        // the car plunges nose first, cheeks puffed, a big white splash
  const t0 = 6.45, t1 = 7.75, k = seg(t, t0, t0 + 0.8); tipCar(lerp(0.55, 0.95, ein(k)), lerp(0.3, 1.1, ein(k)));
  pivot.position.y = DECK - ein(k) * 1.3; S.updateMatrixWorld(true); inS(inv.mesh); off(skp.mesh); inv.mesh.position.set(-1.3, DECK, 1.2);
  mv(t, t0, t1, V(5.4, 0.95, 1.25), V(5.6, 1.0, 1.3), V(2.0, -0.25, 0.15), V(2.1, -0.35, 0.15), 42);
  hero.draw({ mood: 'puff', look: [0.3, -0.6], sweat: 1 });
  inv.draw(t, { armL: 2.4, armR: 2.4, mouth: 'grin', look: [0.9, 0.3], hop: Math.abs(Math.sin(t * 9)) * 0.3, blink: 0 }); inv.face(cam);
  splashAt(t, t0 + 0.5, V(2.35, 0, 0.1)); gull.mesh.visible = false;
  paint(S, cam); dramatized();
}
function s05(t) {        // line 3: the skeptic on the barge rail, one brow up
  const t0 = 7.75, t1 = 10.2; inS(skp.mesh); off(inv.mesh); skp.mesh.position.set(-0.7, DECK, 1.6); off(hero.root);
  mv(t, t0, t1, V(-0.35, 1.35, 3.2), V(-0.45, 1.3, 2.9), V(-0.72, 1.2, 1.6), V(-0.72, 1.18, 1.6), 36);
  const talk = (t > T(3, 'thats') - 0.05 && t < T(3, 'reef') + 0.25) || (t > 9.25 && t < 9.8);
  skp.draw(t, { armL: 0.3, armR: 0.5, pR: 'clip', mouth: talk ? 'talk' : 'flat', bL: -0.4, bR: 1.6, bt: 0.4, look: t > 9.3 ? [0, 0] : [-0.7, 0.2], blink: blinkAt(t, 0.6) }); skp.face(cam);
  splashAt(t, 7.0, V(2.5, 0, 0.1)); gull.mesh.visible = false;
  paint(S, cam);
  tape('DUMPING?', W / 2, 300, { size: 92, scale: pop(t, T(3, 'dumping') - 0.1), rot: -0.04 });
  dramatized();
}
function mapShot(t, t0, t1, p0, p1, l0, l1, f) {
  const n = Math.round(clamp(seg(t, T(4, 'new') - 0.1, T(4, 'anyway') + 0.2) * 6)); drawMap(n);
  M.add(skp.mesh); M.add(inv.mesh); skp.mesh.visible = inv.mesh.visible = true; skp.mesh.scale.setScalar(1); inv.mesh.scale.setScalar(1);
  minis.forEach((m, i) => { const s = ORDER[i % 6], pts = routePts(s), u = clamp((t - (T(4, 'new') + (i % 6) * 0.18 + Math.floor(i / 6) * 0.9)) / 1.6); m.visible = u > 0 && u < 1;
    const fi = Math.min(15, Math.floor(u * 16)), fr = u * 16 - fi, a = pts[fi], b = pts[Math.min(16, fi + 1)]; m.position.copy(mw(lerp(a[0], b[0], fr), lerp(a[1], b[1], fr))); m.rotation.y = Math.atan2(-(b[1] - a[1]), b[0] - a[0]) * 0 + Math.PI / 2; });
  mv(t, t0, t1, p0, p1, l0, l1, f);
}
function s06(t) {        // line 4a: New York did it anyway: six states light up, tiny red cars ride south
  const t0 = 10.2, t1 = 12.15; mapShot(t, t0, t1, V(0.5, 5.6, 2.4), V(0.45, 5.3, 2.1), V(0.3, 0, -0.45), V(0.3, 0, -0.5), 40);
  inv.mesh.position.set(1.25, 0, -1.55); inv.mesh.scale.setScalar(0.85); inv.draw(t, { armL: 0.3, armR: 2.8, mouth: 'grin', look: [-0.8, 0.5], blink: blinkAt(t, 0.2), hop: Math.abs(Math.sin(t * 7)) * 0.25 }); inv.face(cam); inv.mesh.rotation.x = -0.5;
  skp.mesh.visible = false;
  paint(M, cam); inv.mesh.scale.setScalar(1); inv.mesh.rotation.x = 0;
  ORDER.forEach(s => { const pts = routePts(s).map(([lo, la]) => project(mw(lo, la), cam)); routeDots(pts, seg(t, T(4, 'new') + ORDER.indexOf(s) * 0.18, T(4, 'new') + ORDER.indexOf(s) * 0.18 + 0.9), { r: 7, gap: 22 }); });
  tag('NEW YORK CITY TRANSIT', W / 2, 300, { scale: pop(t, t0 + 0.05), size: 46 });
  tag('6 STATES', W / 2, 1452, { scale: pop(t, T(4, 'anyway') - 0.1), size: 44 });
  dramatized();
}
function s07(t) {        // line 4b: over 2,500 cars; the skeptic runs out of fingers
  const t0 = 12.15, t1 = 14.3; mapShot(t, t0, t1, V(0.25, 1.15, 3.65), V(0.2, 1.1, 3.4), V(0.05, 0.25, 0.0), V(0.05, 0.25, 0.0), 42);
  skp.mesh.visible = true; skp.mesh.position.set(-0.05, 0, 1.75); const c = clamp(Math.floor(seg(t, T(4, 'over') - 0.1, T(4, 'cars')) * 11), 0, 10), out = t > T(4, 'cars') + 0.05;
  skp.draw(t, { armL: 2.5, armR: 2.5, fL: Math.min(5, c), fR: Math.max(0, c - 5), mouth: out ? 'o' : 'flat', bL: out ? 1.2 : 0.4, bR: out ? 1.2 : 0.4, look: out ? [0, 0] : [0.5, -0.6], pupil: out ? 0.6 : 1, sweat: out ? 2 : 0 }); skp.face(cam);
  inv.mesh.visible = false;
  paint(M, cam); skp.mesh.visible = inv.mesh.visible = true;
  ORDER.forEach(s => { const pts = routePts(s).map(([lo, la]) => project(mw(lo, la), cam)); routeDots(pts, 1, { r: 6, gap: 20 }); });
  const n = Math.round(lerp(0, 2580, eout(seg(t, T(4, 'over') - 0.05, T(4, 'cars') + 0.3))));
  tape(`${n.toLocaleString('en-US')} CARS`, W / 2, 300, { size: 104, rot: -0.03 });
  tag('2001-2010 · MTA', W / 2, 432, { size: 44 });
  dramatized();
}
function boardState(t) {   // the counter board, from the arena to the end
  if (t < 21.6) return { hL: 'BARE SAND', hR: 'SUBWAY CAR', vL: '0', vR: '0' };
  if (t < 25.2) return { hL: 'BARE SAND', hR: 'SUBWAY CAR', vL: '0', vR: String(Math.round(lerp(0, 134, eout(seg(t, 22.85, T(7, 'thirty-four') + 0.15))))), sR: 'FISH, NOV 2003' };
  if (t < 28.15) return { hL: 'BARE SAND', hR: 'SUBWAY CAR', vL: t < 25.95 ? '0' : '—', vR: String(Math.round(lerp(134, 323, eout(seg(t, 25.2, 25.75))))), sR: t < 25.25 ? 'FISH, NOV 2003' : 'AVG PER CAR', sL: t < 25.95 ? '' : 'ILLUSTRATIVE' };
  if (t < 47.4) return { hL: 'NEW STAINLESS', hR: 'OLD RED', vL: '?', vR: '?' };
  if (t < 56.5) return { title: 'FOOD FOR FISH', hL: 'BARE SEA FLOOR', hR: 'REEF', vL: '×1', vR: '×' + Math.round(lerp(1, 400, eout(seg(t, T(14, 'four') - 0.1, T(14, 'times') + 0.1)))), sR: 'UP TO', big: 170 };
  return { mode: 'score', write: seg(t, 57.0, 58.6) };
}
function s08(t) {        // line 5a: the sea floor arena, two lanes, the big counter board; the car sinks in from above
  const t0 = 14.3, t1 = 16.75; resetF({ grown: false }); drawBoard(boardState(t));
  const dk = seg(t, 14.6, 17.25); hero.root.position.set(RX, 3.6 * Math.pow(1 - dk, 1.15), 0.0);
  inv.mesh.visible = skp.mesh.visible = true; inv.mesh.position.set(0.17, 0, -1.9); skp.mesh.position.set(-0.17, 0, -1.9); inv.mesh.scale.setScalar(0.8); skp.mesh.scale.setScalar(0.8);
  mv(t, t0, t1, V(0, 1.45, 7.8), V(0, 1.35, 7.4), V(0, 0.45, 0.5), V(0, 0.42, 0.5), 44);
  inv.draw(t, { mask: true, armL: 0.3, armR: 2.6, mouth: 'grin', look: [0.6, -0.6], blink: blinkAt(t, 0.3) }); inv.face(cam);
  skp.draw(t, { mask: true, armL: 0.3, armR: 0.4, pR: 'watch', mouth: 'flat', bR: 1.2, look: [-0.7, -0.2], blink: blinkAt(t, 0.9) }); skp.face(cam);
  hero.draw({ mood: 'puff', look: [0, 0.9] });
  bubbles(t, [V(0.17, 0.62, -1.9), V(-0.17, 0.62, -1.9)], 5);
  paint(F, cam);
  const [hx, hy] = project(hero.root.localToWorld(V(0, 1.1, 0)), cam); routeDots([[hx, hy], [hx, -40]], 1);
  const [lx] = project(V(LX, 0, 1.7), cam), [rx] = project(V(RX, 0, 1.7), cam);
  tag('BARE SAND', clamp(lx, 230, 520), 1105, { scale: pop(t, T(5, 'bare') - 0.1), size: 42, rule: '#9AA3AD' });
  tag('SUBWAY CAR', clamp(rx, 560, 850), 1105, { scale: pop(t, T(5, 'subway') - 0.1), size: 42 });
  dramatized();
}
function s09(t) {        // line 5b: the car lands upright in its lane, sand puff, wince then grin
  const t0 = 16.75, t1 = 18.5, land = 17.25; resetF({ grown: false }); drawBoard(boardState(t));
  const dk = seg(t, 14.6, land); hero.root.position.set(RX, 3.6 * Math.pow(1 - dk, 1.15), 0);
  const bounce = t > land ? Math.exp(-(t - land) * 6) * Math.abs(Math.sin((t - land) * 14)) * 0.12 : 0; hero.root.position.y += bounce;
  mv(t, t0, t1, V(1.75, 1.15, 4.9), V(1.65, 1.1, 4.6), V(0.8, 0.38, 1.0), V(0.8, 0.36, 1.0), 40);
  hero.draw({ mood: t < land ? 'puff' : (t < land + 0.5 ? 'wince' : 'grin'), look: [0.3, -0.2], blink: blinkAt(t, 0.5) });
  puff.forEach((p, i) => { const r = rnd(i * 17 + 3), u = seg(t, land, land + 0.9 + r() * 0.4), a = r() * 6.28; p.visible = u > 0 && u < 1; p.position.set(RX + Math.cos(a) * (0.7 + u * 1.2), 0.08 + u * (0.3 + r() * 0.4), Math.sin(a) * (1.4 + u * 1.1)); p.scale.setScalar(1 + u * 2.5); p.material.opacity = 0.85 * (1 - u); });
  paint(F, cam);
  tag('SUBWAY CAR', W / 2, 1452, { size: 46 });
  dramatized();
}
function s10(t) {        // line 6: the spoken question; both crew in dive masks, the skeptic shrugs at us
  const t0 = 18.5, t1 = 21.55; resetF({ grown: false }); drawBoard(boardState(t));
  inv.mesh.visible = skp.mesh.visible = true; inv.mesh.position.set(0.25, 0, 2.6); skp.mesh.position.set(-0.25, 0, 2.85);
  mv(t, t0, t1, V(-0.02, 0.8, 5.9), V(-0.02, 0.78, 5.6), V(0.0, 0.6, 2.7), V(0.0, 0.58, 2.7), 38);
  const shrug = t > T(6, 'sink') - 0.15;
  skp.draw(t, { mask: true, armL: shrug ? 2.1 : 0.3, armR: shrug ? 2.1 : 0.4, mouth: shrug ? 'flat' : 'o', bL: shrug ? 1.4 : 0.4, bR: shrug ? 1.4 : 0.8, look: [0, 0.1], blink: blinkAt(t, 0.9) }); skp.face(cam);
  inv.draw(t, { mask: true, armL: 0.3, armR: 0.3, mouth: 'smug', look: [-0.7, 0], bL: 0.3, bR: 0.9, blink: blinkAt(t, 0.2) }); inv.face(cam);
  hero.draw({ mood: 'smile', look: [-0.4, 0.2], blink: blinkAt(t, 1.4) });
  bubbles(t, [V(0.25, 0.82, 2.6), V(-0.25, 0.86, 2.85)], 6);
  paint(F, cam);
  tape('WHY SINK A TRAIN?', W / 2, 300, { size: 80, scale: pop(t, T(6, 'why') - 0.1), rot: -0.025 });
  dramatized(0.9);
}
function s11(t) {        // line 7a: +2 months, fish arrive
  const t0 = 21.55, t1 = 22.75; resetF(); drawBoard(boardState(t));
  hero.setSide(SIDE.red); const ar = seg(t, t0 + 0.1, t1 + 1.0);
  mv(t, t0, t1, V(2.2, 1.2, 5.0), V(2.0, 1.15, 4.7), V(0.8, 0.36, 0.8), V(0.8, 0.34, 0.8), 42);
  hero.draw({ mood: 'grin', look: [0.8, -0.4], blink: blinkAt(t, 0.4) }); fishAt(t, RX, 30, ar);
  paint(F, cam);
  tape('+2 MONTHS', W / 2, 300, { size: 96, scale: pop(t, t0 + 0.05), rot: -0.03 });
}
function s12(t) {        // line 7b: the board counts 134 above the beaming car
  const t0 = 22.75, t1 = 24.85; resetF(); hero.setSide(SIDE.red); drawBoard(boardState(t));
  mv(t, t0, t1, V(0.75, 1.3, 6.4), V(0.72, 1.28, 6.0), V(0.62, 0.5, 0.2), V(0.62, 0.5, 0.2), 40);
  hero.draw({ mood: 'grin', look: [-0.3, -1], blink: blinkAt(t, 0.4) }); fishAt(t, RX, 30, 1);
  paint(F, cam);
  tag('NJ DIVER COUNT, NOV 2003', W / 2, 1452, { scale: pop(t, T(7, 'thirty-four') - 0.05), size: 40 });
}
function s13(t) {        // the board rolls on to 323 a car; the skeptic's jaw drops
  const t0 = 24.85, t1 = 25.95; resetF(); hero.setSide(SIDE.red); drawBoard(boardState(t));
  skp.mesh.visible = true; skp.mesh.position.set(-0.27, 0, 2.75);
  mv(t, t0, t1, V(-0.27, 0.62, 4.45), V(-0.27, 0.62, 4.3), V(-0.22, 0.42, 0), V(-0.22, 0.42, 0), 44);
  skp.draw(t, { mask: true, armL: 0.2, armR: 0.25, mouth: t > 25.2 ? 'jaw' : 'o', pupil: t > 25.2 ? 0.55 : 1, bL: 1.5, bR: 1.5, look: [0.6, -0.8], sweat: t > 25.5 ? 1 : 0 }); skp.face(cam);
  hero.draw({ mood: 'proud', look: [-0.6, -0.2] }); fishAt(t, RX, 30, 1);
  bubbles(t, [V(-0.45, 0.86, 2.6)], 3);
  paint(F, cam);
  const nf = Math.round(lerp(134, 323, eout(seg(t, 25.2, 25.75)))); tape(t < 25.2 ? '134 FISH ON ONE CAR' : `${nf} AVG PER CAR`, W / 2, 300, { size: 72, rot: -0.03 }); tag(t < 25.2 ? 'NJ DIVER COUNT, NOV 2003' : 'AVERAGE, NJ SURVEYS 2003-05', W / 2, 420, { size: 38, rule: t < 25.2 ? RED : '#9AA3AD' });
}
function s14(t) {        // line 8: the sand lane. No number. A bored flatfish.
  const t0 = 25.95, t1 = 28.15; resetF(); hero.setSide(SIDE.red); drawBoard(boardState(t));
  flatfish.mesh.visible = true; flatfish.mesh.position.set(LX + 0.05, 0.01, -0.35); flatfish.mesh.scale.setScalar(2.4); flatfish.draw({ yawn: clamp(Math.sin(seg(t, 26.9, 27.9) * Math.PI) * 1.2) });
  skp.mesh.visible = true; skp.mesh.position.set(-0.28, 0, 1.35);
  mv(t, t0, t1, V(-0.65, 1.05, 4.7), V(-0.68, 1.0, 4.45), V(-0.62, 0.62, -0.4), V(-0.62, 0.6, -0.4), 42);
  flatfish.face(cam); flatfish.mesh.rotation.x = -0.9;
  skp.draw(t, { mask: true, armL: 0.2, armR: 0.2, mouth: 'flat', bL: -0.3, bR: -0.3, squint: 0.5, look: [-0.8, 0.9], blink: blinkAt(t, 0.9) }); skp.face(cam);
  hero.draw({ mood: 'smile', look: [-0.9, 0.4] }); fishAt(t, RX, 30, 1);
  const u = seg(t, 26.4, 28.1); bub[0].visible = u > 0 && u < 1; bub[0].position.set(-0.28 + 0.05, 0.85 + u * 1.2, 1.38); bub[0].scale.setScalar(2.4); bub[0].material.opacity = 0.9;
  paint(F, cam); flatfish.mesh.scale.setScalar(1);
  chip('ILLUSTRATIVE', 60, 1452, 1, { bg: 'rgba(17,17,17,0.66)' });
}
function s15(t) {        // line 9a: 2008 on the calendar
  const t0 = 28.15, t1 = 29.55; resetF(); hero.setSide(SIDE.redG); drawBoard(boardState(t));
  mv(t, t0, t1, V(0, 1.45, 7.8), V(0, 1.4, 7.5), V(0, 0.45, 0.5), V(0, 0.44, 0.5), 44);
  hero.draw({ mood: 'smile', look: [0, -0.4], blink: blinkAt(t, 0.4) }); fishAt(t, RX, 30, 1);
  paint(F, cam);
  const fk = seg(t, t0, T(9, '2008') + 0.15), yr = fk < 0.3 ? '2003' : (fk < 0.55 ? '2005' : (fk < 0.8 ? '2007' : '2008'));
  paper(W / 2, 470, 520, 360, { title: yr, ts: 150, sub: fk >= 0.8 ? 'NEW JERSEY' : '', flip: 0.75 + 0.25 * Math.abs(Math.cos(fk * Math.PI * 4)), rot: -0.03 });
}
function s16(t) {        // line 9b: the skeptic leads in a smug shiny stainless car with sunglasses
  const t0 = 29.55, t1 = 31.75; resetF({ steel: true }); hero.setSide(SIDE.redG); drawBoard(boardState(t));
  const k = eout(seg(t, t0, 31.3)); steel.root.position.set(lerp(-4.6, LX, k), 0, -0.2);
  skp.mesh.visible = true; skp.mesh.position.set(steel.root.position.x, 1.06 + (k < 1 ? Math.abs(Math.sin(t * 8)) * 0.04 : 0), 0.2); skp.mesh.scale.setScalar(0.9);
  mv(t, t0, t1, V(0, 1.4, 7.7), V(0, 1.35, 7.4), V(0, 0.44, 0.5), V(0, 0.42, 0.5), 44);
  steel.draw({ mood: 'smug', bL: 0.6, bR: -0.2 });
  skp.draw(t, { mask: true, armL: 2.7 + 0.25 * Math.sin(t * 10), armR: 1.2, mouth: 'grin', bL: 0.8, bR: 0.8, look: [0.6, 0.1], blink: blinkAt(t, 0.9) }); skp.face(cam);
  hero.draw({ mood: k > 0.6 ? 'worry' : 'o', look: [-1, 0], pupil: 0.8 }); fishAt(t, RX, 22, 1);
  bubbles(t, [V(skp.mesh.position.x, 1.85, 0.2)], 4); casters.forEach((c, i) => { c.visible = true; c.position.copy(steel.root.localToWorld(V((i % 2 ? 1 : -1) * 1.5, 0, (i < 2 ? 1 : -1) * 0.4))); c.rotation.set(Math.PI / 2, 0, 0); c.rotation.y = t * 9; });
  paint(F, cam); casters.forEach(c => (c.visible = false));
  tag('STAINLESS STEEL', W / 2, 300, { scale: pop(t, T(9, 'stainless') - 0.1), size: 50 });
  tag('NEW JERSEY, 2008', W / 2, 1452, { size: 38, rule: '#9AA3AD' });
}
function s17(t) {        // line 9c: expected to last longer; the red car gulps
  const t0 = 31.75, t1 = 33.7; resetF({ steel: true }); hero.setSide(SIDE.redG); drawBoard(boardState(t));
  mv(t, t0, t1, V(0, 0.9, 8.3), V(0, 0.88, 7.9), V(0, 0.75, 1.0), V(0, 0.74, 1.0), 42);
  steel.draw({ mood: 'smug', bL: 0.7, bR: -0.2 });
  hero.draw({ mood: t > T(9, 'longer') ? 'gulp' : 'worry', look: [-0.9, -0.1], sweat: t > T(9, 'longer') ? 2 : 1, drip: (t * 0.9) % 1 }); fishAt(t, RX, 22, 1);
  paint(F, cam);
  tag('EXPECTED LIFE (NJ 2008)', W / 2, 300, { scale: pop(t, T(9, 'expected') - 0.1), size: 46 });
  const [sx, sy] = project(steel.frontPos(1.25), cam), [hx, hy] = project(hero.frontPos(1.25), cam);
  tag('25-30 YRS', clamp(sx, 230, 540), Math.max(420, sy - 40), { scale: pop(t, T(9, 'expected') + 0.15), size: 46, rule: '#9AA3AD' });
  tag('15-25 YRS', clamp(hx, 540, 850), Math.max(420, hy - 40), { scale: pop(t, T(9, 'last') - 0.1), size: 46 });
}
function s18(t) {        // line 10a: a year later, a sonar sweep over both lanes
  const t0 = 33.7, t1 = 35.5; resetF({ steel: true }); hero.setSide(SIDE.redG); steel.setSide(SIDE.steelG); drawBoard(boardState(t));
  mv(t, t0, t1, V(0.3, 7.3, 5.6), V(0.2, 7.0, 5.2), V(0, 0, 1.0), V(0, 0, 1.0), 40);
  steel.draw({ mood: 'smug' }); hero.draw({ mood: 'worry', look: [0, -1] }); fishAt(t, RX, 22, 1);
  paint(F, cam);
  const u = seg(t, t0 + 0.2, t1 - 0.1), sy = lerp(380, 1250, u);
  ctx.save(); ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(0, 380, W, sy - 380); ctx.strokeStyle = 'rgba(27,27,47,0.18)'; ctx.lineWidth = 2; for (let x = 60; x < W; x += 80) { ctx.beginPath(); ctx.moveTo(x, 380); ctx.lineTo(x, sy); ctx.stroke(); } for (let y = 380; y < sy; y += 80) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  ctx.fillStyle = RED; ctx.fillRect(0, sy - 5, W, 10); ctx.globalAlpha = 0.25; ctx.fillRect(0, sy - 40, W, 30); ctx.restore();
  paper(W / 2 - 200, 280, 380, 220, { title: 'MAY 2009', ts: 74, rot: -0.04 });
  tag('SONAR', W / 2 + 250, 280, { scale: pop(t, T(10, 'sonar') - 0.1), size: 54 });
}
function s19(t) {        // line 10b: more than nine in ten have collapsed; the stainless car folds flat
  const t0 = 35.5, t1 = 37.9, ck = seg(t, T(10, 'collapsed') - 0.75, T(10, 'collapsed') + 0.05); resetF({ steel: true }); hero.setSide(SIDE.redG); steel.setSide(SIDE.steelG); drawBoard(boardState(t));
  const sq = lerp(1, 0.2, eout(ck)) + Math.sin(ck * Math.PI) * 0.06; steel.root.scale.set(1, sq, 1 + 0.06 * eout(ck)); steel.root.rotation.z = 0.06 * eout(ck);
  { const u = ease(ck); aim(cam, vlerp(V(-1.2, 1.25, 3.7), V(-1.05, 0.75, 4.1), u), vlerp(V(-0.55, 0.5, 0.6), V(-0.6, -0.05, 1.4), u)); fov(42); }
  steel.draw({ mood: ck > 0.25 ? 'alarm' : 'smug', crack: ck > 0.3 ? 1 : 0 }); hero.draw({ mood: ck > 0.5 ? 'alarm' : 'o', look: [-1, 0.2] });
  fishAt(t, RX, 22, 1); [30, 31, 32, 33].forEach((i, j) => swim(fishes[i], t, i, LX + (j - 1.5) * 0.45, 0.32 + (j % 2) * 0.15 - (1 - sq) * 0.2 + 0.05, 0.4 + (j % 2) * 0.6, j % 2 ? 1 : -1, 0.18));
  paint(F, cam);
  tape('OVER 90% OF 44 COLLAPSED', W / 2, 300, { size: 50, scale: pop(t, T(10, 'nine') - 0.1), rot: -0.02 });
  tag('NJ SONAR, MAY 2009', W / 2, 410, { scale: pop(t, T(10, 'nine')), size: 38 });
  const gx = 118, gy0 = 1120, gy1 = 560, lv = lerp(1, 3.4 / 12, eout(clamp(ck * 1.4))), gk = pop(t, T(10, 'sonar') + 0.1, 0.3);
  if (gk > 0) { ctx.save(); ctx.globalAlpha = clamp(gk); ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.fillRect(gx - 16, gy1 + 6, 40, gy0 - gy1); ctx.fillStyle = '#FFFFFF'; ctx.fillRect(gx - 20, gy1, 40, gy0 - gy1); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.strokeRect(gx - 20, gy1, 40, gy0 - gy1);
    ctx.fillStyle = RED; const fy = lerp(gy0, gy1, lv); ctx.fillRect(gx - 20, fy, 40, gy0 - fy); ctx.fillStyle = INK; for (let i = 0; i <= 12; i++) ctx.fillRect(gx + 20, lerp(gy0, gy1, i / 12) - 2, i % 2 ? 10 : 18, 4); ctx.restore();
    tag('10-12 FT', gx + 150, gy1, { size: 38, rule: '#9AA3AD', scale: clamp(gk) }); if (ck > 0.55) tag('NOW 1.6-5.2 FT', gx + 190, lerp(gy0, gy1, lv) - 6, { size: 38, scale: pop(t, T(10, 'collapsed') - 0.2) }); }
}
function s20(t) {        // line 11: the old red cars there? Still standing.
  const t0 = 37.9, t1 = 40.25; resetF({ steel: true }); hero.setSide(SIDE.redG); steel.setSide(SIDE.steelG); drawBoard(boardState(t));
  steel.root.scale.set(1, 0.2, 1.06); steel.root.rotation.z = 0.06;
  mv(t, t0, t1, V(1.75, 0.25, 4.3), V(1.6, 0.22, 4.0), V(0.82, 0.62, 1.0), V(0.82, 0.66, 1.0), 42);
  hero.draw({ mood: t > T(11, 'still') - 0.1 ? 'proud' : 'smile', look: [-0.4, -0.3], blink: blinkAt(t, 0.6) }); steel.draw({ mood: 'sad', crack: 1 }); fishAt(t, RX, 30, 1);
  paint(F, cam);
  tag('5 OLDER CARS FROM 2003:', W / 2, 300, { scale: pop(t, T(11, 'old') - 0.1), size: 44 });
  tag('NO STRUCTURAL DAMAGE', W / 2, 400, { scale: pop(t, T(11, 'still') - 0.1), size: 44, tick: true, rule: GRN });
  tag('NJ SONAR, MAY 2009', W / 2, 1452, { size: 34, rule: '#9AA3AD', scale: pop(t, T(11, 'still')) });
}
function s21(t) {        // line 12: New Jersey refuses the new ones. The stopwatch drifts away.
  const t0 = 40.25, t1 = 42.55; resetF({ steel: true }); hero.setSide(SIDE.redG); steel.setSide(SIDE.steelG); drawBoard(boardState(t));
  steel.root.scale.set(1, 0.2, 1.06); steel.root.rotation.z = 0.06;
  skp.mesh.visible = true; skp.mesh.position.set(-0.55, 0.42 + 0.04 * Math.sin(t * 2), 2.0);
  mv(t, t0, t1, V(-1.0, 1.0, 4.6), V(-0.95, 0.98, 4.35), V(-0.45, 0.62, 0.9), V(-0.45, 0.62, 0.9), 42);
  const drift = seg(t, T(12, 'refuses'), t1);
  skp.draw(t, { mask: true, armL: 0.25, armR: drift > 0 ? 0.9 : 1.6, pR: drift > 0 ? undefined : 'watch', mouth: 'flat', bL: -0.2, bR: 0.9, squint: 0.3, look: [-0.4, 0.4], blink: blinkAt(t, 0.9) }); skp.face(cam);
  steel.draw({ mood: 'sad', crack: 1 }); hero.draw({ mood: 'smile', look: [-0.8, 0.3] }); fishAt(t, RX, 30, 1);
  [30, 31, 32].forEach((i, j) => swim(fishes[i], t, i, LX + (j - 1) * 0.5, 0.36 + (j % 2) * 0.12, 0.6 + j * 0.3, j % 2 ? 1 : -1, 0.18));
  bubbles(t, [V(-0.55, 1.28, 2.0)], 4);
  paint(F, cam);
  const [wx, wy] = project(V(-0.25 - drift * 0.25, 0.95 + drift * 1.1, 2.0), cam);
  if (drift > 0) { ctx.save(); ctx.translate(wx, wy); ctx.rotate(drift * 2.5); ctx.fillStyle = '#FFF'; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, 0, 30, 0, 7); ctx.fill(); ctx.stroke(); ctx.strokeStyle = RED; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -20); ctx.stroke(); ctx.restore(); }
  stamp('NJ REFUSES THE NEW CARS', W / 2, 330, seg(t, T(12, 'refuses') - 0.05, T(12, 'refuses') + 0.25), { size: 56, fill: 'rgba(255,255,255,0.92)', rot: -0.06 });
  tag('NJ REEF NEWS 2010', W / 2, 1452, { size: 32, rule: '#9AA3AD', scale: pop(t, T(12, 'refuses') + 0.1) });
}
function s22(t) {        // line 13a: on flat sand the car is a hard wall (the mechanism begins)
  const t0 = 42.55, t1 = 45.45; resetF({ lanes: false }); hero.setSide(SIDE.redG); hero.root.position.set(0, 0, 0); hero.root.rotation.set(0, -0.5, 0);
  mv(t, t0, t1, V(4.6, 0.55, 6.4), V(4.0, 0.5, 5.6), V(0, 0.55, 0), V(0, 0.55, 0), 40);
  hero.draw({ mood: 'proud', look: [0.6, -0.1], blink: blinkAt(t, 0.3) }); fishAt(t, 0, 0, 0);
  paint(F, cam);
  const [hx, hy] = project(V(0, 1.15, 0), cam); routeDots([[W * 0.15, -20], [W * 0.25, hy - 260], [hx, hy - 30]], seg(t, t0, t0 + 0.8));
  tag('FLAT SAND AND MUD', W / 2, 300, { scale: pop(t, T(13, 'flat') - 0.1), size: 50, rule: '#9AA3AD' });
  tape('HARD WALL', clamp(hx, 300, 780), Math.min(1100, hy - 140), { size: 64, scale: pop(t, T(13, 'hard') - 0.1), rot: 0.03 });
  tag('DELAWARE DNREC', W / 2, 1452, { size: 32, rule: '#9AA3AD', scale: pop(t, T(13, 'flat')) });
}
function s23(t) {        // line 13b: macro, mussels and oysters clamp onto the steel
  const t0 = 45.45, t1 = 47.45;
  mv(t, t0, t1, V(0.25, 2.1, 2.75), V(0.18, 2.12, 2.45), V(0.08, 2.18, 0), V(0.08, 2.2, 0), 40);
  shells.forEach(s => { const d = s.userData, st = (d.mus ? T(13, 'mussels') - 0.35 : T(13, 'oysters') - 0.35) + d.d * 0.9, k = pop(t, st, 0.3); s.visible = k > 0; s.scale.setScalar(Math.max(0.001, d.s * k)); s.position.set(d.x, d.y + (1 - clamp(k)) * 0.2, 0.06 + (1 - clamp(k)) * 0.4); });
  kfish.forEach((f, i) => swim(f, t, i, lerp(-1.6, 1.6, ((t * 0.16 + i * 0.29) % 1)), 1.45 + i * 0.3, 0.55 + (i % 2) * 0.35, 1, 0.22));
  paint(K, cam);
  tag('MUSSELS', 300, 1452, { scale: pop(t, T(13, 'mussels') - 0.05), size: 48 });
  tag('OYSTERS', 780, 1452, { scale: pop(t, T(13, 'oysters') - 0.05), size: 48 });
}
function s24(t) {        // line 14: Delaware: up to 400 times more food than bare sea floor
  const t0 = 47.45, t1 = 50.2; resetF(); hero.setSide(SIDE.redG); drawBoard(boardState(t));
  inv.mesh.visible = true; inv.mesh.position.set(-0.78, 0.95 + 0.04 * Math.sin(t * 2), -0.2);
  const shake = t > T(14, 'times') && t < T(14, 'times') + 0.4 ? Math.sin(t * 90) * 0.03 : 0; board.position.x = shake;
  mv(t, t0, t1, V(-0.25, 1.35, 4.9), V(-0.2, 1.35, 4.6), V(0.0, 1.3, -1.0), V(0.0, 1.32, -1.0), 44);
  inv.draw(t, { mask: true, armL: 0.3, armR: t > T(14, 'four') ? 2.7 : 0.4, pR: t > T(14, 'four') ? 'thumb' : undefined, mouth: 'grin', look: [0.3, -0.7], bL: 0.6, bR: 0.6, blink: blinkAt(t, 0.3) }); inv.face(cam);
  hero.draw({ mood: 'grin', look: [-0.3, -1] }); fishAt(t, RX, 34, 1);
  bubbles(t, [V(-0.78, 1.72, -0.2)], 4);
  paint(F, cam); board.position.x = 0;
  tag('DELAWARE REEF PROGRAM', W / 2, 1452, { size: 36, scale: pop(t, T(14, 'delaware') - 0.05) });
}
function s25(t) {        // line 14b: fish nibble along the wall; the board shakes at x400
  const t0 = 50.2, t1 = 52.35; resetF(); hero.setSide(SIDE.redG); drawBoard(boardState(t));
    mv(t, t0, t1, V(2.75, 0.95, 3.1), V(2.6, 0.95, 2.8), V(1.35, 0.55, 0.0), V(1.3, 0.55, -0.1), 42);
  hero.draw({ mood: 'grin', look: [0.6, -0.2], blink: blinkAt(t, 0.7) }); fishAt(t, RX, 34, 1);
  for (let i = 34; i < 40; i++) { const j = i - 34; swim(fishes[i], t, i, RX + 0.52 + 0.06 * Math.sin(t * 5 + j), 0.25 + j * 0.13, 0.9 - j * 0.38, -1, 0.2); fishes[i].rotation.y = Math.PI * 0.5 + 0.2 * Math.sin(t * 6 + j); }
  paint(F, cam);
  tape('UP TO ×400 FOOD', W / 2, 300, { size: 76, rot: -0.03 });
  tag('×1 ON BARE SEA FLOOR', W / 2, 1452, { size: 36, rule: '#9AA3AD' });
}
function s26(t) {        // line 15a: inside the same carriage in service; passengers step out
  const t0 = 52.35, t1 = T(15, 'fish') - 0.02; setI(false);
  aim(cam, V(-0.35, 1.2, 2.4), V(0.25, 1.38, -3.0)); fov(52);
  pax.forEach((p, i) => { const k = ease(seg(t, t0 + 0.1 + i * 0.22, t0 + 1.2 + i * 0.22)); const [x, y, z] = p.p; const door = -1.0 + (z < -2 ? -0.4 : 0); p.mesh.position.set(lerp(x, 2.4, k), 0, lerp(z, door + (i % 2) * 0.3, Math.min(1, k * 1.6))); p.mesh.visible = k < 0.98;
    p.draw(t, { armL: 0.25, armR: 0.25, mouth: 'smile', look: [0.9, 0], walk: t * 8 + i, hop: Math.abs(Math.sin(t * 9 + i)) * 0.15 * (k > 0 && k < 1 ? 1 : 0) }); p.face(cam); });
  paint(I, cam);
  tag('IN SERVICE', W / 2, 300, { size: 48, rule: '#9AA3AD' });
}
function s27(t) {        // line 15b: match cut, the same carriage on the sea floor; fish stand where the passengers stood
  const t0 = T(15, 'fish') - 0.02, t1 = 56.5; setI(true);
  aim(cam, V(-0.35, 1.2, 2.4), V(0.25, 1.38, -3.0)); fov(52);
  ifish.forEach((f, i) => { const p = pax[i % 4].p, k = eout(seg(t, t0 + 0.05 + i * 0.12, t0 + 0.9 + i * 0.12)); const tx = p[0] + ((i >> 2) - 1) * 0.25, ty = 0.75 + (i >> 2) * 0.32 + (i % 2) * 0.1, tz = p[2] + (i % 3 - 1) * 0.15;
    swim(f, t, i, lerp(2.4, tx, k), ty, tz, -1, 0.3); f.rotation.y = Math.PI * 0.85 + 0.2 * Math.sin(t + i); });
  colonies.forEach((c, i) => { const k = pop(t, t0 + 0.4 + (i % 8) * 0.18, 0.35); c.scale.setScalar(Math.max(0.001, k * 2.0)); });
  paint(I, cam);
  const lab = (i, text) => { const f = ifish[i]; const [x, y] = project(f.position.clone().add(V(0, 0.25, 0)), cam); tag(text, clamp(x, 220, 860), clamp(y, 420, 1100), { size: 38, scale: pop(t, T(15, 'where') - 0.1 + (text === 'TAUTOG' ? 0.15 : 0)) }); };
  lab(0, 'BLACK SEA BASS'); lab(1, 'TAUTOG');
}
function s28(t) {        // line 16: the red car full of fish beside the flat stainless car; the skeptic chalks the score
  const t0 = 56.5; resetF({ steel: true }); hero.setSide(SIDE.redG); steel.setSide(SIDE.steelG); drawBoard(boardState(t));
  steel.root.scale.set(1, 0.2, 1.06); steel.root.rotation.z = 0.06;
  skp.mesh.visible = true; skp.mesh.position.set(-1.5, 1.05 + 0.03 * Math.sin(t * 2), -2.4);
  mv(t, t0, LAST + 0.2, V(0, 1.55, 8.9), V(0, 1.5, 8.5), V(0, 0.66, 0.3), V(0, 0.64, 0.3), 44);
  skp.draw(t, { mask: true, armL: 0.3, armR: t < 58.6 ? 2.7 - 0.25 * Math.sin(t * 14) : 0.4, pR: 'chalk', mouth: 'flat', bL: 0.2, bR: 1.0, look: [0.8, -0.8], blink: blinkAt(t, 0.9) }); skp.face(cam);
  hero.draw({ mood: 'proud', look: [-0.4, -0.2], blink: blinkAt(t, 0.6) }); steel.draw({ mood: 'sad', crack: 1 });
  fishAt(t, RX, 40, 1); [30, 31, 32].forEach((i, j) => swim(fishes[i], t, i, LX + (j - 1) * 0.55, 0.38 + (j % 2) * 0.12, 0.5 + j * 0.3, j % 2 ? 1 : -1, 0.18));
  paint(F, cam);
  chalkLabel('OLD 1 : NEW 0', W / 2, 330, seg(t, 57.0, 58.6));
  endCard(t);
}
function chalkLabel(text, x, y, k) {   // the skeptic's chalk score, large on screen
  if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(-0.025); ctx.font = '900 84px Inter'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  const w = ctx.measureText(text).width, pw = w + 90, ph = 136; ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.fillRect(-pw / 2 + 8, -ph / 2 + 10, pw, ph); ctx.fillStyle = '#2F3A36'; ctx.fillRect(-pw / 2, -ph / 2, pw, ph); ctx.strokeStyle = '#8A6A44'; ctx.lineWidth = 12; ctx.strokeRect(-pw / 2, -ph / 2, pw, ph);
  ctx.beginPath(); ctx.rect(-w / 2 - 4, -ph / 2, (w + 8) * k, ph); ctx.clip(); ctx.fillStyle = '#F4F4EE'; ctx.fillText(text, -w / 2, 4); ctx.restore(); }
function endCard(t) {    // the WHERE IT GOES stamp alone about 1.5 s, then NEXT
  const e = seg(t, LAST + 0.06, LAST + 0.5); if (e <= 0) return;
  ctx.save(); ctx.globalAlpha = 0.95 * clamp(e * 2); ctx.fillStyle = '#F4F6F8'; ctx.fillRect(0, 0, W, H); ctx.restore();
  const pts = []; for (let i = 0; i <= 50; i++) { const ang = -Math.PI / 2 + i / 50 * Math.PI * 2; pts.push([W / 2 + Math.cos(ang) * 330, 760 + Math.sin(ang) * 330]); }
  routeDots(pts, e, { r: 11, gap: 40 });
  stamp('WHERE IT GOES', W / 2, 760, seg(t, LAST + 0.3, LAST + 0.6), { size: 92, rot: -0.08 });
  const n = eout(seg(t, LAST + 1.62, LAST + 1.95)); if (n > 0) {
    ctx.save(); ctx.globalAlpha = n; ctx.translate(0, (1 - n) * 60);
    tag('NEXT: A RUNAWAY TRUCK,', W / 2, 1200, { size: 50 }); tag('A GRAVEL TRAP', W / 2, 1310, { size: 50 });
    ctx.font = '900 34px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const label = 'TOMORROW · SUBSCRIBE', lw = ctx.measureText(label).width + 56;
    ctx.fillStyle = RED; ctx.beginPath(); ctx.roundRect(W / 2 - lw / 2, 1395, lw, 58, 29); ctx.fill(); ctx.fillStyle = '#FFFFFF'; ctx.fillText(label, W / 2, 1426); ctx.restore();
  }
}

// ---------------------------------------------------------------- timeline
const SHOTS = [[0, s01], [1.79, s02], [3.7, s03], [6.45, s04], [7.75, s05], [10.2, s06], [12.15, s07], [14.3, s08], [16.75, s09], [18.5, s10], [21.55, s11], [22.75, s12], [24.85, s13], [25.95, s14], [28.15, s15], [29.55, s16], [31.75, s17], [33.7, s18], [35.5, s19], [37.9, s20], [40.25, s21], [42.55, s22], [45.45, s23], [47.45, s24], [50.2, s25], [52.35, s26], [T(15, 'fish') - 0.02, s27], [56.5, s28]];
export function frame(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  let k = 0; for (let i = 0; i < SHOTS.length; i++) if (t >= SHOTS[i][0]) k = i; SHOTS[k][1](t);
  let fl = 0; for (let i = 1; i < SHOTS.length; i++) { const c = SHOTS[i][0]; if (t >= c && t < c + 0.1) fl = Math.max(fl, (1 - (t - c) / 0.1) * 0.2); }
  finish(t, { flash: fl });
}
window.frame = frame; window.DUR = TM.dur; window.ready = true;
