// Odd Postcards episode 17: sets. Hartford at black noon (the State House with the council room on the upper floor, the street, an elm, a hen yard),
// the House of Representatives room, a rain tub at a house corner, the Ontario forest (a stump with a 1780 fire scar, the same forest burning) and a relief map.
// GEOGRAPHY (town): the State House stands at the origin, x -8..8, z -6..6, its front (the council windows) faces +z down the street.
// The street runs along +z and climbs gently past z = 14. A camera looking toward +z puts +x on the screen left.
// All schematic: no plan of the 1780 building or town was read.
import { THREE, clamp, lerp, seg, ease, V, rnd, toon, flat, mesh, box, cyl, sph, cone, glow, canvasTex } from './core.js';

export const gy = (z) => (z > 14 ? Math.min(4, (z - 14) * 0.08) : 0);      // town ground height: the street climbs a low hill away from the State House
export const SUN_DIR = V(0.072, 0.0851, 0.9938).normalize();      // low over the street's far end, seen in the frame-0 window                            // the dull red sun, out beyond the council windows
export const WX = [-5.5, -1.8, 1.8, 5.5], SILL = 4.85, HEAD = 7.45, WHW = 0.68, FLOOR = 4.2;   // council windows

// ---------------------------------------------------------------- textures
const rep = (t, x, y) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(x, y); return t; };
function clapTex(base, seed, lines = 16) {
  return canvasTex(256, 256, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); const r = rnd(seed);
    for (let y = 0; y < h; y += lines) { g.fillStyle = 'rgba(0,0,0,0.30)'; g.fillRect(0, y + lines - 3, w, 3); g.fillStyle = 'rgba(255,255,255,0.07)'; g.fillRect(0, y, w, 2); }
    for (let i = 0; i < 140; i++) { g.fillStyle = `rgba(0,0,0,${0.04 + r() * 0.08})`; g.fillRect(r() * w, Math.floor(r() * 16) * lines + r() * (lines - 4), 20 + r() * 70, 1.5); } });
}
export const CLAP = ['#6E5E4C', '#74402E', '#857356', '#9C9282', '#5E5448'].map((c, i) => rep(clapTex(c, 11 + i), 2, 2));
const SHINGLE = rep(canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#3A2E26'; g.fillRect(0, 0, w, h); const r = rnd(5); for (let y = 0; y < h; y += 20) { g.fillStyle = 'rgba(0,0,0,0.4)'; g.fillRect(0, y + 17, w, 3); for (let x = (y / 20) % 2 * 14; x < w; x += 28) { g.fillStyle = `rgba(0,0,0,${0.15 + r() * 0.2})`; g.fillRect(x, y, 2, 18); } } }), 3, 3);
function winTex(lit, seed) {
  return canvasTex(96, 128, (g, w, h) => { const r = rnd(seed); g.fillStyle = lit ? '#4A3424' : '#B8AE9A'; g.fillRect(0, 0, w, h); const ix = 9, iy = 9, iw = w - 18, ih = h - 18;
    if (lit) { const gr = g.createRadialGradient(w * (0.35 + r() * 0.3), h * 0.66, 3, w * 0.5, h * 0.6, h * 0.75); gr.addColorStop(0, '#FFF0B8'); gr.addColorStop(0.3, '#FFB447'); gr.addColorStop(1, '#7A3412'); g.fillStyle = gr; }
    else { const gr = g.createLinearGradient(0, iy, 0, iy + ih); gr.addColorStop(0, '#4A3020'); gr.addColorStop(1, '#140E0A'); g.fillStyle = gr; }
    g.fillRect(ix, iy, iw, ih); g.fillStyle = lit ? '#2A1A10' : '#8A8070';
    for (let i = 1; i < 3; i++) g.fillRect(ix + iw * i / 3 - 2, iy, 4, ih);
    for (let j = 1; j < 4; j++) g.fillRect(ix, iy + ih * j / 4 - (j === 2 ? 3 : 2), iw, j === 2 ? 6 : 4);
    g.strokeStyle = '#1b1b2f'; g.lineWidth = 4; g.strokeRect(ix, iy, iw, ih); });
}
const WIN_LIT = [winTex(true, 1), winTex(true, 2), winTex(true, 3)], WIN_DARK = winTex(false, 4);
const PLASTER = canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#B9A88A'; g.fillRect(0, 0, w, h); const r = rnd(8); for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(80,60,40,${r() * 0.06})`; g.fillRect(r() * w, r() * h, 3, 3); } });
const WAINS = rep(canvasTex(256, 128, (g, w, h) => { g.fillStyle = '#4E3626'; g.fillRect(0, 0, w, h); g.strokeStyle = '#2A1A10'; g.lineWidth = 6; for (let x = 10; x < w; x += 64) g.strokeRect(x, 18, 50, h - 36); g.strokeStyle = 'rgba(255,220,170,0.12)'; g.lineWidth = 3; for (let x = 10; x < w; x += 64) g.strokeRect(x + 6, 24, 38, h - 48); }), 6, 1);
function wallTex(wainFrac) {      // plaster above a panelled wainscot, a chair rail between
  return canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#B9A88A'; g.fillRect(0, 0, w, h); const r = rnd(9); for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(80,60,40,${r() * 0.06})`; g.fillRect(r() * w, r() * h, 4, 4); }
    const y0 = h * (1 - wainFrac); g.fillStyle = '#4E3626'; g.fillRect(0, y0, w, h - y0); g.strokeStyle = '#2A1A10'; g.lineWidth = 6; for (let x = 8; x < w; x += 64) g.strokeRect(x, y0 + 14, 50, h - y0 - 26);
    g.fillStyle = '#3A281C'; g.fillRect(0, y0 - 8, w, 14); g.fillStyle = '#3A281C'; g.fillRect(0, 0, w, 16); });
}
const BOARDS = rep(canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#5A4030'; g.fillRect(0, 0, w, h); const r = rnd(12); for (let x = 0; x < w; x += 32) { g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(x, 0, 2, h); g.fillStyle = `rgba(255,220,170,${r() * 0.06})`; g.fillRect(x + 3, 0, 28, h); } }), 4, 4);
export const BAIZE = toon('#2E4A34');
const GROUND = rep(canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#4A3A2A'; g.fillRect(0, 0, w, h); const r = rnd(3); for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(${r() > 0.5 ? '20,14,10' : '120,100,70'},${r() * 0.18})`; g.beginPath(); g.arc(r() * w, r() * h, 1 + r() * 4, 0, 7); g.fill(); } }), 30, 30);

// ---------------------------------------------------------------- a tin lantern (glow + light controlled by the film)
export function lantern(parent, p = [0, 0, 0], col = 0xFFB050) {
  const g = new THREE.Group(); g.position.set(...p); parent.add(g);
  cyl(0.08, 0.08, 0.2, toon('#5A5048'), { p: [0, 0.1, 0], to: g }, 10); cone(0.1, 0.1, '#4A4038', { p: [0, 0.25, 0], to: g }, 10);
  const core = sph(0.055, flat('#FFE2A0'), { p: [0, 0.1, 0], to: g, cast: false }, 10);
  const f = glow(col, 0.9, { p: [0, 0.1, 0], to: g, a: 0.9 }); const L = new THREE.PointLight(col, 2.2, 6, 1.6); L.position.set(0, 0.12, 0); g.add(L);
  return { g, f, L, core };
}

// ---------------------------------------------------------------- a clapboard house; front toward the street (f = -1: the front faces -x, the house on the +x side)
export const LITGLOW = [];
export function house(parent, o) {
  const g = new THREE.Group(); g.position.set(o.x, gy(o.z), o.z); parent.add(g);
  const w = o.w ?? 7, d = o.d ?? 6, h = o.h ?? 5.2, f = o.f ?? -1, rh = o.rh ?? 2.6;
  mesh(new THREE.BoxGeometry(d, h + 2, w), toon('#FFFFFF', { map: CLAP[o.col ?? 0] }), { p: [0, h / 2 - 1, 0], to: g });
  const sh = new THREE.Shape(); sh.moveTo(-d / 2 - 0.4, 0); sh.lineTo(d / 2 + 0.4, 0); sh.lineTo(0, rh); sh.closePath();
  mesh(new THREE.ExtrudeGeometry(sh, { depth: w + 0.5, bevelEnabled: false }), toon('#FFFFFF', { map: SHINGLE }), { p: [0, h, -w / 2 - 0.25], to: g });
  box(0.8, 2.4, 0.8, '#5A3A2E', { p: [o.chx ?? 0.6, h + rh - 0.4, o.chz ?? w * 0.22], to: g });
  const rows = h > 4.5 ? [1.5, 3.85] : [1.4], cols = [-w * 0.32, 0, w * 0.32]; let k = 0;
  rows.forEach((y, ri) => cols.forEach((z, ci) => {
    const isDoor = ri === 0 && ci === 1, lit = !isDoor && (o.lit ?? []).includes(k);
    const m = isDoor ? box(1.0, 2.1, 0.06, '#2E2018', { p: [f * (d / 2 + 0.03), 1.05, z], r: [0, Math.PI / 2, 0], to: g, cast: false })
      : mesh(new THREE.PlaneGeometry(0.95, 1.25), lit ? new THREE.MeshBasicMaterial({ map: WIN_LIT[k % 3], fog: false }) : toon('#FFFFFF', { map: WIN_DARK }), { p: [f * (d / 2 + 0.03), y, z], r: [0, f > 0 ? Math.PI / 2 : -Math.PI / 2, 0], to: g, cast: false });
    if (lit) { const s = glow(0xFF9A40, 2.4, { p: [f * (d / 2 + 0.35), y, z], to: g, a: 0.5 }); LITGLOW.push(s); }
    k++;
  }));
  return g;
}

// ---------------------------------------------------------------- the town
export function town(SC) {
  const T = { root: new THREE.Group() }; SC.add(T.root); const R0 = T.root;
  // ground with the slope down the street
  const gg = new THREE.PlaneGeometry(260, 260, 130, 130); gg.rotateX(-Math.PI / 2); const pa = gg.attributes.position;
  for (let i = 0; i < pa.count; i++) pa.setY(i, gy(pa.getZ(i))); gg.computeVertexNormals();
  mesh(gg, toon('#FFFFFF', { map: GROUND }), { to: R0, cast: false });
  // the street's two wheel ruts
  [-1.1, 1.1].forEach(x => { const rg = new THREE.PlaneGeometry(0.5, 120, 1, 60); rg.rotateX(-Math.PI / 2); const p = rg.attributes.position; for (let i = 0; i < p.count; i++) { const z = p.getZ(i) + 68; p.setZ(i, z); p.setY(i, gy(z) + 0.02); } mesh(rg, toon('#2E241A'), { p: [x, 0, 0], to: R0, cast: false }); });
  // houses: the +x side (fronts face -x) and the -x side (fronts face +x)
  T.houses = [
    house(R0, { x: 12, z: 16, w: 7, col: 1, lit: [0, 2, 3, 5] }), house(R0, { x: 12.5, z: 24.5, w: 6.5, col: 0, lit: [0, 4] }),
    house(R0, { x: 12, z: 44.5, w: 7, col: 2, lit: [2, 3] }), house(R0, { x: 12.5, z: 53, w: 7, col: 4, h: 3.2, lit: [0] }), house(R0, { x: 12, z: 62, w: 7.5, col: 1, lit: [2, 4] }), house(R0, { x: 12.5, z: 72, w: 7, col: 3, lit: [0] }),
    house(R0, { x: -12, z: 13.5, w: 7, f: 1, col: 3, lit: [2, 4] }), house(R0, { x: -12.5, z: 22, w: 7, f: 1, col: 0, lit: [0, 3] }), house(R0, { x: -12, z: 31, w: 7.5, f: 1, col: 2, h: 3.2, lit: [2] }),
    house(R0, { x: -12, z: 40, w: 7, f: 1, col: 1, lit: [0, 5] }), house(R0, { x: -12.5, z: 49, w: 7, f: 1, col: 4, lit: [3] }), house(R0, { x: -12, z: 58, w: 7.5, f: 1, col: 0, lit: [0, 2] }), house(R0, { x: -12.5, z: 68, w: 7, f: 1, col: 2, lit: [4] }),
    // a second row behind each side, roofs seen from the window
    house(R0, { x: 22, z: 30, w: 8, col: 0, h: 3.4, lit: [1] }), house(R0, { x: 21, z: 46, w: 8, col: 3, lit: [3] }), house(R0, { x: 23, z: 64, w: 8, col: 2, h: 3.4 }), house(R0, { x: 30, z: 80, w: 8, col: 1, lit: [0] }),
    house(R0, { x: -22, z: 28, w: 8, f: 1, col: 1, h: 3.4 }), house(R0, { x: -22, z: 50, w: 8, f: 1, col: 2, lit: [2] }), house(R0, { x: 4, z: 92, w: 8, f: 1, col: 0, lit: [1] }), house(R0, { x: -8, z: 96, w: 8, f: 1, col: 4, lit: [4] }),
  ];
  // the elm by the street (+x side), a vase of dark branches under a broad crown
  const elm = new THREE.Group(); elm.position.set(9.6, gy(28.2), 28.2); R0.add(elm); T.elm = elm;
  cyl(0.32, 0.5, 4.2, '#2A2018', { p: [0, 2.1, 0], to: elm });
  [[0.5, 0.0, 0.35], [-0.45, 0.2, -0.3], [0.1, 0.5, 0.0], [-0.2, -0.45, 0.3]].forEach(([dx, dz, tw]) => { const b = cyl(0.12, 0.26, 4.4, '#2A2018', { to: elm }); b.position.set(dx * 1.4, 5.6, dz * 1.4); b.rotation.set(dz * 0.9, 0, -dx * 0.9); });
  T.crown = [[0, 9.4, 0, 3.4], [2.2, 8.6, 0.8, 2.6], [-2.1, 8.8, -0.6, 2.7], [0.6, 8.4, 2.3, 2.4], [-0.8, 8.7, -2.3, 2.4], [1.4, 10.4, -1.2, 2.2], [-1.4, 10.2, 1.4, 2.2]].map(([x, y, z, r]) => sph(r, '#262A1A', { p: [x, y, z], to: elm }, 14));
  // the hen yard: a rail fence along the street, a small hen house with an open roost under a lean-to
  const yard = new THREE.Group(); yard.position.set(0, 0, 0); R0.add(yard); T.yard = yard;
  for (let z = 31; z <= 41; z += 1.25) { const y0 = gy(z); box(0.12, 1.3, 0.12, '#3A2C20', { p: [6.2, y0 + 0.65, z], to: yard }); }
  [0.55, 1.1].forEach(h => { for (let z = 31; z < 41; z += 2.5) { const y0 = (gy(z) + gy(z + 2.5)) / 2; const r = box(0.06, 0.08, 2.6, '#4A3826', { p: [6.2, y0 + h, z + 1.25], to: yard }); r.rotation.x = Math.atan2(gy(z) - gy(z + 2.5), 2.5); } });
  const hh = new THREE.Group(); hh.position.set(10.4, gy(36.5), 36.5); yard.add(hh); T.henHouse = hh;
  box(2.4, 1.9, 3.2, toon('#FFFFFF', { map: CLAP[4] }), { p: [0.6, 0.95, 0], to: hh });
  const lean = box(1.6, 0.08, 3.4, '#3A2E26', { p: [-1.1, 1.75, 0], r: [0, 0, 0.32], to: hh });
  [-1.6, 1.6].forEach(z => box(0.1, 1.55, 0.1, '#3A2C20', { p: [-1.75, 0.78, z], to: hh }));
  T.roostBar = cyl(0.05, 0.05, 3.2, '#5A4430', { p: [-1.15, 0.95, 0], r: [Math.PI / 2, 0, 0], to: hh }, 8);
  box(0.06, 0.95, 0.06, '#3A2C20', { p: [-1.15, 0.47, -1.5], to: hh }); box(0.06, 0.95, 0.06, '#3A2C20', { p: [-1.15, 0.47, 1.5], to: hh });
  T.chickens = [];
  // the State House
  T.sh = stateHouse(R0);
  return T;
}

// a chicken: body, tail, head, comb, beak, legs; dark rim by a back-face shell
const RIM = new THREE.MeshBasicMaterial({ color: 0x120c08, side: THREE.BackSide });
export function chicken(parent, o = {}) {
  const g = new THREE.Group(); parent.add(g); const s = o.s ?? 1; g.scale.setScalar(s);
  const bodyC = o.body ?? '#8A5A34';
  const body = sph(0.2, bodyC, { to: g }, 14); body.scale.set(1.0, 0.9, 1.3); body.position.y = 0.32;
  const rim = mesh(body.geometry, RIM, { to: g, cast: false }); rim.scale.set(1.08, 0.98, 1.38); rim.position.y = 0.32;
  const tail = cone(0.13, 0.32, o.tail ?? bodyC, { p: [0, 0.48, -0.26], r: [-0.7, 0, 0], to: g }, 8);
  const head = new THREE.Group(); head.position.set(0, 0.55, 0.2); g.add(head);
  sph(0.085, bodyC, { to: head }, 10); mesh(new THREE.SphereGeometry(0.085, 10, 7), RIM, { to: head, s: 1.15, cast: false });
  box(0.03, o.comb ?? 0.07, 0.1, '#C8302A', { p: [0, 0.09, 0.01], to: head }); cone(0.03, 0.08, '#E0A030', { p: [0, -0.01, 0.1], r: [Math.PI / 2, 0, 0], to: head }, 6);
  box(0.035, 0.06, 0.03, '#C8302A', { p: [0, -0.07, 0.07], to: head });
  [-0.06, 0.06].forEach(x => cyl(0.015, 0.015, 0.2, '#D09030', { p: [x, 0.1, 0], to: g }, 5));
  return { g, head, body, tail };
}

// ---------------------------------------------------------------- the State House (first Hartford State House, c. 1720; schematic)
function stateHouse(R0) {
  const g = new THREE.Group(); R0.add(g); const S = { g };
  const ext = toon('#FFFFFF', { map: rep(clapTex('#A69A84', 41, 14), 5, 2) }), trim = toon('#D9CFBC'), dk = toon('#2A1E16');
  const wallFull = toon('#FFFFFF', { map: wallTex(1.0 / 4.2) }), wains = toon('#FFFFFF', { map: WAINS }), plaster = toon('#FFFFFF', { map: PLASTER });
  // ground floor block, its top is the council room floor
  box(16, FLOOR, 12, ext, { p: [0, FLOOR / 2, 0], to: g });
  mesh(new THREE.PlaneGeometry(15.4, 7.2), toon('#FFFFFF', { map: BOARDS }), { p: [0, FLOOR + 0.005, 2.1], r: [-Math.PI / 2, 0, 0], to: g, cast: false });
  // upper walls
  box(16, 4.2, 0.3, ext, { p: [0, 6.3, -5.85], to: g });
  const side = (sx) => mesh(new THREE.BoxGeometry(0.3, 4.2, 12), sx > 0 ? [ext, wallFull, ext, ext, ext, ext] : [wallFull, ext, ext, ext, ext, ext], { p: [sx * 7.85, 6.3, 0], to: g });
  side(1); side(-1);
  mesh(new THREE.BoxGeometry(15.4, 4.2, 0.2), [dk, dk, dk, dk, wallFull, dk], { p: [0, 6.3, -1.5], to: g });
  // the front wall with four window holes; exterior clapboard on +z, panelling or plaster on -z
  const fw = (x0, x1, y0, y1, inner) => mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, 0.3), [trim, trim, ext, ext, ext, inner], { p: [(x0 + x1) / 2, (y0 + y1) / 2, 5.85], to: g });
  fw(-8, 8, FLOOR, SILL, wains); fw(-8, 8, HEAD, 8.4, plaster);
  const edges = [-8, ...WX.flatMap(x => [x - WHW, x + WHW]), 8];
  for (let i = 0; i < edges.length; i += 2) fw(edges[i], edges[i + 1], SILL, HEAD, plaster);
  box(16, 0.2, 12, plaster, { p: [0, 8.5, 0], to: g });
  // roof: a gable along x, two chimneys
  const sh = new THREE.Shape(); sh.moveTo(-6.6, 0); sh.lineTo(6.6, 0); sh.lineTo(0, 3.8); sh.closePath();
  mesh(new THREE.ExtrudeGeometry(sh, { depth: 16.8, bevelEnabled: false }), toon('#FFFFFF', { map: SHINGLE }), { p: [-8.4, 8.6, 0], r: [0, Math.PI / 2, 0], to: g });
  [-5, 5].forEach(x => box(1.0, 2.6, 1.0, '#5A3A2E', { p: [x, 11.6, -1.5], to: g }));
  box(16.6, 0.25, 12.6, trim, { p: [0, 8.55, 0], to: g, cast: false });      // the cornice
  // window trims, sashes (muntins) and glass
  S.MUNT = toon('#2A1C14'); S.GLASS = new THREE.MeshBasicMaterial({ color: 0x8A5A3A, transparent: true, opacity: 0.1, depthWrite: false, side: THREE.DoubleSide });
  S.win = WX.map(x => {
    const w = new THREE.Group(); w.position.set(x, 0, 5.85); g.add(w);
    box(0.16, HEAD - SILL + 0.3, 0.1, trim, { p: [-WHW - 0.08, (SILL + HEAD) / 2, 0.2], to: w }); box(0.16, HEAD - SILL + 0.3, 0.1, trim, { p: [WHW + 0.08, (SILL + HEAD) / 2, 0.2], to: w });
    box(2 * WHW + 0.5, 0.22, 0.16, trim, { p: [0, HEAD + 0.12, 0.2], to: w }); box(2 * WHW + 0.4, 0.08, 0.3, trim, { p: [0, SILL - 0.02, 0.22], to: w });
    for (let i = 0; i <= 3; i++) box(0.045, HEAD - SILL, 0.05, S.MUNT, { p: [-WHW + i * (2 * WHW / 3), (SILL + HEAD) / 2, 0], to: w, cast: i === 0 || i === 3 });
    for (let j = 0; j <= 6; j++) box(2 * WHW, j === 3 ? 0.08 : 0.045, 0.05, S.MUNT, { p: [0, SILL + j * (HEAD - SILL) / 6, j === 3 ? 0.03 : 0], to: w, cast: false });
    mesh(new THREE.PlaneGeometry(2 * WHW, HEAD - SILL), S.GLASS, { p: [0, (SILL + HEAD) / 2, 0], to: w, cast: false, recv: false });
    box(2 * WHW + 0.3, 0.06, 0.26, '#3A281C', { p: [0, SILL + 0.01, -0.25], to: w });      // the inner sill board
    return w;
  });
  // a wall clock on the pier beside the frame-0 window, reading noon (both hands up at 12); tick marks only, no numerals
  const clk = new THREE.Group(); clk.position.set(0.97, 5.97, 5.665); clk.scale.setScalar(0.78); g.add(clk); S.clock = clk;
  const dialTex = canvasTex(256, 256, (gg) => { gg.fillStyle = '#F6EEDE'; gg.beginPath(); gg.arc(128, 128, 124, 0, 7); gg.fill(); gg.strokeStyle = '#1b1b2f'; gg.lineWidth = 10; gg.stroke();
    for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2, big = i % 5 === 0, q = i % 15 === 0, r0 = q ? 84 : big ? 96 : 108; gg.lineWidth = q ? 13 : big ? 8 : 3; gg.beginPath(); gg.moveTo(128 + Math.sin(a) * r0, 128 - Math.cos(a) * r0); gg.lineTo(128 + Math.sin(a) * 116, 128 - Math.cos(a) * 116); gg.stroke(); }
    gg.fillStyle = '#1b1b2f'; gg.beginPath(); gg.moveTo(116, 134); gg.lineTo(128, 52); gg.lineTo(140, 134); gg.closePath(); gg.fill(); gg.beginPath(); gg.moveTo(122, 136); gg.lineTo(128, 20); gg.lineTo(134, 136); gg.closePath(); gg.fill(); gg.beginPath(); gg.arc(128, 128, 12, 0, 7); gg.fill(); });
  mesh(new THREE.CylinderGeometry(0.245, 0.245, 0.06, 40), toon('#3A2618'), { r: [Math.PI / 2, 0, 0], to: clk });
  S.dial = mesh(new THREE.CircleGeometry(0.205, 48), new THREE.MeshBasicMaterial({ map: dialTex, color: 0xF4E0C4 }), { p: [0, 0, -0.035], r: [0, Math.PI, 0], to: clk, cast: false });
  // ground floor front: windows (dark) and a door
  [-5.5, -1.8, 1.8, 5.5].forEach(x => { if (Math.abs(x) < 2) return; mesh(new THREE.PlaneGeometry(1.2, 1.9), toon('#FFFFFF', { map: WIN_DARK }), { p: [x, 2.0, 6.01], to: g, cast: false }); });
  box(1.5, 2.5, 0.08, '#2E2018', { p: [0, 1.25, 6.02], to: g, cast: false }); box(2.2, 0.3, 0.2, trim, { p: [0, 2.65, 6.05], to: g });
  // the council table: green baize, papers, an inkstand, two candlesticks (unlit, never lit), chairs
  const tb = new THREE.Group(); tb.position.set(0.3, FLOOR, 2.2); g.add(tb); S.table = tb;
  box(4.4, 0.08, 1.4, BAIZE, { p: [0, 0.78, 0], to: tb }); box(4.5, 0.06, 1.5, '#3A2818', { p: [0, 0.73, 0], to: tb });
  [[-2.05, -0.6], [2.05, -0.6], [-2.05, 0.6], [2.05, 0.6]].forEach(([x, z]) => box(0.09, 0.72, 0.09, '#2E2016', { p: [x, 0.36, z], to: tb }));
  const papM = toon('#E8DFC8'); S.papers = [[-1.4, -0.2, 0.2], [-0.4, 0.25, -0.1], [0.7, -0.25, 0.15], [1.6, 0.1, -0.2], [1.75, -0.32, 0.05], [2.0, 0.5, 0.1]].map(([x, z, r]) => box(0.42, 0.012, 0.3, papM, { p: [x, 0.83, z], r: [0, r, 0], to: tb, cast: false }));
  box(0.3, 0.08, 0.18, '#2A2A2E', { p: [0.1, 0.86, 0.0], to: tb }); cyl(0.004, 0.004, 0.3, '#E8E0D0', { p: [0.16, 0.98, 0.02], r: [0, 0, -0.4], to: tb }, 4);
  S.candles = [[-0.6, 0.0], [2.1, -0.6]].map(([x, z]) => { const c = new THREE.Group(); c.position.set(x, 0.82, z); tb.add(c); cyl(0.09, 0.11, 0.03, '#B8902E', { p: [0, 0.015, 0], to: c }, 14); cyl(0.022, 0.035, 0.24, '#B8902E', { p: [0, 0.15, 0], to: c }, 10); cyl(0.05, 0.03, 0.03, '#B8902E', { p: [0, 0.28, 0], to: c }, 12); cyl(0.024, 0.024, 0.2, '#EEE6D2', { p: [0, 0.4, 0], to: c }, 10); cyl(0.003, 0.003, 0.025, '#1A1410', { p: [0, 0.51, 0], to: c }, 4); return c; });
  const chair = (x, z, ry) => { const c = new THREE.Group(); c.position.set(x, FLOOR, z); c.rotation.y = ry; g.add(c); box(0.48, 0.05, 0.46, '#3A2818', { p: [0, 0.46, 0], to: c }); box(0.48, 0.62, 0.05, '#3A2818', { p: [0, 0.8, -0.22], to: c }); [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]].forEach(([a, b]) => box(0.04, 0.46, 0.04, '#2E2016', { p: [a, 0.23, b], to: c })); return c; };
  S.chairs = [chair(-2.45, 2.2, Math.PI / 2), chair(3.05, 2.2, -Math.PI / 2), chair(0.3, 1.15, 0), chair(1.7, 1.15, 0), chair(0.3, 3.25, Math.PI), chair(1.7, 3.25, Math.PI)];
  // the door in the back wall of the council room, a cold fireplace on the -x wall
  const door = new THREE.Group(); door.position.set(-4.4, FLOOR, -1.38); g.add(door); S.door = door;
  box(1.15, 2.35, 0.06, '#3E2A1C', { p: [0, 1.18, 0], to: door }); box(1.4, 0.14, 0.1, '#2A1A10', { p: [0, 2.42, 0.02], to: door }); [-0.64, 0.64].forEach(x => box(0.12, 2.45, 0.1, '#2A1A10', { p: [x, 1.22, 0.02], to: door }));
  [[0, 1.7], [0, 0.65]].forEach(([x, y]) => box(0.8, 0.7, 0.03, '#33231A', { p: [x, y, 0.04], to: door }));
  const fp = new THREE.Group(); fp.position.set(-7.68, FLOOR, 2.4); g.add(fp); box(0.2, 1.3, 1.9, '#5A4A3A', { p: [0, 0.65, 0], to: fp }); box(0.25, 1.0, 1.1, flat('#0A0806'), { p: [0.03, 0.5, 0], to: fp, cast: false }); box(0.35, 0.1, 2.1, '#3A281C', { p: [0.05, 1.33, 0], to: fp });
  return S;
}

