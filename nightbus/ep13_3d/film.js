// The Night Bus ep 13 (3D): the gnome and the lantern. Made for kids. Opens on the ep 12 cliffhanger, lands the gnome home, ends on a new tease.
import { THREE, W, H, ctx, clamp, lerp, seg, ease, eout, ein, eback, V, vlerp, rnd, toon, flat, mesh, box, cyl, sph, cone, lights, skyDome, glow, project, label, setCaptions, finish, paint, camera, aim, canvasTex } from './core.js';

const TM = await (await fetch('./timing.json')).json();
setCaptions([]);
await document.fonts.load('700 70px "Crimson Text"'); await document.fonts.load('800 60px "DM Sans"'); await document.fonts.load('900 60px "DM Sans"');
const T = (l, w) => { const v = TM.w[`${l}:${w}`]; if (v === undefined) throw new Error(`no word ${l}:${w}`); return v; };
const cam = camera(38);
const pop = (t, t0, d = 0.24) => (t < t0 ? 0 : eback(seg(t, t0, t0 + d)));
const blinkAt = (t, ph = 0) => (((t * 0.8 + ph) % 3.1) < 0.12 ? 1 : 0);
const INK = '#1b1b2f';

// ---------------------------------------------------------------- flat inked cards
class Card {
  constructor(h, cw = 512, ch = 640) {
    this.c = document.createElement('canvas'); this.c.width = cw; this.c.height = ch; this.g = this.c.getContext('2d');
    this.tex = new THREE.CanvasTexture(this.c); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 8;
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(h * cw / ch, h), new THREE.MeshBasicMaterial({ map: this.tex, transparent: true, alphaTest: 0.03, side: THREE.DoubleSide }));
    this.mesh.geometry.translate(0, h / 2, 0); this.mesh.renderOrder = 6;
  }
  face(cam) { const p = this.mesh.getWorldPosition(new THREE.Vector3()); this.mesh.rotation.y = Math.atan2(cam.position.x - p.x, cam.position.z - p.z); }
  sh(fill, fn, lw = 11) { const g = this.g; g.beginPath(); fn(g); if (fill) { g.fillStyle = fill; g.fill(); } if (lw) { g.lineWidth = lw; g.strokeStyle = INK; g.stroke(); } }
}
class Otto extends Card {         // the badger driver: blue coat, navy cap with a gold band
  constructor(h = 1.9) { super(h); }
  draw(t, s = {}) {
    const g = this.g, cx = 256; g.clearRect(0, 0, 512, 640); g.save(); g.lineJoin = g.lineCap = 'round';
    const bob = Math.sin(t * 2.2) * 3;
    // legs and shoes
    this.sh('#2A2F45', g => { g.roundRect(cx - 74, 470, 56, 130, 18); g.roundRect(cx + 18, 470, 56, 130, 18); });
    this.sh('#16171F', g => { g.ellipse(cx - 50, 606, 46, 22, 0, 0, 7); g.ellipse(cx + 50, 606, 46, 22, 0, 0, 7); });
    // arms
    const arm = (sx, a) => { g.save(); g.translate(cx + sx * 104, 330 + bob); g.rotate(sx * a); this.sh('#2F55B5', g => g.roundRect(-26, -10, 52, 150, 24)); this.sh('#22232E', g => g.arc(0, 146, 26, 0, 7), 9); g.restore(); };
    arm(-1, s.armL ?? 0.18); arm(1, s.armR ?? 0.18);
    // coat
    this.sh('#2F55B5', g => g.roundRect(cx - 112, 300 + bob, 224, 200, 46));
    g.fillStyle = '#26479A'; g.fillRect(cx - 3, 312 + bob, 6, 180);
    g.fillStyle = '#F2C14E'; [350, 405, 460].forEach(y => { g.beginPath(); g.arc(cx + 30, y + bob, 10, 0, 7); g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke(); });
    // head
    const hy = 200 + bob;
    this.sh('#22232E', g => { g.arc(cx - 100, hy - 78, 34, 0, 7); }, 8); this.sh('#22232E', g => { g.arc(cx + 100, hy - 78, 34, 0, 7); }, 8);
    this.sh('#F4F1EA', g => g.ellipse(cx, hy, 132, 118, 0, 0, 7));
    g.save(); g.beginPath(); g.ellipse(cx, hy, 128, 114, 0, 0, 7); g.clip(); g.fillStyle = '#22232E';
    [-1, 1].forEach(sx => { g.beginPath(); g.ellipse(cx + sx * 62, hy - 6, 34, 120, sx * 0.32, 0, 7); g.fill(); }); g.restore();
    g.lineWidth = 11; g.strokeStyle = INK; g.beginPath(); g.ellipse(cx, hy, 132, 118, 0, 0, 7); g.stroke();
    const look = s.look ?? [0, 0];
    [-1, 1].forEach(sx => { const ex = cx + sx * 58, ey = hy + 4;
      if (s.blink || s.eyes === 'closed') { g.strokeStyle = '#F4F1EA'; g.lineWidth = 9; g.beginPath(); g.arc(ex, ey - 4, 16, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke(); return; }
      const big = s.eyes === 'wide' ? 1.25 : 1; g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(ex, ey, 20 * big, 0, 7); g.fill();
      g.fillStyle = INK; g.beginPath(); g.arc(ex + look[0] * 6, ey + look[1] * 6, 11 * big, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(ex + look[0] * 6 + 4, ey + look[1] * 6 - 5, 4, 0, 7); g.fill(); });
    this.sh('#22232E', g => g.ellipse(cx, hy + 58, 24, 16, 0, 0, 7), 6);
    g.lineWidth = 8; g.strokeStyle = INK; g.beginPath();
    if (s.mouth === 'o') { g.fillStyle = '#7A2E2E'; g.ellipse(cx, hy + 92, 12, 15, 0, 0, 7); g.fill(); g.stroke(); } else { g.arc(cx, hy + 74, 22, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke(); }
    g.fillStyle = 'rgba(255,120,110,0.4)'; [-1, 1].forEach(sx => { g.beginPath(); g.ellipse(cx + sx * 92, hy + 50, 18, 11, 0, 0, 7); g.fill(); });
    // cap
    this.sh('#26346B', g => { g.moveTo(cx - 118, hy - 66); g.quadraticCurveTo(cx, hy - 190, cx + 118, hy - 66); g.closePath(); });
    this.sh('#F2C14E', g => g.roundRect(cx - 120, hy - 82, 240, 26, 10), 7);
    this.sh('#1D2752', g => g.ellipse(cx, hy - 58, 126, 16, 0, 0, 7), 7);
    g.restore(); this.tex.needsUpdate = true;
  }
}
class Gnome extends Card {        // tiny gnome: tall red hat, white beard, blue coat
  constructor(h = 0.8) { super(h); }
  draw(t, s = {}) {
    const g = this.g, cx = 256; g.clearRect(0, 0, 512, 640); g.save(); g.lineJoin = g.lineCap = 'round';
    const hop = s.hop ?? 0, y0 = -hop * 40;
    g.translate(0, y0);
    this.sh('#7A4B2A', g => { g.ellipse(cx - 46, 606, 40, 20, 0, 0, 7); g.ellipse(cx + 46, 606, 40, 20, 0, 0, 7); }, 8);
    const arm = (sx, a) => { g.save(); g.translate(cx + sx * 86, 420); g.rotate(sx * a); this.sh('#3C6FD1', g => g.roundRect(-20, -8, 40, 104, 20), 8); this.sh('#FFD9B8', g => g.arc(0, 100, 18, 0, 7), 7); g.restore(); };
    arm(-1, s.armL ?? 0.25); arm(1, s.armR ?? 0.25);
    this.sh('#3C6FD1', g => g.roundRect(cx - 92, 380, 184, 214, 60));
    this.sh('#5A3A22', g => g.roundRect(cx - 94, 500, 188, 26, 8), 7); this.sh('#F2C14E', g => g.roundRect(cx - 18, 498, 36, 30, 6), 6);
    // face and beard
    this.sh('#FFD9B8', g => g.ellipse(cx, 300, 92, 80, 0, 0, 7));
    this.sh('#F7F3EA', g => { g.moveTo(cx - 96, 300); for (let k = 0; k <= 8; k++) { const a = Math.PI * k / 8; g.quadraticCurveTo(cx - 96 * Math.cos(a) - 18 * Math.cos(a), 330 + 150 * Math.sin(a) + 18, cx - 96 * Math.cos(a + Math.PI / 8), 320 + 140 * Math.sin(a + Math.PI / 8)); } g.lineTo(cx + 96, 300); g.quadraticCurveTo(cx, 350, cx - 96, 300); }, 9);
    [-1, 1].forEach(sx => { const ex = cx + sx * 36, ey = 282;
      if (s.blink) { g.lineWidth = 7; g.strokeStyle = INK; g.beginPath(); g.arc(ex, ey - 4, 11, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke(); return; }
      g.fillStyle = INK; g.beginPath(); g.arc(ex + (s.look?.[0] ?? 0) * 4, ey, 11, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(ex + 3, ey - 4, 4, 0, 7); g.fill(); });
    this.sh('#F08A7A', g => g.arc(cx, 318, 24, 0, 7), 7);
    g.fillStyle = 'rgba(255,110,100,0.45)'; [-1, 1].forEach(sx => { g.beginPath(); g.ellipse(cx + sx * 66, 314, 15, 9, 0, 0, 7); g.fill(); });
    if (s.mouth === 'o') this.sh('#7A2E2E', g => g.ellipse(cx, 362, 12, 14, 0, 0, 7), 6);
    // hat: tall cone with a soft bend at the tip
    const bend = (s.bend ?? 0) + Math.sin(t * 2.6) * 0.06;
    this.sh('#E2483D', g => { g.moveTo(cx - 108, 262); g.quadraticCurveTo(cx - 60, 120, cx + 30 + bend * 120, 18); g.quadraticCurveTo(cx + 40, 140, cx + 108, 262); g.quadraticCurveTo(cx, 238, cx - 108, 262); });
    g.restore(); this.tex.needsUpdate = true;
  }
}

// ---------------------------------------------------------------- props
function makeLantern(s = 1) {
  const g = new THREE.Group(), dark = toon(0x2A2F45);
  box(0.26, 0.04, 0.26, dark, { p: [0, 0.02, 0], to: g });
  for (const [x, z] of [[-0.11, -0.11], [0.11, -0.11], [-0.11, 0.11], [0.11, 0.11]]) box(0.025, 0.3, 0.025, dark, { p: [x, 0.19, z], to: g });
  const glass = box(0.2, 0.28, 0.2, new THREE.MeshBasicMaterial({ color: 0xFFD98A }), { p: [0, 0.19, 0], to: g, cast: false });
  mesh(new THREE.ConeGeometry(0.2, 0.14, 4), dark, { p: [0, 0.4, 0], r: [0, Math.PI / 4, 0], to: g });
  const ring = mesh(new THREE.TorusGeometry(0.06, 0.012, 6, 16), dark, { p: [0, 0.5, 0], to: g });
  const gl = glow(0xFFC966, 1.6, { p: [0, 0.2, 0], to: g, a: 0.8 });
  const pl = new THREE.PointLight(0xFFB85C, 2.4, 5, 2); pl.position.set(0, 0.25, 0); g.add(pl);
  g.scale.setScalar(s); g.userData = { glass, gl, pl }; return g;
}
function flicker(L, t, k = 1) { const f = 0.85 + 0.15 * Math.sin(t * 13) * Math.sin(t * 7.3 + 1); L.userData.pl.intensity = 2.4 * f * k; L.userData.gl.material.opacity = 0.75 * f * k; L.userData.gl.scale.setScalar(1.5 + 0.15 * f); }
function makeBus() {
  const g = new THREE.Group(), Y = toon(0xF2A33A), Yd = toon(0xD9862A), dark = toon(0x2A2F45);
  box(9, 2.5, 2.5, Y, { p: [0, 1.6, 0], to: g }); box(8.8, 0.16, 2.36, Yd, { p: [0, 2.92, 0], to: g });
  box(9.02, 0.28, 2.52, dark, { p: [0, 0.5, 0], to: g });
  const winM = new THREE.MeshBasicMaterial({ color: 0xFFE3A0 }), winD = new THREE.MeshBasicMaterial({ color: 0x24305A });
  for (const side of [1, -1]) for (let i = 0; i < 5; i++) { const x = -3.6 + i * 1.3; if (side === 1 && i === 4) continue; box(0.98, 0.95, 0.02, dark, { p: [x, 2.05, side * 1.255], to: g, cast: false }); mesh(new THREE.PlaneGeometry(0.86, 0.83), winM, { p: [x, 2.05, side * 1.27], r: [0, side > 0 ? 0 : Math.PI, 0], to: g, cast: false, recv: false }); }
  // door on the near side, close to the front
  const door = new THREE.Group(); door.position.set(1.6, 0, 1.26); g.add(door);
  box(1.16, 2.06, 0.03, dark, { p: [0, 1.38, 0], to: door, cast: false });
  for (const s of [-1, 1]) mesh(new THREE.PlaneGeometry(0.5, 1.9), new THREE.MeshBasicMaterial({ color: 0x3A4A7A }), { p: [s * 0.27, 1.38, 0.02], to: door, cast: false, recv: false });
  // front: windscreen, headlights, route sign
  mesh(new THREE.PlaneGeometry(2.2, 1.0), winD, { p: [4.51, 2.05, 0], r: [0, Math.PI / 2, 0], to: g, cast: false });
  const sign = canvasTex(512, 128, (c, w, h) => { c.fillStyle = '#1B1F33'; c.fillRect(0, 0, w, h); c.fillStyle = '#FFB547'; c.font = '800 70px DM Sans'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('N1 NIGHT', w / 2, h / 2 + 4); });
  mesh(new THREE.PlaneGeometry(1.8, 0.42), new THREE.MeshBasicMaterial({ map: sign }), { p: [4.52, 2.72, 0], r: [0, Math.PI / 2, 0], to: g, cast: false });
  mesh(new THREE.PlaneGeometry(1.8, 0.42), new THREE.MeshBasicMaterial({ map: sign }), { p: [-1.0, 2.72, 1.27], to: g, cast: false });
  const heads = []; for (const s of [-0.85, 0.85]) { sph(0.16, new THREE.MeshBasicMaterial({ color: 0xFFF4C8 }), { p: [4.5, 0.95, s], to: g, cast: false }, 12); heads.push(glow(0xFFF0B0, 1.8, { p: [4.62, 0.95, s], to: g, a: 0.9 })); }
  for (const x of [-3.0, 3.0]) for (const s of [-1, 1]) { cyl(0.5, 0.5, 0.36, toon(0x16171F), { r: [Math.PI / 2, 0, 0], p: [x, 0.5, s * 1.18], to: g }, 20); cyl(0.2, 0.2, 0.38, toon(0x9AA3B8), { r: [Math.PI / 2, 0, 0], p: [x, 0.5, s * 1.19], to: g }, 12); }
  g.userData = { door, heads }; return g;
}
function makeBench() {
  const g = new THREE.Group(), wood = toon(0xB07A45), dark = toon(0x2A2F45);
  box(2.0, 0.1, 0.55, wood, { p: [0, 0.58, 0], to: g }); box(2.0, 0.1, 0.06, wood, { p: [0, 0.95, -0.26], to: g }); box(2.0, 0.1, 0.06, wood, { p: [0, 1.15, -0.26], to: g });
  for (const x of [-0.85, 0.85]) { box(0.08, 0.58, 0.5, dark, { p: [x, 0.29, 0], to: g }); box(0.06, 0.62, 0.06, dark, { p: [x, 0.9, -0.27], to: g }); }
  return g;
}
function makeStopSign() {
  const g = new THREE.Group(); cyl(0.05, 0.05, 2.8, toon(0x9AA3B8), { p: [0, 1.4, 0], to: g }, 10);
  const tex = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#2E6FD6'; c.beginPath(); c.arc(128, 128, 120, 0, 7); c.fill(); c.lineWidth = 12; c.strokeStyle = '#F4F1EA'; c.stroke(); c.fillStyle = '#F4F1EA'; c.font = '800 62px DM Sans'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('BUS', 128, 98); c.fillText('STOP', 128, 160); });
  mesh(new THREE.CircleGeometry(0.42, 32), new THREE.MeshBasicMaterial({ map: tex }), { p: [0, 2.85, 0.06], to: g, cast: false }); return g;
}
function makeTuft(seed, s = 1) {
  const g = new THREE.Group(), r = rnd(seed); const m = [toon(0x2E6B45), toon(0x3B8256), toon(0x25583A)];
  for (let i = 0; i < 9; i++) { const c = mesh(new THREE.ConeGeometry(0.07, 0.55 + r() * 0.35, 5), m[i % 3], { p: [(r() - 0.5) * 0.6, 0.3, (r() - 0.5) * 0.4], r: [(r() - 0.5) * 0.5, 0, (r() - 0.5) * 0.6], to: g }); c.userData.r = c.rotation.z; }
  g.scale.setScalar(s); return g;
}
function makeRoundTree(seed, s = 1, col = 0x2B5E3F) {
  const g = new THREE.Group(), r = rnd(seed); cyl(0.22, 0.3, 1.6, toon(0x5A3A22), { p: [0, 0.8, 0], to: g }, 10);
  for (let i = 0; i < 4; i++) sph(0.9 + r() * 0.4, toon(col), { p: [(r() - 0.5) * 1.0, 2.0 + r() * 0.9, (r() - 0.5) * 0.8], to: g }, 16);
  g.scale.setScalar(s); return g;
}
function makeOak() {
  const g = new THREE.Group(), bark = toon(0x5A3A22), leaf = [toon(0x2F6B3F), toon(0x3A7A4A), toon(0x285C36)];
  cyl(0.55, 0.9, 3.6, bark, { p: [0, 1.8, 0], to: g }, 14);
  for (const [a, l] of [[0.7, 1.8], [-0.8, 1.6], [0.1, 1.5]]) { const b = cyl(0.16, 0.28, l, bark, { p: [Math.sin(a) * l * 0.45, 3.4 + Math.cos(a) * l * 0.4, 0], r: [0, 0, -a], to: g }, 8); }
  const r = rnd(77); for (let i = 0; i < 9; i++) sph(1.3 + r() * 0.6, leaf[i % 3], { p: [(r() - 0.5) * 4.2, 4.6 + r() * 1.6, (r() - 0.5) * 2.4], to: g }, 18);
  return g;
}
function makeMushroomHouse() {
  const g = new THREE.Group();
  cyl(0.85, 1.0, 1.7, toon(0xF3E3C3), { p: [0, 0.85, 0], to: g }, 24);
  const spots = canvasTex(512, 256, (c, w, h) => { c.fillStyle = '#D9443A'; c.fillRect(0, 0, w, h); c.fillStyle = '#FBF4E6'; const r = rnd(4); for (let i = 0; i < 22; i++) { c.beginPath(); c.ellipse(r() * w, 20 + r() * h * 0.7, 14 + r() * 22, 10 + r() * 14, 0, 0, 7); c.fill(); } });
  const cap = mesh(new THREE.SphereGeometry(1.75, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshToonMaterial({ map: spots }), { p: [0, 1.55, 0], to: g }); cap.scale.set(1, 0.72, 1);
  mesh(new THREE.CircleGeometry(1.75, 32), toon(0xE8D2AA), { p: [0, 1.56, 0], r: [Math.PI / 2, 0, 0], to: g, cast: false });
  const doorT = canvasTex(128, 192, (c, w, h) => { c.fillStyle = '#7A4B2A'; c.beginPath(); c.moveTo(8, h); c.lineTo(8, 64); c.arc(64, 64, 56, Math.PI, 0); c.lineTo(120, h); c.fill(); c.strokeStyle = '#5A3A22'; c.lineWidth = 6; for (const x of [40, 64, 88]) { c.beginPath(); c.moveTo(x, 30); c.lineTo(x, h); c.stroke(); } c.fillStyle = '#F2C14E'; c.beginPath(); c.arc(96, 120, 8, 0, 7); c.fill(); });
  mesh(new THREE.PlaneGeometry(0.5, 0.75), new THREE.MeshBasicMaterial({ map: doorT, transparent: true }), { p: [0, 0.38, 1.0], to: g, cast: false });
  const winMat = new THREE.MeshBasicMaterial({ color: 0x2A3050 }); const wins = [];
  for (const [a, y] of [[-0.75, 1.1], [0.75, 1.05]]) { const w = mesh(new THREE.CircleGeometry(0.17, 20), winMat, { p: [Math.sin(a) * 0.93, y, Math.cos(a) * 0.93], r: [0, a, 0], to: g, cast: false }); wins.push(w); }
  g.userData = { winMat, wins }; return g;
}
function makeBell(s = 1) {
  const pts = [[0.001, 0.33], [0.07, 0.325], [0.115, 0.3], [0.135, 0.25], [0.14, 0.18], [0.15, 0.11], [0.175, 0.05], [0.22, 0.01], [0.23, 0.0]].map(([r, y]) => new THREE.Vector2(r, y));
  const g = new THREE.Group(); const sm = toon(0xE6ECF5); sm.emissive = new THREE.Color(0x4A5470); mesh(new THREE.LatheGeometry(pts, 24), sm, { to: g });
  sph(0.045, toon(0x9AA3B8), { p: [0, -0.02, 0], to: g }, 10); mesh(new THREE.TorusGeometry(0.05, 0.015, 6, 14), toon(0x9AA3B8), { p: [0, 0.35, 0], to: g });
  g.scale.setScalar(s); return g;
}
const moonTex = canvasTex(256, 256, (c) => { c.fillStyle = '#FFF2C4'; c.beginPath(); c.arc(128, 128, 96, 0, 7); c.fill(); c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.arc(170, 104, 86, 0, 7); c.fill(); });
function sparkle(x, y, t, t0, n = 6, R = 70, col = '#FFF4C8') {
  const k = seg(t, t0, t0 + 0.7); if (k <= 0 || k >= 1) return; ctx.save(); ctx.globalAlpha = 1 - k; ctx.fillStyle = col;
  for (let i = 0; i < n; i++) { const a = i / n * 6.283 + 0.4, r = R * eout(k); const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r, s = 14 * (1 - k * 0.6); ctx.beginPath(); ctx.moveTo(px, py - s); ctx.lineTo(px + s * 0.3, py - s * 0.3); ctx.lineTo(px + s, py); ctx.lineTo(px + s * 0.3, py + s * 0.3); ctx.lineTo(px, py + s); ctx.lineTo(px - s * 0.3, py + s * 0.3); ctx.lineTo(px - s, py); ctx.lineTo(px - s * 0.3, py - s * 0.3); ctx.fill(); }
  ctx.restore();
}
function bubble(text, x, y, s, o = {}) {      // speech bubble pointing down to (x, y)
  if (s <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.font = `800 ${o.size ?? 54}px DM Sans`; const w = ctx.measureText(text).width + 60, h = (o.size ?? 54) * 1.7;
  ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.beginPath(); ctx.roundRect(-w / 2, -h - 34, w, h, 28); ctx.moveTo(-18, -36); ctx.lineTo(0, 0); ctx.lineTo(18, -36); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#FFFFFF'; ctx.fillRect(-16, -40, 32, 8); ctx.fillStyle = o.color ?? INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, -h / 2 - 34); ctx.restore();
}

// ---------------------------------------------------------------- the night world: bus stop at x=0, mushroom house at x=44
const S = new THREE.Scene(); S.fog = new THREE.Fog(0x1A2350, 30, 120);
skyDome(S, [[0, '#0B1030'], [0.35, '#1B2556'], [0.49, '#3A4A86'], [0.5, '#1A2350'], [1, '#1A2350']], 300);
lights(S, { pos: [-6, 12, 10], span: 18, sun: 0xA9B8FF, sunI: 1.05, sky: 0x6C7BC0, ground: 0x1A2040, hemi: 0.95 });
{ const r = rnd(5), n = 700, pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const a = r() * 6.283, u = 0.12 + r() * 0.85, R = 280; pos[i * 3] = Math.cos(a) * Math.sqrt(1 - u * u) * R; pos[i * 3 + 1] = u * R; pos[i * 3 + 2] = Math.sin(a) * Math.sqrt(1 - u * u) * R; }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); S.add(new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xffffff, size: 2.4, sizeAttenuation: false, fog: false }))); }
const moon = new THREE.Sprite(new THREE.SpriteMaterial({ map: moonTex, fog: false, transparent: true })); moon.scale.set(26, 26, 1); moon.position.set(30, 70, -200); S.add(moon); glow(0xFFF2C4, 70, { p: [30, 70, -205], to: S, a: 0.35 });
mesh(new THREE.PlaneGeometry(400, 400), toon(0x1F3A2E), { r: [-Math.PI / 2, 0, 0], to: S });
mesh(new THREE.PlaneGeometry(400, 5.2), toon(0x2E3448), { r: [-Math.PI / 2, 0, 0], p: [0, 0.015, 0], to: S });
for (let x = -150; x < 150; x += 4) mesh(new THREE.PlaneGeometry(1.8, 0.16), flat(0xD8DCE8), { r: [-Math.PI / 2, 0, 0], p: [x, 0.03, 0], to: S, cast: false });
mesh(new THREE.PlaneGeometry(400, 0.4), toon(0x5B6584), { r: [-Math.PI / 2, 0, 0], p: [0, 0.03, 2.8], to: S });
{ const r = rnd(11); for (let i = 0; i < 40; i++) { const tr = makeRoundTree(i + 3, 0.8 + r() * 0.6, [0x23503A, 0x2B5E3F, 0x1F4733][i % 3]); tr.position.set(-60 + i * 4.2 + r() * 2, 0, -9 - r() * 14); S.add(tr); } }
const bus = makeBus(); S.add(bus);
const bench = makeBench(); bench.position.set(0, 0, 5.0); S.add(bench);
const stop = makeStopSign(); stop.position.set(-1.7, 0, 4.6); S.add(stop);
const lantern = makeLantern(1.15); S.add(lantern);
const tufts = []; { const r = rnd(21); for (let i = 0; i < 14; i++) { const tf = makeTuft(30 + i, 0.8 + r() * 0.4); tf.position.set(-3.2 + r() * 7, 0, 5.9 + r() * 1.0); if (i === 3) tf.position.set(1.35, 0, 6.6); S.add(tf); tufts.push(tf); } }
const otto = new Otto(1.95); S.add(otto.mesh);
const gnome = new Gnome(0.82); S.add(gnome.mesh);
const bell = makeBell(0.9); S.add(bell);
const oak = makeOak(); oak.position.set(46.5, 0, 3.2); S.add(oak);
const house = makeMushroomHouse(); house.position.set(44.2, 0, 5.6); house.rotation.y = -0.25; S.add(house);
{ const r = rnd(41); for (let i = 0; i < 12; i++) { const tf = makeTuft(60 + i, 0.7 + r() * 0.4); tf.position.set(41 + r() * 7, 0, 7.4 + r() * 2); S.add(tf); } for (let i = 0; i < 5; i++) { const m = new THREE.Group(); cyl(0.08, 0.1, 0.3, toon(0xF3E3C3), { p: [0, 0.15, 0], to: m }, 8); const c = mesh(new THREE.SphereGeometry(0.2, 12, 6, 0, 6.283, 0, Math.PI / 2), toon(0xD9443A), { p: [0, 0.28, 0], to: m }); m.position.set(41.8 + i * 1.1 + r() * 0.4, 0, 7.0 + r() * 1.2); S.add(m); } }
const caption = { y: 250 };
function world(t) { tufts.forEach((tf, i) => tf.children.forEach((c, k) => { c.rotation.z = c.userData.r + 0.05 * Math.sin(t * 2 + i + k); })); }

// shot 1: the lantern on the bench, Otto looking at it
function s1(t, a) {
  world(t); bus.position.set(-3.5, 0, -0.2); otto.mesh.position.set(-1.25, 0, 5.4); gnome.mesh.visible = false; bell.visible = false;
  lantern.position.set(0.45, 0.63, 5.0); flicker(lantern, t);
  const k = ease(seg(t, 0, 2.35)); aim(cam, vlerp(V(0.8, 1.35, 8.3), V(0.3, 1.9, 10.8), k), vlerp(V(0.45, 0.95, 5.0), V(-0.1, 1.15, 4.8), k)); cam.fov = 38; cam.updateProjectionMatrix();
  otto.draw(t, { look: [0.8, 0.5], blink: blinkAt(t, 0.2), mouth: 'smile', armL: 0.15, armR: 0.5 }); otto.face(cam);
  paint(S, cam, a);
  const [x, y] = project(lantern.position.clone().add(V(0, 0.75, 0)), cam); label('?', x, y - 20 - 8 * Math.sin(t * 4), { size: 130, weight: 900, bg: null, scale: t < 0.3 ? 1 : 1 + 0.06 * Math.sin(t * 5) });
}
// shot 2: a tiny voice from the grass
function s2(t, a) {
  world(t); const t0 = T(2, 'tiny'); bus.position.set(-3.5, 0, -0.2); otto.mesh.position.set(-1.25, 0, 5.4); lantern.position.set(0.45, 0.63, 5.0); flicker(lantern, t);
  const k = ease(seg(t, 2.35, 4.6)); aim(cam, vlerp(V(-0.4, 1.6, 11.0), V(0.9, 1.05, 9.3), k), V(1.15, 0.55, 6.5)); cam.fov = 38; cam.updateProjectionMatrix();
  const near = tufts.slice(0, 5); tufts.forEach((tf, i) => { if (i === 3) tf.rotation.z = Math.sin(t * 22) * 0.12 * (t > t0 ? 1 : 0); });
  gnome.mesh.visible = true; const peek = ease(seg(t, T(2, 'voice'), T(2, 'grass') + 0.15)); gnome.mesh.position.set(tufts[3].position.x, -0.85 + 0.72 * peek, tufts[3].position.z + 0.18);
  gnome.draw(t, { look: [-0.6, 0], blink: blinkAt(t, 1.2) }); gnome.face(cam);
  otto.draw(t, { look: [1, 0.3], eyes: t > t0 + 0.2 ? 'wide' : 'open', mouth: t > t0 + 0.2 ? 'o' : 'smile', blink: 0, armL: 0.15, armR: 0.15 }); otto.face(cam);
  paint(S, cam, a);
  const [x, y] = project(tufts[3].position.clone().add(V(0, 0.9, 0)), cam); bubble('Over here!', clamp(x, 300, W - 300), y - 20, pop(t, t0, 0.28), { size: 66 });
}
// shot 3: the gnome hops onto the bench and takes his lantern
function s3(t, a) {
  world(t); const tg = T(3, 'gnome'); bus.position.set(-3.5, 0, -0.2); otto.mesh.position.set(-0.35, 0, 5.75);
  const hop = seg(t, 4.55, 5.15), arc = Math.sin(Math.PI * hop); gnome.mesh.visible = true;
  gnome.mesh.position.set(lerp(tufts[3].position.x, 0.95, ease(hop)), lerp(-0.3, 0.63, ease(hop)) + 0.6 * arc, lerp(tufts[3].position.z, 5.05, ease(hop)));
  const hold = t > T(3, 'lantern'); lantern.position.copy(hold ? gnome.mesh.position.clone().add(V(-0.36, 0.05 + 0.03 * Math.sin(t * 3), 0.12)) : V(0.45, 0.63, 5.0)); flicker(lantern, t, hold ? 1.15 : 1);
  aim(cam, vlerp(V(0.6, 1.55, 10.6), V(0.55, 1.4, 9.8), ease(seg(t, 4.55, 7.1))), V(0.45, 1.05, 5.2)); cam.fov = 38; cam.updateProjectionMatrix();
  gnome.draw(t, { hop: 0, look: [-0.4, 0], blink: blinkAt(t, 0.6), armL: hold ? 1.2 : 0.3, armR: t > tg && t < tg + 0.8 ? 2.4 : 0.3, mouth: t < tg + 0.5 ? 'o' : 'smile' }); gnome.face(cam);
  otto.draw(t, { look: [1, 0.6], eyes: t < tg + 0.4 ? 'wide' : 'open', mouth: t < tg + 0.4 ? 'o' : 'smile', blink: t > tg + 0.4 ? blinkAt(t) : 0, armR: 0.2 }); otto.face(cam);
  paint(S, cam, a);
  const [x, y] = project(gnome.mesh.position.clone().add(V(0, 0.95, 0)), cam); sparkle(x, y - 60, t, tg, 8, 110);
}
// shot 4: Otto gives him a ride, the gnome climbs aboard
function s4(t, a) {
  world(t); bus.position.set(2.4, 0, -0.2); const k = ease(seg(t, 7.1, 8.8));
  const dx = bus.position.x + 1.6; otto.mesh.position.set(dx + 0.95, 0, 1.9); gnome.mesh.visible = true;
  const w = ease(seg(t, 7.15, 8.5)); gnome.mesh.position.set(lerp(dx - 0.7, dx - 0.05, w), Math.abs(Math.sin(t * 9)) * 0.06 * (w < 1 ? 1 : 0) + (w > 0.8 ? (w - 0.8) * 1.5 : 0), lerp(2.7, 1.85, w));
  lantern.position.copy(gnome.mesh.position.clone().add(V(-0.36, 0.08, 0.1))); flicker(lantern, t, 1.1);
  aim(cam, vlerp(V(dx - 1.6, 1.6, 6.6), V(dx - 1.2, 1.55, 6.1), k), V(dx + 0.2, 1.05, 1.9)); cam.fov = 46; cam.updateProjectionMatrix();
  otto.draw(t, { look: [-1, 0.6], armL: 1.5 + 0.35 * Math.sin(t * 6), armR: 0.15, blink: blinkAt(t, 1.4) }); otto.face(cam);
  gnome.draw(t, { look: [1, 0], armL: 1.1, armR: 0.3, blink: blinkAt(t, 2.0), bend: 0.2 }); gnome.face(cam);
  paint(S, cam, a);
}
// shot 5: the fare, a tiny silver bell
function s5(t, a) {
  world(t); bus.position.set(2.4, 0, -0.2); const dx = bus.position.x + 1.6, tb = T(5, 'silver') - 0.25;
  otto.mesh.position.set(dx + 0.9, 0, 1.95); gnome.mesh.position.set(dx + 0.05, 0.45, 2.05); gnome.mesh.visible = true;
  lantern.position.copy(gnome.mesh.position.clone().add(V(-0.34, 0.08, 0.1))); flicker(lantern, t, 1.1);
  const k = ease(seg(t, 8.8, 11.1)); aim(cam, vlerp(V(dx + 0.1, 1.7, 5.9), V(dx + 0.35, 1.6, 5.3), k), V(dx + 0.45, 1.2, 1.95)); cam.fov = 38; cam.updateProjectionMatrix();
  const b = pop(t, tb, 0.3); bell.visible = b > 0; bell.scale.setScalar(Math.max(0.01, b) * 0.62);
  const give = ease(seg(t, tb + 0.6, tb + 1.4)); bell.position.set(lerp(dx + 0.3, dx + 0.62, give), lerp(1.08, 1.3, give) + 0.03 * Math.sin(t * 5), 2.2); bell.rotation.z = 0.25 * Math.sin(t * 9) * (1 - give * 0.7);
  gnome.draw(t, { look: [1, -0.3], armR: lerp(0.3, 2.0, b), armL: 1.1, blink: blinkAt(t, 0.7), mouth: 'smile' }); gnome.face(cam);
  otto.draw(t, { look: [-1, 0.5], armL: lerp(0.15, 1.2, give), armR: 0.15, eyes: give > 0.9 ? 'closed' : 'open', mouth: 'smile' }); otto.face(cam);
  paint(S, cam, a);
  const [x, y] = project(bell.position.clone().add(V(0, 0.15, 0)), cam); sparkle(x, y, t, tb + 0.05, 8, 120); sparkle(x, y, t, tb + 1.3, 6, 80);
  if (b > 0) label('A SILVER BELL', W / 2, 1700, { size: 62, weight: 900, scale: b, bg: '#F2C14E', color: '#1B1F33' });
}
// shot 6: the bus drives through the night
function s6(t, a) {
  world(t); const k = seg(t, 11.1, 14.0); const x = lerp(2, 36, ease(k) * 0.4 + k * 0.6); bus.position.set(x, 0.04 * Math.abs(Math.sin(t * 7)), -0.2);
  otto.mesh.visible = false; gnome.mesh.visible = false; bell.visible = false; lantern.visible = false;
  aim(cam, V(x - 0.5 + 3 * k, 2.4, 15.5), V(x + 0.5, 1.7, 0)); cam.fov = 44; cam.updateProjectionMatrix();
  paint(S, cam, a); otto.mesh.visible = true; gnome.mesh.visible = true; lantern.visible = true;
  const s = pop(t, T(6, 'stop') - 0.1); if (s > 0) { ctx.save(); ctx.globalAlpha = Math.min(1, s); ctx.translate(W / 2, 1480); ctx.scale(s, s); ctx.fillStyle = '#1B1F33'; ctx.strokeStyle = '#F2C14E'; ctx.lineWidth = 8; ctx.beginPath(); ctx.roundRect(-250, -70, 500, 140, 30); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#F2C14E'; ctx.beginPath(); ctx.arc(-170, 0, 38, 0, 7); ctx.fill(); ctx.fillStyle = '#1B1F33'; ctx.font = '900 40px DM Sans'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('!', -170, 2); ctx.fillStyle = '#F4F1EA'; ctx.font = '800 64px DM Sans'; ctx.fillText('STOP', 40, 4); ctx.restore(); }
}
// shot 7: home, the mushroom by the old oak, windows light up
function s7(t, a) {
  world(t); bus.position.set(38.5, 0, -0.2); otto.mesh.visible = false; bell.visible = false; gnome.mesh.visible = true;
  const w = ease(seg(t, 14.0, 15.6)); const p0 = V(42.0, 0, 1.9), p1 = V(43.6, 0, 6.65); gnome.mesh.position.set(lerp(p0.x, p1.x, w), Math.abs(Math.sin(t * 9)) * 0.05 * (w < 1 ? 1 : 0), lerp(p0.z, p1.z, w));
  lantern.position.copy(gnome.mesh.position.clone().add(V(-0.36, 0.08, 0.1))); flicker(lantern, t, 1.1);
  const lit = seg(t, T(7, 'safe'), T(7, 'safe') + 0.5); house.userData.winMat.color.setRGB(lerp(0.16, 1.0, lit), lerp(0.19, 0.86, lit), lerp(0.31, 0.5, lit));
  aim(cam, vlerp(V(40.6, 2.4, 14.6), V(41.6, 2.0, 13.0), ease(seg(t, 14.0, 16.05))), V(44.0, 1.7, 5.4)); cam.fov = 40; cam.updateProjectionMatrix();
  gnome.draw(t, { look: [0, 0], armL: 1.1, armR: t > 15.4 ? 2.4 + 0.3 * Math.sin(t * 9) : 0.3, blink: blinkAt(t, 0.3), mouth: 'smile' }); gnome.face(cam);
  paint(S, cam, a); otto.mesh.visible = true;
  if (lit > 0) house.userData.wins.forEach(m => { const [x, y] = project(m.getWorldPosition(new THREE.Vector3()), cam); sparkle(x, y, t, T(7, 'safe') + 0.1, 6, 60, '#FFE3A0'); });
}

// ---------------------------------------------------------------- inside the bus: the cab with the souvenir board, the back seat
const I = new THREE.Scene(); I.background = new THREE.Color(0x141A33);
lights(I, { pos: [2, 6, 3], span: 8, sun: 0xFFE7B0, sunI: 1.3, sky: 0x9AA8E8, ground: 0x2A2440, hemi: 1.0 });
const lamp = new THREE.PointLight(0xFFD58A, 6, 14, 1.4); lamp.position.set(0, 2.6, 0); I.add(lamp);
box(2.6, 0.1, 12, toon(0x3A4566), { p: [0, 0, 0], to: I }); box(2.6, 0.1, 12, toon(0x2A3050), { p: [0, 3.0, 0], to: I });
for (const sx of [-1, 1]) { box(0.1, 3, 12, toon(0x3E4B78), { p: [sx * 1.3, 1.5, 0], to: I }); for (let i = 0; i < 5; i++) { mesh(new THREE.PlaneGeometry(1.4, 0.95), new THREE.MeshBasicMaterial({ color: 0x0E1430 }), { p: [sx * 1.24, 1.95, -4 + i * 2.1], r: [0, -sx * Math.PI / 2, 0], to: I, cast: false }); } }
for (let i = 0; i < 3; i++) for (const sx of [-1, 1]) { const sg = new THREE.Group(); box(0.9, 0.12, 0.7, toon(0x2FA39A), { p: [0, 0.6, 0], to: sg }); box(0.9, 0.7, 0.12, toon(0x2FA39A), { p: [0, 0.95, -0.32], to: sg }); box(0.08, 0.55, 0.08, toon(0x9AA3B8), { p: [0, 0.3, 0], to: sg }); sg.position.set(sx * 0.75, 0, -3.2 + i * 1.7); I.add(sg); }
const back = new THREE.Group(); box(2.4, 0.14, 0.8, toon(0x2FA39A), { p: [0, 0.62, 0], to: back }); box(2.4, 0.85, 0.14, toon(0x2FA39A), { p: [0, 1.05, -0.36], to: back }); box(2.4, 0.5, 0.7, toon(0x1F6E68), { p: [0, 0.3, 0], to: back }); back.position.set(0, 0, -5.4); I.add(back);
mesh(new THREE.PlaneGeometry(2.4, 1.0), new THREE.MeshBasicMaterial({ color: 0x0E1430 }), { p: [0, 1.95, -5.94], to: I, cast: false });
for (const x of [-0.5, 0.5]) cyl(0.035, 0.035, 3, toon(0xF2C14E), { p: [x, 1.5, -1.0], to: I }, 8);
box(2.4, 0.04, 0.04, toon(0xF2C14E), { p: [0, 2.7, -1.0], to: I }); box(0.04, 0.04, 10, toon(0xF2C14E), { p: [-0.5, 2.6, 0], to: I });
const boardC = document.createElement('canvas'); boardC.width = 768; boardC.height = 512; const boardT = new THREE.CanvasTexture(boardC); boardT.colorSpace = THREE.SRGBColorSpace;
function drawBoard(bellOn) {     // Otto's souvenirs, one per passenger, episodes 1 to 13
  const g = boardC.getContext('2d'); g.fillStyle = '#C89A62'; g.fillRect(0, 0, 768, 512); g.strokeStyle = '#7A4B2A'; g.lineWidth = 18; g.strokeRect(9, 9, 750, 494);
  g.lineCap = g.lineJoin = 'round'; g.lineWidth = 6; g.strokeStyle = INK;
  const item = (i, fn) => { const c = i % 5, r = Math.floor(i / 5), x = 100 + c * 142, y = 100 + r * 150; g.save(); g.translate(x, y); fn(); g.restore(); g.fillStyle = '#E8413A'; g.beginPath(); g.arc(x, y - 52, 8, 0, 7); g.fill(); };
  const P = (fill, fn) => { g.beginPath(); fn(); g.fillStyle = fill; g.fill(); g.stroke(); };
  item(0, () => { P('#F6E7B0', () => g.rect(-44, -26, 88, 52)); g.beginPath(); g.moveTo(-20, -26); g.lineTo(-20, 26); g.stroke(); });                          // ticket
  item(1, () => { P('#FFFFFF', () => g.rect(-40, -40, 80, 80)); P('#6FBF6A', () => g.arc(0, 30, 40, Math.PI, 0)); });                                        // drawing
  item(2, () => { P('#E9DCC8', () => g.ellipse(0, 0, 14, 46, 0.4, 0, 7)); });                                                                              // feather
  item(3, () => { P('#F2C14E', () => g.rect(-30, -38, 60, 76)); g.beginPath(); g.arc(0, -24, 7, 0, 7); g.stroke(); });                                      // tag
  item(4, () => { P('#C89A62', () => g.rect(-10, -44, 20, 88)); });                                                                                        // peg
  item(5, () => { P('#F2C14E', () => g.arc(-10, 26, 16, 0, 7)); g.beginPath(); g.moveTo(5, 26); g.lineTo(5, -36); g.lineTo(28, -24); g.stroke(); });        // note
  item(6, () => { P('#BFE6FF', () => g.roundRect(-26, -36, 52, 72, 12)); P('#4FA3E0', () => { g.moveTo(0, -12); g.quadraticCurveTo(16, 10, 0, 18); g.quadraticCurveTo(-16, 10, 0, -12); }); }); // raindrop jar
  item(7, () => { P('#8A5A3A', () => g.arc(0, 0, 30, 0, 7)); g.fillStyle = INK; [[-9, -9], [9, -9], [-9, 9], [9, 9]].forEach(([a, b]) => { g.beginPath(); g.arc(a, b, 4, 0, 7); g.fill(); }); }); // button
  item(8, () => { g.strokeStyle = '#E8F4FF'; g.lineWidth = 9; for (let k = 0; k < 3; k++) { g.beginPath(); const a = k * Math.PI / 3; g.moveTo(Math.cos(a) * 36, Math.sin(a) * 36); g.lineTo(-Math.cos(a) * 36, -Math.sin(a) * 36); g.stroke(); } g.strokeStyle = INK; g.lineWidth = 6; }); // snowflake
  item(9, () => { P('#E8413A', () => { g.moveTo(0, 0); g.lineTo(-38, -22); g.lineTo(-38, 22); g.closePath(); }); P('#E8413A', () => { g.moveTo(0, 0); g.lineTo(38, -22); g.lineTo(38, 22); g.closePath(); }); }); // bow
  item(10, () => { P('#FBF7F0', () => g.ellipse(0, 0, 20, 40, 0.5, 0, 7)); });                                                                            // petal
  item(11, () => { [[0, -16], [-16, 2], [16, 2]].forEach(([a, b]) => P('#3FA34D', () => g.arc(a, b, 16, 0, 7))); g.beginPath(); g.moveTo(0, 8); g.lineTo(6, 40); g.stroke(); }); // clover
  if (bellOn > 0) item(12, () => { g.scale(bellOn, bellOn); P('#CDD6E6', () => { g.moveTo(-30, 26); g.quadraticCurveTo(-26, -34, 0, -34); g.quadraticCurveTo(26, -34, 30, 26); g.closePath(); }); P('#9AA3B8', () => g.arc(0, 30, 8, 0, 7)); }); // silver bell
  boardT.needsUpdate = true;
}
const board = mesh(new THREE.PlaneGeometry(1.35, 0.9), new THREE.MeshBasicMaterial({ map: boardT }), { p: [-0.62, 2.0, 5.55], r: [0, Math.PI, 0], to: I, cast: false });
box(2.5, 1.0, 0.6, toon(0x2A2F45), { p: [0, 0.5, 5.75], to: I }); 
mesh(new THREE.PlaneGeometry(2.5, 1.2), new THREE.MeshBasicMaterial({ color: 0x0E1430 }), { p: [0, 2.1, 5.98], r: [0, Math.PI, 0], to: I, cast: false });
const ottoI = new Otto(1.9); I.add(ottoI.mesh); ottoI.mesh.position.set(0.5, 0.32, 5.1);
const eyes = []; for (const [x, y] of [[-0.7, 0.18], [-0.2, 0.32], [0.35, 0.14], [0.8, 0.28]]) { const gp = new THREE.Group(); for (const s of [-1, 1]) { gp.add(Object.assign(sph(0.035, new THREE.MeshBasicMaterial({ color: 0xFFF0A0 }), { p: [s * 0.05, 0, 0], cast: false }, 8))); } gp.position.set(x, y, -5.0); I.add(gp); eyes.push(gp); }
function s8(t, a) {
  const tb = T(8, 'every') + 0.5; drawBoard(pop(t, tb, 0.3));
  const k = ease(seg(t, 16.05, 18.0)); aim(cam, vlerp(V(0.0, 1.9, 1.7), V(-0.05, 1.85, 2.3), k), V(-0.05, 1.75, 5.3)); cam.fov = 60; cam.updateProjectionMatrix();
  lamp.intensity = 6; eyes.forEach(e => e.visible = false);
  ottoI.draw(t, { eyes: t > 16.4 && t < 17.3 ? 'closed' : 'open', blink: blinkAt(t, 0.9), look: [-0.8, -0.2], armL: 1.0, armR: 0.9, mouth: 'smile' }); ottoI.face(cam);
  paint(I, cam, a);
  const [x, y] = project(V(-0.62, 2.0, 5.55), cam); sparkle(x, y, t, tb, 8, 160);
}
function s9(t, a) {                     // the tease: something chirps on the back seat
  const k = ease(seg(t, 18.0, 25.0)); aim(cam, vlerp(V(0.0, 1.7, 2.6), V(0.0, 1.35, -1.9), k), V(0.0, 0.75, -5.2)); cam.fov = 44; cam.updateProjectionMatrix();
  lamp.intensity = lerp(6, 1.6, seg(t, 18.0, 18.8)); drawBoard(1);
  eyes.forEach((e, i) => { const on = t > T(9, 'chirps') + i * 0.35; e.visible = on && blinkAt(t, i * 0.7) === 0; });
  paint(I, cam, a);
  const ch = T(9, 'chirps'); for (let i = 0; i < 8; i++) { const t0 = ch + i * 0.75; if (t < t0 || t > t0 + 0.6) continue; const s = eback(seg(t, t0, t0 + 0.2)) * (1 - seg(t, t0 + 0.45, t0 + 0.6)); label('chirp!', [360, 720, 470, 640, 330, 760, 420, 690][i], [1180, 1120, 1260, 1210, 1150, 1240, 1330, 1300][i], { size: 66, weight: 800, bg: null, color: '#FFE38A', stroke: '#1B1F33', scale: s, rot: (i % 2 ? 0.15 : -0.15) }); }
}

// ---------------------------------------------------------------- captions in the series style: one sentence at the top, serif, dark band
const GOLD = new Set([1, 3, 7, 10]);
function drawCap(t) {
  const L = TM.lines; let cur = null;
  for (let i = 0; i < L.length; i++) { const t0 = L[i].t0 - 0.08, t1 = i + 1 < L.length ? L[i + 1].t0 - 0.12 : TM.dur; if (t >= t0 && t < t1) cur = L[i]; }
  if (!cur) return; const a = cur.i === 1 ? 1 : seg(t, cur.t0 - 0.08, cur.t0 + 0.1);
  ctx.save(); ctx.globalAlpha = a; ctx.font = `700 78px "Crimson Text"`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const words = cur.text.split(' '), lines = []; let ln = '';
  if (ctx.measureText(cur.text).width <= W - 130) lines.push(cur.text);
  else { let best = null; for (let k = 1; k < words.length; k++) { const A = words.slice(0, k).join(' '), B = words.slice(k).join(' '), m = Math.max(ctx.measureText(A).width, ctx.measureText(B).width); if (!best || m < best[0]) best = [m, A, B]; } lines.push(best[1], best[2]); }
  const bw = Math.max(...lines.map(l => ctx.measureText(l).width)) + 70, bh = lines.length * 92 + 34, y0 = 236 - (lines.length - 1) * 46;
  ctx.fillStyle = 'rgba(14,18,40,0.62)'; ctx.beginPath(); ctx.roundRect(W / 2 - bw / 2, y0 - 63, bw, bh, 26); ctx.fill();
  ctx.fillStyle = GOLD.has(cur.i) ? '#F6C453' : '#FFFFFF'; lines.forEach((l, k) => ctx.fillText(l, W / 2, y0 + k * 92));
  ctx.restore();
}

// ---------------------------------------------------------------- timeline
const CUTS = [2.35, 4.55, 7.1, 8.8, 11.1, 14.0, 16.05, 18.0];
export function frame(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  [otto.mesh, gnome.mesh, lantern].forEach(m => m.visible = true);
  if (t < 2.35) s1(t, 1); else if (t < 4.55) s2(t, 1); else if (t < 7.1) s3(t, 1); else if (t < 8.8) s4(t, 1); else if (t < 11.1) s5(t, 1);
  else if (t < 14.0) s6(t, 1); else if (t < 16.05) s7(t, 1); else if (t < 18.0) s8(t, 1); else s9(t, 1);
  let fl = 0; for (const c of CUTS) if (t >= c && t < c + 0.12) fl = Math.max(fl, (1 - (t - c) / 0.12) * 0.12);
  finish(t, { flash: fl }); drawCap(t);
}
window.frame = frame; window.DUR = TM.dur; window.ready = true;
