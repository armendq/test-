// Where It Goes 3D core (ep 15): renderer, toy materials, captions on yellow tape, compositor.
import * as THREE from './node_modules/three/build/three.module.js';
export { THREE };
export const W = 1080, H = 1920, FPS = 30;
export const gl = document.getElementById('gl'), out = document.getElementById('out');
export const ctx = out.getContext('2d');
export const R = new THREE.WebGLRenderer({ canvas: gl, antialias: true, preserveDrawingBuffer: true });
R.setSize(W, H, false); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;

// ---------- math
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const seg = (t, a, b) => clamp((t - a) / (b - a));
export const ease = (x) => x * x * (3 - 2 * x);
export const eout = (x) => 1 - Math.pow(1 - x, 3);
export const ein = (x) => x * x * x;
export const eback = (x) => { const c = 1.70158; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const vlerp = (a, b, k) => a.clone().lerp(b, k);
export function rnd(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

// ---------- toy materials
const gmData = new Uint8Array([110, 185, 255]);
export const GM = new THREE.DataTexture(gmData, 3, 1, THREE.RedFormat); GM.minFilter = GM.magFilter = THREE.NearestFilter; GM.needsUpdate = true;
export const toon = (color, o = {}) => new THREE.MeshToonMaterial(Object.assign({ color, gradientMap: GM }, o));
export const flat = (color, o = {}) => new THREE.MeshBasicMaterial(Object.assign({ color }, o));
export function mesh(geo, mat, o = {}) {
  const m = new THREE.Mesh(geo, mat); m.castShadow = o.cast !== false; m.receiveShadow = o.recv !== false;
  if (o.p) m.position.set(...o.p); if (o.r) m.rotation.set(...o.r); if (o.s) m.scale.set(...(Array.isArray(o.s) ? o.s : [o.s, o.s, o.s]));
  if (o.to) o.to.add(m); return m;
}
export const box = (w, h, d, c, o) => mesh(new THREE.BoxGeometry(w, h, d), typeof c === 'object' ? c : toon(c), o);
export const cyl = (r1, r2, h, c, o, n = 20) => mesh(new THREE.CylinderGeometry(r1, r2, h, n), typeof c === 'object' ? c : toon(c), o);
export const sph = (r, c, o, n = 24) => mesh(new THREE.SphereGeometry(r, n, Math.round(n * 0.7)), typeof c === 'object' ? c : toon(c), o);
export const cone = (r, h, c, o, n = 20) => mesh(new THREE.ConeGeometry(r, h, n), typeof c === 'object' ? c : toon(c), o);
export function lights(scene, o = {}) {
  const hemi = new THREE.HemisphereLight(o.sky ?? 0xcfe3ff, o.ground ?? 0x3a4a6a, o.hemi ?? 1.15); scene.add(hemi);
  const d = new THREE.DirectionalLight(o.sun ?? 0xfff1d0, o.sunI ?? 2.3); d.position.set(...(o.pos ?? [6, 10, 5])); d.castShadow = true;
  d.shadow.mapSize.set(2048, 2048); const sc = o.span ?? 14; Object.assign(d.shadow.camera, { left: -sc, right: sc, top: sc, bottom: -sc, near: 0.5, far: 80 }); d.shadow.bias = -0.0015;
  scene.add(d); scene.add(d.target); return { hemi, sun: d };
}
export function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
export function skyDome(scene, stops, r = 400) {
  const t = canvasTex(8, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); stops.forEach(([p, c]) => gr.addColorStop(p, c)); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 20), new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide, fog: false, depthWrite: false })); scene.add(m); return m;
}
// a glowing soft dot (stars, fire, thrusters)
export const glowTex = canvasTex(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 2, 64, 64, 62); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.3, 'rgba(255,255,255,0.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
export function glow(color, size, o = {}) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, opacity: o.a ?? 1 }));
  s.scale.set(size, size, 1); if (o.p) s.position.set(...o.p); if (o.to) o.to.add(s); return s;
}

