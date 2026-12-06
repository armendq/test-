// Odd Postcards episode 9: sets for the window on Bernauer Strasse, Berlin 1961.
// A street of five-storey tenements whose fronts stand on the sector border (facade plane z = 0, houses at z < 0, the West sidewalk at z > 0),
// one real window hole with a room behind it, brick panels that close windows row by row, a cut-away card for the cross-section,
// a firemen's net, a cat, smoke, a fire engine. Schematic: the house is generic, not a model of number 29.
import { THREE, GM, toon, mesh, box, cyl, canvasTex, rnd, glowTex } from './core.js';

export const D = { HW: 12, HH: 14.6, F1: 2.55, FH: 3.0, sill: 3.1, wtop: 5.2, ww: 1.7, ledge: 1.4, gtop: 2.5, bays: [-4.8, -2.4, 0, 2.4, 4.8], doorBay: 1, depth: 9 };
export const CLIP = new THREE.Plane(new THREE.Vector3(-1, 0, 0), 1e6);     // keeps x <= constant; the cross-section moves it
export const sillY = (f) => D.F1 + (f - 1) * D.FH + 0.55;

function brickFill(g, x, y, w, h, r) {
  g.fillStyle = '#A0604A'; g.fillRect(x, y, w, h); const bh = 15, bw = 38;
  for (let j = 0; j * bh < h; j++) for (let i = -1; i * bw < w; i++) {
    const bx = x + i * bw + (j % 2) * bw / 2, by = y + j * bh, x0 = Math.max(x, bx), x1 = Math.min(x + w, bx + bw - 3);
    g.fillStyle = `rgba(${r() < 0.5 ? '60,20,10' : '255,200,160'},${r() * 0.18})`; if (x1 > x0) g.fillRect(x0, by, x1 - x0, Math.min(bh - 3, y + h - by));
  }
  g.strokeStyle = 'rgba(232,222,204,0.6)'; g.lineWidth = 2; for (let j = 0; j * bh <= h; j++) { g.beginPath(); g.moveTo(x, y + j * bh); g.lineTo(x + w, y + j * bh); g.stroke(); }
}
const brickTex = canvasTex(256, 256, (g) => brickFill(g, 0, 0, 256, 256, rnd(5))); brickTex.wrapS = brickTex.wrapT = THREE.RepeatWrapping;

