// Odd Postcards episode 10, the false epidemic (OP-E2): sets.
// A country surgery (day and lamp-lit night), a village cottage (autumn and snow), a toy valley of about a dozen villages with seasons,
// and the inside of a test tube. Everything is built in code; nothing is drawn from a photograph.
import { THREE, clamp, lerp, V, rnd, toon, flat, mesh, box, cyl, sph, cone, canvasTex, glow } from './core.js';

const PAPER = '#F3E6C8', TEAL = '#2A7F88', WOOD = '#B98A5A', CREAM = '#FFF1D6';
const glass = (c = 0xDDF3F0, a = 0.38) => new THREE.MeshToonMaterial({ color: c, transparent: true, opacity: a, depthWrite: false });

// ---------- small props
export function syringe(s = 1, liquid = 0x2FA79B) {
  const g = new THREE.Group(), rz = [0, 0, Math.PI / 2];                    // the needle points to -x
  mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.34, 18), glass(0xF4FFFC, 0.5), { r: rz, to: g, cast: false }); [-0.17, 0.0].forEach(x => cyl(0.055, 0.055, 0.012, 0x3A4660, { r: rz, p: [x, 0, 0], to: g, cast: false }));
  const liq = cyl(0.04, 0.04, 0.2, liquid, { r: rz, p: [-0.06, 0, 0], to: g });
  cyl(0.075, 0.075, 0.025, 0x3A4660, { r: rz, p: [0.17, 0, 0], to: g }); cyl(0.024, 0.014, 0.05, 0x7A8496, { r: rz, p: [-0.195, 0, 0], to: g });
  cyl(0.011, 0.005, 0.2, 0x5A6478, { r: rz, p: [-0.32, 0, 0], to: g });       // needle
  const pl = new THREE.Group(); cyl(0.016, 0.016, 0.26, 0x5A6478, { r: rz, p: [0.13, 0, 0], to: pl }); cyl(0.07, 0.07, 0.025, 0x3A4660, { r: rz, p: [0.27, 0, 0], to: pl }); g.add(pl);
  g.scale.setScalar(s); g.userData = { liq, pl, press(k) { pl.position.x = -0.12 * k; liq.scale.y = Math.max(0.05, 1 - 0.9 * k); liq.position.x = -0.06 - 0.09 * k; } };
  return g;
}
export function tube(s = 1) {            // one test tube with liquid that can turn cloudy and grainy
  const g = new THREE.Group();
  mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.42, 18, 1, true), glass(0xF4FFFC, 0.5), { p: [0, 0.21, 0], to: g, cast: false }); mesh(new THREE.TorusGeometry(0.052, 0.008, 6, 18), toon(0x3A4660), { p: [0, 0.42, 0], r: [Math.PI / 2, 0, 0], to: g, cast: false });
  mesh(new THREE.SphereGeometry(0.05, 18, 10, 0, 7, Math.PI / 2, Math.PI / 2), glass(0xE8FBF8, 0.42), { to: g, cast: false });
  const lm = new THREE.MeshToonMaterial({ color: 0x35B3A5 }); const liq = mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.24, 16), lm, { p: [0, 0.13, 0], to: g, cast: false });
  const specks = Array.from({ length: 9 }, (_, i) => { const r = rnd(i * 13 + 5); return sph(0.014 + 0.014 * r(), 0xFFFFFF, { p: [(r() - 0.5) * 0.05, 0.04 + r() * 0.2, 0.035 * (r() - 0.2)], to: g, cast: false }, 8); });
  g.scale.setScalar(s);
  g.userData = { cloudy(k) { lm.color.set(0x35B3A5).lerp(new THREE.Color(0xFFE9A0), clamp(k)); specks.forEach((sp, i) => { const a = clamp(k * 1.6 - i * 0.06); sp.visible = a > 0.02; sp.scale.setScalar(Math.max(0.01, a)); }); }, blood() { lm.color.set(0xC8372F); specks.forEach(sp => { sp.visible = false; }); } };
  g.userData.cloudy(0); return g;
}
export function rack(n = 4, s = 1) {
  const g = new THREE.Group(); const w = 0.14 * n + 0.08;
  box(w, 0.05, 0.16, 0x8A6844, { p: [0, 0.025, 0], to: g }); box(w, 0.025, 0.16, 0xA47C50, { p: [0, 0.2, 0], to: g });
  [-1, 1].forEach(sx => box(0.03, 0.2, 0.16, 0x8A6844, { p: [sx * (w / 2 - 0.015), 0.11, 0], to: g }));
  const tubes = Array.from({ length: n }, (_, i) => { const tb = tube(1); tb.position.set(-w / 2 + 0.11 + i * 0.14, 0.05, 0); g.add(tb); return tb; });
  g.scale.setScalar(s); g.userData = { tubes }; return g;
}
export function suitcase() {
  const g = new THREE.Group(); box(0.62, 0.42, 0.2, 0x8A5A34, { p: [0, 0.21, 0], to: g }); [-0.17, 0.17].forEach(x => box(0.05, 0.44, 0.215, 0x5A3A20, { p: [x, 0.21, 0], to: g }));
  const h = mesh(new THREE.TorusGeometry(0.07, 0.015, 8, 14, Math.PI), toon(0x3A2A1C), { p: [0, 0.42, 0], to: g }); h.castShadow = false; return g;
}