// ---------- flat inked character, redrawn every frame on a canvas and shown on an upright card
const INK = '#1b1b2f';
export class Toon {
  constructor(o = {}) {
    this.o = Object.assign({ coat: '#FFC83D', coatD: '#E0A520', face: '#FFE9CF', legs: '#2B3A67', boots: '#E2504A', kind: 'traveler' }, o);
    this.c = document.createElement('canvas'); this.c.width = 512; this.c.height = 640; this.g = this.c.getContext('2d');
    this.tex = new THREE.CanvasTexture(this.c); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 8;
    const h = o.h ?? 2.0; this.h = h;
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(h * 0.8, h), new THREE.MeshBasicMaterial({ map: this.tex, transparent: true, alphaTest: 0.03, side: THREE.DoubleSide, fog: o.fog ?? true }));
    this.mesh.geometry.translate(0, h / 2, 0); this.mesh.renderOrder = 5;
    this.state = { armL: 0.25, armR: 0.25, look: [0, 0], mouth: 'smile', blink: 0, brow: 0, tilt: 0, walk: 0, cutY: 640 };
  }
  face(cam) { const p = this.mesh.getWorldPosition(new THREE.Vector3()); this.mesh.rotation.y = Math.atan2(cam.position.x - p.x, cam.position.z - p.z); }
  draw(t, st = {}) {
    Object.assign(this.state, st); const s = this.state, g = this.g, o = this.o;
    const jr = rnd(Math.floor(t * 8) * 7919 + 13); const j = () => (jr() - 0.5) * 2.2;      // ink boil
    g.clearRect(0, 0, 512, 640); g.save(); g.lineJoin = g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = 10;
    g.beginPath(); g.rect(0, 0, 512, s.cutY); g.clip();
    g.translate(256, 610); g.rotate(s.tilt); g.translate(-256, -610);
    const cx = 256, hy = 205;
    const shape = (fill, fn, lw = 10) => { g.beginPath(); fn(); g.fillStyle = fill; g.fill(); g.lineWidth = lw; g.stroke(); };
    // legs and boots
    const wk = Math.sin(s.walk) * 14;
    [[-1, wk], [1, -wk]].forEach(([sx, dy]) => {
      shape(o.legs, () => g.roundRect(cx + sx * 44 - 21 + j(), 470, 42, 96 - Math.max(0, dy), 14));
      shape(o.boots, () => g.ellipse(cx + sx * 50 + j(), 566 - Math.max(0, dy), 40, 24, 0, 0, 7));
    });
    // arms behind the coat: angle 0 points down, positive swings outward and up
    const arm = (sx, a) => {
      const x0 = cx + sx * 86, y0 = 320, L = 108, x1 = x0 + sx * Math.sin(a) * L, y1 = y0 + Math.cos(a) * L;
      g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1 + j(), y1 + j()); g.lineWidth = 50; g.strokeStyle = INK; g.stroke();
      g.lineWidth = 32; g.strokeStyle = o.coat; g.stroke(); g.strokeStyle = INK;
      shape(o.kind === 'astro' ? '#DDE3EE' : o.face, () => g.arc(x1, y1, 24, 0, 7), 9);
    };
    arm(-1, s.armL); arm(1, s.armR);
    // coat
    shape(o.coat, () => { g.moveTo(cx - 92 + j(), 292); g.quadraticCurveTo(cx, 262, cx + 92 + j(), 292); g.lineTo(cx + 116 + j(), 488); g.quadraticCurveTo(cx, 506, cx - 116 + j(), 488); g.closePath(); });
    if (o.kind === 'astro') { shape('#C7CEDB', () => g.roundRect(cx - 44, 352, 88, 60, 12), 7); g.fillStyle = '#E2504A'; g.fillRect(cx - 30, 368, 18, 12); g.fillStyle = '#3BA7F0'; g.fillRect(cx - 4, 368, 18, 12); }
    else { g.beginPath(); g.moveTo(cx, 300); g.lineTo(cx, 492); g.lineWidth = 6; g.stroke(); g.fillStyle = INK; [350, 410, 462].forEach(y => { g.beginPath(); g.arc(cx + 20, y, 7, 0, 7); g.fill(); }); }
    // hood or helmet, then the face
    if (o.kind === 'astro') { shape('#F4F6FA', () => g.arc(cx, hy, 134, 0, 7)); shape('#9ED8FF', () => g.ellipse(cx, hy + 6, 104, 96, 0, 0, 7), 8); }
    else shape(o.coat, () => { g.arc(cx, hy, 130, 0, 7); });
    const fr = o.kind === 'astro' ? 86 : 100;
    shape(o.face, () => g.arc(cx + j() * 0.5, hy + 10, fr, 0, 7), 9);
    if (o.kind !== 'astro') { g.beginPath(); g.arc(cx, hy - 150, 20, 0.2, Math.PI - 0.2); g.lineWidth = 9; g.stroke(); shape(o.coatD, () => g.arc(cx, hy - 128, 17, 0, 7), 8); }   // hood knob
    // eyes, brows, cheeks, mouth
    const lx = s.look[0] * 11, ly = s.look[1] * 9, ey = hy + 2;
    [-1, 1].forEach(sx => {
      const ex = cx + sx * 36;
      if (s.blink > 0.5) { g.beginPath(); g.moveTo(ex - 17, ey + 3); g.quadraticCurveTo(ex, ey + 12, ex + 17, ey + 3); g.lineWidth = 8; g.stroke(); }
      else { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(ex, ey, 21, 24, 0, 0, 7); g.fill(); g.lineWidth = 6; g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(ex + lx, ey + ly, 11.5, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(ex + lx + 4, ey + ly - 5, 4, 0, 7); g.fill(); }
      g.beginPath(); g.moveTo(ex - 20, ey - 36 - s.brow * 9 * sx); g.lineTo(ex + 20, ey - 36 + s.brow * 9 * sx); g.lineWidth = 8; g.stroke();
      g.fillStyle = 'rgba(255,120,110,0.45)'; g.beginPath(); g.ellipse(cx + sx * 62, hy + 38, 17, 11, 0, 0, 7); g.fill();
    });
    const my = hy + 52; g.lineWidth = 8; g.beginPath();
    if (s.mouth === 'smile') { g.arc(cx + lx * 0.4, my - 10, 26, 0.18 * Math.PI, 0.82 * Math.PI); g.stroke(); }
    else if (s.mouth === 'grin') { g.moveTo(cx - 28, my); g.quadraticCurveTo(cx, my + 34, cx + 28, my); g.closePath(); g.fillStyle = '#7A2E2E'; g.fill(); g.stroke(); }
    else if (s.mouth === 'o') { g.ellipse(cx + lx * 0.4, my + 6, 14, 18, 0, 0, 7); g.fillStyle = '#7A2E2E'; g.fill(); g.stroke(); }
    else if (s.mouth === 'worry') { g.arc(cx, my + 30, 22, 1.2 * Math.PI, 1.8 * Math.PI); g.stroke(); }
    else { g.moveTo(cx - 18, my + 6); g.lineTo(cx + 18, my + 6); g.stroke(); }
    if (o.kind === 'astro') { g.beginPath(); g.ellipse(cx - 52, hy - 46, 26, 12, -0.6, 0, 7); g.fillStyle = 'rgba(255,255,255,0.75)'; g.fill(); }
    if (s.dive) { g.beginPath(); g.arc(cx, hy + 4, 150, 0, 7); g.fillStyle = 'rgba(170,225,255,0.28)'; g.fill(); g.lineWidth = 9; g.stroke(); g.beginPath(); g.ellipse(cx - 70, hy - 70, 34, 14, -0.7, 0, 7); g.fillStyle = 'rgba(255,255,255,0.7)'; g.fill(); shape('#C9905E', () => g.roundRect(cx - 80, hy + 128, 160, 30, 12), 8); }
    if (s.headset) { g.beginPath(); g.arc(cx, hy, 142, Math.PI * 1.08, Math.PI * 1.92); g.lineWidth = 16; g.stroke(); shape('#2B3A67', () => g.roundRect(cx - 160, hy - 28, 34, 70, 12), 8); g.beginPath(); g.moveTo(cx - 143, hy + 40); g.quadraticCurveTo(cx - 120, hy + 96, cx - 52, hy + 84); g.lineWidth = 8; g.stroke(); shape('#2B3A67', () => g.arc(cx - 50, hy + 84, 11, 0, 7), 6); }
    g.restore(); this.tex.needsUpdate = true;
  }
}