function drawFacade(g, w, h, o) {
  const u = w / D.HW, Y = (y) => h - y * u, r = rnd(o.seed ?? 1);
  g.fillStyle = o.tone; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 240; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '0,0,0' : '255,255,255'},${0.02 + r() * 0.035})`; g.fillRect(r() * w, r() * h, 20 + r() * 120, 8 + r() * 40); }
  g.fillStyle = o.base; g.fillRect(0, Y(D.F1), w, D.F1 * u);
  g.strokeStyle = 'rgba(0,0,0,0.2)'; g.lineWidth = 3; for (let y = 0.3; y < D.F1; y += 0.37) { g.beginPath(); g.moveTo(0, Y(y)); g.lineTo(w, Y(y)); g.stroke(); }
  g.fillStyle = o.trim; g.fillRect(0, Y(D.F1) - 0.16 * u, w, 0.16 * u); g.fillRect(0, 0, w, 0.32 * u);
  g.fillStyle = 'rgba(0,0,0,0.1)'; for (let f = 2; f <= 4; f++) g.fillRect(0, Y(D.F1 + (f - 1) * D.FH) - 3, w, 6);
  g.fillStyle = 'rgba(0,0,0,0.16)'; g.fillRect(0, 0, 5, h); g.fillRect(w - 5, 0, 5, h);
  const win = (x, y0, y1, ww, bricked) => {
    const X = (x + D.HW / 2) * u, L = X - ww / 2 * u, T = Y(y1), WW = ww * u, HH = (y1 - y0) * u;
    g.fillStyle = o.trim; g.fillRect(L - 0.14 * u, T - 0.16 * u, WW + 0.28 * u, HH + 0.3 * u);
    if (bricked) brickFill(g, L, T, WW, HH, r);
    else {
      g.fillStyle = '#27303E'; g.fillRect(L, T, WW, HH); g.fillStyle = 'rgba(236,226,200,0.55)'; g.fillRect(L, T, WW * 0.2, HH); g.fillRect(L + WW * 0.8, T, WW * 0.2, HH);
      g.strokeStyle = '#EDE6D4'; g.lineWidth = 7; g.strokeRect(L, T, WW, HH); g.beginPath(); g.moveTo(X, T); g.lineTo(X, T + HH); g.moveTo(L, T + HH * 0.32); g.lineTo(L + WW, T + HH * 0.32); g.stroke();
    }
    g.fillStyle = o.trim; g.fillRect(L - 0.2 * u, Y(y0), WW + 0.4 * u, 0.13 * u);
  };
  D.bays.forEach((x, b) => {
    for (let f = 1; f <= 4; f++) { if (o.hole && f === 1 && b === 2) continue; win(x, sillY(f), sillY(f) + 2.1, 1.5, false); }
    if (b === D.doorBay && o.door !== false) {
      const X = (x + 6) * u, L = X - 0.78 * u, T = Y(2.4); g.fillStyle = o.trim; g.fillRect(L - 0.14 * u, T - 0.16 * u, 1.84 * u, 2.56 * u);
      g.fillStyle = '#4A3A2C'; g.fillRect(L, T, 1.56 * u, 2.4 * u); g.strokeStyle = '#2E241B'; g.lineWidth = 5; g.strokeRect(L, T, 1.56 * u, 2.4 * u); g.beginPath(); g.moveTo(X, T + 0.45 * u); g.lineTo(X, Y(0)); g.moveTo(L, T + 0.45 * u); g.lineTo(L + 1.56 * u, T + 0.45 * u); g.stroke();
      [[-0.39, 0.7], [0.39, 0.7], [-0.39, 1.6], [0.39, 1.6]].forEach(([dx, yy]) => g.strokeRect(X + (dx - 0.26) * u, Y(yy + 0.3), 0.52 * u, 0.6 * u));
    } else win(x, D.ledge, D.gtop, 1.5, !!o.gBrick);
  });
}

// a window that fills with bricks row by row: setK(0..1)
function panel(x, y0, w, h, to, n = 7) {
  const g = new THREE.Group(); g.position.set(x, y0, 0.035); to.add(g); const mat = new THREE.MeshToonMaterial({ map: brickTex, gradientMap: GM, clippingPlanes: [CLIP] }); const rows = [];
  for (let i = 0; i < n; i++) {
    const geo = new THREE.PlaneGeometry(w, h / n); const uv = geo.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getX(k) * w / 1.7, (i + uv.getY(k)) / n * h / 1.7);
    const m = new THREE.Mesh(geo, mat); m.position.y = (i + 0.5) * h / n; m.visible = false; g.add(m); rows.push(m);
  }
  g.setK = (k) => rows.forEach((m, i) => { m.visible = k * n > i + 0.001; }); g.setK(0); return g;
}

export function house(scene, cx, o = {}) {
  const G = new THREE.Group(); G.position.x = cx; scene.add(G);
  const tex = canvasTex(1152, 1402, (c, w, h) => drawFacade(c, w, h, o));
  const mat = new THREE.MeshToonMaterial({ map: tex, gradientMap: GM, clippingPlanes: [CLIP] }), wallM = toon(o.side ?? 0x8E8676, { clippingPlanes: [CLIP] }), roofM = toon(0x4A4440, { clippingPlanes: [CLIP] });
  const piece = (x0, x1, y0, y1, to, dy = 0) => {
    const geo = new THREE.PlaneGeometry(x1 - x0, y1 - y0), uv = geo.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (x0 + (x1 - x0) * uv.getX(i) + 6) / 12, (y0 + (y1 - y0) * uv.getY(i)) / D.HH);
    const m = new THREE.Mesh(geo, mat); m.position.set((x0 + x1) / 2, (y0 + y1) / 2 - dy, 0); m.receiveShadow = true; to.add(m); return m;
  };
  const low = new THREE.Group(), high = new THREE.Group(), body = new THREE.Group(); high.position.y = body.position.y = D.F1; G.add(low, high, body);
  piece(-6, 6, 0, D.F1, low); box(12, D.F1, 0.45, wallM, { p: [0, D.F1 / 2, -0.24], to: low });
  const UH = D.HH - D.F1, a = D.ww / 2;
  if (o.hole) {
    piece(-6, -a, D.F1, D.HH, high, D.F1); piece(a, 6, D.F1, D.HH, high, D.F1); piece(-a, a, D.F1, D.sill, high, D.F1); piece(-a, a, D.wtop, D.HH, high, D.F1);
    box(12, UH, D.depth - 5.25, wallM, { p: [0, UH / 2, -5.25 - (D.depth - 5.25) / 2], to: body });
    box(3.35, UH, 5.2, wallM, { p: [-4.325, UH / 2, -2.65], to: body }); box(3.35, UH, 5.2, wallM, { p: [4.325, UH / 2, -2.65], to: body });
    box(5.3, UH - 3.0, 5.2, wallM, { p: [0, 3.0 + (UH - 3.0) / 2, -2.65], to: body });
  } else { piece(-6, 6, D.F1, D.HH, high, D.F1); box(12, UH, D.depth, wallM, { p: [0, UH / 2, -D.depth / 2 - 0.03], to: body }); }
  box(12.3, 0.5, D.depth + 0.4, roofM, { p: [0, UH + 0.25, -D.depth / 2], to: body });
  const P = { g: [], f1: [] };
  if (o.panels) {
    D.bays.forEach((x, b) => { if (b !== D.doorBay && !o.gBrick) P.g[b] = panel(x, D.ledge, 1.5, D.gtop - D.ledge, low, 5); });
    D.bays.forEach((x, b) => { P.f1[b] = (o.hole && b === 2) ? panel(x, D.sill - D.F1, D.ww, D.wtop - D.sill, high, 8) : panel(x, sillY(1) - D.F1, 1.5, 2.1, high, 7); });
  }
  const H = { G, low, high, body, P, down: 0 };
  H.setDown = (k) => { H.down = k; const s = Math.max(0.0015, 1 - k); high.scale.y = body.scale.y = s; high.visible = body.visible = k < 0.999; };
  return H;
}

// ---------- her first-floor room behind the real window (unlit materials: tone(k) dims them for the view from inside)
export function room(scene) {
  const g = new THREE.Group(); scene.add(g); const M = [];
  const bm = (c, map) => { const m = new THREE.MeshBasicMaterial({ color: c, map: map ?? null }); M.push([m, new THREE.Color(c)]); return m; };
  const x0 = -2.6, x1 = 2.6, z0 = -5.2, z1 = -0.45, y0 = D.F1, y1 = 5.55, a = D.ww / 2;
  const pl = (w, h, mat, p, r = [0, 0, 0]) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(...p); m.rotation.set(...r); g.add(m); return m; };
  const paper = canvasTex(256, 256, (c) => { c.fillStyle = '#C9B48E'; c.fillRect(0, 0, 256, 256); c.fillStyle = '#B79F78'; for (let i = 0; i < 8; i++) c.fillRect(i * 32 + 4, 0, 10, 256); c.fillStyle = '#7A5C40'; c.fillRect(0, 196, 256, 60); c.fillStyle = '#5E452E'; c.fillRect(0, 190, 256, 8); });
  const boards = canvasTex(256, 256, (c) => { c.fillStyle = '#8A6844'; c.fillRect(0, 0, 256, 256); c.strokeStyle = '#5E452E'; c.lineWidth = 3; for (let i = 0; i <= 8; i++) { c.beginPath(); c.moveTo(i * 32, 0); c.lineTo(i * 32, 256); c.stroke(); } });
  const wm = bm(0xffffff, paper), fm = bm(0xffffff, boards), cm = bm(0xCFC6B4);
  pl(5.2, 4.75, fm, [0, y0 + 0.002, (z0 + z1) / 2], [-Math.PI / 2, 0, 0]); pl(5.2, 4.75, cm, [0, y1, (z0 + z1) / 2], [Math.PI / 2, 0, 0]);
  pl(5.2, 3.0, wm, [0, (y0 + y1) / 2, z0]); pl(4.75, 3.0, wm, [x0, (y0 + y1) / 2, (z0 + z1) / 2], [0, Math.PI / 2, 0]); pl(4.75, 3.0, wm, [x1, (y0 + y1) / 2, (z0 + z1) / 2], [0, -Math.PI / 2, 0]);
  // the inner face of the street wall around the window, and the reveals of the hole
  const R = [0, Math.PI, 0];
  pl(x1 - a, 3.0, wm, [(x1 + a) / 2, (y0 + y1) / 2, z1], R); pl(x1 - a, 3.0, wm, [-(x1 + a) / 2, (y0 + y1) / 2, z1], R); pl(2 * a, D.sill - y0, wm, [0, (y0 + D.sill) / 2, z1], R); pl(2 * a, y1 - D.wtop, wm, [0, (y1 + D.wtop) / 2, z1], R);
  const rv = bm(0xE4DCC8); pl(0.46, D.wtop - D.sill, rv, [-a, (D.sill + D.wtop) / 2, -0.225], [0, Math.PI / 2, 0]); pl(0.46, D.wtop - D.sill, rv, [a, (D.sill + D.wtop) / 2, -0.225], [0, -Math.PI / 2, 0]); pl(2 * a, 0.46, rv, [0, D.wtop, -0.225], [Math.PI / 2, 0, 0]);
  // doorway in the back wall and a door that bursts open into the room
  pl(1.14, 2.25, bm(0x1A1612), [-1.2, y0 + 1.125, z0 + 0.01]);
  const door = new THREE.Group(); door.position.set(-1.77, y0, z0 + 0.06); g.add(door); const dm = bm(0x6A4E34); const dp = new THREE.Mesh(new THREE.BoxGeometry(1.12, 2.22, 0.07), dm); dp.position.set(0.56, 1.11, 0); door.add(dp);
  // a table, a chair, a wardrobe, a picture, a lamp, the cat's basket
  const bx = (w, h, d, c, p) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), bm(c)); m.position.set(...p); g.add(m); return m; };
  bx(1.3, 0.08, 0.8, 0x7A5C40, [1.5, y0 + 0.92, -2.9]); [[0.95, -2.6], [2.05, -2.6], [0.95, -3.2], [2.05, -3.2]].forEach(([x, z]) => bx(0.08, 0.9, 0.08, 0x5E452E, [x, y0 + 0.45, z]));
  bx(1.3, 0.02, 0.8, 0xE9E2D0, [1.5, y0 + 0.97, -2.9]); bx(0.5, 0.5, 0.5, 0x6A4E34, [0.6, y0 + 0.25, -3.0]); bx(0.5, 0.6, 0.06, 0x6A4E34, [0.6, y0 + 0.8, -3.25]);
  bx(1.3, 2.3, 0.6, 0x5A4230, [1.7, y0 + 1.15, -4.85]); bx(0.7, 0.9, 0.04, 0x3E5A62, [-2.57, y0 + 1.9, -2.6]); bx(0.4, 0.3, 0.4, 0xD9CDA6, [0.3, y1 - 0.5, -2.6]); bx(0.02, 0.4, 0.02, 0x2A2420, [0.3, y1 - 0.2, -2.6]);
  bx(0.7, 0.22, 0.5, 0xB98A5A, [-1.9, y0 + 0.11, -1.0]);
  const sill = mesh(new THREE.BoxGeometry(2 * a + 0.3, 0.12, 0.72), toon(0xE4DCC8), { p: [0, D.sill - 0.06, -0.14], to: scene });
  const tone = (k) => M.forEach(([m, c]) => m.color.copy(c).multiplyScalar(k));
  return { g, door, tone, sill };
}

// ---------- the cut-away drawing of the house, a card at x = -0.95 facing +x (canvas left = the street front)
export function sectionCard(scene) {
  const zw = 9.25, yh = 15.6, U = 120;
  const tex = canvasTex(Math.round(zw * U), Math.round(yh * U), (g, w, h) => {
    const Z = (z) => (0.05 - z) * U, Y = (y) => h - y * U, PO = '#2E2622', r = rnd(3);
    const rect = (z0, z1, y0, y1, c) => { g.fillStyle = c; g.fillRect(Z(z0), Y(y1), Z(z1) - Z(z0), (y1 - y0) * U); };
    const floors = [0, D.F1, D.F1 + 3, D.F1 + 6, D.F1 + 9];
    floors.forEach((y, f) => {
      const top = f < 4 ? floors[f + 1] : D.HH; rect(-0.45, -8.75, y, top, f === 1 ? '#D2BC92' : '#8E8270');
      if (f === 1) { g.fillStyle = '#C2AA80'; for (let i = 0; i < 26; i++) g.fillRect(Z(-0.45) + i * 40 + 6, Y(top), 12, (top - y) * U); rect(-0.45, -8.75, y, y + 0.75, '#7A5C40'); rect(-0.45, -8.75, y + 0.75, y + 0.82, '#5E452E'); rect(-3.3, -4.3, y + 1.5, y + 2.4, '#3E5A62'); rect(-5.6, -7.2, y, y + 2.3, '#5A4230'); rect(-2.2, -3.6, y + 0.9, y + 0.98, '#7A5C40'); rect(-2.3, -2.38, y, y + 0.9, '#5E452E'); rect(-3.42, -3.5, y, y + 0.9, '#5E452E'); }
      else { g.fillStyle = 'rgba(40,30,24,0.28)'; g.fillRect(Z(-0.45), Y(top), 8.3 * U, (top - y) * U); rect(-2.0 - r() * 2, -3.6 - r() * 2, y, y + 0.9 + r(), 'rgba(40,30,24,0.35)'); rect(-6.0, -7.4, y, y + 2.0, 'rgba(40,30,24,0.35)'); }
    });
    rect(0, -0.45, 0, D.HH + 0.3, PO); rect(-8.75, -9.2, 0, D.HH + 0.3, PO); rect(0, -9.2, D.HH, D.HH + 0.45, PO); rect(0, -9.2, -0.1, 0.22, PO);
    floors.slice(1).forEach((y) => rect(0, -9.2, y - 0.28, y, PO));
    // openings in the street wall: her window open, the windows above with glass, the ground-floor window bricked up
    g.clearRect(Z(0) - 1, Y(D.wtop), 0.45 * U + 2, (D.wtop - D.sill) * U);
    for (let f = 2; f <= 4; f++) { rect(0, -0.45, sillY(f), sillY(f) + 2.1, '#8E8270'); rect(-0.18, -0.24, sillY(f), sillY(f) + 2.1, '#BFD8E4'); }
    brickFill(g, Z(0), Y(D.gtop), 0.45 * U, (D.gtop - D.ledge) * U, r);
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(zw, yh), new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.02 })); m.rotation.y = Math.PI / 2; m.position.set(-0.95, yh / 2, 0.05 - zw / 2); m.visible = false; scene.add(m); return m;
}

// ---------- the street: West sidewalk with the painted sector line at the foot of the house fronts, roadway, the far side
export function street(scene) {
  const slab = canvasTex(256, 256, (g) => { g.fillStyle = '#B9B4A6'; g.fillRect(0, 0, 256, 256); g.strokeStyle = 'rgba(70,66,58,0.5)'; g.lineWidth = 3; g.strokeRect(0, 0, 256, 256); g.beginPath(); g.moveTo(128, 0); g.lineTo(128, 256); g.stroke(); });
  slab.wrapS = slab.wrapT = THREE.RepeatWrapping; slab.repeat.set(60, 2);
  const cob = canvasTex(256, 256, (g) => { g.fillStyle = '#7C7A76'; g.fillRect(0, 0, 256, 256); const r = rnd(8); for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '0,0,0' : '255,255,255'},${r() * 0.12})`; g.beginPath(); g.roundRect(i * 32 + 2 + (j % 2) * 16 - 16, j * 32 + 2, 28, 28, 6); g.fill(); } });
  cob.wrapS = cob.wrapT = THREE.RepeatWrapping; cob.repeat.set(50, 6);
  const fl = (w, d, mat, x, y, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = true; scene.add(m); return m; };
  fl(160, 3.3, new THREE.MeshToonMaterial({ map: slab, gradientMap: GM }), 0, 0.12, 1.65); box(160, 0.14, 0.2, 0x8E8A80, { p: [0, 0.06, 3.4], to: scene });
  fl(160, 12, new THREE.MeshToonMaterial({ map: cob, gradientMap: GM }), 0, 0, 9.4); fl(160, 3.2, toon(0xB9B4A6), 0, 0.12, 17.0);
  fl(160, 40, toon(0xC2B08A), 0, -0.02, -20);                                    // the cleared ground behind the fronts, seen once the houses are gone
  const line = new THREE.Group(); scene.add(line); const lm = new THREE.MeshBasicMaterial({ color: 0xffffff });
  for (let i = -44; i < 44; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.02, 0.26), lm); m.position.set(i * 1.0 + 0.5, 0.135, 0.24); line.add(m); }
  return { line };
}