// ---------- the surgery: a lit room, front on. Back wall at z = -2.4 with a window, a door to the left, a cabinet to the right.
export function surgery(scene) {
  const G = new THREE.Group(); scene.add(G);
  const floorT = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#C9A26B'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(120,84,44,0.55)'; g.lineWidth = 3; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, h); g.stroke(); } });
  floorT.wrapS = floorT.wrapT = THREE.RepeatWrapping; floorT.repeat.set(3, 3);
  mesh(new THREE.BoxGeometry(12, 0.2, 12), new THREE.MeshToonMaterial({ map: floorT }), { p: [0, -0.1, 2], to: G, cast: false });
  const wallM = toon(PAPER), wainM = toon(TEAL), trimM = toon(0xFFF8E8);
  const WZ = -2.4, wx0 = -1.05, wx1 = 1.05, wy0 = 1.45, wy1 = 3.35, HT = 4.6;
  [[-6, wx0], [wx1, 6]].forEach(([a, b]) => { box(b - a, HT, 0.2, wallM, { p: [(a + b) / 2, HT / 2, WZ], to: G }); box(b - a, 1.15, 0.04, wainM, { p: [(a + b) / 2, 0.575, WZ + 0.12], to: G, cast: false }); });
  box(wx1 - wx0, wy0, 0.2, wallM, { p: [0, wy0 / 2, WZ], to: G }); box(wx1 - wx0, 1.15, 0.04, wainM, { p: [0, 0.575, WZ + 0.12], to: G, cast: false }); box(wx1 - wx0, HT - wy1, 0.2, wallM, { p: [0, (HT + wy1) / 2, WZ], to: G });
  box(12, 0.08, 0.06, trimM, { p: [0, 1.19, WZ + 0.13], to: G, cast: false });
  // window frame, cross bars, sill
  [[0, wy0, wx1 - wx0 + 0.2, 0.1], [0, wy1, wx1 - wx0 + 0.2, 0.1]].forEach(([x, y, w, h]) => box(w, h, 0.26, trimM, { p: [x, y, WZ], to: G }));
  [wx0, wx1].forEach(x => box(0.1, wy1 - wy0, 0.26, trimM, { p: [x, (wy0 + wy1) / 2, WZ], to: G }));
  box(0.06, wy1 - wy0, 0.1, trimM, { p: [0, (wy0 + wy1) / 2, WZ], to: G }); box(wx1 - wx0, 0.06, 0.1, trimM, { p: [0, 2.5, WZ], to: G });
  box(wx1 - wx0 + 0.4, 0.07, 0.42, trimM, { p: [0, wy0 - 0.02, WZ + 0.16], to: G });
  // the view: sky, fields, a village with a church (a painted backdrop)
  const viewT = canvasTex(512, 512, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#8FC4E0'); gr.addColorStop(0.55, '#D6ECF2'); gr.addColorStop(0.56, '#C8C58A'); gr.addColorStop(1, '#A9B46E'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = '#FFFFFF'; [[90, 90, 46], [140, 100, 34], [380, 140, 40], [420, 130, 30]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); });
    g.fillStyle = '#7C8F5A'; g.beginPath(); g.moveTo(0, 300); g.quadraticCurveTo(160, 250, 300, 292); g.quadraticCurveTo(420, 268, 512, 296); g.lineTo(512, 330); g.lineTo(0, 330); g.fill();
    [[110, 300, 46, 30, '#E9DCC0'], [170, 304, 40, 26, '#D9C7A0'], [330, 302, 44, 28, '#E9DCC0']].forEach(([x, y, bw, bh, c]) => { g.fillStyle = c; g.fillRect(x, y - bh, bw, bh); g.fillStyle = '#9A6A44'; g.beginPath(); g.moveTo(x - 6, y - bh); g.lineTo(x + bw / 2, y - bh - 22); g.lineTo(x + bw + 6, y - bh); g.fill(); });
    g.fillStyle = '#F2EBDA'; g.fillRect(238, 236, 30, 68); g.fillStyle = '#5E6A7A'; g.beginPath(); g.moveTo(232, 236); g.lineTo(253, 190); g.lineTo(274, 236); g.fill();
  });
  const viewM = new THREE.MeshBasicMaterial({ map: viewT }); mesh(new THREE.PlaneGeometry(7, 5.2), viewM, { p: [0, 2.3, WZ - 1.6], to: G, cast: false, recv: false });
  const ledge = box(3, 0.72, 1.0, 0x9AA070, { p: [0, 0.36, WZ - 0.75], to: G });
  // the door, left of the window: closed by day; at night it stands open on a lit room
  const door = new THREE.Group(); G.add(door); box(1.3, 2.7, 0.07, 0x8A6844, { p: [-3.0, 1.35, WZ + 0.12], to: door }); box(1.0, 1.0, 0.03, 0x9C7850, { p: [-3.0, 1.9, WZ + 0.17], to: door, cast: false }); box(1.0, 0.9, 0.03, 0x9C7850, { p: [-3.0, 0.75, WZ + 0.17], to: door, cast: false }); sph(0.06, 0xD9B44A, { p: [-2.5, 1.3, WZ + 0.2], to: door });
  [[-3.72, 1.38, 0.14, 2.86], [-2.28, 1.38, 0.14, 2.86], [-3.0, 2.78, 1.58, 0.14]].forEach(([x, y, w, h]) => box(w, h, 0.1, trimM, { p: [x, y, WZ + 0.12], to: G }));
  const beyond = mesh(new THREE.PlaneGeometry(1.3, 2.7), new THREE.MeshBasicMaterial({ color: 0xFFD9A0 }), { p: [-3.0, 1.35, WZ + 0.11], to: G, cast: false, recv: false }); beyond.visible = false;
  // cabinet with bottles, right of the window
  const cab = new THREE.Group(); G.add(cab); box(1.5, 2.9, 0.5, 0xE9DCC0, { p: [3.0, 1.45, WZ + 0.36], to: cab }); box(1.3, 1.5, 0.04, 0xBFE3E0, { p: [3.0, 2.0, WZ + 0.62], to: cab, cast: false });
  [0, 1, 2].forEach(r => { box(1.3, 0.04, 0.42, 0xD4C4A0, { p: [3.0, 1.38 + r * 0.46, WZ + 0.42], to: cab, cast: false }); for (let i = 0; i < 5; i++) cyl(0.07, 0.07, 0.24, [0x8A5A34, 0x2A7F88, 0xE2504A, 0xFFD23F, 0x3A5A8A][(i + r) % 5], { p: [2.5 + i * 0.25, 1.53 + r * 0.46, WZ + 0.66], to: cab, cast: false }, 10); });
  box(0.5, 0.5, 0.03, 0xFFFFFF, { p: [3.0, 0.75, WZ + 0.63], to: cab, cast: false }); box(0.34, 0.1, 0.035, 0xE2504A, { p: [3.0, 0.75, WZ + 0.64], to: cab, cast: false }); box(0.1, 0.34, 0.035, 0xE2504A, { p: [3.0, 0.75, WZ + 0.64], to: cab, cast: false });
  // a framed chart between the door and the window, a wall clock above the door
  box(0.8, 1.05, 0.05, 0x5A3A20, { p: [-1.75, 2.45, WZ + 0.13], to: G }); box(0.68, 0.93, 0.02, 0xFFF8E8, { p: [-1.75, 2.45, WZ + 0.16], to: G, cast: false });
  [0.3, 0.12, -0.05, -0.2, -0.33].forEach((y, i) => box(0.5 - i * 0.07, 0.07 - i * 0.008, 0.02, 0x1b1b2f, { p: [-1.75, 2.45 + y, WZ + 0.175], to: G, cast: false }));
  // the instrument trolley between the two figures: tray, syringe, rack of tubes
  const tro = new THREE.Group(); G.add(tro); box(0.6, 0.05, 0.5, 0xF7F1E3, { p: [0, 1.17, 0], to: tro }); box(0.54, 0.04, 0.44, 0xE4DAC4, { p: [0, 0.5, 0], to: tro });
  [[-0.27, -0.21], [0.27, -0.21], [-0.27, 0.21], [0.27, 0.21]].forEach(([x, z]) => cyl(0.022, 0.022, 1.17, 0xB8BEC8, { p: [x, 0.585, z], to: tro }, 8));
  box(0.5, 0.025, 0.3, 0xC9CDD6, { p: [0, 1.21, 0.08], to: tro });
  const syr = new THREE.Group(); tro.add(syr); cyl(0.11, 0.13, 0.1, 0x8A6844, { p: [0, 1.27, 0.12], to: syr }, 14); const sy0 = syringe(1.25); sy0.rotation.z = -Math.PI / 2; sy0.position.set(0, 1.67, 0.12); syr.add(sy0);
  const rk = rack(3, 1.0); rk.position.set(0, 1.2, -0.13); tro.add(rk);
  const bag = suitcase(); G.add(bag);
  // night: a lamp
  const lamp = new THREE.Group(); G.add(lamp); cyl(0.09, 0.12, 0.05, 0x8A6844, { p: [0, 0.025, 0], to: lamp }); cyl(0.02, 0.02, 0.3, 0xB8943A, { p: [0, 0.2, 0], to: lamp }); const bulb = mesh(new THREE.SphereGeometry(0.09, 14, 10), new THREE.MeshBasicMaterial({ color: 0xFFE9A8 }), { p: [0, 0.4, 0], to: lamp, cast: false });
  const halo = glow(0xFFC76A, 1.5, { p: [0, 0.4, 0.05], to: lamp, a: 0.6 }); const pl = new THREE.PointLight(0xFFC070, 0, 9, 1.6); pl.position.set(0, 0.5, 0.3); lamp.add(pl); lamp.visible = false;
  return { G, tro, syr, rk, bag, door, beyond, lamp, cab, ledge, WZ,
    night(k) { viewM.color.set(0xFFFFFF).lerp(new THREE.Color(0x24345E), k); wallM.color.set(PAPER).lerp(new THREE.Color(0x8E86A6), k); lamp.visible = k > 0.5; pl.intensity = 9 * k; halo.material.opacity = 0.6 * k; },
    tint(wall, wain) { wallM.color.set(wall); wainM.color.set(wain); } };
}

