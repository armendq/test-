// FOOLED world: a night city of printed paper, a giant front page on an ink desk, ink-engraving cutouts that come alive.
import { THREE, toon, flat, mesh, box, cyl, sph, cone, canvasTex, glow, rnd, INK, PAPER, PAPER2, RED, RED2, GOLD } from './core.js';

export const SERIF = '"DejaVu Serif", Georgia, serif', SERIFC = '"DejaVu Serif Condensed", "DejaVu Serif", serif';
// ---------------------------------------------------------------- paper textures
export function paper(w, h, draw, o = {}) {
  return canvasTex(w, h, (g) => {
    g.fillStyle = o.bg ?? PAPER; g.fillRect(0, 0, w, h); const r = rnd(o.seed ?? 2);
    for (let i = 0; i < w * h / 1800; i++) { g.fillStyle = `rgba(90,70,50,${0.03 + r() * 0.05})`; g.fillRect(r() * w, r() * h, 1 + r() * 3, 1 + r() * 3); }
    if (o.vignette !== false) { const gr = g.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.35, w / 2, h / 2, Math.max(w, h) * 0.75); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(120,80,40,0.22)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }
    draw && draw(g, w, h);
  });
}
export function columns(g, x, y, w, h, n, seed, o = {}) {      // grey lines of small type in n columns
  const r = rnd(seed), cw = (w - (n - 1) * 14) / n, lh = o.lh ?? 9;
  for (let c = 0; c < n; c++) {
    const cx = x + c * (cw + 14);
    for (let yy = y; yy < y + h; yy += lh) { if (r() < 0.04) { yy += lh; continue; } g.fillStyle = `rgba(40,32,28,${0.45 + r() * 0.3})`; g.fillRect(cx, yy, cw * (r() < 0.12 ? 0.4 + r() * 0.5 : 0.92 + r() * 0.08), lh * 0.42); }
    if (c < n - 1) { g.fillStyle = 'rgba(40,32,28,0.5)'; g.fillRect(cx + cw + 6, y, 1.5, h); }
  }
}
export const newsprint = (seed, w = 512, h = 512) => { const t = paper(w, h, (g) => columns(g, 14, 14, w - 28, h - 28, 4, seed, { lh: 7 }), { seed, vignette: false }); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };

// ---------------------------------------------------------------- ink engravings (flat cutouts, transparent background)
function hatch(g, x0, y0, x1, y1, step = 7, a = 0.55) { g.save(); g.strokeStyle = `rgba(255,248,235,${a})`; g.lineWidth = 2; for (let x = x0 - (y1 - y0); x < x1; x += step) { g.beginPath(); g.moveTo(x, y1); g.lineTo(x + (y1 - y0), y0); g.stroke(); } g.restore(); }
export function cut(w, h, draw) { const t = canvasTex(w, h, (g) => { g.clearRect(0, 0, w, h); g.lineJoin = 'round'; g.lineCap = 'round'; draw(g, w, h); }); return t; }
// the reader: top hat, frock coat, spyglass up or down, a face in simple ink
export function readerTex(up) {
  return cut(512, 1024, (g) => {
    const ink = INK, coat = '#2B2430';
    g.fillStyle = ink; g.strokeStyle = ink; g.lineWidth = 8;
    // legs
    g.fillStyle = '#3A3238'; g.beginPath(); g.moveTo(205, 700); g.lineTo(190, 960); g.lineTo(240, 960); g.lineTo(255, 720); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(275, 720); g.lineTo(290, 960); g.lineTo(340, 960); g.lineTo(320, 700); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = ink; g.beginPath(); g.ellipse(212, 968, 42, 16, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(318, 968, 42, 16, 0, 0, 7); g.fill();
    // frock coat
    g.fillStyle = coat; g.beginPath(); g.moveTo(180, 380); g.quadraticCurveTo(256, 350, 340, 380); g.lineTo(370, 760); g.lineTo(150, 760); g.closePath(); g.fill(); g.stroke();
    hatch(g, 160, 420, 360, 760, 10, 0.12);
    g.fillStyle = '#F2EADB'; g.beginPath(); g.moveTo(232, 372); g.lineTo(256, 450); g.lineTo(280, 372); g.closePath(); g.fill(); g.stroke();   // shirt
    g.fillStyle = RED; g.beginPath(); g.moveTo(240, 384); g.lineTo(272, 384); g.lineTo(256, 404); g.closePath(); g.fill();                     // cravat
    // head
    g.fillStyle = '#F3E3CC'; g.beginPath(); g.ellipse(256, 300, 62, 72, 0, 0, 7); g.fill(); g.stroke();
    g.fillStyle = ink; g.beginPath(); g.arc(238, 296, 7, 0, 7); g.fill(); g.beginPath(); g.arc(284, 296, 7, 0, 7); g.fill();
    g.lineWidth = 5; g.beginPath(); g.moveTo(262, 302); g.lineTo(270, 328); g.lineTo(258, 330); g.stroke();
    g.beginPath(); g.arc(262, 346, 14, 0.2, Math.PI - 0.2); g.stroke();
    g.fillStyle = '#5A4632'; g.beginPath(); g.ellipse(200, 300, 12, 34, 0, 0, 7); g.fill();     // side whiskers
    g.beginPath(); g.ellipse(312, 300, 12, 34, 0, 0, 7); g.fill();
    // top hat
    g.lineWidth = 8; g.fillStyle = ink; g.fillRect(196, 120, 120, 140); g.beginPath(); g.ellipse(256, 258, 92, 18, 0, 0, 7); g.fill();
    g.fillStyle = RED; g.fillRect(196, 226, 120, 18);
    // arms and spyglass
    g.fillStyle = coat; g.lineWidth = 8;
    if (up) {
      g.beginPath(); g.moveTo(330, 400); g.lineTo(420, 250); g.lineTo(450, 268); g.lineTo(360, 430); g.closePath(); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(185, 400); g.lineTo(300, 280); g.lineTo(318, 304); g.lineTo(205, 440); g.closePath(); g.fill(); g.stroke();
      g.save(); g.translate(330, 270); g.rotate(-0.85); g.fillStyle = '#C9A14A'; g.fillRect(0, -20, 190, 40); g.strokeRect(0, -20, 190, 40); g.fillStyle = '#9A7A34'; g.fillRect(150, -26, 60, 52); g.strokeRect(150, -26, 60, 52); g.restore();
    } else {
      g.beginPath(); g.moveTo(335, 400); g.lineTo(380, 640); g.lineTo(350, 650); g.lineTo(312, 430); g.closePath(); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(180, 400); g.lineTo(150, 640); g.lineTo(180, 650); g.lineTo(205, 430); g.closePath(); g.fill(); g.stroke();
      g.save(); g.translate(352, 640); g.rotate(1.45); g.fillStyle = '#C9A14A'; g.fillRect(0, -16, 150, 32); g.strokeRect(0, -16, 150, 32); g.restore();
    }
  });
}
export function bisonTex() { return cut(512, 320, (g) => {
  g.fillStyle = '#4A3424'; g.strokeStyle = INK; g.lineWidth = 7;
  g.beginPath(); g.moveTo(80, 190); g.quadraticCurveTo(110, 60, 250, 70); g.quadraticCurveTo(360, 60, 420, 140); g.quadraticCurveTo(440, 200, 400, 220); g.lineTo(120, 220); g.closePath(); g.fill(); g.stroke();
  hatch(g, 90, 80, 420, 220, 11, 0.18);
  g.beginPath(); g.ellipse(440, 175, 46, 40, 0.3, 0, 7); g.fill(); g.stroke();
  g.strokeStyle = '#F2EADB'; g.lineWidth = 6; g.beginPath(); g.arc(452, 140, 18, Math.PI, 1.8 * Math.PI); g.stroke(); g.strokeStyle = INK; g.lineWidth = 7;
  g.fillStyle = INK; g.beginPath(); g.arc(452, 168, 5, 0, 7); g.fill();
  for (const x of [130, 175, 330, 380]) { g.fillStyle = '#3A281C'; g.fillRect(x, 210, 26, 80); g.strokeRect(x, 210, 26, 80); }
}); }
export function goatTex() { return cut(400, 360, (g) => {
  g.fillStyle = '#5B86C4'; g.strokeStyle = INK; g.lineWidth = 7;
  g.beginPath(); g.ellipse(180, 200, 120, 60, 0, 0, 7); g.fill(); g.stroke(); hatch(g, 70, 150, 300, 250, 10, 0.25);
  g.beginPath(); g.ellipse(310, 140, 42, 34, -0.4, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#F2EADB'; g.beginPath(); g.moveTo(318, 110); g.lineTo(345, 20); g.lineTo(334, 112); g.closePath(); g.fill(); g.stroke();      // the single horn
  g.fillStyle = INK; g.beginPath(); g.arc(322, 136, 5, 0, 7); g.fill(); g.beginPath(); g.moveTo(300, 172); g.lineTo(296, 205); g.lineTo(310, 178); g.fill();
  for (const x of [100, 135, 220, 255]) { g.fillStyle = '#4A70A8'; g.fillRect(x, 240, 18, 90); g.strokeRect(x, 240, 18, 90); }
}); }
export function beaverTex() { return cut(320, 512, (g) => {
  g.fillStyle = '#7A5230'; g.strokeStyle = INK; g.lineWidth = 7;
  g.beginPath(); g.ellipse(160, 300, 80, 120, 0, 0, 7); g.fill(); g.stroke(); hatch(g, 90, 200, 240, 420, 10, 0.2);
  g.beginPath(); g.ellipse(160, 160, 58, 54, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = INK; g.beginPath(); g.arc(140, 150, 6, 0, 7); g.fill(); g.beginPath(); g.arc(182, 150, 6, 0, 7); g.fill();
  g.fillStyle = '#F2EADB'; g.fillRect(150, 182, 10, 16); g.fillRect(162, 182, 10, 16); g.strokeRect(150, 182, 22, 16);
  g.fillStyle = '#5A3A20'; g.beginPath(); g.ellipse(240, 450, 70, 26, -0.5, 0, 7); g.fill(); g.stroke();      // flat tail
  g.fillStyle = '#7A5230'; g.fillRect(120, 400, 26, 70); g.strokeRect(120, 400, 26, 70); g.fillRect(176, 400, 26, 70); g.strokeRect(176, 400, 26, 70);
  g.beginPath(); g.moveTo(100, 260); g.lineTo(60, 330); g.stroke(); g.beginPath(); g.moveTo(220, 260); g.lineTo(262, 320); g.stroke();
}); }
export function hutTex() { return cut(400, 320, (g) => {
  g.fillStyle = '#B08A5A'; g.strokeStyle = INK; g.lineWidth = 7;
  g.beginPath(); g.moveTo(30, 300); g.quadraticCurveTo(200, -40, 370, 300); g.closePath(); g.fill(); g.stroke(); hatch(g, 40, 60, 360, 300, 12, 0.2);
  g.fillStyle = '#2A1C14'; g.beginPath(); g.moveTo(160, 300); g.quadraticCurveTo(200, 180, 240, 300); g.closePath(); g.fill();
  g.fillStyle = '#F28A2E'; g.beginPath(); g.moveTo(180, 300); g.quadraticCurveTo(200, 230, 220, 300); g.fill(); g.fillStyle = '#FFD25E'; g.beginPath(); g.moveTo(192, 300); g.quadraticCurveTo(200, 262, 208, 300); g.fill();
}); }
export function batBodyTex() { return cut(256, 512, (g) => {
  g.fillStyle = '#C9965A'; g.strokeStyle = INK; g.lineWidth = 6;
  g.beginPath(); g.ellipse(128, 120, 40, 46, 0, 0, 7); g.fill(); g.stroke();                       // head, yellowish face
  g.fillStyle = '#B06A2A'; g.beginPath(); g.ellipse(128, 86, 44, 22, 0, Math.PI, 2 * Math.PI); g.fill();   // copper hair
  g.fillStyle = INK; g.beginPath(); g.arc(114, 120, 5, 0, 7); g.fill(); g.beginPath(); g.arc(142, 120, 5, 0, 7); g.fill();
  g.fillStyle = '#8A6A4A'; g.beginPath(); g.moveTo(90, 170); g.lineTo(166, 170); g.lineTo(176, 360); g.lineTo(80, 360); g.closePath(); g.fill(); g.stroke(); hatch(g, 84, 180, 172, 360, 9, 0.2);
  g.fillRect(92, 350, 26, 120); g.strokeRect(92, 350, 26, 120); g.fillRect(138, 350, 26, 120); g.strokeRect(138, 350, 26, 120);
}); }
export function batWingTex() { return cut(400, 320, (g) => {
  g.fillStyle = '#3A2C2A'; g.strokeStyle = INK; g.lineWidth = 6;
  g.beginPath(); g.moveTo(10, 40); g.lineTo(390, 10); g.lineTo(330, 120); g.quadraticCurveTo(300, 150, 270, 130); g.lineTo(230, 230); g.quadraticCurveTo(200, 250, 170, 220); g.lineTo(120, 300); g.quadraticCurveTo(70, 300, 50, 250); g.closePath(); g.fill(); g.stroke();
  g.strokeStyle = 'rgba(242,234,219,0.35)'; g.lineWidth = 3; for (const [x, y] of [[330, 120], [230, 230], [120, 300]]) { g.beginPath(); g.moveTo(14, 42); g.lineTo(x, y); g.stroke(); }
}); }
export function silhouetteTex() { return cut(256, 512, (g) => {      // the astronomer, faceless
  g.fillStyle = INK; g.beginPath(); g.ellipse(128, 110, 46, 54, 0, 0, 7); g.fill();
  g.beginPath(); g.moveTo(70, 170); g.quadraticCurveTo(128, 150, 186, 170); g.lineTo(210, 500); g.lineTo(46, 500); g.closePath(); g.fill();
}); }
// a flat cutout standing in the world: plane with its bottom edge at y = 0 of the group
export function stand(scene, tex, w, h, o = {}) {
  const g = new THREE.Group(); scene.add(g);
  const m = mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshToonMaterial({ map: tex, transparent: true, alphaTest: 0.35, side: THREE.DoubleSide, gradientMap: undefined }), { cast: o.cast ?? true, recv: false, p: [0, h / 2, 0], to: g });
  m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: tex, alphaTest: 0.35 });
  g.userData.m = m; return g;
}
export function flatPlane(scene, tex, w, h, o = {}) {
  const m = mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshToonMaterial({ map: tex, transparent: !!o.alpha, alphaTest: o.alpha ? 0.3 : 0, side: THREE.DoubleSide }), { cast: o.cast ?? false, recv: o.recv ?? true, p: o.p, r: o.r, to: o.to ?? scene });
  return m;
}