// ---------------------------------------------------------------- the House of Representatives room (its own set, far from the town)
export function houseRoom(SC, o = [0, 0, -200]) {
  const g = new THREE.Group(); g.position.set(...o); SC.add(g); const Hs = { g };
  const wall = toon('#FFFFFF', { map: wallTex(1.0 / 4.4) });
  mesh(new THREE.PlaneGeometry(14, 11), toon('#FFFFFF', { map: BOARDS }), { p: [0, 0, 0], r: [-Math.PI / 2, 0, 0], to: g, cast: false });
  box(14, 4.4, 0.2, wall, { p: [0, 2.2, -5.4], to: g }); box(0.2, 4.4, 11, wall, { p: [-7, 2.2, 0], to: g }); box(0.2, 4.4, 11, wall, { p: [7, 2.2, 0], to: g });
  box(14, 0.2, 11, toon('#FFFFFF', { map: PLASTER }), { p: [0, 4.5, 0], to: g });
  // tall windows in the back wall (the dark sky shows as a copper-brown pane), a door in the +x wall
  Hs.panes = [-4.5, -1.5, 1.5, 4.5].map(x => { const w = new THREE.Group(); w.position.set(x, 0, -5.28); g.add(w); const pane = box(1.2, 2.3, 0.03, flat('#3A2416'), { p: [0, 2.35, 0], to: w, cast: false }); for (let i = 0; i <= 3; i++) box(0.04, 2.3, 0.04, '#1E140E', { p: [-0.6 + i * 0.4, 2.35, 0.03], to: w, cast: false }); for (let j = 0; j <= 5; j++) box(1.2, 0.04, 0.04, '#1E140E', { p: [0, 1.2 + j * 0.46, 0.03], to: w, cast: false }); box(1.5, 0.08, 0.22, '#3A281C', { p: [0, 1.18, 0.08], to: w }); return pane; });
  const door = new THREE.Group(); door.position.set(6.88, 0, -1.4); door.rotation.y = -Math.PI / 2; g.add(door); Hs.door = door;
  box(1.2, 2.4, 0.06, flat('#100A06'), { p: [0, 1.2, 0], to: door, cast: false }); [-0.66, 0.66].forEach(x => box(0.12, 2.5, 0.12, '#2A1A10', { p: [x, 1.25, 0.03], to: door })); box(1.45, 0.14, 0.12, '#2A1A10', { p: [0, 2.5, 0.03], to: door });
  // three rows of benches, facing +z (toward the Speaker's table and the camera)
  Hs.rows = [0.2, -1.4, -3.0];
  Hs.rows.forEach((z, i) => { box(9.0, 0.08, 0.5, '#4A3220', { p: [-0.6, 0.48, z], to: g }); box(9.0, 0.6, 0.06, '#3E2A1A', { p: [-0.6, 0.85, z - 0.24], to: g }); [-4.8, -0.6, 3.6].forEach(x => box(0.08, 0.46, 0.42, '#2E2016', { p: [x, 0.23, z], to: g })); });
  box(3.2, 0.9, 1.0, '#3E2A1A', { p: [0, 0.45, 3.6], to: g });      // the Speaker's table, near the camera
  return Hs;
}