// ---------- screen-space helpers
export function project(v, cam) { const p = v.clone().project(cam); return [(p.x * 0.5 + 0.5) * W, (-p.y * 0.5 + 0.5) * H, p.z]; }
export function label(text, x, y, o = {}) {
  const size = o.size ?? 54; ctx.save(); ctx.globalAlpha = o.a ?? 1; ctx.translate(x, y); if (o.rot) ctx.rotate(o.rot); const sc = o.scale ?? 1; ctx.scale(sc, sc);
  ctx.font = `${o.weight ?? 800} ${size}px Inter`; ctx.textAlign = o.align ?? 'center'; ctx.textBaseline = 'middle';
  const w = ctx.measureText(text).width, padx = o.padx ?? size * 0.45, h = size * 1.5;
  if (o.fit) { const m = 34 / sc, lft = o.align === 'left' ? x - padx * sc : (o.align === 'right' ? x - (w + padx) * sc : x - (w / 2 + padx) * sc), rgt = lft + (w + 2 * padx) * sc; if (lft < 34) ctx.translate((34 - lft) / sc, 0); else if (rgt > W - 34) ctx.translate((W - 34 - rgt) / sc, 0); }
  if (o.bg !== null) { const x0 = o.align === 'left' ? -padx : (o.align === 'right' ? -w - padx : -w / 2 - padx); ctx.fillStyle = o.bg ?? 'rgba(16,22,48,0.86)'; ctx.beginPath(); ctx.roundRect(x0, -h / 2, w + 2 * padx, h, h * 0.32); ctx.fill(); if (o.border) { ctx.strokeStyle = o.border; ctx.lineWidth = 5; ctx.stroke(); } }
  else if (o.stroke !== null) { ctx.lineJoin = 'round'; ctx.strokeStyle = o.stroke ?? '#101630'; ctx.lineWidth = size * 0.2; ctx.strokeText(text, 0, 2); }
  ctx.fillStyle = o.color ?? '#FFFFFF'; ctx.fillText(text, 0, 2); ctx.restore(); return w;
}
export function dashed(x0, y0, x1, y1, k, o = {}) {
  ctx.save(); ctx.globalAlpha = o.a ?? 1; ctx.setLineDash(o.dash ?? [22, 16]); ctx.lineCap = 'round'; ctx.lineWidth = o.w ?? 8; ctx.strokeStyle = o.color ?? '#FFFFFF';
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(lerp(x0, x1, k), lerp(y0, y1, k)); ctx.stroke(); ctx.restore();
}

