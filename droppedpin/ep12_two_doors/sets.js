// Odd Postcards episode 12, the courthouse with two doors (Leszno Street, Warsaw, 1940 to 1942): sets.
// ONE world. The ghetto is +x (screen right for every camera on the +z side that looks toward -z), the rest of the city is -x.
// The courthouse is one long building from x = CX (the far door, a quiet side street) to x = GX (the ghetto door); its corridor runs along x at z = 0,
// with tall windows in the back wall (z = -CZ). The building is solid boxes: a north block, a block above the corridor, and a SOUTH block that
// hides for the cut-away views (mode(true)): then the corridor lies open toward the camera like a doll's house.
// The ghetto wall (brick, wire on top) runs along the building side of the ghetto street, meets the building's corners, crosses the street north
// of the door (z = WZ) and goes on north. A stair landing for the "minute earlier" shot stands far away at LAND. Schematic: not a model of the real plan.
// No letters anywhere: the notice and the papers carry grey lines.
import { THREE, GM, clamp, lerp, V, rnd, toon, flat, mesh, box, cyl, sph, canvasTex, glow } from './core.js';

export const K = { GX: 10, CX: -18, ZB: 7.5, HB: 13, CZ: 2.6, CH: 5.2, DW: 1.1, DH: 3.6, WT: 0.5, SW: 9, WZ: -12.1, WH: 3.0, TX: 9.75 };
const { GX, CX, ZB, HB, CZ, CH, DW, DH, WT, SW, WZ, WH, TX } = K;
export const LAND = { x: -200, z: -300 };
export const WINX = [8.6, 5.3, 2.0, -1.3, -4.6, -7.9, -11.2, -14.5];

const tm = (tex, o = {}) => new THREE.MeshToonMaterial(Object.assign({ map: tex, gradientMap: GM }, o));
function rep(tex, a, b) { const t = tex.clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(a, b); t.needsUpdate = true; return t; }
function quad(a, b, c, d, mat) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([...a, ...b, ...c, ...a, ...c, ...d]), 3)); g.computeVertexNormals(); const m = new THREE.Mesh(g, mat); m.castShadow = false; m.receiveShadow = false; return m; }