// ---------------------------------------------------------------- a house corner with a rain tub (its own set)
export function rainTub(SC, o = [80, 0, 0]) {
  const g = new THREE.Group(); g.position.set(...o); SC.add(g); const Rt = { g };
  mesh(new THREE.PlaneGeometry(30, 30), toon('#FFFFFF', { map: GROUND }), { r: [-Math.PI / 2, 0, 0], to: g, cast: false });
  // the house corner: two clapboard faces meeting at the origin, eaves above
  box(6, 3.4, 0.2, toon('#FFFFFF', { map: CLAP[0] }), { p: [-3, 1.7, -0.1], to: g }); box(0.2, 3.4, 6, toon('#FFFFFF', { map: CLAP[0] }), { p: [0.1, 1.7, -3], to: g });
  box(0.16, 3.4, 0.16, '#5A4A3A', { p: [0.05, 1.7, 0.0], to: g });
  Rt.win = mesh(new THREE.PlaneGeometry(0.95, 1.25), new THREE.MeshBasicMaterial({ map: WIN_LIT[1], fog: false }), { p: [-1.9, 1.6, 0.02], to: g, cast: false }); Rt.winL = new THREE.PointLight(0xFFA050, 3.5, 7, 1.5); Rt.winL.position.set(-1.6, 1.5, 0.9); g.add(Rt.winL); g.add(glow(0xFF9A40, 2.2, { p: [-1.9, 1.6, 0.3], a: 0.5 }));
  box(7, 0.14, 1.0, '#3A2E26', { p: [-3, 3.45, 0.35], to: g }); box(1.0, 0.14, 7, '#3A2E26', { p: [0.45, 3.45, -3], to: g });
  // the tub: staves, two iron hoops, dark water with a scum and black leaf-shaped flakes
  const tub = new THREE.Group(); tub.position.set(0.75, 0, 0.75); g.add(tub); Rt.tub = tub;
  const staveTex = canvasTex(256, 64, (gg, w, h) => { gg.fillStyle = '#6A4E34'; gg.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 16) { gg.fillStyle = 'rgba(0,0,0,0.45)'; gg.fillRect(x, 0, 2, h); gg.fillStyle = 'rgba(255,220,170,0.08)'; gg.fillRect(x + 3, 0, 9, h); } }); rep(staveTex, 2, 1);
  const st = new THREE.CylinderGeometry(0.5, 0.44, 0.9, 32, 1, true); mesh(st, toon('#FFFFFF', { map: staveTex, side: THREE.DoubleSide }), { p: [0, 0.45, 0], to: tub });
  [0.18, 0.72].forEach(y => cyl(0.455 + (y - 0.18) * 0.07, 0.455 + (y - 0.18) * 0.07, 0.05, '#2A2622', { p: [0, y, 0], to: tub }, 32));
  mesh(new THREE.TorusGeometry(0.49, 0.03, 8, 48), toon('#4A3826'), { p: [0, 0.885, 0], r: [Math.PI / 2, 0, 0], to: tub });
  const waterTex = canvasTex(512, 512, (gg, w, h) => { const gr = gg.createRadialGradient(w * 0.4, h * 0.34, 10, w / 2, h / 2, w * 0.62); gr.addColorStop(0, '#3A2A1E'); gr.addColorStop(0.5, '#1E1610'); gr.addColorStop(1, '#0C0907'); gg.fillStyle = gr; gg.fillRect(0, 0, w, h); gg.globalAlpha = 0.18; const sh = gg.createLinearGradient(0, h * 0.2, w, h * 0.5); sh.addColorStop(0, 'rgba(180,90,50,0)'); sh.addColorStop(0.5, 'rgba(180,90,50,1)'); sh.addColorStop(1, 'rgba(180,90,50,0)'); gg.fillStyle = sh; gg.fillRect(0, 0, w, h); gg.globalAlpha = 1; gg.strokeStyle = 'rgba(20,14,10,0.8)'; gg.lineWidth = 10; gg.beginPath(); gg.arc(w / 2, h / 2, w / 2 - 5, 0, 7); gg.stroke(); });
  Rt.water = mesh(new THREE.CircleGeometry(0.47, 40), new THREE.MeshBasicMaterial({ map: waterTex }), { p: [0, 0.84, 0], r: [-Math.PI / 2, 0, 0], to: tub, cast: false });
  Rt.SCUM_A = 2.0;      // canvas angle of the dense crescent of ash (turned to the scar angle by the swirl)
  const scumTex = (dense, seed) => canvasTex(1024, 1024, (gg, w, h) => { const cx = w / 2, cy = h / 2, R = w / 2 - 8, r = rnd(seed);
    if (dense) { gg.save(); gg.beginPath(); for (let i = 0; i <= 40; i++) { const a = Rt.SCUM_A - 0.3 + 0.6 * i / 40, rr = lerp(R * 0.6, R * 0.98, Math.sin(Math.PI * i / 40) ** 0.35); gg.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } gg.lineTo(cx + Math.cos(Rt.SCUM_A) * R * 0.6, cy + Math.sin(Rt.SCUM_A) * R * 0.6); gg.closePath(); gg.fillStyle = 'rgba(4,3,3,0.82)'; gg.fill(); gg.restore();
      for (let i = 0; i < 2600; i++) { const a = Rt.SCUM_A + (r() - 0.5) * 0.7, rr = R * (0.55 + r() * 0.43); gg.fillStyle = `rgba(${r() > 0.8 ? '70,64,58' : '5,4,4'},${0.6 + r() * 0.4})`; gg.fillRect(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, 1.5 + r() * 3.5, 1.5 + r() * 3); } }
    else for (let i = 0; i < 5200; i++) { const a = r() * 7, rr = R * Math.sqrt(r()); gg.fillStyle = `rgba(${r() > 0.7 ? '80,72,64' : '6,5,4'},${0.35 + r() * 0.5})`; gg.fillRect(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, 1 + r() * 3, 1 + r() * 2.5); } });
  Rt.scum = mesh(new THREE.CircleGeometry(0.465, 48), new THREE.MeshBasicMaterial({ map: scumTex(true, 41), transparent: true, depthWrite: false }), { p: [0, 0.843, 0], r: [-Math.PI / 2, 0, 0], to: tub, cast: false });
  Rt.film = mesh(new THREE.CircleGeometry(0.465, 48), new THREE.MeshBasicMaterial({ map: scumTex(false, 42), transparent: true, depthWrite: false }), { p: [0, 0.8435, 0], r: [-Math.PI / 2, 0, 0], to: tub, cast: false });
  const fragTex = canvasTex(64, 64, (gg) => { gg.translate(32, 32); gg.fillStyle = '#0A0807'; gg.beginPath(); gg.arc(0, 0, 22, 0.3, 4.2); gg.arc(3, 3, 13, 4.2, 0.3, true); gg.closePath(); gg.fill(); gg.strokeStyle = 'rgba(120,110,100,0.7)'; gg.lineWidth = 2; gg.stroke(); });
  const r = rnd(77); Rt.leaves = Array.from({ length: 5 }, (_, i) => { const a = r() * 7, d = 0.08 + r() * 0.3, s = 0.03 + r() * 0.018; const m = mesh(new THREE.PlaneGeometry(s, s), new THREE.MeshBasicMaterial({ map: fragTex, transparent: true, alphaTest: 0.1 }), { to: tub, cast: false }); m.rotation.set(-Math.PI / 2, 0, r() * 6); m.userData = { x: Math.cos(a) * d, z: Math.sin(a) * d, rz: m.rotation.z, ph: r() * 6 }; m.position.set(m.userData.x, 0.846, m.userData.z); return m; });
  Rt.ripples = Array.from({ length: 5 }, () => { const m = mesh(new THREE.RingGeometry(0.9, 1.0, 40), new THREE.MeshBasicMaterial({ color: 0xC8A070, transparent: true, opacity: 0, depthWrite: false }), { p: [0, 0.848, 0], r: [-Math.PI / 2, 0, 0], to: tub, cast: false }); return m; });
  return Rt;
}