// ---------- a village cottage seen from the front: plank walls, straw roof, a door and a window; autumn or snow
export function cottage(scene) {
  const G = new THREE.Group(); scene.add(G);
  const groundM = toon(0xB8B27A), roofM = toon(0xC9A85A), pathM = toon(0xCDB98A);
  mesh(new THREE.CircleGeometry(120, 40), groundM, { r: [-Math.PI / 2, 0, 0], to: G, cast: false }); mesh(new THREE.PlaneGeometry(2.4, 30), pathM, { r: [-Math.PI / 2, 0, 0], p: [-1.2, 0.02, 15], to: G, cast: false });
  const wallT = canvasTex(1024, 512, (g, w, h) => {
    g.fillStyle = '#9A7448'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(60,40,22,0.55)'; g.lineWidth = 5; for (let y = 0; y <= h; y += 57) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    g.fillStyle = '#EFE6D0'; g.fillRect(0, h - 62, w, 62);
    g.fillStyle = '#5A3A20'; g.fillRect(250, 150, 210, h - 150); g.fillStyle = '#6E4A2A'; g.fillRect(266, 166, 178, h - 182); g.fillStyle = '#D9B44A'; g.beginPath(); g.arc(424, 350, 11, 0, 7); g.fill();
    g.fillStyle = '#FFF8E8'; g.fillRect(596, 150, 250, 216); g.fillStyle = '#22303E'; g.fillRect(612, 166, 218, 184); g.fillStyle = '#FFF8E8'; g.fillRect(716, 166, 10, 184); g.fillRect(612, 252, 218, 10);
    g.fillStyle = '#2A7F88'; g.fillRect(560, 150, 30, 216); g.fillRect(852, 150, 30, 216);
  });
  box(8, 3.2, 6, new THREE.MeshToonMaterial({ map: wallT }), { p: [0, 1.6, -3], to: G });
  const rs = new THREE.Shape(); rs.moveTo(-4.6, 0); rs.lineTo(0, 2.9); rs.lineTo(4.6, 0); rs.closePath();
  const roof = mesh(new THREE.ExtrudeGeometry(rs, { depth: 6.8, bevelEnabled: false }), roofM, { p: [0, 3.2, -6.4], to: G });
  box(0.7, 1.5, 0.7, 0xB86A4A, { p: [2.2, 5.2, -3], to: G });
  const notice = mesh(new THREE.PlaneGeometry(0.62, 0.8), new THREE.MeshBasicMaterial({ map: canvasTex(256, 330, (g, w, h) => { g.fillStyle = '#FFF8E8'; g.fillRect(0, 0, w, h); g.strokeStyle = '#C8372F'; g.lineWidth = 14; g.strokeRect(10, 10, w - 20, h - 20); g.fillStyle = '#C8372F'; g.font = '900 150px Inter'; g.textAlign = 'center'; g.fillText('!', w / 2, 170); g.font = '900 62px Inter'; g.fillText('TYFUS', w / 2, 270); }) }), { p: [0.17, 1.72, 0.03], to: G, cast: false, recv: false });
  const bench = new THREE.Group(); G.add(bench); box(1.7, 0.1, 0.45, 0x8A6844, { p: [1.75, 0.5, 0.5], to: bench }); [-0.7, 0.7].forEach(x => box(0.1, 0.5, 0.4, 0x6E4A2A, { p: [1.75 + x, 0.25, 0.5], to: bench }));
  const fence = new THREE.Group(); G.add(fence);
  for (let i = 0; i < 9; i++) { box(0.12, 1.0, 0.1, 0x8A6844, { p: [-8.5 + i * 0.9, 0.5, 3.2 + (i % 2) * 0.05], to: fence }); } box(7.8, 0.1, 0.06, 0x8A6844, { p: [-4.9, 0.72, 3.2], to: fence });
  for (let i = 0; i < 6; i++) { box(0.12, 1.0, 0.1, 0x8A6844, { p: [2.9 + i * 0.9, 0.5, 3.2 + (i % 2) * 0.05], to: fence }); } box(5.0, 0.1, 0.06, 0x8A6844, { p: [5.1, 0.72, 3.2], to: fence });
  const crownM = toon(0xC7873A); const tree = new THREE.Group(); G.add(tree); cyl(0.22, 0.3, 3.4, 0x5A3A20, { p: [5.6, 1.7, -1], to: tree }, 8); [[5.6, 4.3, -1, 1.7], [4.7, 3.7, -0.6, 1.1], [6.5, 3.8, -1.3, 1.2]].forEach(([x, y, z, r]) => sph(r, crownM, { p: [x, y, z], to: tree }, 12));
  const farM = toon(0x9FA873); [[-26, -40, 20], [14, -52, 26], [40, -44, 18], [-48, -60, 30]].forEach(([x, z, r]) => mesh(new THREE.SphereGeometry(r, 20, 12), farM, { p: [x, -r * 0.55, z], to: G, cast: false }));
  [[-13, -16], [15, -20], [24, -12]].forEach(([x, z], i) => { box(5, 2.6, 4, [0xA8845A, 0x9A7448, 0xB08C60][i], { p: [x, 1.3, z], to: G }); const c = cone(4.2, 2.4, roofM, { p: [x, 3.8, z], r: [0, Math.PI / 4, 0], to: G }, 4); });
  const smoke = Array.from({ length: 5 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffT, color: 0xE8E8E0, transparent: true, depthWrite: false, opacity: 0.6 })); G.add(s); return s; });
  return { G, notice, bench, tree, smoke, fence,
    season(snow) { groundM.color.set(snow ? 0xE6EEF6 : 0xB8B27A); roofM.color.set(snow ? 0xF4F8FC : 0xC9A85A); pathM.color.set(snow ? 0xCFD9E6 : 0xCDB98A); crownM.color.set(snow ? 0xEAF1F8 : 0xC7873A); farM.color.set(snow ? 0xD4E0EC : 0x9FA873); },
    puff(t) { smoke.forEach((s, i) => { const ph = (t * 0.22 + i / 5) % 1; s.position.set(2.2 + 0.9 * ph * Math.sin(i * 2.1 + t * 0.3), 6.1 + 3.4 * ph, -3); const sz = 0.7 + 1.5 * ph; s.scale.set(sz, sz, 1); s.material.opacity = 0.6 * Math.sin(ph * Math.PI); }); } };
}
export const puffT = canvasTex(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 6, 64, 64, 60); gr.addColorStop(0, 'rgba(255,255,255,0.95)'); gr.addColorStop(0.6, 'rgba(255,255,255,0.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
export function car(c = 0x6E7B68) {          // a boxy staff car, nose to +x
  const g = new THREE.Group(); box(3.4, 0.7, 1.5, c, { p: [0, 0.75, 0], to: g }); box(1.5, 0.62, 1.4, c, { p: [-0.3, 1.4, 0], to: g }); box(1.3, 0.44, 1.42, 0x22303E, { p: [-0.3, 1.42, 0], to: g, cast: false }); box(1.52, 0.08, 1.44, c, { p: [-0.3, 1.74, 0], to: g });
  [[-1.1, 0.78], [1.1, 0.78], [-1.1, -0.78], [1.1, -0.78]].forEach(([x, z]) => cyl(0.38, 0.38, 0.22, 0x1b1b2f, { p: [x, 0.38, z], r: [Math.PI / 2, 0, 0], to: g }, 14));
  [0.5, -0.5].forEach(z => sph(0.13, new THREE.MeshBasicMaterial({ color: 0xFFF2C0 }), { p: [1.72, 0.85, z], to: g, cast: false }, 10)); return g;
}

// ---------- the valley: about a dozen toy villages, a river, roads, woods, a truck and a sign; winter and summer
export const VIL = [[0, 0, 26], [-74, -58, 22], [62, -84, 24], [-118, -150, 22], [14, -168, 24], [112, -196, 22], [-46, -262, 22], [84, -300, 22], [-150, -300, 20], [158, -108, 20], [-158, -36, 20], [36, -372, 20]];
export const vh = (x, z) => 5 * Math.sin(x * 0.021 + 1.2) * Math.cos(z * 0.017) + 3 * Math.sin(z * 0.031 + x * 0.008) + Math.pow(Math.abs(x) / 150, 2.4) * 16 + Math.max(0, (-z - 330) / 30) * 9;
export const ROAD = [[30, 150], [22, 96], [8, 52], [0, 16]];                 // the road in from the south (toward the camera's end position) to the doctor's village
export function valley(scene) {
  const G = new THREE.Group(); scene.add(G);
  const geo = new THREE.PlaneGeometry(760, 760, 110, 110); geo.rotateX(-Math.PI / 2); const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) pos.setY(i, vh(pos.getX(i), pos.getZ(i) - 120)); geo.translate(0, 0, -120); geo.computeVertexNormals();
  const groundM = toon(0xC6D6EC), roofM = toon(0xF8FBFF), treeM = toon(0x9DB4C8), riverM = toon(0x7FB2CC), roadM = toon(0xAFC0D6);
  mesh(geo, groundM, { to: G, cast: false });
  // river: a ribbon winding down the valley
  { const p = [], idx = []; const N = 90; for (let i = 0; i <= N; i++) { const z = 140 - i * 6.2, x = -34 + 22 * Math.sin(z * 0.02) + 10 * Math.sin(z * 0.047 + 1); const y = vh(x, z) + 0.25; p.push(x - 5, y, z, x + 5, y, z); if (i < N) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } } const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); rg.setIndex(idx); rg.computeVertexNormals(); mesh(rg, riverM, { to: G, cast: false }); }
  // roads
  const strip = (pts, w = 3.2) => { for (let i = 0; i < pts.length - 1; i++) { const [x0, z0] = pts[i], [x1, z1] = pts[i + 1], n = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 6); for (let k = 0; k < n; k++) { const xa = lerp(x0, x1, k / n), za = lerp(z0, z1, k / n), xb = lerp(x0, x1, (k + 1) / n), zb = lerp(z0, z1, (k + 1) / n), L = Math.hypot(xb - xa, zb - za); const m = box(w, 0.12, L + 0.6, roadM, { p: [(xa + xb) / 2, (vh(xa, za) + vh(xb, zb)) / 2 + 0.08, (za + zb) / 2], to: G, cast: false }); m.rotation.y = Math.atan2(xb - xa, zb - za); m.rotation.x = -Math.atan2(vh(xb, zb) - vh(xa, za), L); } } };
  strip(ROAD); strip([[0, -16], [14, -150]], 2.6); strip([[-18, -12], [-66, -52]], 2.6); strip([[20, -22], [56, -76]], 2.6); strip([[62, -100], [108, -184]], 2.4); strip([[-78, -70], [-114, -140]], 2.4); strip([[14, -180], [-40, -252]], 2.4);
  // villages
  const wins = [], houseM = [toon(0xE9DCC0), toon(0xD9C7A0), toon(0xC9B48A)];
  VIL.forEach(([vx, vz, vr], vi) => {
    const r = rnd(vi * 97 + 11), n = vi === 0 ? 7 : 5 + Math.floor(r() * 3);
    for (let i = 0; i < n; i++) {
      const a = r() * 6.28, d = (vi === 0 && i === 0) ? 0 : 6 + r() * (vr - 11), x = vx + Math.cos(a) * d, z = vz + Math.sin(a) * d, y = vh(x, z), w = 6.6 + r() * 2.2, big = vi === 0 && i === 0;
      if (big) continue;
      box(w, 4.2, 5.6, houseM[i % 3], { p: [x, y + 2.1, z], to: G }); cone(w * 0.86, 3.6, roofM, { p: [x, y + 5.95, z], r: [0, Math.PI / 4, 0], to: G }, 4);
      const g1 = glow(0xFFB84A, 11, { p: [x + (r() - 0.5) * 2, y + 2.3, z + 3.0], to: G, a: 1 }); wins.push(g1); mesh(new THREE.PlaneGeometry(1.5, 1.5), new THREE.MeshBasicMaterial({ color: 0xFFE0A0 }), { p: [g1.position.x, y + 2.3, z + 2.82], to: G, cast: false, recv: false });
    }
    if (vi % 3 === 1 || vi === 4) { const x = vx + 3, z = vz - 4, y = vh(x, z); box(4, 7, 4, 0xF2EBDA, { p: [x, y + 3.5, z], to: G }); cone(3.2, 5, 0x5E6A7A, { p: [x, y + 9.5, z], r: [0, Math.PI / 4, 0], to: G }, 4); box(5, 4, 9, 0xF2EBDA, { p: [x, y + 2, z - 6], to: G }); }
  });
  for (let i = 0; i < 230; i++) { const r = rnd(i * 31 + 3); const x = (r() - 0.5) * 420, z = 120 - r() * 520; if (VIL.some(([vx, vz, vr]) => Math.hypot(x - vx, z - vz) < vr + 4) || Math.abs(x + 34 - 22 * Math.sin(z * 0.02)) < 12) continue; const s = 0.8 + r() * 0.9, y = vh(x, z); cone(2.4 * s, 7 * s, treeM, { p: [x, y + 3.6 * s, z], to: G }, 7); }
  // the doctor's house at the origin, front to +z: a lit window with the rack of tubes on the sill
  const H = new THREE.Group(); G.add(H); const hy = vh(0, 0); H.position.set(0, hy, 0);
  box(10, 5, 7, 0xE9DCC0, { p: [0, 2.5, 0], to: H }); const rs = new THREE.Shape(); rs.moveTo(-5.7, 0); rs.lineTo(0, 3.6); rs.lineTo(5.7, 0); rs.closePath(); mesh(new THREE.ExtrudeGeometry(rs, { depth: 7.8, bevelEnabled: false }), roofM, { p: [0, 5, -3.9], to: H });
  box(1.6, 2.9, 0.1, 0x6E4A2A, { p: [-2.6, 1.45, 3.52], to: H });
  const winT = canvasTex(256, 256, (g, w, h) => { const gr = g.createRadialGradient(128, 150, 20, 128, 128, 190); gr.addColorStop(0, '#FFF0B8'); gr.addColorStop(1, '#F0A850'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(40,30,30,0.82)'; [[78, 128], [178, 122]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 30, 0, 7); g.fill(); g.beginPath(); g.moveTo(x - 46, 256); g.quadraticCurveTo(x, y + 10, x + 46, 256); g.fill(); }); });
  mesh(new THREE.PlaneGeometry(2.6, 2.3), new THREE.MeshBasicMaterial({ map: winT }), { p: [1.9, 2.75, 3.52], to: H, cast: false, recv: false });
  [[1.9, 3.95, 2.9, 0.16], [1.9, 1.55, 2.9, 0.16]].forEach(([x, y, w, h]) => box(w, h, 0.2, 0xFFF8E8, { p: [x, y, 3.56], to: H })); [0.55, 3.25].forEach(x => box(0.16, 2.4, 0.2, 0xFFF8E8, { p: [x, 2.75, 3.56], to: H })); box(0.1, 2.3, 0.14, 0xFFF8E8, { p: [1.9, 2.75, 3.56], to: H });
  box(3.2, 0.14, 0.7, 0xFFF8E8, { p: [1.9, 1.5, 3.85], to: H });
  const rk = rack(5, 3.4); rk.position.set(1.9, 1.57, 3.92); H.add(rk); const hl = glow(0xFFC76A, 9, { p: [1.9, 2.8, 3.9], to: H, a: 0.55 });
  // truck (nose to -z, toward the village) and the warning sign
  const truck = new THREE.Group(); G.add(truck); box(2.3, 1.9, 2.0, 0x6E7B68, { p: [0, 1.6, -2.2], to: truck }); box(2.1, 0.8, 1.2, 0x22303E, { p: [0, 2.0, -2.9], to: truck, cast: false }); box(2.5, 2.3, 4.2, 0x8A927A, { p: [0, 1.9, 1.0], to: truck }); box(2.3, 0.5, 6.4, 0x4E5848, { p: [0, 0.7, 0], to: truck });
  [[-1.15, -2.2], [1.15, -2.2], [-1.15, 1.6], [1.15, 1.6]].forEach(([x, z]) => cyl(0.6, 0.6, 0.4, 0x1b1b2f, { p: [x, 0.6, z], r: [0, 0, Math.PI / 2], to: truck }, 12));
  const beams = [-0.7, 0.7].map(x => { sph(0.2, new THREE.MeshBasicMaterial({ color: 0xFFF2C0 }), { p: [x, 1.3, -3.25], to: truck, cast: false }, 8); return glow(0xFFE8A0, 7, { p: [x, 1.3, -3.6], to: truck, a: 0.95 }); });
  const cone1 = mesh(new THREE.ConeGeometry(4.2, 16, 16, 1, true), new THREE.MeshBasicMaterial({ color: 0xFFE8A0, transparent: true, opacity: 0.13, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }), { p: [0, 1.0, -11.3], r: [Math.PI / 2, 0, 0], to: truck, cast: false, recv: false });
  const sign = new THREE.Group(); G.add(sign); cyl(0.14, 0.14, 4.4, 0x6E4A2A, { p: [0, 2.2, 0], to: sign }, 8);
  mesh(new THREE.PlaneGeometry(5.4, 2.6), new THREE.MeshBasicMaterial({ map: canvasTex(540, 260, (g, w, h) => { g.fillStyle = '#FFF8E8'; g.fillRect(0, 0, w, h); g.strokeStyle = '#1b1b2f'; g.lineWidth = 12; g.strokeRect(6, 6, w - 12, h - 12); g.fillStyle = '#C8372F'; g.textAlign = 'center'; g.font = '900 92px Inter'; g.fillText('ACHTUNG!', w / 2, 108); g.fillStyle = '#1b1b2f'; g.font = '900 76px Inter'; g.fillText('FLECKFIEBER', w / 2, 208); }), side: THREE.DoubleSide }), { p: [0, 4.2, 0.1], to: sign, cast: false, recv: false });
  return { G, H, rk, truck, sign, wins, hy,
    season(k) {     // 0 winter, 1 summer
      const c = (a, b) => new THREE.Color(a).lerp(new THREE.Color(b), k);
      groundM.color.copy(c(0xC6D6EC, 0x9CBF6E)); roofM.color.copy(c(0xF8FBFF, 0xA8643E)); treeM.color.copy(c(0x9DB4C8, 0x3F7A4C)); riverM.color.copy(c(0x7FB2CC, 0x2A8F9A)); roadM.color.copy(c(0xAFC0D6, 0xD2BE8E));
    } };
}

// ---------- inside the test tube: the test's bacteria (rods), the antibodies (little forks), the clump; beside it the syringe with the same rods
export function macro(scene) {
  const G = new THREE.Group(); scene.add(G);
  const tubeG = new THREE.Group(); G.add(tubeG);
  mesh(new THREE.CylinderGeometry(3.2, 3.2, 13, 40, 1, true), new THREE.MeshToonMaterial({ color: 0xE8FBF8, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide }), { p: [0, 1.5, 0], to: tubeG, cast: false, recv: false });
  mesh(new THREE.SphereGeometry(3.2, 40, 16, 0, 7, Math.PI / 2, Math.PI / 2), new THREE.MeshToonMaterial({ color: 0xE8FBF8, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide }), { p: [0, -5, 0], to: tubeG, cast: false, recv: false });
  mesh(new THREE.TorusGeometry(3.25, 0.16, 10, 48), toon(0xF4FFFC), { p: [0, 8, 0], r: [Math.PI / 2, 0, 0], to: tubeG, cast: false });
  const liqM = new THREE.MeshToonMaterial({ color: 0x2F9AA0, transparent: true, opacity: 0.3, depthWrite: false }); mesh(new THREE.CylinderGeometry(3.0, 3.0, 9.6, 40), liqM, { p: [0, -0.2, 0], to: tubeG, cast: false, recv: false });
  mesh(new THREE.SphereGeometry(3.0, 40, 16, 0, 7, Math.PI / 2, Math.PI / 2), liqM, { p: [0, -5, 0], to: tubeG, cast: false, recv: false });
  const rodM = toon(0xFFF1D6), abM = toon(0xFFD23F);
  const mkRod = (to) => { const g = new THREE.Group(); mesh(new THREE.CapsuleGeometry(0.17, 0.52, 6, 12), rodM, { r: [0, 0, Math.PI / 2], to: g, cast: false }); to.add(g); return g; };
  const N = 44, rods = [];
  for (let i = 0; i < N; i++) { const r = rnd(i * 71 + 9), a = r() * 6.28, d = Math.sqrt(r()) * 2.35, c = r() * 6.28, cu = Math.acos(2 * r() - 1), cr = 0.35 + 0.95 * Math.cbrt(r()); const g = mkRod(tubeG); rods.push({ g, p0: V(Math.cos(a) * d, -4.4 + r() * 8.2, Math.sin(a) * d * 0.8), p1: V(cr * Math.sin(cu) * Math.cos(c) * 1.25, -0.3 + cr * Math.cos(cu), cr * Math.sin(cu) * Math.sin(c) * 0.9), ph: r() * 6.28, sp: 0.4 + r() * 0.5, rot: V(r() * 3, r() * 3, r() * 3), d: r() * 0.35 }); }
  const mkAb = (to) => { const g = new THREE.Group(); cyl(0.045, 0.045, 0.34, abM, { p: [0, -0.17, 0], to: g, cast: false }, 6); [-1, 1].forEach(s => cyl(0.045, 0.045, 0.3, abM, { p: [s * 0.1, 0.11, 0], r: [0, 0, -s * 0.72], to: g, cast: false }, 6)); to.add(g); return g; };
  const M = 34, abs = [];
  for (let i = 0; i < M; i++) { const r = rnd(i * 53 + 21), c = r() * 6.28, cu = Math.acos(2 * r() - 1), cr = 0.5 + 0.9 * Math.cbrt(r()); abs.push({ g: mkAb(tubeG), p0: V((r() - 0.5) * 0.9, 5.2 + r() * 1.5, (r() - 0.5) * 0.6), p1: V(cr * Math.sin(cu) * Math.cos(c) * 1.3, -0.3 + cr * Math.cos(cu), cr * Math.sin(cu) * Math.sin(c) * 0.9 + 0.25), d: r() * 0.5, rot: V(r() * 3, r() * 3, r() * 6) }); }
  const drop = sph(0.55, new THREE.MeshToonMaterial({ color: 0xF2C14E, transparent: true, opacity: 0.9 }), { to: tubeG, cast: false });
  // the syringe beside the tube: a big barrel with the same rods inside
  const sy = new THREE.Group(); G.add(sy); sy.position.set(7.2, 0, 0);
  mesh(new THREE.CylinderGeometry(2.3, 2.3, 9.5, 36, 1, true), new THREE.MeshToonMaterial({ color: 0xE8FBF8, transparent: true, opacity: 0.2, depthWrite: false, side: THREE.DoubleSide }), { p: [0, 0.6, 0], to: sy, cast: false, recv: false });
  mesh(new THREE.CylinderGeometry(2.1, 2.1, 7.4, 36), new THREE.MeshToonMaterial({ color: 0x9FD8C4, transparent: true, opacity: 0.3, depthWrite: false }), { p: [0, 0, 0], to: sy, cast: false, recv: false });
  cyl(2.6, 2.6, 0.3, 0xC9CDD6, { p: [0, 5.4, 0], to: sy }, 30); cyl(0.5, 0.5, 4.2, 0x9AA0AA, { p: [0, 7.2, 0], to: sy }, 14); cyl(2.2, 2.2, 0.3, 0x7A808C, { p: [0, 9.4, 0], to: sy }, 26); cyl(2.15, 2.15, 0.5, 0x5E6470, { p: [0, 3.95, 0], to: sy }, 30);
  cyl(0.8, 0.45, 1.3, 0xC9CDD6, { p: [0, -4.8, 0], to: sy }, 18); cyl(0.09, 0.03, 4.6, 0xE8ECF2, { p: [0, -7.7, 0], to: sy }, 8);
  const srods = []; for (let i = 0; i < 22; i++) { const r = rnd(i * 37 + 4), a = r() * 6.28, d = Math.sqrt(r()) * 1.6; const g = mkRod(sy); srods.push({ g, p0: V(Math.cos(a) * d, -3.2 + r() * 6.4, Math.sin(a) * d * 0.7), ph: r() * 6.28, sp: 0.3 + r() * 0.4, rot: V(r() * 3, r() * 3, r() * 3) }); }
  const forks = Array.from({ length: 12 }, (_, i) => { const r = rnd(i * 29 + 2); const g = mkAb(sy); g.userData = { p: V((r() - 0.5) * 5.4, -6.2 - r() * 4.2, (r() - 0.5) * 1.2 + 0.6), rot: r() * 6.28, d: r() * 0.5 }; g.scale.setScalar(2.1); return g; });
  return { G, tubeG, sy, rods, abs, drop, forks,
    pose(t, kDrop, kAb, kClump) {
      drop.visible = kDrop > 0 && kDrop < 1; drop.position.set(0, lerp(11, 4.4, kDrop * kDrop), 0);
      rods.forEach((o) => { const k = clamp((kClump - o.d) / 0.65), e = k * k * (3 - 2 * k), wob = (1 - 0.8 * e); const p = o.p0.clone().lerp(o.p1, e); o.g.position.set(p.x + 0.28 * wob * Math.sin(t * o.sp + o.ph), p.y + 0.22 * wob * Math.sin(t * o.sp * 0.8 + o.ph * 2), p.z + 0.2 * wob * Math.cos(t * o.sp + o.ph)); o.g.rotation.set(o.rot.x + t * 0.25 * wob, o.rot.y + t * 0.2 * wob, o.rot.z + t * 0.3 * wob); });
      abs.forEach((o) => { const k = clamp((kAb - o.d) / 0.5), e = k * k * (3 - 2 * k); o.g.visible = kAb > o.d * 0.6; const mid = V(o.p1.x * 2.2, 1.6 + o.p1.y * 2.4, o.p1.z * 2.2), a = o.p0.clone().lerp(mid, e), k2 = clamp((kClump - o.d * 0.7) / 0.6), p = a.lerp(o.p1, k2 * k2 * (3 - 2 * k2)); o.g.position.set(p.x + 0.15 * Math.sin(t * 1.1 + o.d * 20), p.y + 0.12 * Math.sin(t * 0.9 + o.d * 31), p.z); o.g.rotation.set(o.rot.x + t * 0.4 * (1 - k2), o.rot.y, o.rot.z + t * 0.5 * (1 - k2)); });
      srods.forEach((o) => { o.g.position.set(o.p0.x + 0.2 * Math.sin(t * o.sp + o.ph), o.p0.y + 0.2 * Math.sin(t * o.sp * 0.7 + o.ph), o.p0.z); o.g.rotation.set(o.rot.x + t * 0.2, o.rot.y + t * 0.15, o.rot.z + t * 0.25); });
    } };
}
