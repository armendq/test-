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


// ===================================================================================== SMALL 2D HELPERS OF THIS FILM
function ring2(x, y, r, a, col = ORANGE, lw = 6) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a); ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke(); ctx.restore(); }
function fitTx(s, x, y, size, maxW, col = '#FFFFFF') { ctx.font = `900 ${size}px Inter`; const w = ctx.measureText(s).width; const k = w > maxW ? maxW / w : 1; tx(s, x, y, Math.floor(size * k), col); }
function dashLine(pts, a = 1, col = '#FFFFFF', lw = 5, dash = [16, 12]) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a); ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.setLineDash(dash); ctx.lineCap = 'butt'; ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) ctx.lineTo(p[0], p[1]); ctx.stroke(); ctx.setLineDash([]); ctx.restore(); }
// the empty parachute: a dashed canopy above the point (x, y) that never fills
function ghostChute(x, y, s, a) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a); ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 6; ctx.setLineDash([20, 13]); const cy = y - 300 * s, r = 150 * s;
  ctx.beginPath(); ctx.arc(x, cy, r, PI, 2 * PI); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x - r, cy); ctx.quadraticCurveTo(x, cy + 34 * s, x + r, cy); ctx.stroke();
  for (const k of [-1, 0, 1]) { ctx.beginPath(); ctx.moveTo(x + k * r, cy + (1 - Math.abs(k)) * 16 * s); ctx.lineTo(x + k * 18 * s, y - 52 * s); ctx.stroke(); }
  ctx.setLineDash([]); ctx.restore();
}
function streaks(x, y, t, n, len, a, spread = 70, gap = 0) { if (a <= 0) return; ctx.save(); ctx.strokeStyle = '#DCE9F7'; ctx.lineCap = 'round'; ctx.lineWidth = 5;
  for (let i = 0; i < n; i++) { const off = (i - (n - 1) / 2) * (spread * 2 / n) + 9 * Math.sin(i * 5.1); if (Math.abs(off) < gap) continue; const p = (t * 2.3 + i * 0.37) % 1, xx = x + off, yy = y - 60 - p * len; ctx.globalAlpha = a * Math.sin(PI * p) * 0.75; ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx, yy - 46 - 30 * ((i * 7) % 3)); ctx.stroke(); } ctx.restore(); }
function lamp2(x, y, r, on, a = 1) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a); if (on > 0.02) { const g = ctx.createRadialGradient(x, y, 2, x, y, r * 3.2); g.addColorStop(0, `rgba(255,236,120,${0.85 * on})`); g.addColorStop(1, 'rgba(255,236,120,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 3.2, 0, 7); ctx.fill(); }
  ctx.fillStyle = on > 0.5 ? '#FFE566' : '#3A4048'; ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore(); }
// the switch, cut open (schematic): a tube, a weight, a spring, a contact at one end. inv: contact at the top (as drawn). k: 0 at rest, 1 pushed toward the nose (down).
function switchCut(x, y, s, o = {}) {
  const a = o.a ?? 1; if (a <= 0) return; const inv = !!o.inv, k = clamp(o.k ?? 0); ctx.save(); ctx.globalAlpha = clamp(a); ctx.translate(x, y); ctx.scale(s, s);
  const w = 170, h = 460, cEnd = inv ? -1 : 1;                    // contact end: +1 bottom (nose side), -1 top
  ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 10, -h / 2 + 12, w, h, 34); ctx.fill();
  ctx.fillStyle = 'rgba(22,26,32,0.96)'; ctx.strokeStyle = o.col ?? '#FFFFFF'; ctx.lineWidth = 7; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 34); ctx.fill(); ctx.stroke();
  const yc = cEnd * (h / 2 - 34);                                  // contact plate
  ctx.fillStyle = '#F2C230'; ctx.fillRect(-52, yc - 9, 104, 18); ctx.strokeStyle = '#F2C230'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(0, yc); ctx.lineTo(0, cEnd * (h / 2 + 46)); ctx.stroke();
  // weight: rests away from the contact; pushed down by k. right way: reaches the contact. inverted: sits on the far (bottom) stop.
  const rest = inv ? 70 : -110, pushed = inv ? 150 : (yc - 9 - 14 - 52), yw = lerp(rest, pushed, eout(k));
  // spring between the contact and the weight
  const y0 = yc - cEnd * 9, y1 = yw + cEnd * 52; ctx.strokeStyle = '#C9D0D8'; ctx.lineWidth = 6; ctx.lineJoin = 'round'; ctx.beginPath(); const n = 9; for (let i = 0; i <= n; i++) { const yy = lerp(y0, y1, i / n), xx = (i === 0 || i === n) ? 0 : (i % 2 ? 38 : -38); if (i === 0) ctx.moveTo(xx, yy); else ctx.lineTo(xx, yy); } ctx.stroke();
  ctx.fillStyle = ORANGE; ctx.fillRect(-56, yw - 52, 112, 104); ctx.fillStyle = '#0B0E13'; ctx.font = '900 30px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('WEIGHT', 0, yw + 2);
  ctx.restore();
  return { yc: y + yc * s, yw: y + yw * s, touch: !inv && k > 0.92 };
}
// ===================================================================================== SKY SET (helicopter, capsule, desert floor)
const skyTex = canvasTex(64, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0C1422'); gr.addColorStop(0.6, '#182B3F'); gr.addColorStop(1, '#2C4257'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const SKY = new THREE.Scene(); makeBench(SKY, { bench: false, span: 9, pos: [-6, 14, 9], hemi: 1.35 }); SKY.background = skyTex;
const SUN = SKY.children.find((c) => c.isDirectionalLight);
function sunAt(x, y, z) { SUN.position.set(x - 6, y + 14, z + 9); SUN.target.position.set(x, y, z); SUN.target.updateMatrixWorld(); }
const desertTex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#6F6252'; g.fillRect(0, 0, w, h); const r = rnd(4); for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '255,240,215' : '30,20,10'},${0.04 + r() * 0.06})`; g.fillRect(r() * w, r() * h, 3, 3); }
  g.strokeStyle = 'rgba(255,106,19,0.35)'; g.lineWidth = 3; for (let x = 0; x <= w; x += 128) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); g.beginPath(); g.moveTo(0, x); g.lineTo(w, x); g.stroke(); } });