// ---------------------------------------------------------------- the forest in the Algonquin Highlands (its own scene): a stump with a 1780 fire scar, the same tree in the 1780 fire
export function ringTex() {
  return canvasTex(1024, 1024, (g, w, h) => {
    const cx = w / 2, cy = h / 2, R = 500, r = rnd(17); g.fillStyle = '#3A2A1E'; g.beginPath(); g.arc(cx, cy, R + 8, 0, 7); g.fill();
    g.fillStyle = '#D9B98A'; g.beginPath(); g.arc(cx, cy, R - 26, 0, 7); g.fill();
    const N = 46, wob = (a, k) => 1 + 0.035 * Math.sin(a * 3 + k * 0.3) + 0.02 * Math.sin(a * 7 + k);
    // the scar: a dark wedge from the bark inward on the right side, the later rings curl around its lips
    const SCAR_A = -0.18, SCAR_K = 30;      // ring index of the fire year (counted from the pith), its angle
    for (let k = N; k >= 1; k--) {
      const rk = (R - 30) * k / N; g.beginPath();
      for (let i = 0; i <= 160; i++) { const a = i / 160 * Math.PI * 2; let rr = rk * wob(a, k); if (k > SCAR_K) { const da = Math.atan2(Math.sin(a - SCAR_A), Math.cos(a - SCAR_A)); const open = 0.3 * (1 - (k - SCAR_K) / (N - SCAR_K + 6)); if (Math.abs(da) < open + 0.12) rr *= 1 - 0.07 * Math.exp(-((Math.abs(da) - open) ** 2) / 0.004); } const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr; if (i) g.lineTo(x, y); else g.moveTo(x, y); }
      g.strokeStyle = k % 5 === 0 ? 'rgba(120,70,36,0.85)' : 'rgba(150,96,52,0.55)'; g.lineWidth = k % 5 === 0 ? 4 : 2.5; g.stroke();
    }
    // the dark wedge (charcoal) where the cambium died in 1780
    const r30 = (R - 30) * SCAR_K / N; g.fillStyle = '#16100C'; g.beginPath(); g.moveTo(cx + Math.cos(SCAR_A) * (r30 - 6), cy + Math.sin(SCAR_A) * (r30 - 6));
    for (let i = 0; i <= 30; i++) { const a = SCAR_A - 0.3 + 0.6 * i / 30; const rr = lerp(r30, R - 4, Math.sin(Math.PI * i / 30) ** 0.35); g.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); }
    g.closePath(); g.fill(); g.strokeStyle = '#0A0706'; g.lineWidth = 5; g.stroke();
    g.save(); g.clip(); g.strokeStyle = 'rgba(120,108,96,0.3)'; g.lineWidth = 3; { const rq = rnd(61); for (let k = 0; k < 4; k++) { const a = SCAR_A - 0.18 + 0.36 * k / 3 + (rq() - 0.5) * 0.05; g.beginPath(); let rr = r30 + 20; g.moveTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); while (rr < R - 20) { rr += 16 + rq() * 18; const aa = a + (rq() - 0.5) * 0.06; g.lineTo(cx + Math.cos(aa) * rr, cy + Math.sin(aa) * rr); } g.stroke(); } } g.restore();
    g.strokeStyle = 'rgba(60,40,26,0.35)'; g.lineWidth = 3; for (let i = 0; i < 9; i++) { const a = r() * 7; g.beginPath(); g.moveTo(cx + Math.cos(a) * 30, cy + Math.sin(a) * 30); g.lineTo(cx + Math.cos(a) * (120 + r() * 300), cy + Math.sin(a) * (120 + r() * 300)); g.stroke(); }
    g.fillStyle = '#8A5A34'; g.beginPath(); g.arc(cx, cy, 8, 0, 7); g.fill();
  });
}
export const SCAR = { a: -0.18, rf: 0.8 };      // the scar wedge in the ring face: its angle and its radius fraction (for the label)
export function forest(SCF) {
  const F = { g: new THREE.Group() }; SCF.add(F.g); const g = F.g;
  const floorTex = rep(canvasTex(256, 256, (gg, w, h) => { gg.fillStyle = '#4A3A26'; gg.fillRect(0, 0, w, h); const r = rnd(4); for (let i = 0; i < 900; i++) { gg.strokeStyle = `rgba(${r() > 0.5 ? '150,100,50' : '30,20,10'},${0.2 + r() * 0.3})`; gg.lineWidth = 1.5; const x = r() * w, y = r() * h, a = r() * 7; gg.beginPath(); gg.moveTo(x, y); gg.lineTo(x + Math.cos(a) * 10, y + Math.sin(a) * 10); gg.stroke(); } }), 40, 40);
  mesh(new THREE.PlaneGeometry(400, 400), toon('#FFFFFF', { map: floorTex }), { r: [-Math.PI / 2, 0, 0], to: g, cast: false });
  const bark = rep(canvasTex(128, 256, (gg, w, h) => { gg.fillStyle = '#5A3E2C'; gg.fillRect(0, 0, w, h); const r = rnd(6); for (let i = 0; i < 60; i++) { gg.fillStyle = `rgba(20,12,8,${0.3 + r() * 0.4})`; gg.fillRect(r() * w, r() * h, 3 + r() * 6, 20 + r() * 50); } }), 2, 4);
  const barkM = toon('#FFFFFF', { map: bark });
  // the stump with the ring face (present day), and the whole tree of 1780 that grows back out of it
  F.ringM = new THREE.MeshBasicMaterial({ map: ringTex() });
  F.stump = cyl(0.5, 0.56, 0.6, barkM, { p: [0, 0.3, 0], to: g }, 40);
  F.face = mesh(new THREE.CircleGeometry(0.5, 64), F.ringM, { p: [0, 0.602, 0], r: [-Math.PI / 2, 0, 0], to: g, cast: false });      // canvas angle a lies along world (cos a, 0, sin a)
  F.tree = new THREE.Group(); g.add(F.tree);
  F.trunk = cyl(0.36, 0.5, 20, barkM, { p: [0, 10, 0], to: F.tree }, 20);
  F.crown = [];
  for (let i = 0; i < 6; i++) F.crown.push(cone(2.6 - i * 0.32, 3.2, '#22301E', { p: [0, 12 + i * 1.6, 0], to: F.tree }, 10));
  // other trees: red and white pines
  const r = rnd(21); F.trees = [];
  for (let i = 0; i < 70; i++) { const a = r() * 7, d = 5 + r() * 70, x = Math.cos(a) * d, z = Math.sin(a) * d, h = 14 + r() * 10; const t = new THREE.Group(); t.position.set(x, 0, z); g.add(t); cyl(0.25, 0.4, h, barkM, { p: [0, h / 2, 0], to: t, cast: false }, 8); for (let k = 0; k < 4; k++) cone(2.2 - k * 0.4, 2.8, k % 2 ? '#1E2A1A' : '#243220', { p: [0, h * 0.55 + k * 1.5, 0], to: t, cast: false }, 8); F.trees.push(t); }
  // fire: flame sprites on the ground (a surface fire, as fire scars record), embers; smoke puffs that rise into a column
  const flameTex = canvasTex(128, 128, (gg, w, h) => { const gr = gg.createRadialGradient(64, 112, 4, 64, 84, 90); gr.addColorStop(0, 'rgba(255,236,170,1)'); gr.addColorStop(0.3, 'rgba(255,150,50,0.95)'); gr.addColorStop(0.65, 'rgba(210,70,20,0.65)'); gr.addColorStop(1, 'rgba(110,20,0,0)'); gg.fillStyle = gr; gg.beginPath(); gg.moveTo(8, 126); [[22, 40, 30], [44, 10, 52], [64, 30, 72], [84, 4, 94], [104, 46, 116]].forEach(([x0, ty, x1]) => { gg.quadraticCurveTo(x0 - 4, 80, x0 + 2, ty); gg.quadraticCurveTo(x1 - 2, 80, x1, 100); }); gg.lineTo(120, 126); gg.closePath(); gg.fill(); });
  const r2 = rnd(33); F.flames = [];
  for (let i = 0; i < 150; i++) { const a = r2() * 7, d = (i < 10 ? 0.7 + r2() * 1.2 : 2 + r2() * 45), x = Math.cos(a) * d, z = Math.sin(a) * d; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: flameTex, color: 0xffffff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); const hgt = (i < 10 ? 1.4 : 0.8) + r2() * 1.6; s.scale.set(hgt * 1.3, hgt, 1); s.position.set(x, hgt * 0.45, z); s.userData = { h: hgt, ph: r2() * 7, x, z }; g.add(s); F.flames.push(s); }
  F.crownFire = [];
  F.trees.forEach((t, i) => { if (i % 3) return; const h = t.children[0].geometry.parameters.height; for (let k = 0; k < 2; k++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: flameTex, color: 0xffffff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); const hh = 4 + (i % 5); s.scale.set(hh * 0.5, hh, 1); s.position.set(t.position.x + (k - 0.5) * 1.2, h * 0.62 + k * 2.2, t.position.z); s.userData = { h: hh, ph: i * 1.7 + k, y: h * 0.62 + k * 2.2 }; g.add(s); F.crownFire.push(s); } });
  // the near flames at the stump's scar side (+x, the scar angle)
  F.fireLights = [new THREE.PointLight(0xFF7A2A, 0, 22, 1.4), new THREE.PointLight(0xFF9A40, 0, 30, 1.4)]; F.fireLights[0].position.set(1.6, 1.2, 0.6); F.fireLights[1].position.set(-6, 2, -5); F.fireLights.forEach(l => g.add(l));
  const smokeTex = canvasTex(128, 128, (gg, w, h) => { const r3 = rnd(9); for (let i = 0; i < 26; i++) { const x = 64 + (r3() - 0.5) * 60, y = 64 + (r3() - 0.5) * 60, rr = 20 + r3() * 26; const gr = gg.createRadialGradient(x, y, 2, x, y, rr); gr.addColorStop(0, 'rgba(255,255,255,0.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); gg.fillStyle = gr; gg.fillRect(0, 0, w, h); } });
  F.smokeTex = smokeTex;
  F.fireGlow = glow(0xFF6A20, 150, { p: [14, 10, -30], to: g, a: 0 }); F.fireGlow2 = glow(0xFF8A30, 80, { p: [4, 3, -8], to: g, a: 0 });
  const r5 = rnd(66); F.column = Array.from({ length: 70 }, (_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex, color: 0x22150E, transparent: true, depthWrite: false, opacity: 0, fog: false })); s.userData = { k: i / 70, ph: r5(), sx: (r5() - 0.5) * 2, sz: (r5() - 0.5) * 2 }; g.add(s); return s; });
  const r4 = rnd(55); F.smoke = [];
  for (let i = 0; i < 120; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex, color: 0x5A4030, transparent: true, depthWrite: false, opacity: 0 })); s.userData = { a: r4() * 7, d: r4() * 30, ph: r4(), sp: 0.6 + r4() * 0.6, sz: 8 + r4() * 10 }; g.add(s); F.smoke.push(s); }
  return F;
}

