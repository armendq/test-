// Where It Goes ep 14 (3D): the owl that rode inside the 2020 Rockefeller Center tree. Trailer for long-form 1.
import { THREE, W, H, ctx, clamp, lerp, seg, ease, eout, ein, eback, V, vlerp, rnd, toon, flat, mesh, box, cyl, sph, cone, lights, skyDome, glow, Toon, project, label, setCaptions, finish, paint, camera, aim, canvasTex } from './core.js';

const TM = await (await fetch('./timing.json')).json();
setCaptions(await (await fetch('./captions.json')).json());
const T = (l, w) => { const v = TM.w[`${l}:${w}`]; if (v === undefined) throw new Error(`no word ${l}:${w}`); return v; };
const cam = camera(36);
const pop = (t, t0, d = 0.22) => (t < t0 ? 0 : eback(seg(t, t0, t0 + d)));
const blinkAt = (t, ph = 0) => (((t * 0.8 + ph) % 2.9) < 0.12 ? 1 : 0);
const INK = '#1b1b2f';

// ---------------------------------------------------------------- characters
class Owl {            // flat inked northern saw-whet owl, redrawn each frame on a card
  constructor(h = 0.9) {
    this.c = document.createElement('canvas'); this.c.width = 512; this.c.height = 560; this.g = this.c.getContext('2d');
    this.tex = new THREE.CanvasTexture(this.c); this.tex.colorSpace = THREE.SRGBColorSpace;
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(h * 0.914, h), new THREE.MeshBasicMaterial({ map: this.tex, transparent: true, alphaTest: 0.03, side: THREE.DoubleSide }));
    this.mesh.geometry.translate(0, h / 2, 0); this.mesh.renderOrder = 6;
  }
  face(cam) { const p = this.mesh.getWorldPosition(new THREE.Vector3()); this.mesh.rotation.y = Math.atan2(cam.position.x - p.x, cam.position.z - p.z); }
  draw(t, s = {}) {
    const g = this.g, cx = 256; g.clearRect(0, 0, 512, 560); g.save(); g.lineJoin = g.lineCap = 'round'; g.strokeStyle = INK;
    const r = rnd(Math.floor(t * 8) * 31 + 7), j = () => (r() - 0.5) * 2;
    if (s.peek) {
      g.fillStyle = '#123322'; g.beginPath(); g.ellipse(cx, 280, 190, 110, 0, 0, 7); g.fill();
      [-1, 1].forEach(sx => { const ex = cx + sx * 62, ey = 280;
        if (s.blink) { g.beginPath(); g.moveTo(ex - 36, ey); g.quadraticCurveTo(ex, ey + 18, ex + 36, ey); g.lineWidth = 10; g.strokeStyle = '#FFC93C'; g.stroke(); return; }
        g.fillStyle = '#FFC93C'; g.beginPath(); g.arc(ex, ey, 44, 0, 7); g.fill(); g.fillStyle = INK; g.beginPath(); g.arc(ex + (s.look?.[0] ?? 0) * 12, ey, 24, 0, 7); g.fill();
        g.fillStyle = '#fff'; g.beginPath(); g.arc(ex + 9, ey - 10, 8, 0, 7); g.fill(); });
      g.strokeStyle = '#2F7D4A'; g.lineWidth = 16; for (let k = 0; k < 14; k++) { const a = k / 14 * 6.283, x = cx + Math.cos(a) * 190, y = 280 + Math.sin(a) * 110; g.beginPath(); g.moveTo(x, y); g.lineTo(x - Math.cos(a) * 46 + (k % 2 ? 14 : -14), y - Math.sin(a) * 34); g.stroke(); }
      g.restore(); this.tex.needsUpdate = true; return;
    }
    const flap = s.flap ?? 0;
    const sh = (fill, fn, lw = 11) => { g.beginPath(); fn(); g.fillStyle = fill; g.fill(); g.lineWidth = lw; g.stroke(); };
    // wings
    [-1, 1].forEach(sx => { g.save(); g.translate(cx + sx * 120, 300); g.rotate(sx * (0.25 + flap * 1.2)); sh('#8A5A3A', () => g.ellipse(sx * 30, 60, 62, 120, sx * 0.2, 0, 7)); g.restore(); });
    sh('#9C6B45', () => g.ellipse(cx + j(), 330, 150, 175, 0, 0, 7));                       // body
    g.fillStyle = '#F4E6D0'; for (let k = 0; k < 7; k++) { g.beginPath(); g.ellipse(cx - 70 + (k % 4) * 46, 360 + Math.floor(k / 4) * 60, 13, 22, 0, 0, 7); g.fill(); }
    sh('#8A5A3A', () => g.arc(cx + j(), 170, 150, 0, 7));                                    // head
    g.fillStyle = '#F4E6D0'; for (let k = 0; k < 9; k++) { g.beginPath(); g.arc(cx - 100 + k * 25, 60 + (k % 2) * 12, 7, 0, 7); g.fill(); }
    sh('#F1E3CC', () => { g.ellipse(cx - 58, 185, 70, 76, 0, 0, 7); }, 9); sh('#F1E3CC', () => { g.ellipse(cx + 58, 185, 70, 76, 0, 0, 7); }, 9);   // facial disc
    const look = s.look ?? [0, 0], wide = s.wide ? 1.18 : 1;
    [-1, 1].forEach(sx => {
      const ex = cx + sx * 58, ey = 185;
      if (s.blink) { g.beginPath(); g.moveTo(ex - 34, ey); g.quadraticCurveTo(ex, ey + 18, ex + 34, ey); g.lineWidth = 10; g.stroke(); return; }
      sh('#FFC93C', () => g.arc(ex, ey, 40 * wide, 0, 7), 9);
      g.fillStyle = INK; g.beginPath(); g.arc(ex + look[0] * 10, ey + look[1] * 9, 21 * wide, 0, 7); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(ex + look[0] * 10 + 8, ey + look[1] * 9 - 9, 7, 0, 7); g.fill();
    });
    sh('#3A2A20', () => { g.moveTo(cx - 16, 228); g.lineTo(cx + 16, 228); g.lineTo(cx, 262); g.closePath(); }, 7);   // beak
    g.fillStyle = 'rgba(255,120,110,0.4)'; [-1, 1].forEach(sx => { g.beginPath(); g.ellipse(cx + sx * 100, 250, 20, 12, 0, 0, 7); g.fill(); });
    sh('#E9A23B', () => { g.ellipse(cx - 50, 505, 34, 16, 0, 0, 7); }, 7); sh('#E9A23B', () => { g.ellipse(cx + 50, 505, 34, 16, 0, 0, 7); }, 7);
    g.restore(); this.tex.needsUpdate = true;
  }
}
function makeSpruce(scale = 1, lightsOn = true, seed = 3) {
  const g = new THREE.Group(), green = toon(0x2F7D4A), dark = toon(0x24603A);
  cyl(0.28, 0.36, 1.2, toon(0x7A4B2A), { p: [0, 0.6, 0], to: g }, 10);
  const r = rnd(seed); g.userData.bulbs = [];
  for (let i = 0; i < 5; i++) {
    const rad = 2.3 - i * 0.42, y = 1.3 + i * 1.05;
    mesh(new THREE.ConeGeometry(rad, 1.9, 14), i % 2 ? dark : green, { p: [0, y + 0.95, 0], to: g });
    if (lightsOn) for (let k = 0; k < 10; k++) { const a = r() * 6.28, hh = r(), rr = rad * (1 - hh) + 0.05; const b = sph(0.09, flat([0xFFD23F, 0xFF5A5A, 0x6FD3FF, 0xFFFFFF][k % 4]), { p: [Math.cos(a) * rr, y + hh * 1.9, Math.sin(a) * rr], to: g, cast: false }, 8); g.userData.bulbs.push(b); }
  }
  g.scale.setScalar(scale); return g;
}
const faceTex = canvasTex(256, 256, () => {});
function drawTreeFace(mood, t) {
  const c = faceTex.image, g = c.getContext('2d'); g.clearRect(0, 0, 256, 256); g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = 12;
  const bl = blinkAt(t, 0.7);
  [76, 180].forEach(x => { if (bl) { g.beginPath(); g.moveTo(x - 24, 100); g.quadraticCurveTo(x, 114, x + 24, 100); g.stroke(); } else { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x, 100, 28, 32, 0, 0, 7); g.fill(); g.lineWidth = 8; g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(x + 4, mood === 'up' ? 88 : 104, 14, 0, 7); g.fill(); } });
  g.lineWidth = 10; g.beginPath();
  if (mood === 'o') { g.ellipse(128, 176, 18, 24, 0, 0, 7); g.fillStyle = '#7A2E2E'; g.fill(); g.stroke(); } else { g.arc(128, 160, 36, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke(); }
  g.fillStyle = 'rgba(255,120,110,0.45)'; [48, 208].forEach(x => { g.beginPath(); g.ellipse(x, 150, 20, 12, 0, 0, 7); g.fill(); });
  faceTex.needsUpdate = true;
}
function addFace(tree, y, z) { const m = mesh(new THREE.PlaneGeometry(1.5, 1.5), new THREE.MeshBasicMaterial({ map: faceTex, transparent: true, alphaTest: 0.05 }), { p: [0, y, z], to: tree, cast: false, recv: false }); m.renderOrder = 7; return m; }
function makeTruck() {
  const g = new THREE.Group(); box(2.4, 2.0, 2.4, toon(0xD94A3D), { p: [5.6, 1.6, 0], to: g }); box(0.9, 0.9, 2.2, toon(0xBFE6FF), { p: [6.62, 2.05, 0], to: g });
  box(1.2, 0.3, 2.42, toon(0x9A2E26), { p: [6.2, 0.7, 0], to: g });
  box(11, 0.4, 2.6, toon(0x5E6788), { p: [-0.6, 0.95, 0], to: g });
  for (const x of [-5, -3.6, 1.0, 5.6]) for (const s of [-1, 1]) cyl(0.55, 0.55, 0.4, toon(0x20233A), { r: [Math.PI / 2, 0, 0], p: [x, 0.55, s * 1.25], to: g }, 18);
  return g;
}
function skyline(scene, seed, z, n, col) {
  const r = rnd(seed); for (let i = 0; i < n; i++) { const w = 3 + r() * 4, h = 6 + r() * 22; box(w, h, 3, toon(col[i % col.length]), { p: [-60 + i * 6.5 + r() * 2, h / 2, z - r() * 10], to: scene }); }
}

