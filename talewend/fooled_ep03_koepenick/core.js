// Animal Docket film core: renderer, math, toy materials, screen helpers, ink-on-paper captions, compositor.
import * as THREE from './node_modules/three/build/three.module.js';
export { THREE };
export const W = 1080, H = 1920, FPS = 30;
export const gl = document.getElementById('gl'), out = document.getElementById('out');
export const ctx = out.getContext('2d');
export const R = new THREE.WebGLRenderer({ canvas: gl, antialias: true, preserveDrawingBuffer: true });
R.setSize(W, H, false); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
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
const gm = new Uint8Array([105, 175, 255]);
export const GM = new THREE.DataTexture(gm, 3, 1, THREE.RedFormat); GM.minFilter = GM.magFilter = THREE.NearestFilter; GM.needsUpdate = true;
export const toon = (color, o = {}) => new THREE.MeshToonMaterial(Object.assign({ color, gradientMap: GM }, o));
export const flat = (color, o = {}) => new THREE.MeshBasicMaterial(Object.assign({ color }, o));
export function mesh(geo, mat, o = {}) {
  const m = new THREE.Mesh(geo, mat); m.castShadow = o.cast !== false; m.receiveShadow = o.recv !== false;
  if (o.p) m.position.set(...o.p); if (o.r) m.rotation.set(...o.r); if (o.s) m.scale.set(...(Array.isArray(o.s) ? o.s : [o.s, o.s, o.s]));
  if (o.to) o.to.add(m); return m;
}
const M = (c) => (typeof c === 'object' ? c : toon(c));
export const box = (w, h, d, c, o) => mesh(new THREE.BoxGeometry(w, h, d), M(c), o);
export const cyl = (r1, r2, h, c, o, n = 20) => mesh(new THREE.CylinderGeometry(r1, r2, h, n), M(c), o);
export const sph = (r, c, o, n = 24) => mesh(new THREE.SphereGeometry(r, n, Math.round(n * 0.7)), M(c), o);
export const cone = (r, h, c, o, n = 20) => mesh(new THREE.ConeGeometry(r, h, n), M(c), o);
export function lights(scene, o = {}) {
  const hemi = new THREE.HemisphereLight(o.sky ?? 0xFFE6C2, o.ground ?? 0x4A2A1C, o.hemi ?? 1.25); scene.add(hemi);
  const d = new THREE.DirectionalLight(o.sun ?? 0xFFE2B8, o.sunI ?? 2.2); d.position.set(...(o.pos ?? [-5, 11, 9])); d.castShadow = true;
  d.shadow.mapSize.set(2048, 2048); const sc = o.span ?? 9; Object.assign(d.shadow.camera, { left: -sc, right: sc, top: sc, bottom: -sc, near: 0.5, far: 60 }); d.shadow.bias = -0.0012;
  scene.add(d); scene.add(d.target); return { hemi, sun: d };
}
export function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.userData.canvas = c; return t;
}
export const glowTex = canvasTex(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 2, 64, 64, 62); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.3, 'rgba(255,255,255,0.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
export function glow(color, size, o = {}) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: o.a ?? 1 }));
  s.scale.set(size, size, 1); if (o.p) s.position.set(...o.p); if (o.to) o.to.add(s); return s;
}
// ---------- palette
export const INK = '#1E1A17', PAPER = '#F2EADB', PAPER2 = '#E4D8C0', RED = '#7A1F2B', RED2 = '#9E2A38', GOLD = '#F2C14E';
// ---------- screen helpers
export function project(v, cam) { const p = v.clone().project(cam); return [(p.x * 0.5 + 0.5) * W, (-p.y * 0.5 + 0.5) * H, p.z]; }
// a paper tag: cream card, ink text, thin red rule, slight rotation
export function tag(text, x, y, o = {}) {
  const size = o.size ?? 52; ctx.save(); ctx.globalAlpha = o.a ?? 1; ctx.translate(x, y); ctx.rotate(o.rot ?? -0.02); const sc = o.scale ?? 1; ctx.scale(sc, sc);
  ctx.font = `${o.weight ?? 800} ${size}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const w = ctx.measureText(text).width, px = size * 0.5, h = size * 1.55;
  let dx = 0; if (o.fit !== false) { const half = (w / 2 + px) * sc; if (x - half < 30) dx = (30 - (x - half)) / sc; else if (x + half > W - 30) dx = (W - 30 - (x + half)) / sc; }
  ctx.translate(dx, 0);
  ctx.fillStyle = 'rgba(10,6,6,0.4)'; ctx.fillRect(-w / 2 - px + 8, -h / 2 + 10, w + 2 * px, h);
  ctx.fillStyle = o.bg ?? PAPER; ctx.fillRect(-w / 2 - px, -h / 2, w + 2 * px, h);
  ctx.strokeStyle = o.rule ?? RED; ctx.lineWidth = 4; ctx.strokeRect(-w / 2 - px + 9, -h / 2 + 9, w + 2 * px - 18, h - 18);
  ctx.fillStyle = o.color ?? INK; ctx.fillText(text, 0, 3); ctx.restore(); return w;
}
// ---------- captions: white type on a burgundy bar, key words in gold (FOOLED)
let CAPS = [];
export function setCaptions(c) { CAPS = c; }
export const CAPY = H * 0.62;
export function drawCaption(t) {
  const c = CAPS.find(c => t >= c.t0 && t < c.t1); if (!c) return;
  const k = eback(seg(t, c.t0, c.t0 + 0.1)); let size = c.text.length > 12 ? 92 : 106;
  ctx.save(); ctx.translate(W / 2, CAPY); ctx.scale(0.86 + 0.14 * k, 0.86 + 0.14 * k);
  ctx.font = `900 ${size}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const tw = ctx.measureText(c.text).width; if (tw > W - 170) { size = Math.floor(size * (W - 170) / tw); ctx.font = `900 ${size}px Inter`; }   // long chunks shrink to fit the bar
  const w = Math.min(W - 60, ctx.measureText(c.text).width + 70), h = size * 1.36;
  ctx.fillStyle = 'rgba(10,6,6,0.45)'; ctx.fillRect(-w / 2 + 8, -h / 2 + 10, w, h);
  ctx.fillStyle = RED; ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.fillStyle = PAPER; ctx.fillRect(-w / 2, -h / 2, w, 6); ctx.fillRect(-w / 2, h / 2 - 6, w, 6);
  ctx.fillStyle = c.hi ? GOLD : '#FFFFFF'; ctx.fillText(c.text, 0, 4); ctx.restore();
}
const vg = (() => { const c = document.createElement('canvas'); c.width = W / 4; c.height = H / 4; const g = c.getContext('2d'); const gr = g.createRadialGradient(c.width / 2, c.height * 0.45, c.height * 0.25, c.width / 2, c.height * 0.5, c.height * 0.72); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(24,10,4,0.5)'); g.fillStyle = gr; g.fillRect(0, 0, c.width, c.height); return c; })();
export function finish(t, o = {}) { ctx.drawImage(vg, 0, 0, W, H); if (o.flash) { ctx.fillStyle = `rgba(255,240,215,${o.flash})`; ctx.fillRect(0, 0, W, H); } if (o.overlay) o.overlay(); if (o.caps !== false) drawCaption(t); }
export function paint(scene, cam, alpha = 1, filter = 'none') { R.render(scene, cam); ctx.save(); ctx.globalAlpha = alpha; ctx.filter = filter; ctx.drawImage(gl, 0, 0); ctx.restore(); }
export function camera(fov = 40) { return new THREE.PerspectiveCamera(fov, W / H, 0.05, 400); }
export function aim(cam, pos, look, roll = 0) { cam.position.copy(pos); cam.up.set(Math.sin(roll), Math.cos(roll), 0); cam.lookAt(look); }