// ---------------------------------------------------------------- the relief map (its own scene): lakes, the Hudson, the Connecticut River, the coast; 1 unit = 5 km
export const MP = (lon, lat) => V((lon + 75.5) * 16.38, 0, -(lat - 42.6) * 22.24);
export const MAPC = { x0: -92, x1: 108, z0: -82, z1: 53 };
const LAKE_ON = [[-79.8, 43.25], [-79.45, 43.6], [-78.9, 43.88], [-78.0, 43.95], [-77.2, 44.05], [-76.6, 44.2], [-76.2, 44.15], [-76.25, 43.6], [-76.6, 43.4], [-77.3, 43.27], [-78.2, 43.35], [-79.0, 43.25]];
const LAKE_ER = [[-82, 42.0], [-80.5, 42.55], [-79.4, 42.85], [-78.9, 42.9], [-79.0, 42.6], [-80.2, 42.1], [-82, 41.5]];
const CHAMPLAIN = [[-73.35, 45.0], [-73.2, 44.6], [-73.3, 44.2], [-73.42, 43.6], [-73.48, 43.62], [-73.42, 44.2], [-73.38, 44.6], [-73.45, 45.0]];
const ST_LAW = [[-76.3, 44.15], [-75.8, 44.45], [-75.2, 44.85], [-74.6, 45.05], [-74.0, 45.25], [-73.4, 45.5], [-72.6, 46.1], [-71.8, 46.6]];
const HUDSON = [[-74.1, 43.95], [-73.8, 43.55], [-73.62, 43.3], [-73.68, 42.95], [-73.75, 42.65], [-73.8, 42.3], [-73.92, 41.95], [-73.95, 41.6], [-73.95, 41.2], [-74.0, 40.95], [-74.02, 40.7]];
const MOHAWK = [[-75.6, 43.25], [-75.0, 43.1], [-74.4, 42.95], [-73.9, 42.82], [-73.7, 42.78]];
const CONN = [[-71.5, 45.1], [-71.6, 44.7], [-72.0, 44.3], [-72.25, 43.9], [-72.4, 43.5], [-72.5, 43.1], [-72.58, 42.75], [-72.62, 42.3], [-72.6, 42.0], [-72.65, 41.76], [-72.55, 41.55], [-72.45, 41.4], [-72.35, 41.28]];
const LAND = [[-82, 40.0], [-82, 47.5], [-68, 47.5], [-68, 44.4], [-69.0, 44.0], [-69.8, 43.75], [-70.25, 43.6], [-70.6, 43.1], [-70.8, 42.75], [-70.95, 42.45], [-71.05, 42.3], [-70.65, 42.1], [-70.5, 41.85], [-70.2, 41.75], [-69.95, 41.85], [-70.0, 42.05], [-70.15, 42.08], [-70.05, 41.67], [-70.6, 41.55], [-71.0, 41.5], [-71.2, 41.55], [-71.4, 41.47], [-71.85, 41.32], [-72.35, 41.27], [-72.9, 41.25], [-73.2, 41.15], [-73.65, 40.98], [-73.8, 40.83], [-74.0, 40.62], [-74.05, 40.45], [-74.0, 40.15], [-74.05, 40.0]];
const LONGI = [[-74.0, 40.58], [-73.6, 40.58], [-73.0, 40.65], [-72.4, 40.8], [-71.88, 41.06], [-72.3, 41.0], [-72.7, 40.95], [-73.2, 40.9], [-73.7, 40.82], [-73.95, 40.7]];
function mountains(lon, lat) {      // a gentle relief: Adirondacks, Green and White Mountains, Catskills, Berkshires, the Algonquin highlands
  const M = [[-74.2, 44.1, 0.9, 3.2], [-72.85, 43.9, 0.55, 2.0], [-72.95, 43.1, 0.5, 1.4], [-71.3, 44.2, 0.55, 2.4], [-74.3, 42.1, 0.45, 1.6], [-73.2, 42.45, 0.4, 1.0], [-78.5, 45.3, 0.9, 1.4], [-77.2, 42.3, 1.2, 0.9], [-75.5, 42.3, 1.0, 1.0]];
  let h = 0.25; M.forEach(([a, b, r, hh]) => { const d2 = ((lon - a) * 0.74) ** 2 + (lat - b) ** 2; h += hh * Math.exp(-d2 / (r * r)); }); return h;
}
export function reliefMap(SCM) {
  const Mp = { g: new THREE.Group() }; SCM.add(Mp.g); const g = Mp.g;
  const { x0, x1, z0, z1 } = MAPC, TW_ = 2048, TH_ = Math.round(2048 * (z1 - z0) / (x1 - x0));
  const toPx = (lon, lat) => { const p = MP(lon, lat); return [(p.x - x0) / (x1 - x0) * TW_, (p.z - z0) / (z1 - z0) * TH_]; };
  const poly = (gg, pts, close = true) => { gg.beginPath(); pts.forEach(([lo, la], i) => { const [x, y] = toPx(lo, la); i ? gg.lineTo(x, y) : gg.moveTo(x, y); }); if (close) gg.closePath(); };
  Mp.tex = canvasTex(TW_, TH_, (gg, w, h) => {
    gg.fillStyle = '#1C5A64'; gg.fillRect(0, 0, w, h);      // the sea, ocean teal
    poly(gg, LAND); gg.fillStyle = '#5A4632'; gg.fill();
    // relief shading
    const img = gg.getImageData(0, 0, w, h), d = img.data;
    for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) { const i = (y * w + x) * 4; if (d[i + 2] > d[i]) continue; const lon = x0 + x / w * (x1 - x0), lat = z0 + y / h * (z1 - z0); const LO = lon / 16.38 - 75.5, LA = 42.6 - lat / 22.24; const hh = mountains(LO, LA), hx = mountains(LO + 0.05, LA) - hh, hy = mountains(LO, LA - 0.05) - hh; const sh = clamp(1 - (hx * 6 + hy * 6), 0.6, 1.25); const tint = clamp(hh / 3, 0, 1); d[i] = d[i] * sh * (1 - 0.18 * tint); d[i + 1] = d[i + 1] * sh * (1 - 0.12 * tint); d[i + 2] = d[i + 2] * sh * (1 - 0.25 * tint); }
    gg.putImageData(img, 0, 0);
    gg.fillStyle = '#3BB4BE'; [LAKE_ON, LAKE_ER, CHAMPLAIN].forEach(p => { poly(gg, p); gg.fill(); });
    poly(gg, LONGI); gg.fillStyle = '#5A4632'; gg.fill();
    gg.lineCap = gg.lineJoin = 'round'; [[ST_LAW, 22], [HUDSON, 16], [MOHAWK, 9], [CONN, 15]].forEach(([p, lw]) => { poly(gg, p, false); gg.strokeStyle = '#123'; gg.lineWidth = lw + 6; gg.stroke(); gg.strokeStyle = '#4CC6CE'; gg.lineWidth = lw; gg.stroke(); });
    gg.strokeStyle = '#BFEFF0'; gg.lineWidth = 5; [LAKE_ON, LAKE_ER, CHAMPLAIN, LONGI].forEach(p => { poly(gg, p); gg.stroke(); }); poly(gg, LAND); gg.stroke();
    { const [fx, fy] = toPx(-78.6, 45.1); const fg = gg.createRadialGradient(fx, fy, 4, fx, fy, 70); fg.addColorStop(0, 'rgba(255,200,90,1)'); fg.addColorStop(0.4, 'rgba(240,110,30,0.9)'); fg.addColorStop(1, 'rgba(160,40,10,0)'); gg.fillStyle = fg; gg.beginPath(); gg.arc(fx, fy, 70, 0, 7); gg.fill(); }
    // paper grain and an old map frame line
    const r = rnd(2); for (let i = 0; i < 4000; i++) { gg.fillStyle = `rgba(60,40,20,${r() * 0.05})`; gg.fillRect(r() * w, r() * h, 2, 2); }
  });
  const geo = new THREE.PlaneGeometry(x1 - x0, z1 - z0, 200, 135); geo.rotateX(-Math.PI / 2); const pa = geo.attributes.position;
  for (let i = 0; i < pa.count; i++) { const x = pa.getX(i) + (x0 + x1) / 2, z = pa.getZ(i) + (z0 + z1) / 2; const lon = x / 16.38 - 75.5, lat = 42.6 - z / 22.24; pa.setY(i, mountains(lon, lat) * 1.2); }
  geo.computeVertexNormals();
  mesh(new THREE.PlaneGeometry(1600, 1600), new THREE.MeshBasicMaterial({ color: 0x3A2E22 }), { p: [0, -0.3, 0], r: [-Math.PI / 2, 0, 0], to: g, cast: false, recv: false });      // the table under the paper map
  Mp.map = mesh(geo, new THREE.MeshBasicMaterial({ map: Mp.tex, color: 0xFFFFFF }), { p: [(x0 + x1) / 2, 0, (z0 + z1) / 2], to: g, cast: false });
  // water surfaces sit at 0.2 (the relief has a base of 0.25 * 1.2)
  Mp.hAt = (lon, lat) => mountains(lon, lat) * 1.2;
  // the smoke river: a broad ribbon from the Algonquin highlands south-east over New England (SCHEMATIC: the path is not recorded)
  const path = [[-78.6, 45.1, 3], [-77.2, 44.55, 9], [-75.6, 43.8, 12], [-74.2, 43.0, 12.5], [-73.3, 42.4, 12], [-72.65, 41.8, 11.5], [-71.6, 41.15, 11], [-70.2, 40.5, 10.5]].map(([lo, la, y]) => { const p = MP(lo, la); p.y = y; return p; });
  Mp.curve = new THREE.CatmullRomCurve3(path, false, 'centripetal');
  const N = 140, ribW = (u) => lerp(7, 34, Math.min(1, u * 3.0)), pos = [], uv = [], idx = [];
  for (let i = 0; i <= N; i++) { const u = i / N, p = Mp.curve.getPointAt(u), tn = Mp.curve.getTangentAt(u), sd = V(-tn.z, 0, tn.x).normalize(), wv = ribW(u); [-1, 1].forEach(s => { pos.push(p.x + sd.x * wv * s / 2, p.y + (s > 0 ? 0.6 : -0.4), p.z + sd.z * wv * s / 2); uv.push(u * 6, s > 0 ? 1 : 0); }); if (i < N) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
  const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); rg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); rg.setIndex(idx); rg.computeVertexNormals();
  Mp.riverTex = canvasTex(512, 128, (gg, w, h) => { const r = rnd(44); for (let i = 0; i < 160; i++) { const x = r() * w, y = h * (0.2 + r() * 0.6), rr = 14 + r() * 40; const gr = gg.createRadialGradient(x, y, 2, x, y, rr); gr.addColorStop(0, `rgba(255,255,255,${0.25 + r() * 0.2})`); gr.addColorStop(1, 'rgba(255,255,255,0)'); gg.fillStyle = gr; gg.fillRect(0, 0, w, h); } const fade = gg.createLinearGradient(0, 0, 0, h); fade.addColorStop(0, 'rgba(0,0,0,1)'); fade.addColorStop(0.3, 'rgba(0,0,0,0)'); fade.addColorStop(0.7, 'rgba(0,0,0,0)'); fade.addColorStop(1, 'rgba(0,0,0,1)'); gg.globalCompositeOperation = 'destination-out'; gg.fillStyle = fade; gg.fillRect(0, 0, w, h); });
  Mp.riverTex.wrapS = THREE.RepeatWrapping;
  Mp.river = mesh(rg, new THREE.MeshBasicMaterial({ map: Mp.riverTex, color: 0x5A3A24, transparent: true, opacity: 0.82, depthWrite: false, side: THREE.DoubleSide }), { to: g, cast: false, recv: false });
  Mp.river2 = mesh(rg, new THREE.MeshBasicMaterial({ map: Mp.riverTex, color: 0x3A2618, transparent: true, opacity: 0.6, depthWrite: false, side: THREE.DoubleSide }), { p: [0, 1.4, 0], to: g, cast: false, recv: false });
  // the shadow of the smoke on the land: a dark band under the river
  const sg = new THREE.BufferGeometry(); const sp = pos.slice(); for (let i = 1; i < sp.length; i += 3) sp[i] = 4.2; sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3)); sg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); sg.setIndex(idx);
  Mp.shadow = mesh(sg, new THREE.MeshBasicMaterial({ color: 0x0A0604, transparent: true, opacity: 0.3, depthWrite: false }), { to: g, cast: false, recv: false });
  // Hartford: a few warm points, the only lights under the smoke
  const hp = MP(-72.68, 41.76); Mp.hartford = hp; Mp.towns = [];
  const r = rnd(8); for (let i = 0; i < 14; i++) { const s = glow(0xFFB050, 1.0 + r() * 0.6, { p: [hp.x + (r() - 0.5) * 1.4, Mp.hAt(-72.68, 41.76) + 0.08, hp.z + (r() - 0.5) * 1.6], to: g, a: 0.95 }); Mp.towns.push(s); }
  // the smoke column at the fire, where the camera comes up out of the forest
  const fp = MP(-78.6, 45.1); Mp.fire = fp; Mp.col = [];
  const smokeTex = canvasTex(128, 128, (gg, w, h) => { const r3 = rnd(19); for (let i = 0; i < 26; i++) { const x = 64 + (r3() - 0.5) * 60, y = 64 + (r3() - 0.5) * 60, rr = 20 + r3() * 26; const gr = gg.createRadialGradient(x, y, 2, x, y, rr); gr.addColorStop(0, 'rgba(255,255,255,0.4)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); gg.fillStyle = gr; gg.fillRect(0, 0, w, h); } });
  for (let i = 0; i < 40; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex, color: 0x2E1E14, transparent: true, depthWrite: false, opacity: 0.92 })); const k = i / 40; s.position.set(fp.x + Math.sin(i * 2.3) * 1.5 + k * 6, 1 + k * 10, fp.z + Math.cos(i * 1.7) * 1.5 + k * 3); s.scale.setScalar(4 + k * 12); s.userData = { k, i }; g.add(s); Mp.col.push(s); }
  Mp.fireGlow = glow(0xFF6A20, 16, { p: [fp.x, 1.2, fp.z], to: g, a: 0.95 }); Mp.hGlow = glow(0xFFA040, 7, { p: [hp.x, 1.0, hp.z], to: g, a: 0.9 });
  return Mp;
}