// ---------------------------------------------------------------- scene A: road by day (lines 1)
const A = new THREE.Scene(); A.fog = new THREE.Fog(0xcfe6ff, 40, 160); skyDome(A, [[0, '#4f9be0'], [0.45, '#a9d6ff'], [0.5, '#e4f3ff'], [1, '#e4f3ff']], 400);
lights(A, { pos: [8, 14, 9], span: 16, sunI: 2.4 });
mesh(new THREE.PlaneGeometry(400, 400), toon(0x7BBF6A), { r: [-Math.PI / 2, 0, 0], to: A });
mesh(new THREE.PlaneGeometry(400, 9), toon(0x6B7280), { r: [-Math.PI / 2, 0, 0], p: [0, 0.02, 0], to: A });
for (let x = -200; x < 200; x += 6) mesh(new THREE.PlaneGeometry(3, 0.25), flat(0xF6F2E4), { r: [-Math.PI / 2, 0, 0], p: [x, 0.04, 0], to: A, cast: false });
skyline(A, 5, -70, 20, [0xB8C4D9, 0xA3B1CC, 0xC9D3E6, 0x96A5C2]);
const truckA = makeTruck(); A.add(truckA);
const lyingA = makeSpruce(0.8, false, 4); lyingA.rotation.z = Math.PI / 2; lyingA.position.set(4.0, 2.2, 0); truckA.add(lyingA);
const owlA = new Owl(1.0); truckA.add(owlA.mesh);
const roadTrees = []; { const r = rnd(9); for (let i = 0; i < 26; i++) { const t = makeSpruce(0.5 + r() * 0.4, false, i); t.position.set(-120 + i * 9 + r() * 4, 0, -(8 + (i % 2) * 5 + r() * 6)); A.add(t); roadTrees.push(t); } }
function sRoad(t, a) {
  const dx = -t * 9; truckA.position.set(dx, 0, 0); truckA.rotation.y = 0;
  owlA.mesh.position.set(0.95, 1.7, 1.32); owlA.draw(t, { peek: true, blink: blinkAt(t, 0.5), look: [Math.sin(t * 1.3) * 0.6, 0] });
  const k = ein(seg(t, 0.9, 3.0)), tp = V(dx + 1.0, 2.2, 1.0);
  const close = V(dx + 1.5, 2.9, 6.2), far = V(dx + 9, 6.5, 17);
  aim(cam, vlerp(close, far, ease(k)), vlerp(tp, V(dx + 0.5, 2.2, 0), ease(k))); owlA.face(cam); cam.fov = lerp(34, 38, k); cam.updateProjectionMatrix();
  paint(A, cam, a);
  if (t < 2.4) label('WHAT IS HIDING IN THIS TREE?', W / 2, 330, { size: 62, weight: 900, a: 1 - seg(t, 2.1, 2.4), bg: '#FFD23F', color: '#101630' });
  const s = pop(t, T(1, 'stowaway')); if (s > 0) { const [x, y] = project(owlA.mesh.getWorldPosition(new THREE.Vector3()).add(V(0, 0.9, 0)), cam); label('?', x + 30, y - 40, { size: 120, weight: 900, scale: s, bg: null }); }
}