const brickT = canvasTex(256, 256, (g) => {
  const r = rnd(5), bh = 16, bw = 42; g.fillStyle = '#A8472F'; g.fillRect(0, 0, 256, 256);
  for (let j = 0; j * bh < 256; j++) for (let i = -1; i * bw < 256; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '70,20,10' : '255,190,150'},${r() * 0.2})`; g.fillRect(i * bw + (j % 2) * bw / 2, j * bh, bw - 3, bh - 3); }
  g.strokeStyle = 'rgba(236,222,200,0.5)'; g.lineWidth = 2; for (let j = 0; j * bh <= 256; j++) { g.beginPath(); g.moveTo(0, j * bh); g.lineTo(256, j * bh); g.stroke(); }
});
const tileT = canvasTex(256, 256, (g) => {
  g.fillStyle = '#DAD3C1'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#CDC5B2'; g.fillRect(0, 0, 128, 128); g.fillRect(128, 128, 128, 128);
  g.strokeStyle = 'rgba(120,108,86,0.45)'; g.lineWidth = 3; g.strokeRect(0, 0, 128, 128); g.strokeRect(128, 128, 128, 128); g.strokeRect(0, 0, 256, 256);
});
const winT = canvasTex(128, 320, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#FFFFFF'); gr.addColorStop(1, '#D6EAF6'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#3A4658'; g.lineWidth = 5; g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); for (let i = 1; i < 5; i++) { g.moveTo(0, i * h / 5); g.lineTo(w, i * h / 5); } g.stroke(); g.lineWidth = 13; g.strokeRect(0, 0, w, h);
});

// a 1930s court front: pale stone, a plinth, tall narrow windows in rows; no emblem, no inscription
function drawFacade(g, w, h, len, portal) {
  const U = w / len, Y = (y) => h - y * U, r = rnd(Math.round(len * 7));
  g.fillStyle = '#E7E0CF'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '90,80,60' : '255,255,255'},${0.02 + r() * 0.035})`; g.fillRect(r() * w, r() * h, 20 + r() * 90, 6 + r() * 26); }
  g.strokeStyle = 'rgba(110,100,80,0.2)'; g.lineWidth = 1.5; for (let y = 0.65; y < HB; y += 0.65) { g.beginPath(); g.moveTo(0, Y(y)); g.lineTo(w, Y(y)); g.stroke(); }
  g.fillStyle = '#CFC7B3'; g.fillRect(0, Y(0.9), w, 0.9 * U);
  g.fillStyle = '#D5CDB9'; g.fillRect(0, Y(12.4), w, 0.24 * U); g.fillRect(0, Y(5.15), w, 0.18 * U); g.fillRect(0, 0, w, 0.3 * U);
  const win = (x, y0, y1, ww) => {
    const L = (x - ww / 2) * U, T = Y(y1), WW = ww * U, HH = (y1 - y0) * U;
    g.fillStyle = '#C6BDA7'; g.fillRect(L - 0.16 * U, T - 0.14 * U, WW + 0.32 * U, HH + 0.3 * U);
    const gr = g.createLinearGradient(0, T, 0, T + HH); gr.addColorStop(0, '#62788F'); gr.addColorStop(1, '#3B4C62'); g.fillStyle = gr; g.fillRect(L, T, WW, HH);
    g.strokeStyle = '#232B38'; g.lineWidth = 3; g.strokeRect(L, T, WW, HH); g.strokeStyle = '#D9D4C6'; g.lineWidth = 2; g.beginPath(); g.moveTo(L + WW / 2, T); g.lineTo(L + WW / 2, T + HH);
    for (let yy = y0 + 0.8; yy < y1 - 0.2; yy += 0.8) { g.moveTo(L, Y(yy)); g.lineTo(L + WW, Y(yy)); } g.stroke();
  };
  const n = Math.floor(len / 2), m0 = (len - 2 * (n - 1)) / 2;
  if (portal) { g.fillStyle = '#D2C9B4'; g.fillRect((len / 2 - 2.0) * U, Y(4.9), 4.0 * U, 4.9 * U); g.strokeStyle = 'rgba(60,50,40,0.55)'; g.lineWidth = 4; g.strokeRect((len / 2 - 2.0) * U, Y(4.9), 4.0 * U, 4.9 * U + 4); }
  for (let i = 0; i < n; i++) { const x = m0 + 2 * i; if (!(portal && Math.abs(x - len / 2) < 2.3)) win(x, 1.5, 4.3, 1.0); win(x, 5.9, 8.4, 1.0); win(x, 8.9, 11.6, 1.0); }
}
// the cut through the floors above the corridor: slabs, rooms in shade, their windows
function drawSection(g, w, h, len) {
  const U = w / len;
  g.fillStyle = '#CDC4B0'; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(70,60,45,0.2)'; g.lineWidth = 2.5; for (let x = -h; x < w; x += 26) { g.beginPath(); g.moveTo(x, h); g.lineTo(x + h, 0); g.stroke(); }
  g.fillStyle = '#B5AC98'; [0, 3.35, 6.7].forEach(y => g.fillRect(0, h - (y + 0.42) * U, w, 0.42 * U));
  g.strokeStyle = 'rgba(50,42,30,0.75)'; g.lineWidth = 7; g.strokeRect(3, 3, w - 6, h - 6); g.lineWidth = 10; g.beginPath(); g.moveTo(0, h - 5); g.lineTo(w, h - 5); g.stroke();
}
function endPiece(mat, xf, sg, za, zb, y0, y1) {          // a piece of an end front at x = xf, outward normal sg along x
  const w = zb - za, h = y1 - y0, geo = new THREE.PlaneGeometry(w, h), uv = geo.attributes.uv;
  for (let i = 0; i < uv.count; i++) { const z = sg > 0 ? zb - uv.getX(i) * w : za + uv.getX(i) * w; uv.setXY(i, (z + ZB) / (2 * ZB), (y0 + uv.getY(i) * h) / HB); }
  const m = new THREE.Mesh(geo, mat); m.position.set(xf + sg * 0.02, (y0 + y1) / 2, (za + zb) / 2); m.rotation.y = sg * Math.PI / 2; m.receiveShadow = true; return m;
}
function tree(x, z, s, to) { const g = new THREE.Group(); g.position.set(x, -0.12, z); to.add(g); cyl(0.14 * s, 0.2 * s, 2.2 * s, 0x6A4E36, { p: [0, 1.1 * s, 0], to: g }, 8); sph(1.55 * s, 0x7FA862, { p: [0, 3.3 * s, 0], to: g }, 14); sph(1.1 * s, 0x93BA72, { p: [0.7 * s, 4.1 * s, 0.4 * s], to: g }, 12); sph(1.0 * s, 0x6F9A58, { p: [-0.8 * s, 2.9 * s, -0.3 * s], to: g }, 12); return g; }
function pegs(n, seed, fn) {                               // people as small pegs for the views from above
  const bm = new THREE.MeshToonMaterial({ gradientMap: GM }), hm = new THREE.MeshToonMaterial({ gradientMap: GM });
  const body = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.2, 0.32, 1.15, 8), bm, n), head = new THREE.InstancedMesh(new THREE.SphereGeometry(0.25, 10, 8), hm, n);
  const r = rnd(seed), m = new THREE.Matrix4(), c = new THREE.Color(), coats = [0x5A5560, 0x6E6A7A, 0x7A6A58, 0x4E5A6A, 0x8A7A66, 0x5E6652, 0x74505A, 0x3F4656], g = new THREE.Group();
  for (let i = 0; i < n; i++) { const [x, z] = fn(r); m.makeTranslation(x, 0.455, z); body.setMatrixAt(i, m); body.setColorAt(i, c.set(coats[(r() * coats.length) | 0])); m.makeTranslation(x, 1.2, z); head.setMatrixAt(i, m); head.setColorAt(i, c.set([0xF2D6B8, 0xE8C8A8, 0xF6DEC6][(r() * 3) | 0])); }
  body.castShadow = head.castShadow = true; body.frustumCulled = head.frustumCulled = false; g.add(body, head); return g;
}