export function net() {
  const g = new THREE.Group();
  const tex = canvasTex(256, 256, (c) => { c.fillStyle = '#F4F1E8'; c.beginPath(); c.arc(128, 128, 126, 0, 7); c.fill(); c.strokeStyle = '#D23B32'; c.lineWidth = 12; c.beginPath(); c.arc(128, 128, 112, 0, 7); c.stroke(); c.fillStyle = '#D23B32'; c.beginPath(); c.arc(128, 128, 20, 0, 7); c.fill(); c.strokeStyle = 'rgba(120,110,95,0.5)'; c.lineWidth = 2; for (let i = 0; i < 8; i++) { c.beginPath(); c.moveTo(128, 128); c.lineTo(128 + 126 * Math.cos(i * Math.PI / 4), 128 + 126 * Math.sin(i * Math.PI / 4)); c.stroke(); } });
  const disc = new THREE.Mesh(new THREE.CircleGeometry(1.2, 40), new THREE.MeshToonMaterial({ map: tex, gradientMap: GM, side: THREE.DoubleSide })); disc.rotation.x = -Math.PI / 2; disc.receiveShadow = true; g.add(disc);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1.2, 0.05, 8, 40), toon(0xC9B26A)); rim.rotation.x = Math.PI / 2; g.add(rim); g.disc = disc; return g;
}