desertTex.wrapS = desertTex.wrapT = THREE.RepeatWrapping; desertTex.repeat.set(40, 40);
SKY.fog = new THREE.Fog(0x16273B, 40, 175);
const DESX = 80;                                       // the impact site sits apart from the hover point
const desert = mesh(new THREE.PlaneGeometry(300, 300), toon('#FFFFFF', { map: desertTex }), { cast: false, r: [-PI / 2, 0, 0], p: [DESX, 0, 0], to: SKY });
const clouds = []; { const r = rnd(12); for (let i = 0; i < 9; i++) { const c = glow('#9FB6CC', 1, { to: SKY, a: 0.16 + r() * 0.1 }); c.material.blending = THREE.NormalBlending; c.userData = { x: -9 + r() * 18, y: r() * 14, z: -9 - r() * 9, w: 4 + r() * 5 }; c.scale.set(c.userData.w, c.userData.w * 0.34, 1); clouds.push(c); } }
function ground(mode) { desert.visible = true; if (mode === 'far') { desert.position.set(0, -14, -60); SKY.fog.near = 40; SKY.fog.far = 175; } else if (mode === 'site') { desert.position.set(DESX, 0, 0); SKY.fog.near = 30; SKY.fog.far = 150; } else { desert.visible = false; } }
function poseClouds(rise = 0, cx = 0, cy = 6) { clouds.forEach((c) => { const u = c.userData; let y = ((u.y + rise) % 14 + 14) % 14 - 7; c.position.set(cx + u.x, cy + y, u.z); c.visible = true; }); }
// ---- helicopter (nose toward +x), two white pegs in the bubble, a pole on the skid with a hook
function makeHeli(scene) {
  const g = new THREE.Group(); scene.add(g); const WHT = toon('#E9ECEF'), DK = toon('#2B3038'), OR = toon(ORANGE);
  sph(0.5, WHT, { p: [-0.14, 0.02, 0], s: [1.05, 0.9, 0.85], to: g }); box(0.9, 0.07, 0.8, OR, { p: [-0.12, -0.2, 0], to: g, cast: false }); box(0.7, 0.06, 0.6, DK, { p: [0.55, -0.4, 0], to: g, cast: false });
  const glass = new THREE.MeshToonMaterial({ color: '#A9D6FF', gradientMap: GM, transparent: true, opacity: 0.26, depthWrite: false }); sph(0.47, glass, { p: [0.55, 0.0, 0], s: [1, 0.95, 0.95], to: g, cast: false });
  box(0.5, 0.2, 0.4, DK, { p: [-0.02, 0.5, 0], to: g }); cyl(0.04, 0.04, 0.26, DK, { p: [0, 0.7, 0], to: g }, 8);
  const rotor = new THREE.Group(); rotor.position.set(0, 0.84, 0); g.add(rotor); box(3.3, 0.03, 0.15, DK, { to: rotor }); box(0.15, 0.03, 3.3, DK, { to: rotor });
  mesh(new THREE.CircleGeometry(1.66, 40), new THREE.MeshBasicMaterial({ color: '#DDE7F2', transparent: true, opacity: 0.1, side: THREE.DoubleSide, depthWrite: false }), { r: [-PI / 2, 0, 0], p: [0, 0.01, 0], to: rotor, cast: false, recv: false });
  cyl(0.06, 0.11, 1.6, WHT, { p: [-1.15, 0.2, 0], r: [0, 0, -PI / 2 + 0.08], to: g }, 10); box(0.08, 0.5, 0.04, OR, { p: [-1.92, 0.42, 0], r: [0, 0, 0.3], to: g });
  const tail = new THREE.Group(); tail.position.set(-1.9, 0.3, 0.09); g.add(tail); box(0.6, 0.05, 0.02, DK, { to: tail }); box(0.05, 0.6, 0.02, DK, { to: tail });
  for (const z of [-0.36, 0.36]) { cyl(0.035, 0.035, 1.5, DK, { p: [0.15, -0.66, z], r: [0, 0, PI / 2], to: g }, 8); for (const x of [-0.25, 0.5]) cyl(0.025, 0.025, 0.32, DK, { p: [x, -0.5, z * 0.9], to: g }, 6); }
  // the pole fastened to the skid on the pilot's side, the cable and the hook (NASA press kit, 2001)
  const a = V(0.6, -0.66, 0.36), b = V(1.8, -0.9, 0.36), mid = a.clone().add(b).multiplyScalar(0.5), len = a.distanceTo(b);
  const pole = cyl(0.028, 0.028, len, OR, { p: [mid.x, mid.y, mid.z], to: g }, 8); pole.quaternion.setFromUnitVectors(UP, b.clone().sub(a).normalize());
  const hook = new THREE.Group(); hook.position.copy(b); g.add(hook); cyl(0.012, 0.012, 0.2, DK, { p: [0, -0.1, 0], to: hook }, 6);
  mesh(new THREE.TorusGeometry(0.11, 0.028, 8, 20, PI * 1.35), OR, { p: [0, -0.3, 0], r: [0, 0, -PI * 0.2], to: hook });
  const crew = [-0.17, 0.17].map((z) => { const p = makePeg(g); p.g.visible = true; p.g.position.set(z > 0 ? 0.74 : 0.4, -0.4, z); p.g.scale.setScalar(0.92); p.g.rotation.y = FACE_PX; return p; });
  g.scale.setScalar(0.8); return { g, rotor, tail, hook, crew };
}
const HEL = makeHeli(SKY); const HP = V(0.02, 6.88, 0);
function poseHeli(t, o = {}) {
  HEL.g.visible = o.vis !== false; const p = o.p ?? HP; HEL.g.position.set(p.x, p.y + 0.05 * Math.sin(1.7 * t), p.z); HEL.g.rotation.set(0.02 * Math.sin(1.1 * t), o.yaw ?? 0, -0.05 + 0.014 * Math.sin(1.3 * t));
  HEL.rotor.rotation.y = t * 12.9; HEL.tail.rotation.z = t * 17.3; HEL.crew.forEach((c, i) => { c.lean.rotation.set((o.look ?? 0) + 0.03 * Math.sin(t * 2 + i), 0, 0); }); HEL.g.scale.setScalar(o.s ?? 0.8);
}
const hookW = () => HEL.hook.localToWorld(V(0, -0.3, 0));
// ---- the capsule: a blunt heat shield (nose down, -y) and a white back shell
function makeCapsule(scene) {
  const g = new THREE.Group(); scene.add(g); const spin = new THREE.Group(); g.add(spin);
  const hs = new THREE.MeshToonMaterial({ color: '#5B4A3A', gradientMap: GM }), bs = new THREE.MeshToonMaterial({ color: '#E6E9EC', gradientMap: GM });
  cyl(0.5, 0.17, 0.24, hs, { p: [0, -0.12, 0], to: spin }, 28); sph(0.17, hs, { p: [0, -0.235, 0], s: [1, 0.4, 1], to: spin });
  cyl(0.51, 0.51, 0.035, toon(ORANGE), { p: [0, 0.015, 0], to: spin }, 28);
  cyl(0.2, 0.5, 0.24, bs, { p: [0, 0.15, 0], to: spin }, 28); cyl(0.2, 0.2, 0.03, toon('#2B3038'), { p: [0, 0.285, 0], to: spin }, 20);
  const hot = glow('#FF8A2A', 2.0, { to: g, a: 0.9 }); hot.position.set(0, -0.3, 0); hot.visible = false;
  const crack = new THREE.Group(); spin.add(crack); { const cp = (r, y, f) => V(r * Math.sin(f) * 1.03, y + 0.012, r * Math.cos(f) * 1.03), pts = [cp(0.5, 0.03, 0.0), cp(0.42, 0.1, 0.16), cp(0.33, 0.17, -0.06), cp(0.24, 0.24, 0.14)];
    for (let i = 0; i < 3; i++) { const a = pts[i], b = pts[i + 1], m = box(a.distanceTo(b) + 0.02, 0.022, 0.022, '#15181C', { p: [(a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2], to: crack, cast: false }); m.quaternion.setFromUnitVectors(V(1, 0, 0), b.clone().sub(a).normalize()); } } crack.visible = false;
  return { g, spin, hs, bs, hot, crack };
}
const CAP = makeCapsule(SKY);
function poseCap(p, rot, o = {}) { CAP.g.visible = o.vis !== false; CAP.g.position.copy(p); CAP.g.scale.setScalar(o.s ?? 1); CAP.spin.rotation.set(rot[0], rot[1], rot[2]); const al = o.alpha ?? 1; for (const m of [CAP.hs, CAP.bs]) { const tr = al < 1; if (m.transparent !== tr) { m.transparent = tr; m.needsUpdate = true; } m.opacity = al; m.depthWrite = !tr; } CAP.hot.visible = (o.hot ?? 0) > 0; CAP.hot.material.opacity = o.hot ?? 0; CAP.crack.visible = !!o.crack; }
const dust = mesh(new THREE.RingGeometry(0.8, 1.0, 40), new THREE.MeshBasicMaterial({ color: '#D9C6A5', transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }), { r: [-PI / 2, 0, 0], p: [DESX, 0.03, 0], to: SKY, cast: false, recv: false });
const puffs = []; { const r = rnd(31); for (let i = 0; i < 14; i++) { const s = glow('#E2D2B4', 1, { to: SKY, a: 0 }); s.material.blending = THREE.NormalBlending; s.userData = { an: r() * 6.28, sp: 1.2 + r() * 2.4, up: 0.6 + r() * 1.6, sz: 0.5 + r() * 0.8 }; puffs.push(s); } }
const KX = 1.78, KZ = -2.6;                           // the capsule's lane in the opening, beyond the helicopter
const capY = (t) => 7.555 - 0.2122 * t;
const tumble = (t) => [0.5 * Math.sin(1.3 * t), 0.4 * t, 0.7 + 2.3 * t];
// ===================================================================================== BENCH SET (spin table, avionics box, a peg engineer, the lamp, the drawing)
const BEN = new THREE.Scene(); makeBench(BEN, { span: 8, pos: [-5, 11, 7] });
const BSUN = BEN.children.find((c) => c.isDirectionalLight); const benSun = (x, y, z) => BSUN.position.set(x, y, z);
const sheetTex = canvasTex(1024, 720, (g, w, h) => { g.fillStyle = '#17344E'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(255,255,255,0.12)'; g.lineWidth = 2; for (let x = 0; x <= w; x += 40) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 0; y <= h; y += 40) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
  g.strokeStyle = '#EAF2FA'; g.lineWidth = 8; g.strokeRect(120, 110, 784, 470); for (const [x, y, ww, hh] of [[170, 160, 200, 110], [410, 160, 150, 110], [170, 320, 120, 200], [340, 330, 220, 90], [340, 450, 220, 80]]) g.strokeRect(x, y, ww, hh);
  for (const x of [660, 780]) { g.beginPath(); g.roundRect(x, 190, 70, 300, 30); g.stroke(); g.beginPath(); g.moveTo(x + 35, 250); g.lineTo(x + 35, 420); g.stroke(); g.beginPath(); g.moveTo(x + 15, 290); g.lineTo(x + 35, 250); g.lineTo(x + 55, 290); g.stroke(); }
  g.fillStyle = '#EAF2FA'; g.font = '900 44px Inter'; g.textAlign = 'left'; g.fillText('RELAY CARD', 120, 80); g.font = '800 30px Inter'; g.fillText('SCHEMATIC', 120, 640); });
function makeBenchSet() {
  const st = new THREE.Group(); BEN.add(st); cyl(0.55, 0.68, 0.24, '#3A4048', { p: [0, 0.12, 0], to: st }, 28); cyl(0.6, 0.6, 0.03, ORANGE, { p: [0, 0.25, 0], to: st }, 28); cyl(0.12, 0.14, 0.34, '#8A939E', { p: [0, 0.42, 0], to: st }, 14);
  const arm = new THREE.Group(); arm.position.set(0, 0.6, 0); st.add(arm); box(2.7, 0.07, 0.2, '#E9ECEF', { to: arm }); cyl(0.2, 0.2, 0.22, '#5B6470', { p: [-1.2, 0.14, 0], to: arm }, 14); box(0.5, 0.03, 0.4, '#8A939E', { p: [1.1, 0.05, 0], to: arm });
  const mkBox = (parent) => { const b = new THREE.Group(); parent.add(b); box(0.46, 0.28, 0.36, '#E9ECEF', { to: b }); box(0.47, 0.06, 0.37, ORANGE, { p: [0, 0.1, 0], to: b, cast: false }); plane(0.36, 0.12, label('AVIONICS', { w: 360, h: 120, size: 64 }), { p: [0, -0.04, 0.183], to: b }); cyl(0.022, 0.022, 0.08, '#F2C230', { p: [-0.12, 0.17, 0.05], to: b }, 8); cyl(0.022, 0.022, 0.08, '#F2C230', { p: [-0.05, 0.17, 0.05], to: b }, 8); return b; };
  const armBox = mkBox(arm); armBox.position.set(1.1, 0.21, 0);
  const liftBox = mkBox(BEN); liftBox.visible = false;
  const eng = makePeg(BEN), eng2 = makePeg(BEN);
  const arms = [-1, 1].map((s) => { const h = new THREE.Group(); h.position.set(s * 0.085, 0.37, 0); eng.lean.add(h); cyl(0.026, 0.024, 0.2, toon(WH), { p: [0, -0.1, 0], to: h }, 8); return h; });
  const meter = new THREE.Group(); BEN.add(meter); box(0.36, 0.22, 0.24, '#2B3038', { p: [0, 0.11, 0], to: meter }); box(0.37, 0.03, 0.25, ORANGE, { p: [0, 0.225, 0], to: meter, cast: false });
  const bulbM = new THREE.MeshBasicMaterial({ color: '#3A4048' }); const bulb = mesh(new THREE.SphereGeometry(0.075, 16, 12), bulbM, { p: [0, 0.31, 0], to: meter, cast: false }); const bg = glow('#FFE566', 1.1, { to: meter, a: 0 }); bg.position.set(0, 0.31, 0);
  const wire = cyl(0.012, 0.012, 1, '#F2C230', { to: BEN, cast: false }, 6);
  const sheet = plane(1.5, 1.05, sheetTex, { p: [-1.9, 0.012, 1.3], r: [-PI / 2, 0, 0.12], to: BEN });
  return { st, arm, armBox, liftBox, eng, eng2, arms, meter, bulbM, bg, wire, sheet };
}
const B = makeBenchSet();
// the spin: speeds up at "spin", coasts down when the schedule slips, stands still from "cut"
const ARM = (() => { const ts = T(4, 'spin') - 0.1, td = CUT(5) + 0.05, te = T(5, 'cut') + 0.05, a = []; let th = 0.6; for (let i = 0; i <= Math.ceil(DUR * 120); i++) { const t = i / 120, w = 5.4 * ease(seg(t, ts, ts + 1.4)) * (1 - ease(seg(t, td, te))); th += w / 120; a.push(th); } return (t) => a[Math.max(0, Math.min(a.length - 1, Math.round(t * 120)))]; })();
const LIFT = { x: 0.35, z: 1.55 };                    // where the engineer stands for the hand lift
const jerks = () => [T(6, 'lifts') - 0.05, T(6, 'quickly') + 0.12, T(6, 'connect') - 0.3];
const pulse = (u) => (u < 0 ? 0 : u < 0.13 ? eout(u / 0.13) : Math.max(0, 1 - ease(seg(u, 0.13, 0.5))));
const liftK = (t, js) => Math.max(...js.map((j) => pulse(t - j)));
const lampK = (t, js) => Math.max(...js.map((j) => clamp(1 - Math.abs(t - j - 0.14) / 0.2)));
function poseBench(t, o = {}) {
  benSun(...(o.sun ?? [-5, 11, 7]));
  B.arm.rotation.y = o.arm ?? ARM(t); B.armBox.visible = o.armBox !== false; B.liftBox.visible = !!o.lift; B.eng2.g.visible = false; B.sheet.visible = o.sheet !== false; B.st.visible = o.table !== false;
  B.meter.position.set(LIFT.x, 0, LIFT.z + 1.25); B.meter.visible = !!o.lift; B.wire.visible = !!o.lift; B.eng.arms = B.arms;
  if (o.lift) { const k = o.lift.k, y = 0.5 + 0.34 * k; setPeg(B.eng, { x: LIFT.x, y: 0, z: LIFT.z, s: 1.55, face: PI, lx: 0.1 - 0.16 * k }); B.arms.forEach((h) => { h.visible = true; h.rotation.set(1.25 + 0.75 * k, 0, 0); });
    B.liftBox.position.set(LIFT.x, y + 0.18, LIFT.z + 0.36); B.liftBox.rotation.set(0, 0, 0.03 * Math.sin(t * 9) * k);
    const on = o.lift.lamp; B.bulbM.color.set(on > 0.4 ? '#FFE566' : '#3A4048'); B.bg.material.opacity = 0.9 * on;
    const a = B.liftBox.position.clone().add(V(-0.1, 0.2, 0.05)), b = V(B.meter.position.x, 0.25, B.meter.position.z), m = a.clone().add(b).multiplyScalar(0.5); B.wire.position.copy(m); B.wire.scale.set(1, a.distanceTo(b), 1); B.wire.quaternion.setFromUnitVectors(UP, b.clone().sub(a).normalize());
  } else { B.arms.forEach((h) => { h.visible = false; }); const e = o.eng ?? { x: 1.75, z: 0.75, face: FACE_NX + 0.5 }; setPeg(B.eng, { x: e.x, y: 0, z: e.z, s: 1.55, face: e.face, lx: e.lx ?? 0 }); }
}
// ===================================================================================== ROOM SET (the management review)
const ROOM = new THREE.Scene(); makeBench(ROOM, { span: 8, pos: [-4, 10, 8], hemi: 1.0, sunI: 1.7 });
const slideTex = canvasTex(1280, 760, (g, w, h) => { g.fillStyle = '#F2F4F6'; g.fillRect(0, 0, w, h); g.fillStyle = GRAPH; g.fillRect(0, 0, w, 110); g.fillStyle = ORANGE; g.fillRect(0, 110, w, 10); g.fillStyle = '#FFFFFF'; g.font = '900 54px Inter'; g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillText('MANAGEMENT REVIEW, SEPTEMBER 1999', 44, 58);
  g.fillStyle = '#C3CAD2'; for (const [y, ww] of [[190, 760], [250, 620], [610, 700], [670, 540]]) { g.beginPath(); g.arc(70, y, 11, 0, 7); g.fill(); g.fillRect(104, y - 13, ww, 26); }
  g.fillStyle = 'rgba(255,106,19,0.16)'; g.fillRect(40, 310, w - 80, 240); g.fillStyle = ORANGE; g.fillRect(40, 310, 12, 240); g.beginPath(); g.arc(88, 362, 12, 0, 7); g.fill();
  g.fillStyle = INK; g.font = '900 50px Inter'; g.fillText('SRC-AU 3-G TEST APPROACH VALIDATED;', 120, 364); g.fillText('MOVED TO UNIT TEST;', 120, 432); g.fillStyle = '#C8320A'; g.fillText('SEPARATE TEST NOT REQUIRED', 120, 500); });
function makeRoom() {
  box(3.4, 0.07, 1.0, '#3A4048', { p: [0, 0.62, 0.9], to: ROOM }); for (const x of [-1.5, 1.5]) box(0.08, 0.62, 0.8, '#2B3038', { p: [x, 0.31, 0.9], to: ROOM });
  box(3.5, 2.2, 0.08, '#20242A', { p: [0, 1.75, -2.2], to: ROOM }); box(3.3, 0.06, 0.1, ORANGE, { p: [0, 0.68, -2.14], to: ROOM, cast: false });
  plane(3.2, 1.9, slideTex, { p: [0, 1.78, -2.15], to: ROOM });
  const mg = [-1.3, -0.65, 0, 0.65, 1.3].map((x, i) => { const p = makePeg(ROOM); setPeg(p, { x, y: 0, z: 1.75 + 0.12 * Math.abs(i - 2), s: 1.55, face: 0 }); return p; });
  const pres = makePeg(ROOM); setPeg(pres, { x: 1.95, y: 0, z: -1.5, s: 1.55, face: PI - 0.5 });
  return { mg, pres };
}
const RM = makeRoom();
// ===================================================================================== 2D OVERLAYS
function headline(t) {                       // frame 0 hook card
  const k = seg(t, L0(2) - 0.3, L0(2)); if (k >= 1) return; const y = -ein(k) * 460;
  ctx.save(); ctx.translate(W / 2, 225 + y);
  ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(-480 + 10, -135 + 12, 960, 270); ctx.fillStyle = GRAPH; ctx.fillRect(-480, -135, 960, 270);
  ctx.fillStyle = ORANGE; ctx.fillRect(-480, -135, 960, 8); ctx.fillRect(-480, 127, 960, 8);
  tx('NASA GENESIS CAPSULE, UTAH', 0, -84, 36, ORANGE); fitTx('THE CAPSULE IS FALLING.', 0, -10, 80, 900); tx('NO PARACHUTE.', 0, 72, 80, ORANGE); ctx.restore();
}
function masthead(t) {
  const a = (1 - seg(t, END - 0.25, END)) * seg(t, L0(2) - 0.15, L0(2) + 0.15); if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(60, 56);
  ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(6, 8, 300, 66); ctx.fillStyle = GRAPH; ctx.fillRect(0, 0, 300, 66); ctx.fillStyle = ORANGE; ctx.fillRect(0, 60, 300, 6);
  ctx.textAlign = 'left'; ctx.fillStyle = '#FFFFFF'; ctx.font = '900 38px Inter'; ctx.textBaseline = 'middle'; ctx.fillText('FAULT FRAME', 16, 32);
  ctx.fillStyle = ORANGE; ctx.font = '900 30px Inter'; ctx.fillText('No. 7', 320, 34); ctx.restore();
}
function endCard(t) {
  const t0 = END; if (t < t0) return;
  stamp(t, t0 + 0.05, 'ERROR FOUND', W / 2, 520, { size: 124, rot: -0.05, subSize: 44, subs: [['THE SWITCH:', 'DRAWN UPSIDE DOWN', RED2], ['THE TEST FOR DIRECTION:', 'CUT', RED2]] });
  const b = eback(seg(t, t0 + 1.4, t0 + 1.7)); if (b > 0) {
    ctx.save(); ctx.translate(W / 2, 220 - (1 - b) * 400); ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(-330 + 8, -70 + 10, 660, 140); ctx.fillStyle = GRAPH; ctx.fillRect(-330, -70, 660, 140); ctx.fillStyle = ORANGE; ctx.fillRect(-330, -70, 660, 6); ctx.fillRect(-330, 64, 660, 6);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '900 50px Inter'; ctx.fillStyle = '#FFFFFF'; ctx.fillText('FAULTS FOUND: ', -40, 4);
    const f = eback(seg(t, t0 + 1.6, t0 + 1.85)); ctx.save(); ctx.translate(235, 4); ctx.scale(1, t > t0 + 1.6 ? f : 0.01); ctx.fillStyle = ORANGE; ctx.font = '900 76px Inter'; ctx.fillText('7', 0, 0); ctx.restore(); ctx.restore();
  }
  const n = eout(seg(t, t0 + 1.4, t0 + 1.75)); if (n > 0) {
    ctx.save(); ctx.globalAlpha = n; ctx.translate(W / 2, 1440 + (1 - n) * 120);
    ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(-480 + 12, -190 + 14, 960, 380); ctx.fillStyle = PAPER; ctx.fillRect(-480, -190, 960, 380); ctx.fillStyle = GRAPH; ctx.fillRect(-480, -190, 960, 76); ctx.fillStyle = ORANGE; ctx.fillRect(-480, -114, 960, 6);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = ORANGE; ctx.font = '900 42px Inter'; ctx.fillText('NEXT FAULT TOMORROW', 0, -151);
    ctx.fillStyle = INK; ctx.font = '900 56px Inter'; ctx.fillText('A PILOT SUCKED HALFWAY', 0, -52); ctx.fillText('OUT OF HIS JET', 0, 16); ctx.font = '800 42px Inter'; ctx.fillStyle = '#4A5260'; ctx.fillText('1990', 0, 86);
    ctx.fillStyle = RED; ctx.fillRect(-150, 122, 300, 50); ctx.fillStyle = '#FFFFFF'; ctx.font = '900 32px Inter'; ctx.fillText('SUBSCRIBE', 0, 148); ctx.restore();
  }
}
// the sample collector seen through a lens: hexagon plates, particles from a small sun (schematic)
function lensSamples(t, t0, x, y, r) {
  const k = pop(t, t0, 0.3); if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.beginPath(); ctx.arc(8, 10, r, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(14,18,24,0.96)'; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 8; ctx.stroke(); ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r - 6, 0, 7); ctx.clip();
  const cols = ['#E7B84A', '#C9D3DC', '#7FA6C9', '#C9D3DC', '#E7B84A', '#7FA6C9', '#E7B84A']; const hx = (cx, cy, rr, col) => { ctx.fillStyle = col; ctx.strokeStyle = '#0B0E13'; ctx.lineWidth = 4; ctx.beginPath(); for (let i = 0; i < 6; i++) { const an = PI / 6 + i * PI / 3; ctx[i ? 'lineTo' : 'moveTo'](cx + rr * Math.cos(an), cy + rr * Math.sin(an)); } ctx.closePath(); ctx.fill(); ctx.stroke(); };
  const rr = r * 0.2, cx0 = r * 0.2, cy0 = r * 0.22; hx(cx0, cy0, rr, cols[0]); for (let i = 0; i < 6; i++) { const an = i * PI / 3; hx(cx0 + 1.78 * rr * Math.cos(an), cy0 + 1.78 * rr * Math.sin(an), rr, cols[i + 1]); }
  const sx = -r * 0.62, sy = -r * 0.62; const g = ctx.createRadialGradient(sx, sy, 4, sx, sy, r * 0.34); g.addColorStop(0, '#FFE9A8'); g.addColorStop(0.45, '#FFB13A'); g.addColorStop(1, 'rgba(255,140,30,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(sx, sy, r * 0.34, 0, 7); ctx.fill();
  for (let i = 0; i < 12; i++) { const p = ((t - t0) * 0.7 + i / 12) % 1, an = 0.5 + ((i * 37) % 10) / 10 * 0.75, d = r * (0.2 + 1.15 * p), px = sx + d * Math.cos(an), py = sy + d * Math.sin(an); ctx.fillStyle = `rgba(255,215,130,${0.9 * Math.sin(PI * p)})`; ctx.beginPath(); ctx.arc(px, py, 6, 0, 7); ctx.fill(); }
  ctx.restore(); ctx.restore();
}
// the trigger beside a pencil (the board's own comparison: "somewhat smaller than the metal ferrule of a common wooden pencil")
function lensPencil(t, t0, x, y, r) {
  const k = pop(t, t0, 0.3); if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.beginPath(); ctx.arc(8, 10, r, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(14,18,24,0.96)'; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 8; ctx.stroke(); ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r - 6, 0, 7); ctx.clip();
  const py = -r * 0.26, ph = r * 0.3; ctx.fillStyle = '#F2C230'; ctx.fillRect(-r, py - ph / 2, r * 1.12, ph); ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(-r, py + ph * 0.12, r * 1.12, ph * 0.38);
  ctx.fillStyle = '#B9C2CC'; ctx.fillRect(r * 0.12, py - ph / 2 - 3, r * 0.4, ph + 6); ctx.fillStyle = '#8A939E'; for (let i = 0; i < 3; i++) ctx.fillRect(r * (0.17 + i * 0.12), py - ph / 2 - 3, 7, ph + 6);
  ctx.fillStyle = '#E58A8A'; ctx.beginPath(); ctx.roundRect(r * 0.52, py - ph / 2, r * 0.3, ph, [0, 18, 18, 0]); ctx.fill();
  ctx.strokeStyle = ORANGE; ctx.lineWidth = 6; ctx.strokeRect(r * 0.12 - 8, py - ph / 2 - 12, r * 0.4 + 16, ph + 24);
  const sy = r * 0.36, sw = r * 0.33, sh = ph * 0.74; ctx.fillStyle = '#D9DEE4'; ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 5; ctx.beginPath(); ctx.roundRect(r * 0.15, sy - sh / 2, sw, sh, 14); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#F2C230'; ctx.fillRect(r * 0.15 + sw, sy - 5, 34, 10); ctx.fillRect(r * 0.15 - 34, sy - 5, 34, 10);
  ctx.restore(); tx('PENCIL', -r * 0.5, py - ph / 2 - 38, 34, '#FFFFFF'); tx('METAL BAND', r * 0.3, py + ph / 2 + 44, 30, ORANGE); tx('THE SWITCH', -r * 0.3, sy + 4, 38, '#FFFFFF'); ctx.restore();
}
// ===================================================================================== SHOTS
const P01 = [V(0.35, 6.35, 9.8), V(0.42, 6.32, 9.4)], A01 = [V(0.35, 6.0, 0), V(0.4, 6.0, 0)];
function skyOpen(t) { sunAt(0, 6, 0); ground('far'); dust.visible = false; puffs.forEach((p) => p.visible = false); poseClouds(0.25 * t); poseHeli(t, { look: 0.3 }); poseCap(V(KX, capY(t), KZ), tumble(t)); }
function openOverlay(t, tt, o = {}) {
  const c = project(CAP.g.position, cam); ghostChute(c[0], c[1], 0.7, 0.62 + 0.33 * Math.sin(tt * 9));
  if (o.bare) return; const h = project(hookW(), cam); const g = pop(tt, 1.2, 0.3); ring2(h[0], h[1], 52, g, '#FFFFFF', 5); tag('HOOK: READY TO CATCH IT', h[0] - 265, h[1] + 44, { size: 34, ...HOT, scale: g });
  tag('NO PARACHUTE', c[0], c[1] + 105, { size: 38, ...ALARM, scale: pop(tt, 2.4, 0.3) });
}
// ---- 1: frame 0, the helicopter waits with its hook, the capsule falls under an empty parachute outline
function s01(t) { skyOpen(t); const k = ease(seg(t, 0, CUT(2))); shot(k, P01[0], P01[1], A01[0], A01[1]); view(40); paint(SKY, cam); grid2d(0.5); openOverlay(t, t); }
// ---- 2: closer: the two pegs in the bubble watch it fall; what is inside
function s02(t) {
  const u = t - CUT(2); sunAt(0, 6, 0); ground('far'); dust.visible = false; poseClouds(0.25 * t + 0.5 * u); poseHeli(t, { look: 0.3 - 0.5 * seg(u, 1.2, 3.6) }); poseCap(V(KX, capY(t), KZ), tumble(t));
  const k = ease(seg(u, 0, CUT(3) - CUT(2))); shot(k, V(0.95, 7.76, 5.0), V(1.0, 7.7, 4.7), V(0.95, 5.8, -2), V(1.0, 5.8, -2)); view(40); paint(SKY, cam); grid2d(0.5);
  const c = project(CAP.g.position, cam); streaks(c[0], c[1], t, 8, 190, 0.9, 190, 120); ghostChute(c[0], c[1], 0.95, 0.55 + 0.35 * Math.sin(t * 9));
  const t0 = T(2, 'delicate') - 0.2, lx = 300, ly = 520, r = 200; const kk = pop(t, t0, 0.3); if (kk > 0) dashLine([[c[0] - 40, c[1] - 10], [lx + r * 0.72, ly + r * 0.5]], kk, '#FFFFFF', 4, [10, 8]);
  lensSamples(t, t0, lx, ly, r); tag('DELICATE SAMPLES (NASA, 2001)', lx + 40, ly + r + 52, { size: 32, ...DARK, scale: pop(t, t0 + 0.25) }); tag('SOLAR WIND: PARTICLES FROM THE SUN', W / 2, 1440, { size: 36, ...HOT, scale: pop(t, T(2, 'solar') - 0.1) });
  const gr = pop(t, T(2, 'three') - 0.1, 0.3); if (gr > 0) { arrow(880, 1560, 880, 1760, '#FFFFFF', 12, clamp(gr), 1.6); tag2(['BELOW: THE UTAH TEST', 'AND TRAINING RANGE'], 600, 1660, { size: 34, ...DARK, scale: gr }); }
}
// ---- 3: the plan as a ghost drawing; then the trigger beside a pencil
function s03(t) {
  const u = t - CUT(3); sunAt(0, 6, 0); ground('far'); dust.visible = false; poseClouds(0.25 * t); poseHeli(t, { look: 0.25 }); poseCap(V(KX, 20, KZ), [0, 0, 0], { vis: false });
  const k = ease(seg(u, 0, CUT(4) - CUT(3))); shot(k, V(0.9, 6.2, 8.4), V(1.0, 6.25, 7.9), V(0.75, 6.35, 0), V(0.8, 6.4, 0)); view(40); paint(SKY, cam); grid2d(0.5);
  const h = project(hookW(), cam), gx = 800, gy = 640, a = seg(u, 0.1, 0.5) * (1 - 0.75 * seg(t, T(3, 'tiny') - 0.35, T(3, 'tiny') - 0.05));
  if (a > 0) { ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 5; ctx.setLineDash([14, 10]); ctx.beginPath(); ctx.roundRect(gx - 150, gy - 250, 300, 62, 22); ctx.stroke(); for (const kx of [-130, -45, 45, 130]) { ctx.beginPath(); ctx.moveTo(gx + kx, gy - 188); ctx.lineTo(gx, gy - 30); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(gx - 62, gy); ctx.lineTo(gx - 24, gy + 34); ctx.lineTo(gx + 24, gy + 34); ctx.lineTo(gx + 62, gy); ctx.lineTo(gx + 26, gy - 30); ctx.lineTo(gx - 26, gy - 30); ctx.closePath(); ctx.stroke(); ctx.setLineDash([]); ctx.restore();
    const kk = ease(seg(u, 0.5, 1.5)); const ex = lerp(h[0], gx - 60, kk), ey = lerp(h[1], gy - 150, kk); dashLine([[h[0], h[1]], [(h[0] + ex) / 2 + 30, (h[1] + ey) / 2 + 60], [ex, ey]], a, ORANGE, 7, [18, 10]); if (kk > 0.95) ring2(gx - 60, gy - 150, 26, a, ORANGE, 6); }
  tag2(['THE PLAN: HOOK THE PARACHUTE', 'IN MID-AIR (NASA, 2001)'], W / 2, 300, { size: 38, ...DARK, scale: pop(t, CUT(3) + 0.45) * (1 - seg(t, T(3, 'tiny') - 0.3, T(3, 'tiny') - 0.1)) });
  const t1 = T(3, 'tiny') - 0.25; lensPencil(t, t1, W / 2, 660, 290); tag2(['THE TRIGGER: SMALLER THAN A', "PENCIL'S METAL BAND (NASA BOARD)"], W / 2, 1410, { size: 36, ...HOT, scale: pop(t, t1 + 0.35) });
}
// ---- 4: years earlier, the spin table
function s04(t) {
  const u = t - CUT(4); poseBench(t, { eng: { x: 1.55, z: 0.95, face: FACE_NX + 0.6 } }); const k = ease(seg(u, 0, CUT(5) - CUT(4))); shot(k, V(2.9, 2.7, 6.6), V(2.5, 2.4, 5.8), V(0.3, 0.15, 0), V(0.35, 0.15, 0)); view(40); paint(BEN, cam); grid2d(0.5);
  tag('YEARS EARLIER', W / 2, 1420, { size: 46, ...HOT, scale: pop(t, CUT(4) + 0.15) });
  const c = eback(seg(t, T(4, 'spin') - 0.2, T(4, 'spin') + 0.1)); if (c > 0) { card(W / 2, 330, 860, 270, clamp(c), 'PLANNED TEST', ORANGE, 36); tx('SPIN THE BOX', 0, 6, 84, '#FFFFFF'); const d = seg(t, T(4, 'prove') - 0.1, T(4, 'prove') + 0.15); ctx.globalAlpha = clamp(c) * d; tx('CHECKS WHICH WAY THE SWITCHES FACE', 0, 88, 35, ORANGE); ctx.restore(); }
  const a = project(V(0, 1.0, 0), cam); const g = pop(t, T(4, 'spin') + 0.5, 0.3); if (g > 0) { ctx.save(); ctx.globalAlpha = clamp(g) * 0.9; ctx.strokeStyle = ORANGE; ctx.lineWidth = 9; ctx.setLineDash([22, 14]); ctx.beginPath(); ctx.ellipse(a[0], a[1] - 60, 330, 78, 0, PI * 0.15, PI * 1.5); ctx.stroke(); ctx.setLineDash([]); ctx.restore(); }
}
// ---- 5: the schedule slips, the test is cut
function s05(t) {
  const u = t - CUT(5); poseBench(t, { eng: { x: 1.15, z: 1.3, face: FACE_NX + 0.8, lx: 0.2 * seg(t, T(5, 'cut'), T(5, 'cut') + 0.3) } }); const k = ease(seg(u, 0, CUT(6) - CUT(5))); shot(k, V(-1.6, 2.5, 6.2), V(-1.3, 2.3, 5.8), V(0.45, 0.0, 0.3), V(0.45, 0.0, 0.3)); view(40); paint(BEN, cam); grid2d(0.5);
  const f = seg(u, 0.05, 1.5); ctx.save(); ctx.translate(W / 2, 290); ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(-440 + 10, -110 + 12, 880, 220); ctx.fillStyle = 'rgba(16,18,22,0.94)'; ctx.fillRect(-440, -110, 880, 220); ctx.strokeStyle = ORANGE; ctx.lineWidth = 5; ctx.strokeRect(-440, -110, 880, 220);
  tx('SCHEDULE', -300, -62, 40, ORANGE); ctx.fillStyle = '#3A4048'; ctx.fillRect(-390, -14, 780, 56); const due = 0.62; ctx.fillStyle = f > due ? RED2 : ORANGE; ctx.fillRect(-390, -14, 780 * f, 56); ctx.fillStyle = ORANGE; ctx.fillRect(-390, -14, 780 * Math.min(f, due), 56); ctx.fillStyle = '#FFFFFF'; ctx.fillRect(-390 + 780 * due - 4, -34, 8, 96); tx('DUE', -390 + 780 * due, 82, 30, '#FFFFFF'); ctx.restore();
  tag2(['DELIVERY 4 MONTHS LATE', '(NASA BOARD)'], W / 2, 1420, { size: 36, ...DARK, scale: pop(t, T(5, 'slips') - 0.05) });
  stamp(t, T(5, 'cut') - 0.08, 'TEST CUT', W / 2, 640, { size: 118, rot: -0.07 });
}
// ---- 6a: the drawings are checked
function s06a(t) {
  const u = t - CUT(6); poseBench(t, { eng: { x: -0.98, z: 1.55, face: FACE_NX, lx: 0.25 } }); const k = ease(seg(u, 0, 2.6)); shot(k, V(-1.6, 3.5, 6.4), V(-1.6, 3.3, 6.1), V(-1.6, 0.0, 2.1), V(-1.6, 0.0, 2.1)); view(40); paint(BEN, cam); grid2d(0.5);
  tag2(['INSTEAD: THE DRAWINGS', 'ARE INSPECTED (NASA BOARD)'], W / 2, 330, { size: 40, ...DARK, scale: pop(t, CUT(6) + 0.2) });
  const q = project(V(-1.9, 0.02, 1.3), cam); const s = T(6, 'are') + 0.02; const kk = seg(t, s, s + 0.16); if (kk > 0) { ctx.save(); ctx.translate(q[0], q[1] - 40); ctx.rotate(-0.12); const sc = lerp(2.2, 1, eout(kk)); ctx.scale(sc, sc); ctx.globalAlpha = clamp(kk * 3); ctx.strokeStyle = GREEN; ctx.lineWidth = 10; ctx.fillStyle = 'rgba(16,18,22,0.75)'; ctx.beginPath(); ctx.roundRect(-250, -62, 500, 124, 14); ctx.fill(); ctx.stroke(); tx('CHECKED', 0, 4, 88, GREEN); ctx.restore(); }
}
// ---- 6b: someone lifts the box quickly by hand; the lamp lights
function s06b(t) {
  const js = jerks(), k0 = liftK(t, js), lm = lampK(t, js); poseBench(t, { lift: { k: k0, lamp: lm }, armBox: false, sheet: false, table: false, sun: [8, 11, 5] });
  const u = t - S6B(), k = ease(seg(u, 0, CUT(7) - S6B())); shot(k, V(5.3, 1.25, 2.55), V(5.0, 1.2, 2.5), V(0.35, 0.22, 2.2), V(0.35, 0.22, 2.2)); view(40); paint(BEN, cam); grid2d(0.5);
  tag2(['QUICK-LIFT TEST: THE BOX IS', 'RAISED RAPIDLY BY HAND (NASA BOARD)'], W / 2, 330, { size: 36, ...DARK, scale: pop(t, S6B() + 0.15) });
  const b = project(B.liftBox.position, cam); if (k0 > 0.05) { arrow(b[0] - 150, b[1] + 70, b[0] - 150, b[1] - 80 - 60 * k0, ORANGE, 14, clamp(k0 * 2), 1.6); }
  const m = project(V(B.meter.position.x, 0.31, B.meter.position.z), cam); const c = pop(t, T(6, 'connect') - 0.05); if (c > 0) { tag('CONTACT', m[0] + 10, m[1] - 110, { size: 44, bg: GREEN, color: '#0B0E13', rule: '#0B0E13', scale: c }); }
}
const S6B = () => T(6, 'someone') - 0.05;
// ---- 7: the review; one bullet; nobody questions it
function s07(t) {
  const u = t - CUT(7), b = t >= L0(8) - 0.12; RM.mg.forEach((p, i) => { p.lean.rotation.set(0, 0, 0); });
  if (!b) { const k = ease(seg(u, 0, 2.0)); shot(k, V(0.4, 2.85, 7.3), V(0.3, 2.8, 7.0), V(0, 0.86, -2.15), V(0, 0.88, -2.15)); }
  else { const k = ease(seg(t, L0(8) - 0.12, CUT(10))); shot(k, V(-0.04, 1.85, 5.1), V(-0.04, 1.8, 4.85), V(-0.04, 1.55, -2), V(-0.04, 1.55, -2)); }
  view(40); paint(ROOM, cam); grid2d(0.5);
  if (!b) { tag('ONE BULLET, TWO MANAGEMENT REVIEWS', W / 2, 250, { size: 36, ...HOT, scale: pop(t, CUT(7) + 0.25) }); }
  else { const c = eback(seg(t, L0(8) - 0.1, L0(8) + 0.15)); if (c > 0) { card(W / 2, 1480, 960, 260, clamp(c), 'READ ALOUD HERE. WORDS AS QUOTED BY THE NASA BOARD', ORANGE, 30); fitTx('"SEPARATE TEST NOT REQUIRED"', 0, 34, 60, 900, '#FFFFFF'); ctx.restore(); }
    tag('NO DISCUSSION RECALLED (NASA BOARD)', W / 2, 330, { size: 38, ...ALARM, scale: pop(t, T(9, 'nobody') + 0.1) }); }
}
// ---- 8: entry: the capsule hits the air and slows; the timer never starts
const EX = 40; const entryP = (t) => V(EX - 0.25 * (t - CUT(10)), 22 - 0.9 * (t - CUT(10)), 0);
function s08(t) {
  const u = t - CUT(10); sunAt(EX, 20, 0); ground('off'); dust.visible = false; HEL.g.visible = false; poseClouds(1.8 * u, EX, 20); const p = entryP(t); poseCap(p, [0.12 * Math.sin(t * 3), 0.6 * u, 0.22 + 0.05 * Math.sin(t * 5)], { hot: 0.95 - 0.5 * seg(t, T(10, 'slows'), T(10, 'slows') + 1.2), s: 1.25 });
  const k = ease(seg(u, 0, CUT(11) - CUT(10))); aim(cam, V(p.x + 1.3 - 0.3 * k, p.y - 0.9, 5.2 - 0.5 * k), V(p.x + 0.15, p.y - 0.75, 0)); view(40); paint(SKY, cam); grid2d(0.5);
  const c = project(p, cam); streaks(c[0], c[1], t, 10, 330 - 150 * seg(t, T(10, 'slows'), T(10, 'slows') + 1.2), 0.95, 420, 330);
  ghostChute(c[0], c[1], 1.25, (0.35 + 0.35 * Math.sin(t * 11)) * seg(u, 0.5, 0.9));
  tag('8 SEPTEMBER 2004', 235, 190, { size: 30, ...DARK, scale: pop(t, CUT(10) + 0.2) });
  const g = pop(t, T(10, 'slows') - 0.12, 0.3); if (g > 0) { arrow(c[0] + 260, c[1] + 170, c[0] + 260, c[1] - 40, ORANGE, 16, clamp(g), 1.8); tag('SLOWING', c[0] + 250, c[1] + 220, { size: 40, ...HOT, scale: g }); }
  const tc = eback(seg(t, CUT(10) + 0.5, CUT(10) + 0.8)); if (tc > 0) { card(300, 1480, 500, 250, clamp(tc), 'PARACHUTE TIMER', ORANGE, 34); const bl = Math.sin(t * 9) > 0 ? 1 : 0.35; ctx.globalAlpha = clamp(tc) * bl; tx('00:00', 0, 16, 96, RED2); ctx.globalAlpha = clamp(tc); tx('WAITING FOR THE SWITCH', 0, 92, 28, '#FFFFFF'); ctx.restore(); }
  tag2(['DROGUE PARACHUTE DUE', 'AT 33 KM (NASA BOARD)'], 790, 1440, { size: 32, ...DARK, scale: pop(t, T(10, 'air') - 0.1) });
  stamp(t, T(10, 'nothing') - 0.06, 'NOTHING', W / 2, 400, { size: 124, rot: -0.06 });
}
// ---- 9: it tumbles and strikes the desert
const TI = () => T(11, 'desert') + 0.12;
function s09(t) {
  const u = t - CUT(11), ti = TI(), f = seg(t, CUT(11), ti), hit = t >= ti, v = t - ti; sunAt(DESX, 0, 0); ground('site'); clouds.forEach((c) => c.visible = false);
  poseHeli(t, { p: V(DESX - 4.6, 4.3, -6), look: -0.5 });
  const y = lerp(6.0, 0.12, f * f * 0.5 + f * 0.5); if (!hit) poseCap(V(DESX + 0.4, y, 0), [1.9 * u, 0.5 * u, 2.6 * u], { s: 1.15 }); else poseCap(V(DESX + 0.4, 0.2, 0), [0.5, 0.35, 0.5], { crack: true, s: 1.15 });
  dust.visible = hit; dust.position.set(DESX + 0.4, 0.03, 0); if (hit) { const s = 0.5 + 5.5 * eout(seg(v, 0, 1.1)); dust.scale.set(s, s, 1); dust.material.opacity = 0.75 * (1 - seg(v, 0.1, 1.3)); }
  puffs.forEach((p) => { p.visible = hit; if (hit) { const d = p.userData, kk = eout(seg(v, 0, 1.3)); p.position.set(DESX + 0.4 + Math.cos(d.an) * d.sp * kk, 0.15 + d.up * kk * (1 - 0.45 * kk), Math.sin(d.an) * d.sp * kk * 0.6); p.scale.setScalar(d.sz * (0.6 + 1.6 * kk)); p.material.opacity = 0.6 * (1 - seg(v, 0.5, 1.9)); } });
  const sh = hit ? 0.09 * Math.exp(-v * 7) * Math.sin(v * 60) : 0; const k = ease(seg(u, 0, CUT(12) - CUT(11)));
  aim(cam, V(DESX + 2.4 - 0.3 * k, 2.3 + sh, 8.4 - 0.7 * k), V(DESX - 0.3, lerp(3.3, -0.15, ease(f)), 0)); view(40); paint(SKY, cam); grid2d(0.5);
  const c = project(CAP.g.position, cam); if (!hit) streaks(c[0], c[1], t, 8, 200, 0.9, 170, 110);
  tag2(['193 MPH (311 KM/H)', 'NASA BOARD FIGURE'], W / 2 + 120, 560, { size: 46, ...HOT, scale: pop(t, T(11, 'two') - 0.15) });
  tag2(['BOARD: MOST SCIENCE GOALS', 'LIKELY STILL MET'], W / 2, 1420, { size: 38, ...DARK, scale: pop(t, T(11, 'miles') - 0.05) });
}
// ---- 10: the picture, part one: on the drawing every switch sits upside down
function drawSwitchSym(x, y, s, flip, col, dash) { ctx.save(); ctx.translate(x, y); ctx.rotate(flip * PI); ctx.scale(s, s); ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 9; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; if (dash) ctx.setLineDash([16, 12]); ctx.beginPath(); ctx.roundRect(-60, -170, 120, 340, 46); ctx.stroke();
  ctx.setLineDash([]); ctx.beginPath(); ctx.moveTo(0, -80); ctx.lineTo(0, 96); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-30, 54); ctx.lineTo(0, 106); ctx.lineTo(30, 54); ctx.closePath(); ctx.fill(); ctx.fillRect(-36, 132, 72, 14); ctx.restore(); }
function s10(t) {
  const u = t - CUT(12); poseBench(t, { eng: { x: -0.95, z: 1.75, face: FACE_NX - 1.2, lx: 0.22 }, table: false, armBox: false }); const k = ease(seg(u, 0, CUT(13) - CUT(12))); shot(k, V(-1.5, 2.3, 7.6), V(-1.5, 2.3, 7.3), V(-1.45, 2.12, 1.6), V(-1.45, 2.12, 1.6)); view(40); paint(BEN, cam); grid2d(0.5);
  const x0 = 60, y0 = 290, w = 960, h = 790; ctx.save(); ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(x0 + 12, y0 + 14, w, h); ctx.fillStyle = '#17344E'; ctx.fillRect(x0, y0, w, h); ctx.strokeStyle = 'rgba(255,255,255,0.1)'; ctx.lineWidth = 2; for (let x = x0; x <= x0 + w; x += 48) { ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, y0 + h); ctx.stroke(); } for (let y = y0; y <= y0 + h; y += 48) { ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x0 + w, y); ctx.stroke(); }
  ctx.strokeStyle = '#EAF2FA'; ctx.lineWidth = 7; ctx.strokeRect(x0 + 6, y0 + 6, w - 12, h - 12); tx('THE DRAWING: RELAY CARD', x0 + 40, y0 + 62, 44, '#EAF2FA', 'left'); tx('SCHEMATIC, NOT TO SCALE', x0 + 40, y0 + h - 44, 28, '#9FB6CC', 'left');
  ctx.strokeStyle = '#7F9DB8'; ctx.lineWidth = 5; for (const [bx, by, bw, bh] of [[70, 130, 170, 120], [70, 290, 110, 260], [210, 300, 120, 100], [210, 440, 120, 110]]) ctx.strokeRect(x0 + bx, y0 + by, bw, bh); ctx.restore();
  // slowing pushes toward the nose (down); the switches as drawn close the other way (up)
  const hot = t >= T(12, 'upside') - 0.2, pu = hot ? 1 + 0.08 * Math.sin((t - T(12, 'upside')) * 14) * (1 - seg(t, T(12, 'upside'), T(12, 'upside') + 0.6)) : 1;
  for (const sx of [650, 850]) drawSwitchSym(sx, y0 + 400, pu, 1, hot ? ORANGE : '#EAF2FA', false);
  const cl = pop(t, T(12, 'every') - 0.1, 0.3); if (cl > 0) { ctx.save(); ctx.globalAlpha = clamp(cl); tx('EACH SWITCH CLOSES', 750, y0 + 612, 30, hot ? ORANGE : '#EAF2FA'); tx('WHEN PUSHED UP', 750, y0 + 648, 30, hot ? ORANGE : '#EAF2FA'); ctx.restore(); }
  const g = pop(t, T(12, 'drawing') - 0.1, 0.3); if (g > 0) { arrow(x0 + 430, y0 + 250, x0 + 430, y0 + 540, '#FFFFFF', 16, clamp(g), 1.8); ctx.save(); ctx.globalAlpha = clamp(g); tx('SLOWING', x0 + 430, y0 + 196, 32, '#FFFFFF'); tx('PUSHES', x0 + 430, y0 + 596, 32, '#FFFFFF'); tx('DOWN', x0 + 430, y0 + 634, 32, '#FFFFFF'); ctx.restore(); }
  tag('AS DRAWN: INVERTED (NASA BOARD)', 730, y0 + 712, { size: 34, ...ALARM, scale: pop(t, T(12, 'upside') + 0.2) });
  tag('INSTALLED EXACTLY AS DRAWN (NASA BOARD)', W / 2, 1400, { size: 36, ...HOT, scale: pop(t, T(12, 'down') + 0.25) });
}
// ---- 11: the same switch in the transparent capsule during entry: the weight goes the wrong way, the lamp stays dark (ChatGPT's shot)
function s11(t) {
  const u = t - CUT(13); sunAt(EX, 20, 0); ground('off'); dust.visible = false; HEL.g.visible = false; poseClouds(1.8 * u, EX, 20); const p = V(EX, 20 - 0.5 * u, 0); poseCap(p, [0, 0.4 * u, 0.0], { alpha: 0.34, hot: 0.8, s: 3.3 });
  aim(cam, V(p.x, p.y - 0.25, 9.2), V(p.x, p.y - 0.75, 0)); view(40); paint(SKY, cam); grid2d(0.5);
  const c = project(p, cam); streaks(c[0], c[1] - 200, t, 10, 300, 0.7, 520, 400);
  const kw = seg(t, T(13, 'pushes') - 0.15, T(13, 'pushes') + 0.55), sx = W / 2, sy = c[1] - 10; const r = switchCut(sx, sy, 0.98, { inv: true, k: kw });
  tag('THE SAME SWITCH', W / 2, 330, { size: 44, ...HOT, scale: pop(t, CUT(13) + 0.15) });
  const g = pop(t, T(13, 'slowing') - 0.05, 0.3); if (g > 0) { arrow(sx - 250, sy - 150, sx - 250, sy + 170, ORANGE, 18, clamp(g), 1.9); tag2(['SLOWING', 'PUSHES DOWN'], sx - 262, sy - 222, { size: 30, ...DARK, scale: g }); }
  tx('CONTACT', sx + 110, r.yc - 2, 32, '#F2C230', 'left');
  const la = pop(t, T(13, 'away') - 0.1, 0.3); lamp2(sx + 300, r.yc + 120, 34, 0, la); if (la > 0) tag('LAMP DARK', sx + 300, r.yc + 210, { size: 32, ...ALARM, scale: la });
  // the right way up, small, below
  const gk = pop(t, T(13, 'not') - 0.2, 0.3); if (gk > 0) { const kx = 420, ky = 1580; const k2 = seg(t, T(13, 'not') + 0.05, T(13, 'not') + 0.6); const q = switchCut(kx, ky, 0.66 * gk, { inv: false, k: k2, col: GREEN }); lamp2(kx + 250, ky + 20, 30, q.touch ? 1 : 0, gk); tag('RIGHT WAY UP: IT CLOSES', kx + 150, ky - 200, { size: 32, bg: GREEN, color: '#0B0E13', rule: '#0B0E13', scale: gk }); }
  tag('SCHEMATIC, NOT TO SCALE', 800, 1850, { size: 28, ...DARK, scale: pop(t, CUT(13) + 0.6) });
}
// ---- 12: the split: the hand lift against the spin table that never turned
function s12(t) {
  const u = t - CUT(14), js = [CUT(14) + 0.25, CUT(14) + 1.25, CUT(14) + 2.3, CUT(14) + 3.3], k0 = liftK(t, js), lm = lampK(t, js);
  poseBench(t, { lift: { k: k0, lamp: lm }, armBox: false, sheet: false, table: false, sun: [8, 11, 5] }); aim(cam, V(5.3, 1.25, 2.55), V(0.35, 0.45, 2.2)); view(40); R.render(BEN, cam); ctx.drawImage(gl, 0, 480, W, 960, 0, 0, W, 960);
  poseBench(t, { arm: 1.0, sheet: false, eng: { x: 30, z: 0, face: 0 } }); aim(cam, V(2.6, 2.6, 5.8), V(0.1, 0.25, 0)); R.render(BEN, cam); ctx.drawImage(gl, 0, 330, W, 960, 0, 960, W, 960);
  grid2d(0.5); ctx.fillStyle = ORANGE; ctx.fillRect(0, 956, W, 8);
  tag('THE HAND LIFT', 800, 96, { size: 40, ...DARK, scale: pop(t, CUT(14) + 0.1) }); tag('CHECKS: ELECTRICAL CONTACT', W / 2, 800, { size: 40, bg: GREEN, color: '#0B0E13', rule: '#0B0E13', scale: pop(t, T(14, 'checked') - 0.1) });
  tag2(['MANAGERS BELIEVED IT HAD REPLACED', 'THE SPIN (NASA BOARD)'], W / 2, 896, { size: 30, ...DARK, scale: pop(t, T(14, 'contact') + 0.25) });
  tag('THE SPIN TEST', 250, 1340, { size: 40, ...DARK, scale: pop(t, T(14, 'cancelled') - 0.15) }); stamp(t, T(14, 'cancelled') + 0.05, 'CUT', 780, 1560, { size: 120, rot: -0.1 });
  tag('WOULD HAVE CHECKED: DIRECTION', W / 2, 1790, { size: 40, ...HOT, scale: pop(t, T(14, 'direction') - 0.45) });
}
// ---- 15: back to frame 0 (the loop): the helicopter still waits, the parachute outline stays empty
const S15 = () => T(15, 'the') - 0.15;
function s15(t, bare = false) { const tt = t - S15(); skyOpen(tt); shot(ease(seg(tt, 0, CUT(2))), P01[0], P01[1], A01[0], A01[1]); view(40); paint(SKY, cam); grid2d(0.5); openOverlay(t, tt, { bare });
  if (!bare) { const c = project(CAP.g.position, cam); tag('NEVER TOLD TO OPEN', c[0] - 150, c[1] - 300, { size: 40, ...DARK, scale: pop(t, T(15, 'never') - 0.1) }); } }
function sEnd(t) { s15(t, true); scrim(0.62); }

// ===================================================================================== TIMELINE
const SHOTS = [[0, s01], [CUT(2), s02], [CUT(3), s03], [CUT(4), s04], [CUT(5), s05], [CUT(6), s06a], [S6B(), s06b], [CUT(7), s07], [L0(8) - 0.12, s07], [CUT(10), s08], [CUT(11), s09], [CUT(12), s10], [CUT(13), s11], [CUT(14), s12], [S15(), s15], [END, sEnd]];
export function frame(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = 'none'; ctx.setLineDash([]); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); cam.up.set(0, 1, 0);
  let i = 0; while (i + 1 < SHOTS.length && t >= SHOTS[i + 1][0]) i++;
  SHOTS[i][1](t);
  let fl = 0; for (const [c] of SHOTS) if (c > 0 && t >= c && t < c + 0.08) fl = Math.max(fl, (1 - (t - c) / 0.08) * 0.14);
  finish(t, { flash: fl, caps: t < END, overlay: () => { masthead(t); endCard(t); }   /* LEAD PLAN 16 and 17 (2026-12-07): no headline card on frame 0 */ });
  window.missing = [...MISSING];
}
window.frame = frame; window.DUR = DUR; window.ready = true;