export function world(scene) {
  const G = {}; ['core', 'near', 'south', 'wall', 'wallS', 'crowd', 'todayG', 'dash', 'inner', 'city'].forEach(k => { G[k] = new THREE.Group(); scene.add(G[k]); });
  const { core, near, south, wall, wallS, crowd, todayG, dash, inner, city } = G;
  const stone = toon(0xE7E0CF), stoneD = toon(0xD3CAB6), cutM = toon(0xBDB4A0), roofM = toon(0xC2BFB5), roofD = toon(0xA3A198), dark = toon(0x3A342C);
  // ---------- ground
  const strip = (x0, x1, z0, z1, c, y = -0.125) => mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), toon(c), { r: [-Math.PI / 2, 0, 0], p: [(x0 + x1) / 2, y, (z0 + z1) / 2], to: scene, cast: false });
  strip(-800, 800, -800, 800, 0xCDC8B8, -0.14);
  strip(GX, GX + SW, -140, 72, 0x9C988E);                      // the ghetto street
  strip(GX + SW, GX + 72, -84, 72, 0xA8A399, -0.13);           // the ground between the ghetto blocks
  strip(CX - 8, CX, -110, 110, 0xDDD7C6);                      // the side street outside the wall
  strip(-140, CX - 8, -4.5, 4.5, 0xDDD7C6);                    // the street to the west
  [[-70, CX - 9.5, 6, 60], [-70, CX - 9.5, -60, -6], [CX + 2, GX - 3, 28, 60]].forEach(([a, b, c, d]) => strip(a, b, c, d, 0xBFCB94, -0.132));
  // ---------- the courthouse
  const L = GX - CX, mx = (GX + CX) / 2;
  mesh(new THREE.BoxGeometry(L, 0.3, 2 * CZ), tm(rep(tileT, L / 2.4, 2 * CZ / 2.4)), { p: [mx, -0.15, 0], to: core, cast: false });
  box(L, 0.3, ZB - CZ, cutM, { p: [mx, -0.16, (ZB + CZ) / 2], to: core, cast: false });                 // the footprint of the rooms that the cut-away removes
  box(L, HB, ZB - CZ, stone, { p: [mx, HB / 2, -(ZB + CZ) / 2], to: core });                              // the north block: its south face is the corridor's back wall
  box(L, HB - CH, 2 * CZ, stone, { p: [mx, (HB + CH) / 2, 0], to: core, cast: false });                   // the floors above the corridor
  const cutFace = new THREE.Mesh(new THREE.PlaneGeometry(L, HB - CH), tm(canvasTex(1120, 312, (g, w, h) => drawSection(g, w, h, L)), { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  cutFace.position.set(mx, (HB + CH) / 2, CZ + 0.02); core.add(cutFace);
  const southCast = [box(L, HB, ZB - CZ, stone, { p: [mx, HB / 2, (ZB + CZ) / 2], to: south })];
  [[GX - WT / 2, 1], [CX + WT / 2, -1]].forEach(([x, sg]) => {                                            // the two end walls with their door openings
    box(WT, CH, CZ - DW, stone, { p: [x, CH / 2, -(CZ + DW) / 2], to: core }); box(WT, CH - DH, 2 * DW, stone, { p: [x, (CH + DH) / 2, 0], to: core }); box(WT, CH, CZ - DW, stone, { p: [x, CH / 2, (CZ + DW) / 2], to: near });
    [-DW, DW].forEach(z => [-WT / 2 + 0.05, WT / 2 - 0.05].forEach(dx => box(0.1, DH, 0.07, dark, { p: [x + dx, DH / 2, z - Math.sign(z) * 0.035], to: z < 0 ? core : near, cast: false })));
    box(WT + 0.04, 0.12, 2 * DW, dark, { p: [x, DH - 0.06, 0], to: core, cast: false });
    box(1.5, 0.14, 3.6, stoneD, { p: [x + sg * (WT / 2 + 0.75), -0.07, 0], to: core });                   // the doorstep
  });
  const fm = (t) => tm(t, { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const mS = fm(canvasTex(1120, 520, (g, w, h) => drawFacade(g, w, h, L, false))), mE = fm(canvasTex(600, 520, (g, w, h) => drawFacade(g, w, h, 2 * ZB, true)));
  const sf = new THREE.Mesh(new THREE.PlaneGeometry(L, HB), mS); sf.position.set(mx, HB / 2, ZB + 0.02); sf.receiveShadow = true; south.add(sf);
  [[GX, 1], [CX, -1]].forEach(([x, sg]) => { core.add(endPiece(mE, x, sg, -ZB, -DW, 0, HB), endPiece(mE, x, sg, -DW, DW, DH, HB)); near.add(endPiece(mE, x, sg, DW, CZ, 0, HB)); south.add(endPiece(mE, x, sg, CZ, ZB, 0, HB)); });
  box(L + 0.6, 0.5, ZB + CZ + 0.3, roofM, { p: [mx, HB + 0.25, (CZ - ZB - 0.3) / 2], to: core }); southCast.push(box(L + 0.6, 0.5, ZB - CZ + 0.3, roofM, { p: [mx, HB + 0.25, (ZB + CZ + 0.3) / 2], to: south }));
  mesh(new THREE.PlaneGeometry(L - 0.8, ZB + CZ - 0.4), roofD, { r: [-Math.PI / 2, 0, 0], p: [mx, HB + 0.51, (CZ - ZB + 0.4) / 2], to: core, cast: false });
  mesh(new THREE.PlaneGeometry(L - 0.8, ZB - CZ - 0.4), roofD, { r: [-Math.PI / 2, 0, 0], p: [mx, HB + 0.51, (ZB + CZ - 0.4) / 2], to: south, cast: false });
  [6, 0, -6, -12].forEach(x => { box(1.45, 2.8, 0.06, dark, { p: [x, 1.4, CZ - 0.02], to: south, cast: false }); box(1.2, 2.6, 0.1, 0x8A6A48, { p: [x, 1.3, CZ - 0.03], to: south, cast: false }); });   // doors in the corridor's south wall
  // corridor: wainscot, tall windows, shafts of daylight across the floor
  box(L - 2 * WT, 0.95, 0.05, stoneD, { p: [mx, 0.475, -CZ + 0.02], to: inner, cast: false });
  const winM = new THREE.MeshBasicMaterial({ map: winT }), addM = (op) => new THREE.MeshBasicMaterial({ color: 0xFFF3CF, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  const patchM = addM(0.4), beamM = addM(0.085);
  const shaft = (xw, zw, to, y0 = 1.1, y1 = 4.4, ww = 1.3) => {
    const w = new THREE.Mesh(new THREE.PlaneGeometry(ww, y1 - y0), winM); w.position.set(xw, (y0 + y1) / 2, zw + 0.03); to.add(w); box(ww + 0.26, 0.1, 0.22, stoneD, { p: [xw, y0 - 0.05, zw + 0.11], to, cast: false });
    const a = [xw - ww / 2, xw + ww / 2], s0 = y0 * 0.275, s1 = y1 * 0.275, z0 = zw + y0 * 0.7, z1 = zw + y1 * 0.7;
    to.add(quad([a[0] - s0, 0.03, z0], [a[1] - s0, 0.03, z0], [a[1] - s1, 0.03, z1], [a[0] - s1, 0.03, z1], patchM));
    a.forEach(x => to.add(quad([x, y1, zw + 0.05], [x, y0, zw + 0.05], [x - s0, 0.03, z0], [x - s1, 0.03, z1], beamM)));
    to.add(quad([a[0], y1, zw + 0.05], [a[1], y1, zw + 0.05], [a[1] - s1, 0.03, z1], [a[0] - s1, 0.03, z1], beamM));
  };
  WINX.forEach(xw => shaft(xw, -CZ, inner));
  mesh(new THREE.PlaneGeometry(L - 2 * WT, CH), new THREE.MeshBasicMaterial({ color: 0xC9C1B0 }), { p: [mx, CH / 2, -CZ + 0.012], to: inner, cast: false, recv: false });
  WINX.slice(1).forEach(xw => { const x = xw + 1.65; box(0.5, CH, 0.16, 0xDAD2C0, { p: [x, CH / 2, -CZ + 0.08], to: inner, cast: false });
    box(0.035, 0.75, 0.035, dark, { p: [x, CH - 0.375, 0], to: inner, cast: false }); cyl(0.2, 0.27, 0.07, dark, { p: [x, CH - 0.76, 0], to: inner, cast: false }, 12); sph(0.25, flat(0xFFF4D0), { p: [x, CH - 0.98, 0], to: inner, cast: false, recv: false }, 14); });
  // the dashed threshold line at the ghetto door (a graphic device, not a real marking)
  for (let i = 0; i < 9; i++) { const z = -0.85 + i * 0.72; box(0.21, 0.03, 0.47, flat(0x1b1b2f), { p: [TX, 0.012, z], to: dash, cast: false, recv: false }); box(0.13, 0.03, 0.39, flat(0xFFD23F), { p: [TX, 0.024, z], to: dash, cast: false, recv: false }); }
  // ---------- the ghetto wall: brick, about 3 m, wire on top
  function wallSeg(x0, z0, x1, z1, to) {
    const along = Math.abs(x1 - x0) > Math.abs(z1 - z0), len = along ? Math.abs(x1 - x0) : Math.abs(z1 - z0), g = new THREE.Group(); g.position.set((x0 + x1) / 2, -0.12, (z0 + z1) / 2); if (!along) g.rotation.y = Math.PI / 2; to.add(g);
    mesh(new THREE.BoxGeometry(len, WH, 0.38), tm(rep(brickT, len / 1.7, WH / 1.7)), { p: [0, WH / 2, 0], to: g }); box(len, 0.1, 0.46, 0x8E3A26, { p: [0, WH + 0.05, 0], to: g, cast: false });
    for (let x = -len / 2 + 0.3; x <= len / 2; x += 2.8) box(0.07, 0.62, 0.07, 0x34363C, { p: [x, WH + 0.4, 0], to: g, cast: false });
    [0.28, 0.45, 0.62].forEach(y => box(len, 0.04, 0.04, 0x34363C, { p: [0, WH + y, 0], to: g, cast: false })); return g;
  }
  const WXL = GX + 0.2;
  wallSeg(WXL, ZB, WXL, 72, wallS);
  wallSeg(WXL, -ZB, WXL, WZ, wall); wallSeg(WXL - 0.19, WZ, GX + SW + 0.19, WZ, wall); wallSeg(GX + SW, WZ, GX + SW, -84, wall);
  wallSeg(WXL, 72, GX + 72, 72, wall); wallSeg(GX + 72, 72, GX + 72, -84, wall); wallSeg(GX + SW, -84, GX + 72, -84, wall);
  const noticeT = canvasTex(256, 352, (g, w, h) => { g.fillStyle = '#F3EBD6'; g.fillRect(0, 0, w, h); g.strokeStyle = '#1b1b2f'; g.lineWidth = 8; g.strokeRect(4, 4, w - 8, h - 8); g.fillStyle = '#5A5A62'; g.fillRect(52, 34, w - 104, 16); g.fillRect(84, 62, w - 168, 9); g.fillStyle = '#8A8A90'; for (let i = 0; i < 12; i++) g.fillRect(30, 98 + i * 19, (i % 4 === 3 ? 0.55 : 1) * (w - 60), 7); g.fillStyle = '#5A5A62'; g.fillRect(150, 322, 76, 8); });
  const notice = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.99), new THREE.MeshBasicMaterial({ map: noticeT, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 })); notice.position.set(GX + 5.2, 1.45, WZ + 0.2); notice.rotation.z = -0.02; wall.add(notice);
  // ---------- the ghetto: dense grey blocks
  const tile = (c) => canvasTex(64, 96, (g) => { g.fillStyle = c; g.fillRect(0, 0, 64, 96); g.fillStyle = 'rgba(0,0,0,0.08)'; g.fillRect(0, 90, 64, 6); g.fillStyle = '#4A5260'; g.fillRect(20, 24, 24, 44); g.strokeStyle = '#D8D2C4'; g.lineWidth = 3; g.strokeRect(20, 24, 24, 44); g.beginPath(); g.moveTo(32, 24); g.lineTo(32, 68); g.stroke(); });
  const greys = ['#B4AFA6', '#A9A49C', '#BDB6A8', '#9F9C96', '#B0A898'].map(tile), creams = ['#E9DCC0', '#E0D2B6', '#EDE5D2', '#DCCBA8'].map(tile);
  const block = (x, z, w, d, h, t, to, roofC) => { mesh(new THREE.BoxGeometry(w, h, d), tm(rep(t, Math.round((w + d) / 2 / 2.3), Math.round(h / 3.1))), { p: [x, h / 2 - 0.12, z], to }); box(w + 0.3, 0.3, d + 0.3, roofC, { p: [x, h + 0.03, z], to, cast: false }); };
  const r = rnd(41), blocks = new THREE.Group(); scene.add(blocks);
  for (let bx = GX + SW + 0.6; bx < GX + 70; bx += 15.2) for (let bz = -82; bz < 52; bz += 19) { const d = 15.2 + r() * 0.8; block(bx + 5.8, bz + d / 2 + 0.5, 11.6, d, 10 + r() * 6, greys[(r() * 5) | 0], blocks, 0x6E6A66); }
  // ---------- the rest of the city: open, low, with trees
  [[-36, -17, 15, 13, 9], [-36, 17, 14, 12, 8], [-58, -19, 18, 14, 10], [-58, 18, 16, 12, 8], [-37, -44, 16, 14, 9], [-36, 42, 14, 14, 8], [-62, -46, 16, 14, 8], [-60, 44, 16, 12, 9], [-10, -30, 22, 13, 10], [14, -34, 9, 14, 9], [-10, 50, 20, 13, 9], [-84, -18, 16, 14, 9], [-84, 18, 16, 14, 8]]
    .forEach(([x, z, w, d, h], i) => block(x, z, w, d, h, creams[i % 4], city, 0xB06A4C));
  [[-24.6, 11], [-24.6, 19], [-24.6, 27], [-24.6, -11], [-24.6, -19], [-24.6, -27], [-29, -6.3], [-35.5, -6.3], [-42, -6.3], [-48.5, -6.3], [-32, 6.5], [-45, 6.5], [-12, 34], [-3, 38], [5, 33], [-47, 30], [-48, -32], [-22, -22], [-4, -18]].forEach(([x, z], i) => tree(x, z, 0.9 + 0.25 * ((i * 7) % 5) / 4, city));
  // ---------- people as pegs (views from above only)
  crowd.add(pegs(170, 7, (q) => { for (;;) { const x = GX + 1.0 + q() * (SW - 1.8), z = WZ + 1.6 + q() * (68 - WZ); if (!(x < GX + 6 && Math.abs(z) < 5.5)) return [x, z]; } }));
  crowd.add(pegs(150, 9, (q) => (q() < 0.5 ? [GX + SW + 12.6 + 15.2 * ((q() * 3) | 0) + q() * 2.4, -80 + q() * 146] : [GX + SW + 1.5 + q() * 58, -82 + 19 * ((q() * 7) | 0) + 16.9 + q() * 1.8])));
  // ---------- today: trees and a modern lamp where the wall stood
  tree(GX + 1.9, -8, 0.85, todayG); tree(GX + 2.5, -17, 1.0, todayG); tree(GX + 6.5, -11, 1.0, todayG); tree(GX + 7, 14, 1.0, todayG); tree(GX + 2.5, 22, 1.0, todayG);
  { const lp = new THREE.Group(); lp.position.set(GX + 0.95, -0.12, -11); todayG.add(lp); cyl(0.07, 0.09, 4.9, 0x59626E, { p: [0, 2.45, 0], to: lp }, 10); box(1.25, 0.08, 0.1, 0x59626E, { p: [0.55, 4.86, 0], to: lp }); box(0.62, 0.1, 0.26, 0x2E343C, { p: [0.95, 4.78, 0], to: lp }); box(0.5, 0.03, 0.2, flat(0xFFF6D8), { p: [0.95, 4.715, 0], to: lp, cast: false }); }
  // ---------- both doors can light up
  const gl = [glow(0xFFD23F, 10, { p: [GX + 0.9, 1.9, 0], to: scene, a: 0 }), glow(0xFFD23F, 10, { p: [CX - 0.9, 1.9, 0], to: scene, a: 0 })];
  const fanM = new THREE.MeshBasicMaterial({ color: 0xFFD23F, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }), leafM = new THREE.MeshBasicMaterial({ color: 0xFFE27A, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide });
  const lits = [quad([GX, -0.1, -DW], [GX, -0.1, DW], [GX + 5.5, -0.1, 2.9], [GX + 5.5, -0.1, -2.9], fanM), quad([CX, -0.1, -DW], [CX, -0.1, DW], [CX - 5.5, -0.1, 2.9], [CX - 5.5, -0.1, -2.9], fanM),
    quad([GX + 0.06, 0, -DW], [GX + 0.06, 0, DW], [GX + 0.06, DH, DW], [GX + 0.06, DH, -DW], leafM), quad([CX - 0.06, 0, -DW], [CX - 0.06, 0, DW], [CX - 0.06, DH, DW], [CX - 0.06, DH, -DW], leafM)];
  lits.forEach(m => { m.visible = false; m.renderOrder = 3; scene.add(m); });
  // ---------- "a minute earlier": the foot of a side staircase on the ground floor (its own corner, far from the building).
  // A flight goes up behind the place where she stands; to the right a window, the side wall and the corner of floor and wall.
  const land = new THREE.Group(); land.position.set(LAND.x, 0, LAND.z); scene.add(land);
  mesh(new THREE.BoxGeometry(10, 0.3, 9), tm(rep(tileT, 10 / 2.4, 9 / 2.4)), { p: [0, -0.15, 1.5], to: land, cast: false });
  box(10, 8, 0.3, stone, { p: [0, 4, -1.75], to: land }); box(0.3, 8, 9, stone, { p: [1.25, 4, 1.5], to: land }); box(10, 0.95, 0.05, stoneD, { p: [0, 0.475, -1.58], to: land, cast: false }); box(0.05, 0.95, 9, stoneD, { p: [1.08, 0.475, 1.5], to: land, cast: false });
  shaft(0.66, -1.6, land, 1.9, 4.9, 0.8);
  for (let i = 0; i < 7; i++) { box(2.3, 0.2 * (i + 1), 0.165, i % 2 ? stoneD : stone, { p: [-0.98, 0.1 * (i + 1), -0.53 - 0.165 * i], to: land }); box(2.3, 0.035, 0.03, dark, { p: [-0.98, 0.2 * (i + 1) - 0.017, -0.445 - 0.165 * i], to: land, cast: false }); }      // the flight, seen from its foot
  box(0.13, 1.15, 0.13, dark, { p: [0.24, 0.575, -0.42], to: land }); box(0.08, 0.08, 1.75, dark, { p: [0.24, 1.72, -1.0], r: [0.88, 0, 0], to: land, cast: false });
  [0, 1, 2, 3].forEach(i => box(0.045, 0.95, 0.045, dark, { p: [0.24, 0.72 + 0.34 * i, -0.72 - 0.28 * i], to: land, cast: false }));
  // (the bunch of catkins on the landing floor is drawn in film.js, inked like the figures)
  // ---------- switches
  const api = { ...G, blocks, notice, cutFace, land, _today: false,
    mode(cut) { south.visible = !cut; near.visible = !cut; cutFace.visible = cut; wallS.visible = !cut && !api._today; },
    today(b) { api._today = b; wall.visible = !b; todayG.visible = b; if (b) wallS.visible = false; },
    southCast(b) { southCast.forEach(m => { m.castShadow = b; }); },
    lit(k) { gl.forEach(s => { s.material.opacity = 0.85 * k; s.visible = k > 0.01; }); fanM.opacity = 0.5 * k; leafM.opacity = 0.95 * k; lits.forEach(m => { m.visible = k > 0.01; }); } };
  api.today(false); api.mode(false); api.lit(0); crowd.visible = false; dash.visible = false; return api;
}