// the cat: a sprite with two drawings (sitting, falling with its legs out)
export function cat() {
  const draw = (fall) => canvasTex(256, 256, (g) => {
    g.lineJoin = g.lineCap = 'round'; g.strokeStyle = '#1b1b2f'; g.lineWidth = 9; const F = '#E8963E', D2 = '#B96A22';
    const sh = (fill, fn) => { g.beginPath(); fn(); g.fillStyle = fill; g.fill(); g.stroke(); };
    if (fall) { [[58, 150, 26, 196], [104, 168, 92, 222], [150, 168, 166, 222], [196, 150, 230, 196]].forEach(([x0, y0, x1, y1]) => { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.lineWidth = 26; g.strokeStyle = '#1b1b2f'; g.stroke(); g.lineWidth = 12; g.strokeStyle = F; g.stroke(); g.strokeStyle = '#1b1b2f'; g.lineWidth = 9; }); g.beginPath(); g.moveTo(190, 120); g.quadraticCurveTo(246, 96, 234, 44); g.lineWidth = 24; g.stroke(); g.lineWidth = 10; g.strokeStyle = D2; g.stroke(); g.strokeStyle = '#1b1b2f'; g.lineWidth = 9; sh(F, () => g.ellipse(128, 140, 78, 44, 0, 0, 7)); }
    else { g.beginPath(); g.moveTo(178, 214); g.quadraticCurveTo(244, 214, 232, 150); g.lineWidth = 24; g.stroke(); g.lineWidth = 10; g.strokeStyle = D2; g.stroke(); g.strokeStyle = '#1b1b2f'; g.lineWidth = 9; sh(F, () => g.ellipse(128, 176, 62, 62, 0, 0, 7)); }
    const hy = fall ? 92 : 92, hx = fall ? 84 : 128;
    sh(F, () => { g.moveTo(hx - 52, hy - 22); g.lineTo(hx - 44, hy - 72); g.lineTo(hx - 12, hy - 44); g.closePath(); }); sh(F, () => { g.moveTo(hx + 52, hy - 22); g.lineTo(hx + 44, hy - 72); g.lineTo(hx + 12, hy - 44); g.closePath(); });
    sh(F, () => g.arc(hx, hy, 54, 0, 7)); g.fillStyle = '#fff'; [-20, 20].forEach((dx) => { g.beginPath(); g.ellipse(hx + dx, hy - 4, fall ? 15 : 12, fall ? 17 : 13, 0, 0, 7); g.fill(); g.lineWidth = 5; g.stroke(); });
    g.fillStyle = '#1b1b2f'; [-20, 20].forEach((dx) => { g.beginPath(); g.arc(hx + dx, hy - 3, fall ? 6 : 7, 0, 7); g.fill(); }); g.beginPath(); g.moveTo(hx - 7, hy + 18); g.lineTo(hx + 7, hy + 18); g.lineTo(hx, hy + 27); g.closePath(); g.fillStyle = '#D9706A'; g.fill();
    if (fall) { g.beginPath(); g.ellipse(hx, hy + 38, 7, 9, 0, 0, 7); g.fillStyle = '#7A2E2E'; g.fill(); }
    g.strokeStyle = D2; g.lineWidth = 7; [[-22, -40], [0, -46], [22, -40]].forEach(([dx, dy]) => { g.beginPath(); g.moveTo(hx + dx, hy + dy); g.lineTo(hx + dx * 0.8, hy + dy + 16); g.stroke(); });
  });
  const sit = draw(false), fall = draw(true); const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: sit, transparent: true, alphaTest: 0.03 })); s.scale.set(0.62, 0.62, 1); s.renderOrder = 6;
  s.pose = (f) => { s.material.map = f ? fall : sit; }; return s;
}

