// LAST STOP series kit (Talewend). Night, fog, sodium amber and teal, faceless silhouettes, document fragments that stamp
// themselves, the black void of the MISSING FRAME, the bus destination board, the evidence stamp, captions on a black bar.
// Later films import this file and build their own sets and opening compositions.
import * as THREE from './node_modules/three/build/three.module.js';
export { THREE };
export const W = 1080, H = 1920, FPS = 30;
export const gl = document.getElementById('gl'), out = document.getElementById('out');
export const ctx = out.getContext('2d');
export const R = new THREE.WebGLRenderer({ canvas: gl, antialias: true, preserveDrawingBuffer: true, alpha: true });
R.setSize(W, H, false); R.setClearColor(0x000000, 0); R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.0; R.outputColorSpace = THREE.SRGBColorSpace;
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
// ---------- palette
export const NIGHT = 0x04070A, FOG = 0x0B1418, TEAL = 0x1F6E76, TEAL_D = 0x0C2C31, SODIUM = 0xFF9A2E, AMBER = '#FFB547', AMBER_HEX = 0xFFB547;
export const BONE = '#ECE6D8', PAPER = '#D8CFBA', PAPER_D = '#B9AE95', INK = '#17130F', STAMPRED = '#9B1D1D', HULL = 0xD9D3C4;
// ---------- materials and meshes
export const std = (color, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.8, metalness: 0.05 }, o));
export const basic = (color, o = {}) => new THREE.MeshBasicMaterial(Object.assign({ color }, o));
export function mesh(geo, mat, o = {}) {
  const m = new THREE.Mesh(geo, mat);
  if (o.p) m.position.set(...o.p); if (o.r) m.rotation.set(...o.r); if (o.s) m.scale.set(...(Array.isArray(o.s) ? o.s : [o.s, o.s, o.s]));
  if (o.to) o.to.add(m); return m;
}
const M = (c) => (typeof c === 'object' ? c : std(c));
export const box = (w, h, d, c, o) => mesh(new THREE.BoxGeometry(w, h, d), M(c), o);
export const cyl = (r1, r2, h, c, o, n = 16) => mesh(new THREE.CylinderGeometry(r1, r2, h, n), M(c), o);
export const sph = (r, c, o, n = 16) => mesh(new THREE.SphereGeometry(r, n, Math.round(n * 0.7)), M(c), o);
export function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.userData.canvas = c; return t;
}
export const glowTex = canvasTex(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 1, 64, 64, 63); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.18, 'rgba(255,255,255,0.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
export function glow(color, size, o = {}) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: o.a ?? 1, fog: o.fog ?? false }));
  s.scale.set(size, size, 1); if (o.p) s.position.set(...o.p); if (o.to) o.to.add(s); return s;
}
export function camera(fov = 38) { return new THREE.PerspectiveCamera(fov, W / H, 0.05, 600); }
export function aim(cam, pos, look, roll = 0) { cam.position.copy(pos); cam.up.set(Math.sin(roll), Math.cos(roll), 0); cam.lookAt(look); cam.updateMatrixWorld(true); }
export function project(v, cam) { const p = v.clone().project(cam); return [(p.x * 0.5 + 0.5) * W, (-p.y * 0.5 + 0.5) * H, p.z]; }
// ---------- a night scene: fog, faint teal sky light, no sun
export function nightScene(o = {}) {
  const s = new THREE.Scene(); s.background = new THREE.Color(o.bg ?? FOG); s.fog = new THREE.FogExp2(o.fog ?? FOG, o.density ?? 0.035);
  s.add(new THREE.HemisphereLight(o.sky ?? 0x2B5A63, o.ground ?? 0x050708, o.hemi ?? 0.55));
  return s;
}
export function sodium(scene, p, o = {}) {        // a sodium lamp: point light plus a soft halo
  const l = new THREE.PointLight(o.color ?? SODIUM, o.i ?? 14, o.dist ?? 16, 1.6); l.position.set(...p); scene.add(l);
  const h = glow(o.color ?? SODIUM, o.halo ?? 2.4, { p, a: o.a ?? 0.75 }); scene.add(h); return { l, h };
}
// ---------- the sea: a displaced plane, dark teal, catching lamp light
export function sea(scene, o = {}) {
  const size = o.size ?? 140, n = o.n ?? 110;
  const geo = new THREE.PlaneGeometry(size, size, n, n); geo.rotateX(-Math.PI / 2);
  const mat = std(o.color ?? 0x0A2A30, { roughness: 0.22, metalness: 0.55, flatShading: true });
  const m = mesh(geo, mat); scene.add(m); const base = geo.attributes.position.array.slice();
  m.userData.wave = (t, amp = o.amp ?? 0.12) => {
    const p = geo.attributes.position.array;
    for (let i = 0; i < p.length; i += 3) { const x = base[i], z = base[i + 2]; p[i + 1] = amp * (Math.sin(x * 0.55 + t * 0.9) * 0.6 + Math.sin(z * 0.8 - t * 1.2) * 0.4 + Math.sin((x + z) * 1.7 + t * 1.9) * 0.18); }
    geo.attributes.position.needsUpdate = true; geo.computeVertexNormals();
  };
  m.userData.height = (x, z, t, amp = o.amp ?? 0.12) => amp * (Math.sin(x * 0.55 + t * 0.9) * 0.6 + Math.sin(z * 0.8 - t * 1.2) * 0.4 + Math.sin((x + z) * 1.7 + t * 1.9) * 0.18);
  return m;
}
// ---------- faceless silhouette (no face, no likeness): body, head, a darker rim
export function silhouette(o = {}) {
  const g = new THREE.Group(); const mat = o.mat ?? std(0x07090B, { roughness: 1 });
  mesh(new THREE.CapsuleGeometry(0.11, 0.42, 4, 8), mat, { p: [0, 0.34, 0], to: g });
  mesh(new THREE.SphereGeometry(0.085, 12, 8), mat, { p: [0, 0.73, 0], to: g });
  g.scale.setScalar(o.s ?? 1); return g;
}
// ---------- particles: frozen spray, dust in the void
export function points(n, seed, place, o = {}) {
  const r = rnd(seed), pos = new Float32Array(n * 3), base = new Float32Array(n * 3), vel = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const [x, y, z, vx, vy, vz] = place(r, i); base.set([x, y, z], i * 3); pos.set([x, y, z], i * 3); vel.set([vx ?? 0, vy ?? 0, vz ?? 0], i * 3); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({ color: o.color ?? 0xCFE7EA, size: o.size ?? 0.04, map: glowTex, transparent: true, depthWrite: false, blending: o.add === false ? THREE.NormalBlending : THREE.AdditiveBlending, opacity: o.a ?? 0.9, sizeAttenuation: true });
  const p = new THREE.Points(geo, mat); p.userData = { base, vel, n, pos };
  // move(k): every particle travels along its velocity for k seconds, with gravity g
  p.userData.move = (k, g = 0) => { for (let i = 0; i < n * 3; i += 3) { pos[i] = base[i] + vel[i] * k; pos[i + 1] = base[i + 1] + vel[i + 1] * k - 0.5 * g * k * k; pos[i + 2] = base[i + 2] + vel[i + 2] * k; } geo.attributes.position.needsUpdate = true; };
  return p;
}
// ---------- document fragment textures (typed, aged paper) and the stamp impression
export const TYPE = 'Anonymous Pro', HEAD = 'Archivo Black', SANS = 'Inter';
export function paperTex(w, h, draw, seed = 1) {
  return canvasTex(w, h, (g) => {
    const r = rnd(seed); g.fillStyle = PAPER; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${90 + r() * 60},${70 + r() * 50},${40 + r() * 30},${r() * 0.07})`; g.fillRect(r() * w, r() * h, 1 + r() * 3, 1 + r() * 3); }
    const gr = g.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.2, w / 2, h / 2, Math.max(w, h) * 0.75); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(70,48,20,0.35)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = INK; draw(g, w, h, r);
    // torn top and bottom edges
    g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.moveTo(0, 0);
    for (let x = 0; x <= w; x += 14) g.lineTo(x, 4 + r() * 10); g.lineTo(w, 0); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 14) g.lineTo(x, h - 4 - r() * 12); g.lineTo(w, h); g.closePath(); g.fill(); g.globalCompositeOperation = 'source-over';
  });
}
export function typed(g, lines, x, y, o = {}) {
  const size = o.size ?? 34; g.font = `${o.weight ?? 700} ${size}px "${o.font ?? TYPE}"`; g.textAlign = o.align ?? 'left'; g.textBaseline = 'alphabetic';
  lines.forEach((l, i) => { g.fillStyle = o.color ?? INK; g.globalAlpha = 0.9; g.fillText(l, x, y + i * size * (o.lh ?? 1.28)); }); g.globalAlpha = 1;
}
// stamp impression: rounded double border, big word, small reference line; rough ink
export function stampTex(word, ref, o = {}) {
  const w = o.w ?? 900, h = o.h ?? 300; const color = o.color ?? STAMPRED;
  return canvasTex(w, h, (g) => {
    const r = rnd(o.seed ?? 7); g.strokeStyle = color; g.fillStyle = color; g.lineWidth = 12;
    const rr = (x, y, ww, hh, rad) => { g.beginPath(); g.moveTo(x + rad, y); g.arcTo(x + ww, y, x + ww, y + hh, rad); g.arcTo(x + ww, y + hh, x, y + hh, rad); g.arcTo(x, y + hh, x, y, rad); g.arcTo(x, y, x + ww, y, rad); g.closePath(); };
    rr(10, 10, w - 20, h - 20, 22); g.stroke(); g.lineWidth = 4; rr(28, 28, w - 56, h - 56, 14); g.stroke();
    let size = o.size ?? 104; g.font = `${size}px "${HEAD}"`; while (g.measureText(word).width > w - 110 && size > 30) { size -= 4; g.font = `${size}px "${HEAD}"`; }
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(word, w / 2, ref ? h * 0.42 : h / 2 + 6);
    if (ref) { let rs = o.refSize ?? 40; g.font = `700 ${rs}px "${TYPE}"`; while (g.measureText(ref).width > w - 100 && rs > 16) { rs -= 2; g.font = `700 ${rs}px "${TYPE}"`; } g.fillText(ref, w / 2, h * 0.76); }
    g.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 900; i++) { g.globalAlpha = 0.25 + r() * 0.6; g.fillRect(r() * w, r() * h, 1 + r() * 5, 1 + r() * 3); }
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  });
}
// a document fragment that is pulled toward the camera and stamped: returns {group, set(t, t0, tStamp, place)}
export function fragment(cam, paper, stamp, o = {}) {
  const grp = new THREE.Group(); cam.add(grp);
  const pw = o.w ?? 0.9, ph = pw * paper.image.height / paper.image.width;
  const doc = mesh(new THREE.PlaneGeometry(pw, ph), new THREE.MeshBasicMaterial({ map: paper, transparent: true, fog: false, depthTest: false }), { to: grp });
  const sw = pw * (o.stampW ?? 0.82), sh = sw * stamp.image.height / stamp.image.width;
  const st = mesh(new THREE.PlaneGeometry(sw, sh), new THREE.MeshBasicMaterial({ map: stamp, transparent: true, fog: false, depthTest: false, opacity: 0.92 }), { p: [pw * 0.08, (o.stampY ?? -0.18) * ph, 0.002], r: [0, 0, o.stampRot ?? -0.07], to: grp });
  doc.renderOrder = 50; st.renderOrder = 51; grp.visible = false;
  // place = [x, y] in the camera frame at depth -2.2 (portrait frame is about 1.55 wide, 2.75 tall there at fov 38)
  grp.userData.set = (t, t0, tS, t1, place = [0, 0.5]) => {
    if (t < t0 || t > t1) { grp.visible = false; return 0; }
    grp.visible = true; const k = eout(seg(t, t0, t0 + 0.55)), out = ein(seg(t, t1 - 0.35, t1));
    grp.position.set(lerp(place[0] + 0.25, place[0], k), lerp(place[1] - 1.9, place[1], k) + out * 1.6, lerp(-1.2, -2.2, k));
    grp.rotation.set(lerp(-0.9, -0.06, k), lerp(0.4, 0.05, k), lerp(0.25, o.rot ?? -0.04, k));
    const s = seg(t, tS, tS + 0.16); st.visible = t >= tS; st.scale.setScalar(lerp(1.7, 1, eout(s))); st.material.opacity = 0.92 * clamp(s * 3);
    const lock = seg(t, tS + 0.16, tS + 0.4); grp.position.x += (t > tS && t < tS + 0.3) ? Math.sin(t * 90) * 0.006 : 0;
    return lock;
  };
  return grp;
}
// ---------- the MISSING FRAME void: black, a faint grid of nothing, a few drifting motes
export function voidScene() {
  const s = new THREE.Scene(); s.background = new THREE.Color(0x000000);
  const motes = points(500, 99, (r) => [(r() - 0.5) * 30, (r() - 0.5) * 40, -r() * 80, 0, (r() - 0.5) * 0.05, 0], { color: 0x6B7F84, size: 0.06, a: 0.5 });
  s.add(motes); s.userData.motes = motes; return s;
}
// ---------- captions: white type on a black bar, key words amber
let CAPS = [];
export function setCaptions(c) { CAPS = c; }
export const CAPY = H * 0.715;
export function drawCaption(t) {
  const c = CAPS.find(c => t >= c.t0 && t < c.t1); if (!c) return;
  const k = eout(seg(t, c.t0, c.t0 + 0.12)); const size = c.text.length > 14 ? 84 : 96;
  ctx.save(); ctx.translate(W / 2, CAPY); ctx.globalAlpha = 0.4 + 0.6 * k;
  ctx.font = `800 ${size}px "${SANS}"`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const w = Math.min(W - 60, ctx.measureText(c.text).width + 64), h = size * 1.34;
  ctx.fillStyle = 'rgba(0,0,0,0.86)'; ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.fillStyle = c.hi ? AMBER : '#FFFFFF'; ctx.fillText(c.text, 0, 3); ctx.restore();
}
// ---------- on-screen record text: date chip and small labels (2D)
export function chip(text, x, y, o = {}) {
  const size = o.size ?? 44; ctx.save(); ctx.globalAlpha = o.a ?? 1; ctx.font = `700 ${size}px "${o.font ?? TYPE}"`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const w = ctx.measureText(text).width + size * 1.1, h = size * 1.55;
  if (o.bg !== false) { ctx.fillStyle = o.bg ?? 'rgba(0,0,0,0.72)'; ctx.fillRect(x - w / 2, y - h / 2, w, h); ctx.strokeStyle = o.rule ?? AMBER; ctx.lineWidth = 3; ctx.strokeRect(x - w / 2 + 6, y - h / 2 + 6, w - 12, h - 12); }
  ctx.fillStyle = o.color ?? AMBER; ctx.fillText(text, x, y + 2); ctx.restore(); return w;
}
// typed-on text (record lines appear letter by letter)
export function typeOn(text, x, y, k, o = {}) { const n = Math.floor(text.length * clamp(k)); if (n <= 0) return; chip(text.slice(0, n) + (k < 1 ? '_' : ''), x, y, o); }
// ---------- the evidence stamp (end): a big rubber stamp slammed onto the frame
export function verdict(word, t, t0, o = {}) {
  if (t < t0) return; const k = seg(t, t0, t0 + 0.14); const s = lerp(2.2, 1, eout(k));
  ctx.save(); ctx.translate(W / 2, o.y ?? H * 0.42); ctx.rotate(o.rot ?? -0.1); ctx.scale(s, s); ctx.globalAlpha = clamp(k * 2) * (o.a ?? 1);
  const img = verdict.cache[word] ?? (verdict.cache[word] = stampTex(word, o.ref ?? '', { w: 940, h: o.ref ? 330 : 260, color: '#C0392B', size: 120, seed: 31 }).image);
  ctx.drawImage(img, -img.width / 2, -img.height / 2); ctx.restore();
}
verdict.cache = {};
// ---------- the bus destination board: amber dot-matrix text on black; flip(k) turns the slat to the next text
export function boardTex(lines, o = {}) {
  const w = o.w ?? 1024, h = o.h ?? 256; const cell = o.cell ?? 8;
  const src = document.createElement('canvas'); src.width = Math.floor(w / cell); src.height = Math.floor(h / cell); const sg = src.getContext('2d');
  sg.fillStyle = '#000'; sg.fillRect(0, 0, src.width, src.height); sg.fillStyle = '#fff'; sg.textAlign = 'center'; sg.textBaseline = 'middle';
  const rows = lines.length; lines.forEach((l, i) => { let fs = (o.sizes?.[i]) ?? Math.floor(src.height / rows * 0.78); sg.font = `${fs}px "${o.font ?? 'Archivo Black'}"`; while (sg.measureText(l).width > src.width - 4 && fs > 6) { fs--; sg.font = `${fs}px "${o.font ?? 'Archivo Black'}"`; } sg.fillText(l, src.width / 2, (i + 0.5) * src.height / rows + 0.5); });
  const px = sg.getImageData(0, 0, src.width, src.height).data;
  return canvasTex(w, h, (g) => {
    g.fillStyle = '#050505'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < src.height; y++) for (let x = 0; x < src.width; x++) {
      const on = px[(y * src.width + x) * 4] > 110; g.fillStyle = on ? (o.color ?? '#FFB020') : '#1A1408';
      g.beginPath(); g.arc(x * cell + cell / 2, y * cell + cell / 2, cell * 0.36, 0, 7); g.fill();
    }
  });
}
// ---------- finishing: vignette, film grain, flash, overlays, captions
const vg = (() => { const c = document.createElement('canvas'); c.width = W / 4; c.height = H / 4; const g = c.getContext('2d'); const gr = g.createRadialGradient(c.width / 2, c.height * 0.46, c.height * 0.22, c.width / 2, c.height * 0.5, c.height * 0.7); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,0.62)'); g.fillStyle = gr; g.fillRect(0, 0, c.width, c.height); return c; })();
const grains = [0, 1, 2, 3].map(i => { const c = document.createElement('canvas'); c.width = 270; c.height = 480; const g = c.getContext('2d'); const r = rnd(500 + i); const im = g.createImageData(270, 480); for (let k = 0; k < im.data.length; k += 4) { const v = r() * 255; im.data[k] = im.data[k + 1] = im.data[k + 2] = v; im.data[k + 3] = 16; } g.putImageData(im, 0, 0); return c; });
export function finish(t, o = {}) {
  ctx.drawImage(vg, 0, 0, W, H); ctx.drawImage(grains[Math.floor(t * 30) % 4], 0, 0, W, H);
  if (o.flash) { ctx.fillStyle = `rgba(255,236,200,${o.flash})`; ctx.fillRect(0, 0, W, H); }
  if (o.fade) { ctx.fillStyle = `rgba(0,0,0,${o.fade})`; ctx.fillRect(0, 0, W, H); }
  if (o.overlay) o.overlay(); if (o.caps !== false) drawCaption(t);
}
export function paint(scene, cam, alpha = 1, filter = 'none') { R.render(scene, cam); ctx.save(); ctx.globalAlpha = alpha; ctx.filter = filter; ctx.drawImage(gl, 0, 0); ctx.restore(); }
