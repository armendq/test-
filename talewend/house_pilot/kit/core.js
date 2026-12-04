// THE HOUSE THAT KEEPS THINGS: series kit, part 1 of 3 (Talewend fiction pilot). Renderer, light, finishing, captions, cards.
// Look: cinematic night. Deep blue rooms, warm amber lamps and door cracks, long shadows, soft clay-like figures with calm faces.
// The returned object of each story carries a faint gold rim light. Nothing here comes from another series or channel.
// A film imports this file, cast.js and sets.js, and paints frame by frame onto the 2D canvas #out (window.frame(t)).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
export { THREE, RoundedBoxGeometry };
export const W = 1080, H = 1920, FPS = 30;
export const gl = document.getElementById('gl'), out = document.getElementById('out');
export const ctx = out.getContext('2d');
export const R = new THREE.WebGLRenderer({ canvas: gl, antialias: true, preserveDrawingBuffer: true, alpha: true });
R.setSize(W, H, false); R.setClearColor(0x000000, 0); R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.15; R.outputColorSpace = THREE.SRGBColorSpace;
R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
// ---------- math
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const seg = (t, a, b) => clamp((t - a) / (b - a));
export const ease = (x) => x * x * (3 - 2 * x);
export const eout = (x) => 1 - Math.pow(1 - x, 3);
export const ein = (x) => x * x * x;
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const vlerp = (a, b, k) => a.clone().lerp(b, k);
export function rnd(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
// ---------- palette (the series look; change it here, never per film)
export const P = {
  night: 0x0A1230, deep: 0x101B45, wall: 0x2B3B66, wallWarm: 0x7A5E4A, floor: 0x4A3628, floorD: 0x2E2219, ceil: 0x1A2548,
  amber: 0xFFB45A, lamp: 0xFFA347, gold: 0xFFD27A, moon: 0x7F9BE6, dawn: 0xAEB7C7,
  card: 0xA98558, tape: 0xD9C7A0, cream: '#F4EBDD', amberCss: '#FFB95E', goldCss: '#FFD27A', ink: '#0B1028',
};
// ---------- materials and meshes
export const soft = (color, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.92, metalness: 0.0 }, o));
export const basic = (color, o = {}) => new THREE.MeshBasicMaterial(Object.assign({ color }, o));
const M = (c) => (typeof c === 'object' ? c : soft(c));
export function mesh(geo, mat, o = {}) {
  const m = new THREE.Mesh(geo, mat);
  if (o.p) m.position.set(...o.p); if (o.r) m.rotation.set(...o.r); if (o.s) m.scale.set(...(Array.isArray(o.s) ? o.s : [o.s, o.s, o.s]));
  m.castShadow = o.cast ?? true; m.receiveShadow = o.recv ?? true; if (o.to) o.to.add(m); return m;
}
export const box = (w, h, d, c, o) => mesh(new THREE.BoxGeometry(w, h, d), M(c), o);
export const rbox = (w, h, d, c, o = {}) => mesh(new RoundedBoxGeometry(w, h, d, 3, o.rad ?? Math.min(w, h, d) * 0.18), M(c), o);
export const cyl = (r1, r2, h, c, o, n = 20) => mesh(new THREE.CylinderGeometry(r1, r2, h, n), M(c), o);
export const sph = (r, c, o, n = 20) => mesh(new THREE.SphereGeometry(r, n, Math.round(n * 0.75)), M(c), o);
export const cap = (r, len, c, o, n = 12) => mesh(new THREE.CapsuleGeometry(r, len, 5, n), M(c), o);
export const lathe = (pts, c, o, n = 24) => mesh(new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), n), M(c), o);
export const grp = (o = {}) => { const g = new THREE.Group(); if (o.p) g.position.set(...o.p); if (o.r) g.rotation.set(...o.r); if (o.to) o.to.add(g); return g; };
export function canvasTex(w, h, draw, o = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.userData.canvas = c; t.userData.g = g;
  if (o.repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...o.repeat); } return t;
}
export const glowTex = canvasTex(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 1, 64, 64, 63); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.2, 'rgba(255,255,255,0.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
export function glow(color, size, o = {}) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: o.depthTest ?? true, opacity: o.a ?? 1, fog: false }));
  s.scale.set(size, size, 1); if (o.p) s.position.set(...o.p); if (o.to) o.to.add(s); return s;
}
// ---------- camera
export function camera(fov = 36) { return new THREE.PerspectiveCamera(fov, W / H, 0.03, 300); }
export function aim(cam, pos, look, roll = 0) { cam.position.copy(pos); cam.up.set(Math.sin(roll), Math.cos(roll), 0); cam.lookAt(look); cam.updateMatrixWorld(true); }
export function project(v, cam) { const p = v.clone().project(cam); return [(p.x * 0.5 + 0.5) * W, (-p.y * 0.5 + 0.5) * H, p.z]; }
// ---------- a night room: deep blue air, a cool moon rim, no light of its own beyond that. Warm lights are added per set.
export function nightScene(o = {}) {
  const s = new THREE.Scene(); s.background = new THREE.Color(o.bg ?? P.night); if (o.fog !== false) s.fog = new THREE.FogExp2(o.fogColor ?? P.night, o.density ?? 0.045);
  const hemi = new THREE.HemisphereLight(o.sky ?? 0x3B55A8, o.ground ?? 0x0A0F26, o.hemi ?? 0.9); s.add(hemi); s.userData.hemi = hemi; return s;
}
// a warm key light that throws long shadows (a door crack, a lamp, a window): returns the SpotLight
export function keyLight(scene, from, to, o = {}) {
  const l = new THREE.SpotLight(o.color ?? P.amber, o.i ?? 60, o.dist ?? 14, o.angle ?? 0.5, o.pen ?? 0.6, o.decay ?? 1.4);
  l.position.set(...from); l.target.position.set(...to); scene.add(l); scene.add(l.target);
  if (o.shadow !== false) { l.castShadow = true; l.shadow.mapSize.set(o.map ?? 1024, o.map ?? 1024); l.shadow.bias = -0.0015; l.shadow.normalBias = 0.02; l.shadow.radius = o.blur ?? 5; l.shadow.camera.near = 0.2; l.shadow.camera.far = o.dist ?? 14; }
  return l;
}
export function moonLight(scene, from, o = {}) {
  const l = new THREE.DirectionalLight(o.color ?? P.moon, o.i ?? 0.9); l.position.set(...from); scene.add(l);
  if (o.shadow) { l.castShadow = true; l.shadow.mapSize.set(1024, 1024); const c = l.shadow.camera; c.left = -5; c.right = 5; c.top = 5; c.bottom = -5; c.near = 0.5; c.far = 30; l.shadow.bias = -0.002; l.shadow.radius = 4; }
  return l;
}
// a lamp: a small warm point light with a halo
export function lampLight(scene, p, o = {}) {
  const l = new THREE.PointLight(o.color ?? P.lamp, o.i ?? 6, o.dist ?? 6, o.decay ?? 1.6); l.position.set(...p); scene.add(l);
  const h = glow(o.color ?? P.lamp, o.halo ?? 0.9, { p, a: o.a ?? 0.55 }); scene.add(h); return { l, h };
}
// floating dust in a shaft of light
export function motes(n, seed, boxMin, boxMax, o = {}) {
  const r = rnd(seed), pos = new Float32Array(n * 3), base = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) { const x = lerp(boxMin[0], boxMax[0], r()), y = lerp(boxMin[1], boxMax[1], r()), z = lerp(boxMin[2], boxMax[2], r()); base.set([x, y, z, r() * 6.28], i * 4); pos.set([x, y, z], i * 3); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const p = new THREE.Points(geo, new THREE.PointsMaterial({ color: o.color ?? P.gold, size: o.size ?? 0.012, map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: o.a ?? 0.7, sizeAttenuation: true, fog: false }));
  p.userData.drift = (t) => { for (let i = 0; i < n; i++) { const ph = base[i * 4 + 3]; pos[i * 3] = base[i * 4] + Math.sin(t * 0.21 + ph) * 0.05; pos[i * 3 + 1] = base[i * 4 + 1] + Math.sin(t * 0.17 + ph * 1.7) * 0.04 + ((t * 0.012 + ph) % 0.2); pos[i * 3 + 2] = base[i * 4 + 2] + Math.cos(t * 0.19 + ph) * 0.05; } geo.attributes.position.needsUpdate = true; };
  p.frustumCulled = false; return p;
}
// ---------- painting a 3D scene onto the 2D frame
export function paint(scene, cam, alpha = 1, filter = 'none') { R.render(scene, cam); ctx.save(); ctx.globalAlpha = alpha; ctx.filter = filter; ctx.drawImage(gl, 0, 0); ctx.restore(); }
// ---------- captions: one or two words, a storybook serif, white with warm amber key words, centred at 0.62 of the height
let CAPS = [];
export function setCaptions(c) { CAPS = c; }
export const CAPY = H * 0.62, SERIF = 'Crimson Text', SANS = 'Inter';
export function drawCaption(t) {
  const c = CAPS.find(c => t >= c.t0 && t < c.t1); if (!c) return;
  const k = eout(seg(t, c.t0, c.t0 + 0.1)); const text = c.words.map(w => w.w).join(' ');
  let size = 124; ctx.save(); ctx.font = `700 ${size}px "${SERIF}"`;
  while (ctx.measureText(text).width > W - 150 && size > 70) { size -= 4; ctx.font = `700 ${size}px "${SERIF}"`; }
  ctx.translate(W / 2, CAPY + (1 - k) * 10); ctx.globalAlpha = 0.35 + 0.65 * k; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.lineJoin = 'round';
  const sp = ctx.measureText(' ').width; const ws = c.words.map(w => ctx.measureText(w.w).width); const total = ws.reduce((a, b) => a + b, 0) + sp * (ws.length - 1);
  const g = ctx.createRadialGradient(0, 0, 10, 0, 0, total * 0.5 + 130); g.addColorStop(0, 'rgba(4,7,22,0.50)'); g.addColorStop(1, 'rgba(4,7,22,0)');
  ctx.save(); ctx.scale(1, (size * 1.15) / (total * 0.5 + 130)); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, total * 0.5 + 130, 0, 7); ctx.fill(); ctx.restore();
  let x = -total / 2;
  c.words.forEach((w, i) => {
    ctx.strokeStyle = 'rgba(5,8,24,0.92)'; ctx.lineWidth = size * 0.16; ctx.strokeText(w.w, x, 0);
    ctx.fillStyle = w.hi ? P.amberCss : '#FFFFFF'; ctx.fillText(w.w, x, 0); x += ws[i] + sp;
  });
  ctx.restore();
}
// ---------- cards
// the opening headline: serif capitals on a soft dark plate, top of the frame, with the small FICTION chip
export function headline(lines, t, o = {}) {
  const a = (o.a ?? 1); if (a <= 0) return; const y0 = o.y ?? 250, size = o.size ?? 104; ctx.save(); ctx.globalAlpha = a;
  ctx.font = `700 ${size}px "${SERIF}"`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  const wmax = Math.max(...lines.map(l => ctx.measureText(l).width)); const ph = lines.length * size * 1.08 + 70;
  ctx.fillStyle = 'rgba(6,10,30,0.74)'; roundRect(W / 2 - wmax / 2 - 54, y0 - size * 0.62 - 30, wmax + 108, ph, 26); ctx.fill();
  ctx.strokeStyle = 'rgba(255,185,94,0.85)'; ctx.lineWidth = 3; roundRect(W / 2 - wmax / 2 - 42, y0 - size * 0.62 - 18, wmax + 84, ph - 24, 18); ctx.stroke();
  lines.forEach((l, i) => { ctx.fillStyle = (o.hi ?? []).includes(i) ? P.amberCss : P.cream; ctx.fillText(l, W / 2, y0 + i * size * 1.08); });
  ctx.restore();
}
export function chip(text, x, y, o = {}) {
  const size = o.size ?? 34; ctx.save(); ctx.globalAlpha = o.a ?? 1; ctx.font = `700 ${size}px "${SANS}"`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  try { ctx.letterSpacing = `${Math.round(size * 0.16)}px`; } catch (e) {}
  const w = ctx.measureText(text).width + size * 1.5, h = size * 1.9;
  ctx.fillStyle = o.bg ?? 'rgba(6,10,30,0.78)'; roundRect(x - w / 2, y - h / 2, w, h, h / 2); ctx.fill();
  ctx.strokeStyle = o.rule ?? 'rgba(244,235,221,0.55)'; ctx.lineWidth = 2; roundRect(x - w / 2, y - h / 2, w, h, h / 2); ctx.stroke();
  ctx.fillStyle = o.color ?? P.cream; ctx.fillText(text, x + size * 0.08, y + 2); ctx.restore(); return w;
}
export function roundRect(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
// the end card: series title, "a Talewend story", the next story, the small word FOLLOW, the fiction label. k = 0..1 (fade in)
export function endCard(k, next, o = {}) {
  ctx.save(); ctx.globalAlpha = clamp(k * 1.2); ctx.fillStyle = 'rgba(5,8,26,0.82)'; ctx.fillRect(0, 0, W, H);
  const gr = ctx.createRadialGradient(W / 2, 760, 40, W / 2, 760, 900); gr.addColorStop(0, 'rgba(255,170,80,0.20)'); gr.addColorStop(1, 'rgba(255,170,80,0)'); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const up = (1 - eout(clamp(k))) * 26;
  // a small lit window: the series mark (drawn, no logo)
  const wx = W / 2, wy = 470 + up; ctx.fillStyle = P.amberCss; roundRect(wx - 46, wy - 62, 92, 124, 12); ctx.fill(); ctx.strokeStyle = '#0B1028'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(wx, wy - 62); ctx.lineTo(wx, wy + 62); ctx.moveTo(wx - 46, wy); ctx.lineTo(wx + 46, wy); ctx.stroke();
  ctx.fillStyle = P.cream; ctx.font = `700 112px "${SERIF}"`; ctx.fillText('THE HOUSE', W / 2, 700 + up); ctx.font = `700 96px "${SERIF}"`; ctx.fillText('THAT KEEPS THINGS', W / 2, 818 + up);
  ctx.font = `italic 600 58px "${SERIF}"`; ctx.fillStyle = 'rgba(244,235,221,0.86)'; ctx.fillText('a Talewend story', W / 2, 928 + up);
  ctx.fillStyle = 'rgba(255,185,94,0.9)'; ctx.fillRect(W / 2 - 150, 1004 + up, 300, 3);
  ctx.font = `700 40px "${SANS}"`; try { ctx.letterSpacing = '8px'; } catch (e) {} ctx.fillStyle = 'rgba(244,235,221,0.8)'; ctx.fillText('NEXT', W / 2, 1082 + up);
  try { ctx.letterSpacing = '0px'; } catch (e) {} ctx.font = `700 96px "${SERIF}"`; ctx.fillStyle = P.amberCss; ctx.fillText(next, W / 2, 1180 + up);
  const dy = o.next2 ? 104 : 0; if (o.next2) ctx.fillText(o.next2, W / 2, 1284 + up);          // a long title takes a second line (story 2 on); the words below move down with it
  ctx.restore();
  chip('FOLLOW', W / 2, 1330 + dy, { a: clamp(k * 1.2), size: 38 });
  ctx.save(); ctx.globalAlpha = clamp(k * 1.2) * 0.75; ctx.font = `600 30px "${SANS}"`; ctx.textAlign = 'center'; try { ctx.letterSpacing = '5px'; } catch (e) {} ctx.fillStyle = P.cream; ctx.fillText(o.label ?? 'FICTION', W / 2, 1420 + dy); ctx.restore();
}
// ---------- finishing: vignette, grain, fades, overlays, captions
const vg = (() => { const c = document.createElement('canvas'); c.width = W / 4; c.height = H / 4; const g = c.getContext('2d'); const gr = g.createRadialGradient(c.width / 2, c.height * 0.46, c.height * 0.24, c.width / 2, c.height * 0.5, c.height * 0.74); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(2,3,14,0.6)'); g.fillStyle = gr; g.fillRect(0, 0, c.width, c.height); return c; })();
const grains = [0, 1, 2, 3].map(i => { const c = document.createElement('canvas'); c.width = 270; c.height = 480; const g = c.getContext('2d'); const r = rnd(900 + i); const im = g.createImageData(270, 480); for (let k = 0; k < im.data.length; k += 4) { const v = r() * 255; im.data[k] = im.data[k + 1] = im.data[k + 2] = v; im.data[k + 3] = 11; } g.putImageData(im, 0, 0); return c; });
export function finish(t, o = {}) {
  if (o.vignette !== false) ctx.drawImage(vg, 0, 0, W, H);
  ctx.drawImage(grains[Math.floor(t * 30) % 4], 0, 0, W, H);
  if (o.fade) { ctx.fillStyle = `rgba(3,5,18,${o.fade})`; ctx.fillRect(0, 0, W, H); }
  if (o.overlay) o.overlay(); if (o.caps !== false) drawCaption(t);
}
// sepia finish for a memory: paint the scene through this filter, then call memoryFrame()
export const SEPIA = 'sepia(0.82) saturate(0.85) contrast(1.06) brightness(1.08)';
export function memoryFrame(t) {
  const g = ctx.createRadialGradient(W / 2, H * 0.44, H * 0.2, W / 2, H * 0.46, H * 0.62); g.addColorStop(0, 'rgba(60,38,14,0)'); g.addColorStop(1, 'rgba(38,22,6,0.78)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const r = rnd(Math.floor(t * 12) + 5); ctx.save(); ctx.globalAlpha = 0.10; ctx.fillStyle = '#F6E3BF';
  for (let i = 0; i < 5; i++) { ctx.fillRect(r() * W, r() * H, 2, 20 + r() * 90); } ctx.restore();
}