// ---------------------------------------------------------------- scene B: plaza, unwrapping (line 2) and the close-up (line 3)
const B = new THREE.Scene(); B.fog = new THREE.Fog(0xd6e6f5, 30, 120); skyDome(B, [[0, '#6aa8e0'], [0.5, '#d8ecff'], [1, '#d8ecff']], 300);
lights(B, { pos: [6, 12, 10], span: 14, sunI: 2.3 });
const stone = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#C9CED8'; g.fillRect(0, 0, w, h); g.strokeStyle = '#B3BAC7'; g.lineWidth = 6; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, h); g.stroke(); g.beginPath(); g.moveTo(0, i * 64); g.lineTo(w, i * 64); g.stroke(); } });
stone.wrapS = stone.wrapT = THREE.RepeatWrapping; stone.repeat.set(20, 20);
mesh(new THREE.PlaneGeometry(200, 200), new THREE.MeshToonMaterial({ map: stone }), { r: [-Math.PI / 2, 0, 0], to: B });
skyline(B, 11, -40, 22, [0xC6B79F, 0xB3A68E, 0xD8CCB6]);
const lyingB = makeSpruce(1, false, 6); lyingB.rotation.z = Math.PI / 2; lyingB.position.set(3.2, 2.0, 0); B.add(lyingB);
for (const x of [-1, 3]) box(0.5, 1.4, 2.6, toon(0xA8714A), { p: [x, 0.7, 0], to: B });
const wrap = []; for (let i = 0; i < 4; i++) wrap.push(mesh(new THREE.TorusGeometry(1.2 - i * 0.12, 0.06, 6, 24), flat(0xE9D7A8), { r: [0, Math.PI / 2, 0], p: [-1.6 + i * 1.3, 2.0, 0], to: B, cast: false }));
const worker = new Toon({ coat: '#FF7A1A', coatD: '#D95E06', legs: '#2B3A67', boots: '#3A2A20', h: 2.0 }); B.add(worker.mesh);
const owlB = new Owl(0.7); B.add(owlB.mesh);
const ticks = [];
function sPlaza(t, a) {
  const k = ease(seg(t, 5.5, 8.8)); aim(cam, vlerp(V(-2.2, 3.0, 11.0), V(-2.5, 2.6, 9.0), k), V(-2.55, 1.9, 1.0)); cam.fov = 38; cam.updateProjectionMatrix();
  wrap.forEach(w => { w.visible = false; });
  
  worker.mesh.position.set(-3.4, 0, 2.2);
  const sur = t > T(2, 'face');
  worker.draw(t, { armL: 0.4, armR: sur ? 2.6 : 1.4 + 0.5 * Math.sin(t * 9), mouth: sur ? 'o' : 'smile', brow: sur ? -0.9 : 0.2, look: sur ? [0.9, -0.2] : [0.8, 0.2], blink: blinkAt(t), cutY: 640 }); worker.face(cam);
  const p = pop(t, T(2, 'face')); owlB.mesh.visible = p > 0; owlB.mesh.position.set(-1.8, 1.45 + 0.3 * p, 1.25); owlB.mesh.scale.setScalar(Math.max(0.01, p));
  owlB.draw(t, { wide: true, look: [-0.7, 0], blink: 0 }); owlB.face(cam);
  paint(B, cam, a);
}
function sClose(t, a) {                 // line 3: three days, no food, no water
  const k = ease(seg(t, 8.8, 11.6)); aim(cam, vlerp(V(-1.6, 2.3, 4.6), V(-1.8, 2.2, 3.9), k), V(-1.8, 2.15, 1.25)); cam.fov = 34; cam.updateProjectionMatrix();
  wrap.forEach(w => w.visible = false); worker.mesh.visible = false;
  owlB.mesh.visible = true; owlB.mesh.scale.setScalar(1); owlB.mesh.position.set(-1.8, 1.75, 1.25);
  owlB.draw(t, { wide: false, look: [0, 0.2], blink: t > 11.3 ? 1 : blinkAt(t, 0.3), flap: 0 }); owlB.face(cam);
  paint(B, cam, a); worker.mesh.visible = true;
  const s1 = pop(t, T(3, 'three') - 0.1); if (s1 > 0) { const n = Math.min(3, 1 + Math.floor(seg(t, T(3, 'three'), T(3, 'three') + 0.7) * 3)); label(`${n} DAY${n > 1 ? 'S' : ''}`, W / 2, 340, { size: 104, weight: 900, scale: s1, bg: '#FFD23F', color: '#101630' }); }
  const icon = (x, txt, t0) => { const s = pop(t, t0); if (s <= 0) return; label(txt, x, 490, { size: 70, scale: s, bg: '#FFFFFF', color: '#101630' }); const c = seg(t, t0 + 0.2, t0 + 0.4); if (c > 0) { ctx.save(); ctx.strokeStyle = '#E8413A'; ctx.lineWidth = 18; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - 140, 450); ctx.lineTo(lerp(x - 140, x + 140, c), lerp(450, 530, c)); ctx.stroke(); ctx.restore(); } };
  icon(W / 2 - 230, 'FOOD', T(3, 'food') - 0.05); icon(W / 2 + 230, 'WATER', T(3, 'water') - 0.05);
}