const cloudTex = canvasTex(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 4, 64, 64, 62); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.62, 'rgba(255,255,255,0.92)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
export function puff(color, size, o = {}) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: o.cloud ? cloudTex : glowTex, color, transparent: true, depthWrite: false, opacity: o.a ?? 0.8 })); s.scale.set(size, size, 1); if (o.to) o.to.add(s); return s;
}

export function fireEngine(scene, x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g); const red = toon(0xC93A30), dk = toon(0x2A2A2E);
  box(6.2, 1.9, 2.2, red, { p: [0, 1.55, 0], to: g }); box(1.9, 1.5, 2.2, red, { p: [-2.6, 2.2, 0], to: g }); box(1.5, 0.7, 2.24, toon(0x9FC4D4), { p: [-2.7, 2.45, 0], to: g });
  [[-2.2, 1.12], [1.9, 1.12], [-2.2, -1.12], [1.9, -1.12]].forEach(([wx, wz]) => cyl(0.55, 0.55, 0.3, dk, { p: [wx, 0.55, wz], r: [Math.PI / 2, 0, 0], to: g }));
  box(5.6, 0.12, 0.5, toon(0xD9D4C8), { p: [0.5, 2.7, 0], to: g }); for (let i = 0; i < 9; i++) box(0.06, 0.1, 0.5, dk, { p: [-2.0 + i * 0.62, 2.78, 0], to: g });
  return g;
}
export function lamp(scene, x, z) { cyl(0.07, 0.1, 5.2, 0x3A3E40, { p: [x, 2.6, z], to: scene }); box(0.5, 0.3, 0.3, 0x3A3E40, { p: [x, 5.3, z], to: scene }); }
