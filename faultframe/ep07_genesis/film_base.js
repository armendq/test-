// FAULT FRAME, episode 7: the Genesis sample return capsule, 2004. window.frame(t) paints one frame onto #out.
// Sets: SKY (a miniature helicopter with its hook, the falling capsule, the desert floor), BEN (the bench: spin table, avionics box, a peg engineer, the lamp),
// ROOM (the management review). 2D blueprint overlays on top: the drawing, the switch cutaway, the cards.
import { THREE, W, H, ctx, gl, R, GM, clamp, lerp, seg, ease, eout, ein, eback, V, vlerp, rnd, toon, flat, mesh, box, cyl, sph, cone, lights, canvasTex, glow, project, tag, setCaptions, finish, paint, camera, aim, INK, PAPER, PAPER2, RED, RED2, ORANGE, GRAPH, GRAPH2, GREEN } from './core.js';

const TM = await (await fetch('./timing.json')).json();
setCaptions(await (await fetch('./captions.json')).json());
const NL = TM.lines.length, L0 = (l) => TM.lines[Math.min(l, NL) - 1].t0, L1 = (l) => TM.lines[Math.min(l, NL) - 1].t1;
const MISSING = new Set();
const T = (l, w, f = 0.5) => { const v = TM.w[`${l}:${w}`]; if (v !== undefined) return v; const k = `${l}:${w}`; if (!MISSING.has(k)) { MISSING.add(k); console.warn('no word ' + k); } return lerp(L0(l), L1(l), f); };
const DUR = TM.dur, END = TM.end, PI = Math.PI, UP = V(0, 1, 0);
const CUT = (l) => (l <= 1 ? 0 : L0(l) - 0.12);
const cam = camera(40);
const pop = (t, t0, d = 0.24) => (t < t0 ? 0 : eback(seg(t, t0, t0 + d)));
const shot = (k, p0, p1, l0, l1) => aim(cam, vlerp(p0, p1, k), vlerp(l0, l1, k));
const view = (f) => { cam.fov = f; cam.clearViewOffset(); cam.updateProjectionMatrix(); };
const DARK = { bg: GRAPH, color: '#FFFFFF' }, HOT = { bg: ORANGE, color: '#0B0E13', rule: '#0B0E13' }, ALARM = { bg: RED, color: '#FFFFFF', rule: '#FFFFFF' };
const WH = '#F4F6F8', GREY = '#9AA3AE';