// ---------------------------------------------------------------- scene C: wildlife center (line 4)
const C = new THREE.Scene(); C.fog = new THREE.Fog(0xf3d9b0, 30, 120); skyDome(C, [[0, '#7fb6e6'], [0.42, '#f3d9b0'], [0.5, '#fbe7c6'], [1, '#fbe7c6']], 300);
lights(C, { pos: [-8, 9, 8], span: 14, sun: 0xffe2b0, sunI: 2.2 });
mesh(new THREE.PlaneGeometry(200, 200), toon(0x8CC26A), { r: [-Math.PI / 2, 0, 0], to: C });
box(7, 3.4, 4, toon(0xF2E6CF), { p: [0, 1.7, -3], to: C }); { const roof = mesh(new THREE.CylinderGeometry(0.01, 4.6, 2.2, 4, 1), toon(0x9A3B2E), { p: [0, 4.5, -3], r: [0, Math.PI / 4, 0], to: C }); roof.scale.set(1.15, 1, 0.68); }
box(1.2, 2.0, 0.1, toon(0x7A4B2A), { p: [1.8, 1.0, -0.95], to: C }); for (const x of [-2.2, -0.6]) box(1.0, 0.9, 0.1, toon(0xBFE6FF), { p: [x, 2.0, -0.95], to: C });
const sign = canvasTex(768, 384, (g, w, h) => { g.fillStyle = '#2E6A4A'; g.fillRect(0, 0, w, h); g.strokeStyle = '#F2E6CF'; g.lineWidth = 14; g.strokeRect(10, 10, w - 20, h - 20); g.fillStyle = '#F2E6CF'; g.font = '900 120px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('WILDLIFE', w / 2, 128); g.fillText('CENTER', w / 2, 266); });
mesh(new THREE.PlaneGeometry(2.2, 1.1), new THREE.MeshBasicMaterial({ map: sign }), { p: [-0.6, 2.95, -0.93], to: C, cast: false });
for (let i = 0; i < 7; i++) { const tr = makeSpruce(0.55 + (i % 3) * 0.15, false, 20 + i); tr.position.set(-14 + i * 4.6, 0, -9 - (i % 2) * 3); C.add(tr); }
const crate = new THREE.Group(); box(1.6, 1.0, 1.2, toon(0xC89A62), { p: [0, 0.5, 0], to: crate }); box(1.64, 0.08, 1.24, toon(0xA97C48), { p: [0, 1.0, 0], to: crate }); crate.position.set(-0.4, 0, 1.4); C.add(crate);
const owlC = new Owl(0.85); C.add(owlC.mesh);
const tagTex = canvasTex(512, 200, (g, w, h) => { g.fillStyle = '#FFF1D6'; g.beginPath(); g.roundRect(4, 4, w - 8, h - 8, 30); g.fill(); g.strokeStyle = INK; g.lineWidth = 10; g.stroke(); g.fillStyle = '#E8413A'; g.font = '800 46px Inter'; g.textAlign = 'center'; g.fillText('NAME', w / 2, 70); g.fillStyle = INK; g.font = '900 70px Inter'; g.fillText('ROCKEFELLER', w / 2, 150); });
const tag = mesh(new THREE.PlaneGeometry(1.6, 0.62), new THREE.MeshBasicMaterial({ map: tagTex, transparent: true }), { to: C, cast: false }); tag.renderOrder = 8;
function sCenter(t, a) {
  const k = ease(seg(t, 11.6, 15.45)); aim(cam, vlerp(V(1.8, 2.8, 10.0), V(-0.1, 2.1, 6.9), k), vlerp(V(-0.4, 2.0, -0.5), V(-0.4, 1.6, 1.3), k)); cam.fov = 38; cam.updateProjectionMatrix();
  owlC.mesh.position.set(-0.4, 1.02, 1.45); owlC.draw(t, { look: [0.2, -0.2], blink: blinkAt(t, 1.1), wide: false }); owlC.face(cam);
  const s = pop(t, T(4, 'rockefeller') - 0.05, 0.3); tag.visible = s > 0; tag.scale.setScalar(Math.max(0.01, s)); tag.position.set(-0.4, 2.4, 1.7); tag.rotation.set(0, Math.atan2(cam.position.x + 0.4, cam.position.z - 1.7), -0.08);
  paint(C, cam, a);
}

// ---------------------------------------------------------------- scene D: dusk release (line 5) and the real photo (line 6)
const D = new THREE.Scene(); D.fog = new THREE.Fog(0x6b4a7a, 25, 110); skyDome(D, [[0, '#2a2a6a'], [0.32, '#6b4a8a'], [0.45, '#e0789a'], [0.497, '#ffc27a'], [0.503, '#4a3a5a'], [1, '#4a3a5a']], 300);
lights(D, { pos: [-9, 5, -6], span: 16, sun: 0xffb27a, sunI: 1.6, sky: 0xb7a4ff, ground: 0x2a2440, hemi: 0.95 });
mesh(new THREE.PlaneGeometry(200, 200), toon(0x3E6B4A), { r: [-Math.PI / 2, 0, 0], to: D });
for (let i = 0; i < 18; i++) { const r = rnd(40 + i); const tr = makeSpruce(0.5 + r() * 0.5, false, 50 + i); tr.position.set(-30 + i * 3.6 + r() * 2, 0, -10 - r() * 16); D.add(tr); }
const sunD = glow(0xffd29a, 30, { p: [-6, 3.5, -60], to: D });
const stump = new THREE.Group(); cyl(0.7, 0.85, 0.9, toon(0x7A4B2A), { p: [0, 0.45, 0], to: stump }); cyl(0.66, 0.66, 0.04, toon(0xD9B48A), { p: [0, 0.91, 0], to: stump }); stump.position.set(0.5, 0, 0); D.add(stump);
const owlD = new Owl(0.85); D.add(owlD.mesh);
const hero = makeSpruce(0.62, true, 12); hero.position.set(-1.6, 0, 1.4); D.add(hero); addFace(hero, 3.0, 2.6);
const photoImg = new Image(); photoImg.src = './owl.jpg'; await photoImg.decode();
function sDusk(t, a) {
  const go = T(5, 'go'), k = ease(seg(t, 15.45, 18.4)); stump.position.set(0.5, 0, 0);
  aim(cam, vlerp(V(2.4, 1.8, 6.2), V(3.2, 2.4, 8.4), k), vlerp(V(0.4, 1.3, 0), V(-1.5, 2.6, -8), ease(seg(t, go - 0.3, 18.4)))); cam.fov = 38; cam.updateProjectionMatrix();
  hero.visible = false;
  const f = seg(t, go - 0.15, go + 1.0); owlD.mesh.position.set(lerp(0.5, -5, ein(f)), 0.92 + 4 * ein(f), lerp(0, -16, ein(f))); owlD.draw(t, { flap: f > 0 ? Math.abs(Math.sin(t * 18)) : 0, look: [-0.6, -0.4], blink: f > 0 ? 0 : blinkAt(t) }); owlD.face(cam);
  paint(D, cam, a);
  const s = pop(t, T(5, 'dusk') - 0.05); if (s > 0) label('Nov. 24, 2020', W / 2, 340, { size: 66, weight: 900, scale: s, bg: '#FFD23F', color: '#101630' });
}
function sReal(t, a) {                  // line 6: the real reveal, photo held to the end
  const k = ease(seg(t, 18.4, 25.0)); aim(cam, vlerp(V(-0.7, 3.1, 9.6), V(-0.8, 3.0, 8.8), k), V(-0.75, 3.35, 0.8)); cam.fov = 42; cam.updateProjectionMatrix();
  stump.position.set(0.15, 0, 1.3); hero.visible = true; owlD.mesh.position.set(0.15, 0.92, 1.3); owlD.draw(t, { look: [-0.8, -0.6], blink: blinkAt(t, 0.4) }); owlD.face(cam);
  drawTreeFace(t > T(6, 'smallest') ? 'smile' : 'up', t); hero.userData.bulbs.forEach((b, i) => b.material.color.setHSL(((i * 0.13 + t * 0.2) % 1), 0.9, 0.62));
  paint(D, cam, a);
  const s = eout(seg(t, T(6, 'northern') - 0.15, T(6, 'northern') + 0.35)); if (s <= 0) return;
  const pw = 800, ph = Math.round(pw * photoImg.height / photoImg.width), x0 = (W - pw) / 2, y0 = 190 + (1 - s) * 80;
  ctx.save(); ctx.globalAlpha = s; ctx.translate(W / 2, y0 + ph / 2); ctx.rotate(-0.025); ctx.translate(-W / 2, -(y0 + ph / 2));
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(x0 - 8, y0 + 4, pw + 32, ph + 120); ctx.fillStyle = '#FFFFFF'; ctx.fillRect(x0 - 18, y0 - 18, pw + 36, ph + 120);
  ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, pw, ph); ctx.clip(); const z = lerp(1.0, 1.06, seg(t, 19.0, 25.0)); ctx.drawImage(photoImg, x0 - pw * (z - 1) / 2, y0 - ph * (z - 1) / 2, pw * z, ph * z); ctx.restore();
  ctx.fillStyle = '#1b1b2f'; ctx.font = '800 40px Inter'; ctx.textAlign = 'center'; ctx.fillText('A northern saw-whet owl, not Rocky', W / 2, y0 + ph + 58);
  ctx.restore();
  label('REAL PHOTO', x0 + 150, y0 + 20, { size: 40, weight: 900, bg: '#FFD23F', color: '#101630', a: s });
  ctx.save(); ctx.globalAlpha = 0.85 * s; ctx.fillStyle = 'rgba(16,22,48,0.8)'; ctx.fillRect(0, H - 92, W, 92); ctx.fillStyle = '#FFFFFF'; ctx.font = '600 30px Inter'; ctx.textAlign = 'center';
  ctx.fillText('Photo: Andy Witchger, Wikimedia Commons, CC BY 2.0', W / 2, H - 38); ctx.restore();
  const m = pop(t, T(6, 'smallest') - 0.05); if (m > 0) label('One of the smallest owls in North America', W / 2, y0 + ph + 165, { size: 44, scale: m, bg: '#E8413A' });
}

// ---------------------------------------------------------------- timeline
const CUTS = [5.55, 8.8, 11.6, 15.45, 18.4];
export function frame(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  if (t < 5.55) sRoad(t, 1); else if (t < 8.8) sPlaza(t, 1); else if (t < 11.6) sClose(t, 1); else if (t < 15.45) sCenter(t, 1); else if (t < 18.4) sDusk(t, 1); else sReal(t, 1);
  let fl = 0; for (const c of CUTS) if (t >= c && t < c + 0.1) fl = Math.max(fl, (1 - (t - c) / 0.1) * 0.25);
  finish(t, { flash: fl });
}
window.frame = frame; window.DUR = TM.dur; window.ready = true;