// ---------- captions: one or two words at a time
let CAPS = [];
export function setCaptions(c) { CAPS = c; }
export function drawCaption(t) {             // Where It Goes signature: black words on a yellow tape strip at 0.66 of the height
  const c = CAPS.find(c => t >= c.t0 && t < c.t1); if (!c) return;
  const k = eback(seg(t, c.t0, c.t0 + 0.09)); const size = c.text.length > 12 ? 86 : 104;
  ctx.save(); ctx.translate(W / 2, H * 0.66); ctx.rotate(-0.02); ctx.scale(0.85 + 0.15 * k, 0.85 + 0.15 * k);
  ctx.font = `900 ${size}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const w = ctx.measureText(c.text).width + size * 0.8, h = size * 1.32;
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(-w / 2 + 8, -h / 2 + 10, w, h);
  ctx.fillStyle = '#FFD23F'; ctx.beginPath(); ctx.moveTo(-w / 2, -h / 2);
  for (let i = 0; i <= 6; i++) ctx.lineTo(-w / 2 + (i % 2 ? 7 : 0), -h / 2 + h * i / 6); ctx.lineTo(w / 2, h / 2);
  for (let i = 6; i >= 0; i--) ctx.lineTo(w / 2 - (i % 2 ? 7 : 0), -h / 2 + h * i / 6); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fillRect(-w / 2, -h / 2, w, h * 0.22);
  ctx.fillStyle = c.hi ? '#D7262E' : '#111111'; ctx.fillText(c.text, 0, size * 0.04); ctx.restore();
}
const vg = (() => { const c = document.createElement('canvas'); c.width = W / 4; c.height = H / 4; const g = c.getContext('2d'); const gr = g.createRadialGradient(c.width / 2, c.height * 0.46, c.height * 0.28, c.width / 2, c.height * 0.5, c.height * 0.72); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(6,8,24,0.42)'); g.fillStyle = gr; g.fillRect(0, 0, c.width, c.height); return c; })();
export function finish(t, o = {}) { ctx.drawImage(vg, 0, 0, W, H); if (o.flash) { ctx.fillStyle = `rgba(255,255,255,${o.flash})`; ctx.fillRect(0, 0, W, H); } drawCaption(t); }
export function paint(scene, cam, alpha = 1) { R.render(scene, cam); ctx.globalAlpha = alpha; ctx.drawImage(gl, 0, 0); ctx.globalAlpha = 1; }
export function camera(fov = 38) { return new THREE.PerspectiveCamera(fov, W / H, 0.1, 1200); }
export function aim(cam, pos, look, roll = 0) { cam.position.copy(pos); cam.up.set(Math.sin(roll), Math.cos(roll), 0); cam.lookAt(look); }