function grid2d(a = 1) {
  ctx.save(); ctx.globalAlpha = 0.1 * a; ctx.strokeStyle = ORANGE; ctx.lineWidth = 1;
  for (let x = 0; x <= W; x += 60) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
  for (let y = 0; y <= H; y += 60) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  ctx.globalAlpha = 0.18 * a; ctx.lineWidth = 2; for (let x = 0; x <= W; x += 240) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); } for (let y = 0; y <= H; y += 240) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  ctx.restore();
}
function label(text, o = {}) {
  const w = o.w ?? 768, h = o.h ?? 128;
  return canvasTex(w, h, (g) => { g.fillStyle = o.bg ?? PAPER; g.fillRect(0, 0, w, h); if (o.rule !== false) { g.strokeStyle = o.rule ?? ORANGE; g.lineWidth = 10; g.strokeRect(12, 12, w - 24, h - 24); } g.fillStyle = o.color ?? INK; g.font = `${o.weight ?? 900} ${o.size ?? Math.round(h * 0.5)}px Inter`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, h / 2 + 4); });
}
const tx = (s, x, y, size, col = '#FFFFFF', al = 'center', wt = 900, font = 'Inter') => { ctx.font = `${wt} ${size}px ${font}`; ctx.textAlign = al; ctx.textBaseline = 'middle'; ctx.fillStyle = col; ctx.fillText(s, x, y); };
const scrim = (a) => { ctx.fillStyle = `rgba(8,10,13,${a})`; ctx.fillRect(0, 0, W, H); };
function tag2(lines, x, y, o = {}) {          // a paper tag with two lines (same look as core.js tag)
  const size = o.size ?? 36, sc = o.scale ?? 1; if (sc <= 0) return; ctx.save(); ctx.globalAlpha = o.a ?? 1; ctx.translate(x, y); ctx.rotate(o.rot ?? -0.008); ctx.scale(sc, sc);
  ctx.font = `${o.weight ?? 800} ${size}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const w = Math.max(...lines.map((l) => ctx.measureText(l).width)), px = size * 0.5, lh = size * 1.22, h = lh * lines.length + size * 0.6;
  ctx.fillStyle = 'rgba(10,6,6,0.4)'; ctx.fillRect(-w / 2 - px + 8, -h / 2 + 10, w + 2 * px, h); ctx.fillStyle = o.bg ?? PAPER; ctx.fillRect(-w / 2 - px, -h / 2, w + 2 * px, h);
  ctx.strokeStyle = o.rule ?? ORANGE; ctx.lineWidth = 4; ctx.strokeRect(-w / 2 - px + 9, -h / 2 + 9, w + 2 * px - 18, h - 18);
  ctx.fillStyle = o.color ?? INK; lines.forEach((l, i) => ctx.fillText(l, 0, (i - (lines.length - 1) / 2) * lh + 3)); ctx.restore();
}
function stamp(t, t0, text, x, y, o = {}) {
  const k = seg(t, t0, t0 + 0.16); if (k <= 0) return; const s = lerp(o.from ?? 2.3, 1, eout(k));
  ctx.save(); ctx.globalAlpha = (o.a ?? 1) * clamp(k * 3); ctx.translate(x, y); ctx.rotate(o.rot ?? -0.1); ctx.scale(s, s);
  ctx.font = `900 ${o.size ?? 96}px Inter`; const w = ctx.measureText(text).width + 80, h = (o.size ?? 96) * 1.6;
  ctx.strokeStyle = o.color ?? RED2; ctx.lineWidth = 12; ctx.fillStyle = 'rgba(16,18,22,0.7)'; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 16); ctx.fill(); ctx.stroke();
  ctx.lineWidth = 4; ctx.beginPath(); ctx.roundRect(-w / 2 + 18, -h / 2 + 18, w - 36, h - 36, 10); ctx.stroke();
  ctx.fillStyle = o.color ?? RED2; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 6);
  let yy = h / 2 + 24; for (const [a, b, col] of (o.subs ?? [])) { const fs = o.subSize ?? 44; ctx.font = `800 ${fs}px Inter`; const sw = Math.max(ctx.measureText(a).width, ctx.measureText(b).width) + 64, sh = fs * 2.75; ctx.fillStyle = 'rgba(16,18,22,0.9)'; ctx.fillRect(-sw / 2, yy, sw, sh); ctx.fillStyle = col; ctx.fillRect(-sw / 2, yy, 10, sh); ctx.fillStyle = '#FFFFFF'; ctx.fillText(a, 0, yy + sh * 0.3 + 3); ctx.font = `900 ${fs}px Inter`; ctx.fillStyle = col; ctx.fillText(b, 0, yy + sh * 0.71 + 3); yy += sh + 16; }
  ctx.globalCompositeOperation = 'destination-out'; const r = rnd(text.length * 7); for (let i = 0; i < 40; i++) { ctx.fillStyle = `rgba(0,0,0,${0.25 + r() * 0.4})`; ctx.fillRect(-w / 2 + r() * w, -h / 2 + r() * h, 4 + r() * 10, 3 + r() * 6); }
  ctx.restore();
}
function card(x, y, w, h, a, head, headCol = ORANGE, hs = 34) {        // dark card with an orange rule and a header strip; the caller restores
  ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y);
  ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(-w / 2 + 10, -h / 2 + 12, w, h); ctx.fillStyle = 'rgba(16,18,22,0.94)'; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.strokeStyle = headCol; ctx.lineWidth = 5; ctx.strokeRect(-w / 2, -h / 2, w, h);
  if (head) { ctx.fillStyle = headCol; ctx.fillRect(-w / 2, -h / 2, w, 64); ctx.fillStyle = '#0B0E13'; ctx.font = `900 ${hs}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(head, 0, -h / 2 + 34); }
}
function tick(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.strokeStyle = GREEN; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(-30, 0); ctx.lineTo(-8, 22); ctx.lineTo(32, -26); ctx.stroke(); ctx.restore(); }
function arrow(x0, y0, x1, y1, col = ORANGE, lw = 8, a = 1, hd = 1) { if (Math.hypot(x1 - x0, y1 - y0) < 2) return; ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); const an = Math.atan2(y1 - y0, x1 - x0); ctx.translate(x1, y1); ctx.rotate(an); ctx.scale(hd, hd); ctx.beginPath(); ctx.moveTo(22, 0); ctx.lineTo(-12, -17); ctx.lineTo(-12, 17); ctx.closePath(); ctx.fill(); ctx.restore(); }
function dblArrow(x, y, half, lw = 16, a = 1, col = ORANGE) { ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(8,10,13,0.55)'; ctx.fillRect(x - half - 40, y - 34, 2 * half + 80, 68); ctx.restore(); arrow(x, y, x + half, y, col, lw, a, 1.7); arrow(x, y, x - half, y, col, lw, a, 1.7); }
function dial(x, y, k, a, flashK = 0, lab = 'ROLL') {       // ROLL needle
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a); ctx.translate(x, y); ctx.scale(a, a);
  ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(-170 + 10, -150 + 12, 340, 280); ctx.fillStyle = 'rgba(16,18,22,0.94)'; ctx.fillRect(-170, -150, 340, 280); ctx.strokeStyle = ORANGE; ctx.lineWidth = 5; ctx.strokeRect(-170, -150, 340, 280);
  ctx.fillStyle = ORANGE; ctx.fillRect(-170, -150, 340, 60); tx(lab, 0, -118, 38, '#0B0E13');
  const cy = 90, r = 118; ctx.lineWidth = 26; ctx.lineCap = 'butt';
  for (const [a0, a1, col] of [[0, 0.42, '#5B6470'], [0.42, 0.72, ORANGE], [0.72, 1, RED2]]) { ctx.strokeStyle = col; ctx.beginPath(); ctx.arc(0, cy, r, PI + a0 * PI, PI + a1 * PI); ctx.stroke(); }
  const an = PI + clamp(k) * PI; ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 10 + 6 * flashK; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, cy); ctx.lineTo(Math.cos(an) * (r + 4), cy + Math.sin(an) * (r + 4)); ctx.stroke(); ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(0, cy, 15, 0, 7); ctx.fill(); ctx.restore();
}
const plane = (wd, ht, tex, o = {}) => mesh(new THREE.PlaneGeometry(wd, ht), new THREE.MeshBasicMaterial(tex ? { map: tex, side: THREE.DoubleSide, transparent: !!o.tr } : { color: o.color ?? '#B8242A', side: THREE.DoubleSide }), Object.assign({ cast: false, recv: false }, o));
const benchTex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#23272E'; g.fillRect(0, 0, w, h); const r = rnd(9); for (let i = 0; i < 2500; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '255,255,255' : '0,0,0'},${0.03 + r() * 0.04})`; g.fillRect(r() * w, r() * h, 2, 2); } }); benchTex.wrapS = benchTex.wrapT = THREE.RepeatWrapping; benchTex.repeat.set(6, 4);
function makeBench(scene, o = {}) {
  scene.background = new THREE.Color(o.bg ?? 0x0F1217);
  lights(scene, { sky: 0xE8EEFF, ground: 0x1A1E24, hemi: o.hemi ?? 1.15, sun: 0xFFF1E2, sunI: o.sunI ?? 2.2, pos: o.pos ?? [-7, 15, 9], span: o.span ?? 14 });
  if (o.bench !== false) box(80, 0.6, 60, toon('#FFFFFF', { map: benchTex }), { p: [0, (o.by ?? 0) - 0.3, 0], to: scene });
}
// ===================================================================================== PEG FIGURES (white pegs: a body, a round head, two short legs; no faces)
function makePeg(parent, o = {}) {
  const g = new THREE.Group(), lean = new THREE.Group(); g.add(lean); parent.add(g); const m = toon(o.col ?? WH);
  cyl(0.074, 0.098, 0.26, m, { p: [0, 0.275, 0], to: lean }, 12); sph(0.088, m, { p: [0, 0.495, 0], to: lean }, 14);
  const legs = [-1, 1].map((s) => { const h = new THREE.Group(); h.position.set(s * 0.048, 0.15, 0); lean.add(h); cyl(0.036, 0.032, 0.15, m, { p: [0, -0.075, 0], to: h }, 8); return h; });
  let hat = null; if (o.plume) { hat = new THREE.Group(); hat.position.set(0, 0.57, 0); lean.add(hat); cyl(0.1, 0.1, 0.03, '#20242A', { to: hat }, 14); cyl(0.06, 0.07, 0.07, '#20242A', { p: [0, 0.045, 0], to: hat }, 12); cone(0.03, 0.2, ORANGE, { p: [0.03, 0.14, 0.02], r: [0.2, 0, -0.5], to: hat }, 8); }
  g.visible = false; return { g, lean, legs, hat };
}
// face: heading angle (0 faces -z); run: 0 stands, 1 runs; th: gait phase
function setPeg(p, o) {
  p.g.visible = true; p.g.position.set(o.x, o.y, o.z); p.g.scale.setScalar(o.s ?? 1); p.g.rotation.set(0, o.face ?? 0, 0);
  const r = o.run ?? 0, th = o.th ?? 0;
  p.lean.rotation.set(-(0.3 * r) + (o.lx ?? 0), 0, o.lz ?? 0);
  p.legs[0].rotation.set(0.75 * r * Math.sin(th), 0, -(o.splay ?? 0.07)); p.legs[1].rotation.set(-0.75 * r * Math.sin(th), 0, o.splay ?? 0.07);
  p.legs[0].position.y = 0.15 + 0.06 * r * Math.max(0, Math.cos(th)); p.legs[1].position.y = 0.15 + 0.06 * r * Math.max(0, -Math.cos(th));
}
const FACE_PX = -PI / 2, FACE_NX = PI / 2;          // heading toward +x / -x
const PS = 0.42;                                     // peg scale in the harbour

