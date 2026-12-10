// Odd Postcards film core: renderer, toy materials, flat inked characters, captions, compositor.
// Episode 17: 1780 men: o.vest (waistcoat), o.stock (white neckcloth), o.rolls (side curls), o.queue (ribbon of the tied-back hair), o.tricorn (hat colour),
//   o.old (wrinkles), o.cuffs; state turn (-1..1, a three-quarter face: features shift, a nose and an ear appear), state lit {side, k} (window light on one side of the face).
// Episode 15: o.bald, o.nurseCap, o.picHat, state pale (see the end of draw).
// Episode 13: o.res draws the card at a higher resolution (close-ups); o.sleeves pushes the sleeves up (the coat covers that share of the arm, the rest is skin);
//   o.skirt draws a long skirt to the ankles instead of two legs (o.legs is then the stocking colour); o.shawl lays a shawl over the shoulders; o.noApron;
//   state noArms (the film draws the arms in screen space, e.g. a rower's arms to the oar handles in front of her body);
//   state wind (-1..1) blows the hair of a 'woman' or a 'man' sideways; state wrap (a colour) wraps the body in a blanket with two stripes.
// Episode 12: o.kerchief gives the kind 'woman' a headscarf (no bun, a knot under the chin); o.capBand puts a band on a civilian's cap.
// Episode 11: o.back draws a figure from behind (no face, no buttons, no cap brim); a 'police' figure without a cap gets the hair fringe of a 'man'.
// Episode 9 adds the kind 'police' (belted uniform, peaked cap with a band), the state armLen (arm length factor) and the export GM for textured toon materials.
// Episode 8 adds o.fedora (a brimmed hat) and the state bag (a sandbag on the right shoulder).
// Episode 2 adds character kinds to Toon (soldier, woman, man, child) and a raised-leg state (stepL, stepR).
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
    this.res = o.res ?? 1; this.c = document.createElement('canvas'); this.c.width = 512 * this.res; this.c.height = 640 * this.res; this.g = this.c.getContext('2d');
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
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, this.c.width, this.c.height); g.save(); g.scale(this.res, this.res); g.lineJoin = g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = 10;
    g.beginPath(); g.rect(0, 0, 512, s.cutY); g.clip();
    g.translate(256, 610); g.rotate(s.tilt); g.translate(-256, -610);
    const cx = 256, hy = 205;
    const shape = (fill, fn, lw = 10) => { g.beginPath(); fn(); g.fillStyle = fill; g.fill(); g.lineWidth = lw; g.stroke(); };
    // legs and boots
    const wk = Math.sin(s.walk) * 14;
    if (o.skirt && !s.kneel) { [-1, 1].forEach(sx => shape(o.boots, () => g.ellipse(cx + sx * 40 + j(), 572, 34, 20, 0, 0, 7), 8)); shape(o.coat, () => { g.moveTo(cx - 104, 470); g.lineTo(cx + 104, 470); g.quadraticCurveTo(cx + 132 + j(), 520, cx + 138, 560); g.quadraticCurveTo(cx, 574, cx - 138, 560); g.quadraticCurveTo(cx - 132 + j(), 520, cx - 104, 470); g.closePath(); }); }
    else if (s.kneel) { [-1, 1].forEach(sx => { shape(o.legs, () => g.roundRect(cx + sx * 40 - 60 + j(), 478, 120, 40, 16)); shape(o.boots, () => g.ellipse(cx + sx * 96 + j(), 500, 30, 20, 0, 0, 7)); }); }
    else [[-1, wk + (s.stepL || 0) * 92], [1, -wk + (s.stepR || 0) * 92]].forEach(([sx, dy]) => {
      shape(o.legs, () => g.roundRect(cx + sx * 44 - 21 + j(), 470, 42, 96 - Math.max(0, dy), 14));
      shape(o.boots, () => g.ellipse(cx + sx * 50 + j(), 566 - Math.max(0, dy), 40, 24, 0, 0, 7));
    });
    // arms behind the coat: angle 0 points down, positive swings outward and up
    const arm = (sx, a) => {
      const x0 = cx + sx * 86, y0 = 320, L = 108 * (s.armLen ?? 1), x1 = x0 + sx * Math.sin(a) * L, y1 = y0 + Math.cos(a) * L;
      g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1 + j(), y1 + j()); g.lineWidth = 50; g.strokeStyle = INK; g.stroke();
      g.lineWidth = 32; g.strokeStyle = o.coat; g.stroke(); g.strokeStyle = INK;
      if (o.sleeves) { const f = o.sleeves, xm = lerp(x0, x1, f), ym = lerp(y0, y1, f); g.beginPath(); g.moveTo(xm, ym); g.lineTo(x1, y1); g.lineWidth = 26; g.strokeStyle = o.face; g.stroke(); g.beginPath(); g.moveTo(xm - (y1 - y0) / L * 19, ym + (x1 - x0) / L * 19); g.lineTo(xm + (y1 - y0) / L * 19, ym - (x1 - x0) / L * 19); g.lineWidth = 9; g.strokeStyle = INK; g.stroke(); g.lineWidth = 50; }
      if (sx > 0 && s.hammer) { const hx = x1 + sx * Math.sin(a + 0.9) * 70, hy2 = y1 + Math.cos(a + 0.9) * 70; g.beginPath(); g.moveTo(x1, y1); g.lineTo(hx, hy2); g.lineWidth = 16; g.strokeStyle = INK; g.stroke(); g.lineWidth = 9; g.strokeStyle = '#B98A5A'; g.stroke(); g.strokeStyle = INK; g.save(); g.translate(hx, hy2); g.rotate(-(a + 0.9) * sx); shape('#5A5E66', () => g.roundRect(-30, -16, 60, 32, 6), 7); g.restore(); }
      if (o.cuffs) { const cxx = lerp(x0, x1, 0.84), cyy = lerp(y0, y1, 0.84); shape(o.cuffs, () => g.arc(cxx, cyy, 27, 0, 7), 7); }
      shape(o.kind === 'astro' ? '#DDE3EE' : o.face, () => g.arc(x1, y1, 24, 0, 7), 9);
    };
    if (!s.noArms) { arm(-1, s.armL); arm(1, s.armR); }
    // coat
    shape(o.coat, () => { g.moveTo(cx - 92 + j(), 292); g.quadraticCurveTo(cx, 262, cx + 92 + j(), 292); g.lineTo(cx + 116 + j(), 488); g.quadraticCurveTo(cx, 506, cx - 116 + j(), 488); g.closePath(); });
    if (o.kind === 'astro') { shape('#C7CEDB', () => g.roundRect(cx - 44, 352, 88, 60, 12), 7); g.fillStyle = '#E2504A'; g.fillRect(cx - 30, 368, 18, 12); g.fillStyle = '#3BA7F0'; g.fillRect(cx - 4, 368, 18, 12); }
    else if (o.back) { shape(o.belt ?? '#2E332B', () => g.rect(cx - 108, 404, 216, 26), 7); g.beginPath(); g.moveTo(cx, 430); g.lineTo(cx, 490); g.lineWidth = 6; g.stroke(); }
    else if (o.kind === 'soldier' || o.kind === 'police') { shape(o.belt ?? '#2E332B', () => g.rect(cx - 108, 404, 216, 26), 7); shape('#C9CDBF', () => g.roundRect(cx - 17, 400, 34, 34, 6), 6); g.fillStyle = INK; [[-34, 330], [34, 330], [-34, 372], [34, 372], [-36, 462], [36, 462]].forEach(([dx, y]) => { g.beginPath(); g.arc(cx + dx, y, 7, 0, 7); g.fill(); }); shape(o.coatD, () => { g.moveTo(cx - 60, 276); g.lineTo(cx, 314); g.lineTo(cx + 60, 276); g.lineTo(cx + 40, 268); g.lineTo(cx, 290); g.lineTo(cx - 40, 268); g.closePath(); }, 7); }
    else if (o.kind === 'woman' && o.noApron) { g.beginPath(); g.moveTo(cx, 300); g.lineTo(cx, 470); g.lineWidth = 5; g.stroke(); g.fillStyle = INK; [338, 376, 414].forEach(y => { g.beginPath(); g.arc(cx, y, 6, 0, 7); g.fill(); }); }
    else if (o.kind === 'woman') { shape(o.apron ?? '#F7F1E3', () => { g.moveTo(cx - 44, 318); g.lineTo(cx + 44, 318); g.lineTo(cx + 44, 372); g.lineTo(cx + 78, 380); g.lineTo(cx + 84, 492); g.quadraticCurveTo(cx, 504, cx - 84, 492); g.lineTo(cx - 78, 380); g.lineTo(cx - 44, 372); g.closePath(); }, 7); g.beginPath(); g.moveTo(cx - 78, 380); g.lineTo(cx + 78, 380); g.lineWidth = 6; g.stroke(); }
    else if (o.kind === 'man' && o.vest) { const vx = (s.turn || 0) * 14; shape(o.vest, () => { g.moveTo(cx - 46 + vx, 292); g.lineTo(cx + 46 + vx, 292); g.lineTo(cx + 54 + vx, 470); g.lineTo(cx + vx, 488); g.lineTo(cx - 54 + vx, 470); g.closePath(); }, 7); g.fillStyle = o.btn ?? '#C9A860'; [330, 366, 402, 438].forEach(y => { g.beginPath(); g.arc(cx + vx, y, 7, 0, 7); g.fill(); g.lineWidth = 3; g.stroke(); }); g.lineWidth = 6; [-1, 1].forEach(sx => { g.beginPath(); g.moveTo(cx + vx + sx * 50, 296); g.quadraticCurveTo(cx + vx + sx * 66, 390, cx + vx + sx * 84, 492); g.stroke(); }); g.fillStyle = o.btn ?? '#C9A860'; [340, 400, 456].forEach(y => { g.beginPath(); g.arc(cx + vx - 72, y, 6, 0, 7); g.fill(); g.lineWidth = 3; g.stroke(); }); }
    else if (o.kind === 'man' || o.kind === 'child') { g.beginPath(); g.moveTo(cx, 300); g.lineTo(cx, 492); g.lineWidth = 6; g.stroke(); if (o.scarf) shape(o.scarf, () => g.roundRect(cx - 74, 276, 148, 34, 14), 7); else { g.fillStyle = INK; [356, 420].forEach(y => { g.beginPath(); g.arc(cx + 20, y, 7, 0, 7); g.fill(); }); } }
    if (o.queue && !o.back) { const qs = (s.turn || 0) > 0 ? -1 : 1; shape(o.queue, () => { g.moveTo(cx + qs * 84, 286); g.lineTo(cx + qs * 122, 262); g.lineTo(cx + qs * 118, 312); g.closePath(); }, 6); shape(o.queue, () => { g.moveTo(cx + qs * 84, 290); g.lineTo(cx + qs * 116, 330); g.lineTo(cx + qs * 96, 334); g.closePath(); }, 6); }
    else { g.beginPath(); g.moveTo(cx, 300); g.lineTo(cx, 492); g.lineWidth = 6; g.stroke(); g.fillStyle = INK; [350, 410, 462].forEach(y => { g.beginPath(); g.arc(cx + 20, y, 7, 0, 7); g.fill(); }); }
    if (s.wrap) { shape(s.wrap, () => { g.moveTo(cx - 118 + j(), 296); g.quadraticCurveTo(cx, 250, cx + 118 + j(), 296); g.lineTo(cx + 138, 496); g.quadraticCurveTo(cx, 520, cx - 138, 496); g.closePath(); }); g.save(); g.clip(); g.strokeStyle = 'rgba(120,40,30,0.55)'; g.lineWidth = 14; [392, 430].forEach(y => { g.beginPath(); g.moveTo(cx - 150, y); g.lineTo(cx + 150, y + 8); g.stroke(); }); g.restore(); g.strokeStyle = INK; g.beginPath(); g.moveTo(cx + 14, 300); g.quadraticCurveTo(cx + 26, 400, cx + 10, 500); g.lineWidth = 6; g.stroke(); }
    if (o.shawl && !s.wrap) { shape(o.shawl, () => { g.moveTo(cx - 112 + j(), 300); g.quadraticCurveTo(cx, 262, cx + 112 + j(), 300); g.lineTo(cx + 96, 352); g.lineTo(cx, 420); g.lineTo(cx - 96, 352); g.closePath(); }, 8); g.strokeStyle = 'rgba(27,27,47,0.35)'; g.lineWidth = 4; g.beginPath(); g.moveTo(cx - 80, 340); g.lineTo(cx, 398); g.lineTo(cx + 80, 340); g.stroke(); g.strokeStyle = INK; }
    // hood or helmet, then the face
    if (o.kind === 'astro') { shape('#F4F6FA', () => g.arc(cx, hy, 134, 0, 7)); shape('#9ED8FF', () => g.ellipse(cx, hy + 6, 104, 96, 0, 0, 7), 8); }
    else if (o.kind === 'traveler') shape(o.coat, () => { g.arc(cx, hy, 130, 0, 7); });
    else if (o.kind === 'woman') { if (!o.kerchief) shape(o.hair ?? '#6B4226', () => g.arc(cx, hy - 122, 40, 0, 7), 9); shape(o.kerchief ?? o.hair ?? '#6B4226', () => g.arc(cx, hy + 4, 116, 0, 7), 9); }
    else if (o.kind === 'man' || o.kind === 'child' || o.kind === 'police') shape(o.hair ?? '#3B2A20', () => g.arc(cx, hy + 2, 110, 0, 7), 9);
    const fr = o.kind === 'astro' ? 86 : 100;
    shape(o.back ? (o.hair ?? '#3B2A20') : o.face, () => g.arc(cx + j() * 0.5, hy + 10, fr, 0, 7), 9);
    if (o.kind === 'traveler') { g.beginPath(); g.arc(cx, hy - 150, 20, 0.2, Math.PI - 0.2); g.lineWidth = 9; g.stroke(); shape(o.coatD, () => g.arc(cx, hy - 128, 17, 0, 7), 8); }   // hood knob
    // eyes, brows, cheeks, mouth
    const lx = s.look[0] * 11, ly = s.look[1] * 9, ey = hy + 2, tu = s.turn || 0, fdx = tu * 30;
    if (o.ear && !o.back) { const ex2 = cx - Math.sign(tu || 1) * 98; if (Math.abs(tu) > 0.05) { shape(o.face, () => g.ellipse(ex2, hy + 22, 17, 27, 0, 0, 7), 7); } }
    if (!o.back) [-1, 1].forEach(sx => {
      const far = tu * sx > 0 ? 1 - 0.22 * Math.abs(tu) : 1, ex = cx + fdx + sx * 36 * (1 - 0.18 * Math.abs(tu));
      if (s.blink > 0.5) { g.beginPath(); g.moveTo(ex - 17, ey + 3); g.quadraticCurveTo(ex, ey + 12, ex + 17, ey + 3); g.lineWidth = 8; g.stroke(); }
      else { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(ex, ey, 21 * far, 24, 0, 0, 7); g.fill(); g.lineWidth = 6; g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(ex + lx * far, ey + ly, 11.5 * Math.min(1, far + 0.08), 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(ex + lx * far + 4, ey + ly - 5, 4, 0, 7); g.fill(); }
      g.beginPath(); g.moveTo(ex - 20 * far, ey - 36 - s.brow * 9 * sx); g.lineTo(ex + 20 * far, ey - 36 + s.brow * 9 * sx); g.lineWidth = o.old ? 10 : 8; g.strokeStyle = o.browC ?? INK; g.stroke(); g.strokeStyle = INK;
      if (!o.old) { g.fillStyle = 'rgba(255,120,110,0.45)'; g.beginPath(); g.ellipse(cx + fdx + sx * 62 * (1 - 0.2 * Math.abs(tu)), hy + 38, 17, 11, 0, 0, 7); g.fill(); }
    });
    if ((o.nose || Math.abs(tu) > 0.05) && !o.back) { const nx = cx + fdx * 1.25, sd = Math.sign(tu || 0.0001), nl = 10 + 16 * Math.abs(tu); g.beginPath(); g.moveTo(nx, ey + 6); g.quadraticCurveTo(nx + sd * nl, ey + 30, nx + sd * (nl * 0.7), ey + 40); g.quadraticCurveTo(nx + sd * 2, ey + 44, nx - sd * 6, ey + 38); g.lineWidth = 6; g.stroke(); }
    if (o.old && !o.back) { g.lineWidth = 4; g.beginPath(); g.moveTo(cx + fdx - 30, hy - 58); g.quadraticCurveTo(cx + fdx, hy - 64, cx + fdx + 30, hy - 58); g.moveTo(cx + fdx - 22, hy - 46); g.quadraticCurveTo(cx + fdx, hy - 51, cx + fdx + 22, hy - 46); g.stroke(); [-1, 1].forEach(sx => { g.beginPath(); g.moveTo(cx + fdx * 1.1 + sx * 26, hy + 44); g.quadraticCurveTo(cx + fdx * 1.1 + sx * 34, hy + 60, cx + fdx * 1.1 + sx * 30, hy + 72); g.stroke(); }); }
    const my = hy + 52, mx = cx + fdx * 1.1; g.lineWidth = 8; g.beginPath();
    if (o.back) { /* seen from behind: no mouth */ }
    else if (s.mouth === 'smile') { g.arc(mx + lx * 0.4, my - 10, 26, 0.18 * Math.PI, 0.82 * Math.PI); g.stroke(); }
    else if (s.mouth === 'grin') { g.moveTo(mx - 28, my); g.quadraticCurveTo(mx, my + 34, mx + 28, my); g.closePath(); g.fillStyle = '#7A2E2E'; g.fill(); g.stroke(); }
    else if (s.mouth === 'o') { g.ellipse(mx + lx * 0.4, my + 6, 14, 18, 0, 0, 7); g.fillStyle = '#7A2E2E'; g.fill(); g.stroke(); }
    else if (s.mouth === 'talk') { g.ellipse(mx + lx * 0.3, my + 6, 16, 9, 0, 0, 7); g.fillStyle = '#5A2226'; g.fill(); g.stroke(); }
    else if (s.mouth === 'worry') { g.arc(mx, my + 30, 22, 1.2 * Math.PI, 1.8 * Math.PI); g.stroke(); }
    else if (s.mouth === 'firm') { g.moveTo(mx - 20, my + 8); g.quadraticCurveTo(mx, my + 2, mx + 20, my + 8); g.stroke(); }
    else { g.moveTo(mx - 18, my + 6); g.lineTo(mx + 18, my + 6); g.stroke(); }
    if (o.kind === 'astro') { g.beginPath(); g.ellipse(cx - 52, hy - 46, 26, 12, -0.6, 0, 7); g.fillStyle = 'rgba(255,255,255,0.75)'; g.fill(); }
    if (o.kind === 'soldier') { shape(o.hat ?? '#56624F', () => { g.moveTo(cx - 116, 168); g.bezierCurveTo(cx - 128, 30, cx + 128, 30, cx + 116, 168); g.lineTo(cx + 136, 176); g.quadraticCurveTo(cx, 150, cx - 136, 176); g.closePath(); }, 9); g.beginPath(); g.moveTo(cx - 98, 176); g.quadraticCurveTo(cx - 108, 250, cx - 60, 296); g.moveTo(cx + 98, 176); g.quadraticCurveTo(cx + 108, 250, cx + 60, 296); g.lineWidth = 6; g.stroke(); }
    if (o.kind === 'woman' && o.kerchief && !o.back) shape(o.kerchief, () => { g.moveTo(cx - 8, hy + 104); g.lineTo(cx - 44, hy + 140); g.lineTo(cx - 6, hy + 128); g.lineTo(cx + 26, hy + 146); g.lineTo(cx + 10, hy + 104); g.closePath(); }, 7);
    if (s.wind && (o.kind === 'woman' || o.kind === 'man' || o.kind === 'child') && !o.kerchief && !o.cap) { const wd = s.wind, hc = o.hair ?? '#3B2A20'; [[-70, -96, 1.0], [-20, -112, 1.25], [36, -106, 1.1], [80, -84, 0.85]].forEach(([dx, dy, ln], i) => { const fl = Math.sin(t * 11 + i * 1.7) * 14; shape(hc, () => { g.moveTo(cx + dx - 18, hy + dy + 8); g.quadraticCurveTo(cx + dx + wd * 70 * ln, hy + dy - 40 + fl, cx + dx + wd * 140 * ln, hy + dy + 10 + fl); g.quadraticCurveTo(cx + dx + wd * 60 * ln, hy + dy - 6, cx + dx + 18, hy + dy + 12); g.closePath(); }, 7); }); }
    if (o.kind === 'woman') shape(o.kerchief ?? o.hair ?? '#6B4226', () => { g.moveTo(cx - 102, hy + 4); g.bezierCurveTo(cx - 112, hy - 128, cx + 112, hy - 128, cx + 102, hy + 4); g.quadraticCurveTo(cx + 30, hy - 96, cx - 8, hy - 62); g.quadraticCurveTo(cx - 60, hy - 60, cx - 102, hy + 4); }, 8);
    if ((o.kind === 'man' || o.kind === 'child' || o.kind === 'police') && o.cap) { shape(o.cap, () => { g.moveTo(cx - 108, 150); g.bezierCurveTo(cx - 116, 62, cx + 116, 62, cx + 108, 150); g.closePath(); }, 9); if (!o.back) shape(o.cap, () => g.ellipse(cx + 34, 152, 104, 17, 0.04, 0, 7), 8); if (o.kind === 'police' || o.capBand) shape(o.capBand ?? o.band ?? '#2E332B', () => g.rect(cx - 106, 126, 212, 20), 6); }
    else if (o.kind === 'man' && o.rolls) shape(o.hair ?? '#3B2A20', () => { g.moveTo(cx - 101, hy + 8); g.bezierCurveTo(cx - 110, hy - 128, cx + 110, hy - 128, cx + 101, hy + 8); g.quadraticCurveTo(cx + 84, hy - 58, cx + 30 + (s.turn || 0) * 30, hy - 74); g.quadraticCurveTo(cx - 10, hy - 80, cx - 40 + (s.turn || 0) * 30, hy - 72); g.quadraticCurveTo(cx - 84, hy - 58, cx - 101, hy + 8); }, 8);
    else if (o.kind === 'man' || o.kind === 'child' || o.kind === 'police') shape(o.hair ?? '#3B2A20', () => { g.moveTo(cx - 100, hy - 2); g.bezierCurveTo(cx - 108, hy - 124, cx + 108, hy - 124, cx + 100, hy - 2); g.quadraticCurveTo(cx, hy - 86, cx - 100, hy - 2); }, 8);
    if (o.tophat) { shape(o.tophat, () => g.roundRect(cx - 66, hy - 198, 132, 110, 8), 9); shape(o.tophat, () => g.ellipse(cx, hy - 90, 124, 19, 0, 0, 7), 8); g.fillStyle = '#7A5A38'; g.fillRect(cx - 62, hy - 118, 124, 16); }
    if (o.fedora) { shape(o.fedora, () => g.ellipse(cx, hy - 96, 150, 24, 0, 0, 7), 8); shape(o.fedora, () => { g.moveTo(cx - 84, hy - 98); g.bezierCurveTo(cx - 92, hy - 200, cx - 30, hy - 214, cx, hy - 186); g.bezierCurveTo(cx + 30, hy - 214, cx + 92, hy - 200, cx + 84, hy - 98); g.closePath(); }, 9); g.fillStyle = '#2A2A2A'; g.fillRect(cx - 82, hy - 124, 164, 18); }
    if (s.bag) { shape('#C9A86A', () => g.roundRect(cx + 40, 240, 170, 92, 34), 9); g.beginPath(); g.moveTo(cx + 70, 262); g.lineTo(cx + 74, 312); g.moveTo(cx + 180, 262); g.lineTo(cx + 176, 312); g.lineWidth = 5; g.stroke(); g.lineWidth = 10; }
    if (o.stache) { g.beginPath(); g.moveTo(cx - 34, hy + 44); g.quadraticCurveTo(cx - 14, hy + 26, cx, hy + 40); g.quadraticCurveTo(cx + 14, hy + 26, cx + 34, hy + 44); g.lineWidth = 13; g.strokeStyle = o.hair ?? '#3B2A20'; g.stroke(); g.strokeStyle = INK; }
    if (s.dive) { g.beginPath(); g.arc(cx, hy + 4, 150, 0, 7); g.fillStyle = 'rgba(170,225,255,0.28)'; g.fill(); g.lineWidth = 9; g.stroke(); g.beginPath(); g.ellipse(cx - 70, hy - 70, 34, 14, -0.7, 0, 7); g.fillStyle = 'rgba(255,255,255,0.7)'; g.fill(); shape('#C9905E', () => g.roundRect(cx - 80, hy + 128, 160, 30, 12), 8); }
    if (s.headset) { g.beginPath(); g.arc(cx, hy, 142, Math.PI * 1.08, Math.PI * 1.92); g.lineWidth = 16; g.stroke(); shape('#2B3A67', () => g.roundRect(cx - 160, hy - 28, 34, 70, 12), 8); g.beginPath(); g.moveTo(cx - 143, hy + 40); g.quadraticCurveTo(cx - 120, hy + 96, cx - 52, hy + 84); g.lineWidth = 8; g.stroke(); shape('#2B3A67', () => g.arc(cx - 50, hy + 84, 11, 0, 7), 6); }
    // Episode 15: o.bald (a bald dome with two grey side tufts, kind 'man'), o.nurseCap (a white cap on a 'woman'), o.picHat (a large picture hat), o.pale (a grey-green cast on the face, state pale 0..1)
    if (o.bald) { [-1, 1].forEach(sx => shape(o.tuft ?? '#9A9488', () => g.ellipse(cx + sx * 98, hy - 6, 22, 34, sx * 0.3, 0, 7), 7)); }
    if (o.nurseCap) { shape('#FAFAF4', () => { g.moveTo(cx - 78, hy - 96); g.quadraticCurveTo(cx, hy - 160, cx + 78, hy - 96); g.lineTo(cx + 62, hy - 70); g.quadraticCurveTo(cx, hy - 104, cx - 62, hy - 70); g.closePath(); }, 7); }
    if (o.picHat) { shape(o.picHat, () => g.ellipse(cx, hy - 84, 196, 34, -0.04, 0, 7), 8); shape(o.picHat, () => { g.moveTo(cx - 96, hy - 88); g.bezierCurveTo(cx - 104, hy - 190, cx + 104, hy - 190, cx + 96, hy - 88); g.closePath(); }, 9); shape(o.picBand ?? '#3A2E3E', () => g.rect(cx - 98, hy - 118, 196, 22), 6); }
    if (s.pale && !o.back) { g.globalAlpha = 0.42 * s.pale; g.fillStyle = '#9FB3A8'; g.beginPath(); g.arc(cx, hy + 10, 96, 0, 7); g.fill(); g.globalAlpha = 1; }
    // Episode 17: the neckcloth under the chin, the side curls, the window light on the face, the tricorn
    if (o.stock && !o.back) { const kx = cx + (s.turn || 0) * 16; shape(o.stock, () => { g.moveTo(kx - 46, 300); g.quadraticCurveTo(kx, 322, kx + 46, 300); g.lineTo(kx + 30, 336); g.quadraticCurveTo(kx, 346, kx - 30, 336); g.closePath(); }, 6); shape(o.stock, () => { g.moveTo(kx - 14, 332); g.lineTo(kx + 14, 332); g.lineTo(kx + 20, 384); g.quadraticCurveTo(kx, 394, kx - 20, 384); g.closePath(); }, 6); }
    if (o.rolls && !o.back && !o.tricorn) { g.save(); g.beginPath(); g.moveTo(cx - 101, hy + 8); g.bezierCurveTo(cx - 110, hy - 128, cx + 110, hy - 128, cx + 101, hy + 8); g.quadraticCurveTo(cx, hy - 90, cx - 101, hy + 8); g.clip(); g.strokeStyle = 'rgba(27,27,47,0.35)'; g.lineWidth = 3.5; [-70, -36, 0, 36, 70].forEach(dx => { g.beginPath(); g.moveTo(cx + dx * 1.15 + (s.turn || 0) * 24, hy - 64); g.quadraticCurveTo(cx + dx * 0.9, hy - 98, cx + dx * 0.5 - (s.turn || 0) * 40, hy - 120); g.stroke(); }); g.restore(); g.strokeStyle = INK; }
    if (o.rolls) { [-1, 1].forEach(sx => { const far = sx * (s.turn || 0) > 0.05; if (far && Math.abs(s.turn) > 0.3) return; shape(o.rolls, () => g.ellipse(cx + sx * (far ? 92 : 100), hy + 2, far ? 15 : 20, 15, 0, 0, 7), 6); }); }
    if (s.lit && !o.back) { const L = s.lit, sd = L.side ?? -1; g.save(); g.beginPath(); g.arc(cx, hy + 10, 96, 0, 7); g.clip(); const gr = g.createLinearGradient(cx + sd * 100, 0, cx - sd * 100, 0); gr.addColorStop(0, `rgba(255,150,80,${0.42 * L.k})`); gr.addColorStop(0.45, `rgba(255,150,80,${0.12 * L.k})`); gr.addColorStop(0.62, 'rgba(60,20,30,0)'); gr.addColorStop(1, `rgba(50,18,30,${0.38 * (L.shade ?? L.k)})`); g.fillStyle = gr; g.fillRect(cx - 120, hy - 110, 240, 240); g.restore(); }
    if (o.tricorn) { const tx = (s.turn || 0) * 22; shape(o.tricorn, () => { g.moveTo(cx - 156, hy - 66); g.quadraticCurveTo(cx - 120, hy - 150, cx - 40 + tx, hy - 178); g.quadraticCurveTo(cx + tx, hy - 186, cx + 40 + tx, hy - 178); g.quadraticCurveTo(cx + 120, hy - 150, cx + 156, hy - 66); g.quadraticCurveTo(cx + 60, hy - 104, cx + tx, hy - 70); g.quadraticCurveTo(cx - 60, hy - 104, cx - 156, hy - 66); g.closePath(); }, 9); g.strokeStyle = o.braid ?? '#8A7A5A'; g.lineWidth = 5; g.beginPath(); g.moveTo(cx - 140, hy - 74); g.quadraticCurveTo(cx - 60, hy - 108, cx + tx, hy - 80); g.quadraticCurveTo(cx + 60, hy - 108, cx + 140, hy - 74); g.stroke(); g.strokeStyle = INK; }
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
export function drawCaption(t) {
  const c = CAPS.find(c => t >= c.t0 && t < c.t1); if (!c) return;
  const k = eback(seg(t, c.t0, c.t0 + 0.09)); const size = c.text.length > 11 ? 94 : 112;
  ctx.save(); ctx.translate(W / 2, H * 0.60); ctx.scale(0.8 + 0.2 * k, 0.8 + 0.2 * k);
  ctx.font = `900 ${size}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  ctx.strokeStyle = '#0d1124'; ctx.lineWidth = 26; ctx.strokeText(c.text, 0, 6); ctx.lineWidth = 20; ctx.strokeText(c.text, 0, 0);
  ctx.fillStyle = c.hi ? '#FFD23F' : '#FFFFFF'; ctx.fillText(c.text, 0, 0); ctx.restore();
}
const vg = (() => { const c = document.createElement('canvas'); c.width = W / 4; c.height = H / 4; const g = c.getContext('2d'); const gr = g.createRadialGradient(c.width / 2, c.height * 0.46, c.height * 0.28, c.width / 2, c.height * 0.5, c.height * 0.72); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(6,8,24,0.42)'); g.fillStyle = gr; g.fillRect(0, 0, c.width, c.height); return c; })();
export function finish(t, o = {}) { ctx.drawImage(vg, 0, 0, W, H); if (o.flash) { ctx.fillStyle = `rgba(255,255,255,${o.flash})`; ctx.fillRect(0, 0, W, H); } drawCaption(t); }
export function paint(scene, cam, alpha = 1) { R.render(scene, cam); ctx.globalAlpha = alpha; ctx.drawImage(gl, 0, 0); ctx.globalAlpha = 1; }
export function camera(fov = 38) { return new THREE.PerspectiveCamera(fov, W / H, 0.1, 1200); }
export function aim(cam, pos, look, roll = 0) { cam.position.copy(pos); cam.up.set(Math.sin(roll), Math.cos(roll), 0); cam.lookAt(look); }