// ---------------------------------------------------------------- episode 17 repair: a flat map drawn from Natural Earth outlines (public domain, ne_region.json)
// one large plane, equirectangular with x scaled like MP() (cos of about 42.6 degrees); seen steeply from above
export function neMap(SCM, D) {
  const Mp = { g: new THREE.Group() }; SCM.add(Mp.g); const g = Mp.g;
  const [W0, S0, E0, N0] = D.bbox, a0 = MP(W0, N0), a1 = MP(E0, S0), x0 = a0.x, x1 = a1.x, z0 = a0.z, z1 = a1.z;
  const TWp = 4096, THp = Math.round(4096 * (z1 - z0) / (x1 - x0));
  const px = (lon, lat) => { const p = MP(lon, lat); return [(p.x - x0) / (x1 - x0) * TWp, (p.z - z0) / (z1 - z0) * THp]; };
  const path = (gg, pts, close) => { gg.beginPath(); pts.forEach(([lo, la], i) => { const [x, y] = px(lo, la); i ? gg.lineTo(x, y) : gg.moveTo(x, y); }); if (close) gg.closePath(); };
  const main = D.coast.reduce((a, c) => (c.length > a.length ? c : a));
  Mp.tex = canvasTex(TWp, THp, (gg, w, h) => {
    gg.fillStyle = '#4E3A26'; gg.fillRect(0, 0, w, h);      // land: dark warm brown
    const r = rnd(5); for (let i = 0; i < 2600; i++) { const x = r() * w, y = r() * h, rr = 20 + r() * 90; gg.fillStyle = `rgba(${r() > 0.5 ? '90,66,40' : '30,20,12'},${0.05 + r() * 0.06})`; gg.beginPath(); gg.arc(x, y, rr, 0, 7); gg.fill(); }
    path(gg, main.concat([[-60, main[main.length - 1][1]], [-60, 36], [main[0][0], 36]]), true); gg.fillStyle = '#123C46'; gg.fill();      // the sea beyond the coast
    D.coast.forEach(c => { if (c !== main) { path(gg, c, true); gg.fillStyle = '#4E3A26'; gg.fill(); } });      // islands (Long Island and the rest)
    Object.values(D.lakes).forEach(rings => rings.forEach(rg => { path(gg, rg, true); gg.fillStyle = '#2E9CA8'; gg.fill(); }));
    gg.lineJoin = gg.lineCap = 'round';
    Object.values(D.lakes).forEach(rings => rings.forEach(rg => { path(gg, rg, true); gg.strokeStyle = '#CFF4F4'; gg.lineWidth = 7; gg.stroke(); }));
    D.coast.forEach(c => { path(gg, c, c !== main); gg.strokeStyle = '#A8E6EA'; gg.lineWidth = 7; gg.stroke(); });
    Object.values(D.rivers).forEach(ls => ls.forEach(l => { path(gg, l, false); gg.strokeStyle = 'rgba(20,14,10,0.9)'; gg.lineWidth = 17; gg.stroke(); gg.strokeStyle = '#8FE4EA'; gg.lineWidth = 9; gg.stroke(); }));
    const [fx, fy] = px(...D.points['Algonquin Highlands']); const fg = gg.createRadialGradient(fx, fy, 6, fx, fy, 120); fg.addColorStop(0, 'rgba(255,214,110,1)'); fg.addColorStop(0.35, 'rgba(245,120,32,0.95)'); fg.addColorStop(1, 'rgba(170,40,10,0)'); gg.fillStyle = fg; gg.beginPath(); gg.arc(fx, fy, 120, 0, 7); gg.fill();
    const [hx, hy] = px(...D.points.Hartford); const hg = gg.createRadialGradient(hx, hy, 3, hx, hy, 40); hg.addColorStop(0, 'rgba(255,224,150,1)'); hg.addColorStop(1, 'rgba(255,170,60,0)'); gg.fillStyle = hg; gg.beginPath(); gg.arc(hx, hy, 40, 0, 7); gg.fill();
  });
  Mp.tex.anisotropy = 16;
  Mp.plane = mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), new THREE.MeshBasicMaterial({ map: Mp.tex }), { p: [(x0 + x1) / 2, 0, (z0 + z1) / 2], r: [-Math.PI / 2, 0, 0], to: g, cast: false, recv: false });
  Mp.fire = MP(...D.points['Algonquin Highlands']); Mp.hartford = MP(...D.points.Hartford);
  // the smoke river: a translucent brown ribbon from the fire south-east, widening over New York and New England; it grows along its length and its streaks flow
  const route = [[-78.75, 45.05], [-77.7, 44.6], [-76.4, 43.95], [-75.1, 43.35], [-73.9, 42.75], [-72.7, 42.0], [-71.4, 41.4], [-69.8, 40.9]].map(([lo, la]) => { const p = MP(lo, la); p.y = 0.6; return p; });
  Mp.curve = new THREE.CatmullRomCurve3(route, false, 'centripetal');
  const ribbon = (wmax, y, seed, col, op) => {
    const N = 160, pos = [], uv = [], idx = [];
    for (let i = 0; i <= N; i++) { const u = i / N, p = Mp.curve.getPointAt(u), tn = Mp.curve.getTangentAt(u), sd = V(-tn.z, 0, tn.x).normalize(), wv = lerp(5, wmax, Math.pow(u, 0.75)); [-1, 1].forEach(s => { pos.push(p.x + sd.x * wv * s / 2, y, p.z + sd.z * wv * s / 2); uv.push(u * 7, s > 0 ? 1 : 0); }); if (i < N) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx);
    const tex = canvasTex(1024, 256, (gg, w, h) => { const r = rnd(seed); for (let i = 0; i < 220; i++) { const x = r() * w, yy = h * (0.12 + r() * 0.76), len = 80 + r() * 260, th = 6 + r() * 18; const gr = gg.createLinearGradient(x, 0, x + len, 0); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, `rgba(255,255,255,${0.35 + r() * 0.4})`); gr.addColorStop(1, 'rgba(255,255,255,0)'); gg.fillStyle = gr; gg.fillRect(x, yy - th / 2, len, th); gg.fillRect(x - w, yy - th / 2, len, th); } gg.globalCompositeOperation = 'destination-in'; const fd = gg.createLinearGradient(0, 0, 0, h); fd.addColorStop(0, 'rgba(0,0,0,0)'); fd.addColorStop(0.25, 'rgba(0,0,0,1)'); fd.addColorStop(0.75, 'rgba(0,0,0,1)'); fd.addColorStop(1, 'rgba(0,0,0,0)'); gg.fillStyle = fd; gg.fillRect(0, 0, w, h); });
    tex.wrapS = THREE.RepeatWrapping;
    const m = mesh(geo, new THREE.MeshBasicMaterial({ map: tex, color: col, transparent: true, opacity: op, depthWrite: false, side: THREE.DoubleSide }), { to: g, cast: false, recv: false }); m.userData = { N, tex }; return m;
  };
  Mp.smoke = [ribbon(80, 0.8, 44, 0xA07048, 0.78), ribbon(52, 1.2, 45, 0x4A3020, 0.55)];
  // the fire's glow and its dark column, soft smoke puffs over the route, Hartford's warm lights
  Mp.fireGlow = glow(0xFF6A20, 22, { p: [Mp.fire.x, 1.5, Mp.fire.z], to: g, a: 0.95 });
  const smokeTex = canvasTex(128, 128, (gg) => { const r3 = rnd(19); for (let i = 0; i < 26; i++) { const x = 64 + (r3() - 0.5) * 60, y = 64 + (r3() - 0.5) * 60, rr = 20 + r3() * 26; const gr = gg.createRadialGradient(x, y, 2, x, y, rr); gr.addColorStop(0, 'rgba(255,255,255,0.4)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); gg.fillStyle = gr; gg.fillRect(0, 0, 128, 128); } });
  Mp.col = Array.from({ length: 46 }, (_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex, color: 0x24160E, transparent: true, depthWrite: false, opacity: 0.9 })); s.userData = { k: i / 46, sx: Math.sin(i * 2.3), sz: Math.cos(i * 1.7) }; g.add(s); return s; });
  Mp.puffs = Array.from({ length: 10 }, (_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex, color: 0x5A3E28, transparent: true, depthWrite: false, opacity: 0.22 })); s.userData = { u: 0.12 + i * 0.085, y: 14 + (i % 3) * 7, sz: 34 + (i % 4) * 9 }; g.add(s); return s; });
  const r = rnd(8); Mp.towns = Array.from({ length: 10 }, () => glow(0xFFB050, 1.4 + r() * 1.0, { p: [Mp.hartford.x + (r() - 0.5) * 1.6, 0.3, Mp.hartford.z + (r() - 0.5) * 1.8], to: g, a: 0.95 }));
  Mp.hGlow = glow(0xFFA040, 9, { p: [Mp.hartford.x, 0.4, Mp.hartford.z], to: g, a: 0.9 });
  [Mp.fireGlow, Mp.hGlow, ...Mp.towns, ...Mp.col, ...Mp.puffs].forEach(sp => { sp.material.depthTest = false; });      // no hard edge where a sprite meets the plane
  return Mp;
}
