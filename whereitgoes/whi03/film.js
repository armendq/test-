// WHAT HAPPENS IF 3 (CutSignal HQ): What Happens If You Blink While Watching This? Card WHI-B4, LEAD PLAN 30b (WHI1 to WHI8).
// TODAY line 2026-12-11, one named change: length 25 to 35 s, the mechanism in two or three quick steps, the biggest surprise last, then the loop.
// WHAT HAPPENS IF 2's opening stays: the title question from 0.0 s, Hugo's face close and lit in frame 0, no taped phrase over line 1.
// Cast: the round clay figures of talewend/house_pilot/kit (cast.js), the returning lead HUGO and five invented viewers. Never the block cast.
// Look: CutSignal's captions (black words on yellow tape, red key words), white tags with a red rule, the WHAT HAPPENS IF stamp.
// Dramatized: Hugo, his sofa and TV, the lab, the viewers and the cartoon on the screens are invented. The see-through head, the light path,
// the brain glow and the blink timeline are schematic. Facts in sources.md.
import { THREE, W, H, ctx, R, clamp, lerp, seg, ease, eout, V, soft, basic, mesh, box, rbox, cyl, sph, grp, canvasTex, glow, camera, project, paint } from '../../talewend/house_pilot/kit/core.js';
import { person } from '../../talewend/house_pilot/kit/cast.js';
import { plankTex } from '../../talewend/house_pilot/kit/sets.js';

await Promise.all([document.fonts.load('900 60px Inter'), document.fonts.load('800 40px Inter'), document.fonts.load('700 30px Inter')]);
const TM = await (await fetch('./timing.json')).json();
const CAPS = await (await fetch('./captions.json')).json();
const T = (l, w) => { const v = TM.w[`${l}:${w}`]; if (v === undefined) throw new Error(`no word ${l}:${w}`); return v; };
const L0 = (l) => TM.lines[l - 1].t0, L1 = (l) => TM.lines[l - 1].t1;
const LAST = TM.last, DUR = TM.dur, PI = Math.PI;
const RED = '#D7262E', YEL = '#FFD23F', INK = '#111111';
const eback = (x) => { const c = 1.70158; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const cam = camera(30);
const look = (p, l, f = 30) => { cam.position.copy(p); cam.up.set(0, 1, 0); cam.lookAt(l); if (cam.fov !== f || cam.aspect !== W / H) { cam.fov = f; cam.aspect = W / H; cam.updateProjectionMatrix(); } cam.updateMatrixWorld(true); };
const P2 = (v) => project(v, cam);

// ---------------------------------------------------------------- 2D in the CutSignal look
function drawCaption(t) {
  const c = CAPS.find(c => t >= c.t0 && t < c.t1); if (!c) return;
  const k = eback(seg(t, c.t0, c.t0 + 0.09)); const size = c.text.length > 12 ? 86 : 104;
  ctx.save(); ctx.translate(W / 2, H * 0.66); ctx.rotate(-0.02); ctx.scale(0.85 + 0.15 * k, 0.85 + 0.15 * k);
  ctx.font = `900 ${size}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const w = ctx.measureText(c.text).width + size * 0.8, h = size * 1.32;
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(-w / 2 + 8, -h / 2 + 10, w, h);
  ctx.fillStyle = YEL; ctx.beginPath(); ctx.moveTo(-w / 2, -h / 2);
  for (let i = 0; i <= 6; i++) ctx.lineTo(-w / 2 + (i % 2 ? 7 : 0), -h / 2 + h * i / 6); ctx.lineTo(w / 2, h / 2);
  for (let i = 6; i >= 0; i--) ctx.lineTo(w / 2 - (i % 2 ? 7 : 0), -h / 2 + h * i / 6); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fillRect(-w / 2, -h / 2, w, h * 0.22);
  ctx.fillStyle = c.hi ? RED : INK; ctx.fillText(c.text, 0, size * 0.04); ctx.restore();
}
function tag(text, x, y, o = {}) {
  const s = o.scale ?? 1; if (s <= 0.001 || (o.a ?? 1) <= 0) return; const size = o.size ?? 46;
  ctx.save(); ctx.globalAlpha = o.a ?? 1; ctx.translate(x, y); ctx.rotate(o.rot ?? 0); ctx.scale(s, s);
  ctx.font = `800 ${size}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const w = ctx.measureText(text).width + size * 0.9, h = size * 1.5;
  ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 6, -h / 2 + 8, w, h, 14); ctx.fill();
  ctx.fillStyle = o.bg ?? '#FFFFFF'; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 14); ctx.fill();
  ctx.fillStyle = o.rule ?? RED; ctx.fillRect(-w / 2, -h / 2, 14, h);
  ctx.fillStyle = o.color ?? INK; ctx.fillText(text, 7, size * 0.04); ctx.restore();
}
function chip(text, x, y, a = 1, o = {}) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = 0.9 * a; ctx.font = `700 ${o.size ?? 30}px Inter`; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; const w = ctx.measureText(text).width + 36; ctx.fillStyle = o.bg ?? 'rgba(17,17,17,0.6)'; ctx.beginPath(); ctx.roundRect(x, y - 33, w, 46, 10); ctx.fill(); ctx.fillStyle = o.color ?? '#fff'; ctx.fillText(text, x + 18, y); ctx.restore(); }
const dramatized = (a = 1) => chip('DRAMATIZED', 56, 150, a);
const schematic = (a = 1) => chip('SCHEMATIC', 56, 150, a, { bg: 'rgba(17,17,17,0.66)' });
function stamp(text, x, y, k, o = {}) {
  if (k <= 0) return; const s = lerp(1.9, 1, eout(clamp(k * 1.6))), a = clamp(k * 3), size = o.size ?? 92;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(o.rot ?? -0.1); ctx.scale(s, s);
  ctx.font = `900 ${size}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const w = ctx.measureText(text).width + size * 0.7, h = size * 1.45; ctx.strokeStyle = RED; ctx.lineWidth = Math.max(6, size * 0.13);
  ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 16); ctx.stroke(); ctx.lineWidth = Math.max(3, size * 0.045); ctx.beginPath(); ctx.roundRect(-w / 2 + 14, -h / 2 + 14, w - 28, h - 28, 10); ctx.stroke();
  ctx.fillStyle = RED; ctx.fillText(text, 0, size * 0.05); ctx.restore();
}

// ---------------------------------------------------------------- blinks: a real blink is about a tenth of a second; drawn a little longer so it reads at 30 fps
function blinkAt(t, tb) { const x = t - tb; if (x < -0.08 || x > 0.2) return 0; if (x < 0) return (x + 0.08) / 0.08; if (x < 0.06) return 1; return 1 - (x - 0.06) / 0.14; }
const blinks = (t, list) => list.reduce((m, tb) => Math.max(m, blinkAt(t, tb)), 0);

// ---------------------------------------------------------------- the show on every screen: an invented clay-style cartoon (a juggler on a stage) that walks off at the pause
function drawShow(g, w, h, t, leave = 0) {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#9FD3F5'); gr.addColorStop(0.72, '#DDF0FA'); gr.addColorStop(0.72, '#F2C46A'); gr.addColorStop(1, '#E0A84E'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(255,255,255,0.8)'; for (let i = 0; i < 3; i++) { const cx = ((i * 0.37 + t * 0.03) % 1.2 - 0.1) * w; g.beginPath(); g.ellipse(cx, h * (0.16 + 0.07 * i), w * 0.08, h * 0.05, 0, 0, 7); g.fill(); }
  const x = w * (0.42 + 0.75 * ease(clamp(leave))), y = h * 0.6, s = h * 0.17, bob = Math.abs(Math.sin(t * 7)) * s * 0.12;
  if (leave < 1) {
    g.save(); g.translate(x, y - bob);
    g.fillStyle = '#E8642C'; g.beginPath(); g.ellipse(0, 0, s * 0.62, s * 0.78, 0, 0, 7); g.fill();       // body
    g.fillStyle = '#F4C9A2'; g.beginPath(); g.arc(0, -s * 1.12, s * 0.46, 0, 7); g.fill();                // head
    g.fillStyle = '#2A1B12'; g.beginPath(); g.arc(-s * 0.15, -s * 1.16, s * 0.07, 0, 7); g.arc(s * 0.17, -s * 1.16, s * 0.07, 0, 7); g.fill();
    g.strokeStyle = '#2A1B12'; g.lineWidth = s * 0.06; g.beginPath(); g.arc(0, -s * 1.02, s * 0.18, 0.2, PI - 0.2); g.stroke();
    g.fillStyle = '#3A4A7A'; g.fillRect(-s * 0.42, s * 0.62, s * 0.26, s * 0.45); g.fillRect(s * 0.16, s * 0.62, s * 0.26, s * 0.45);
    if (leave <= 0) for (let i = 0; i < 3; i++) { const ph = t * 3.2 + i * 2.1, bx = Math.sin(ph) * s * 0.75, by = -s * 1.9 - Math.abs(Math.cos(ph)) * s * 0.9; g.fillStyle = ['#D7262E', '#2F7FD0', '#3FA34D'][i]; g.beginPath(); g.arc(bx, by, s * 0.16, 0, 7); g.fill(); }
    g.restore();
  }
}
const SHOW = canvasTex(320, 180, () => {}); const showG = SHOW.userData.g;

// ---------------------------------------------------------------- Hugo (WHI6: the returning lead) and five invented viewers
const HUGO_DEF = { h: 1.80, hr: 0.145, skin: 0xD6A07A, hair: 0x4E3322, style: 'short', top: 0xCDBA94, bottom: 0x39435E, feet: 0x5B4A3F, hem: true, collar: true, cuff: true, sw: 0.25, eye: 0x2A1B12 };
const hugo = person(HUGO_DEF);
const into = (scene, ...objs) => objs.forEach((o) => { if (o.parent !== scene) scene.add(o); });
const SEAT = 0.47;
function sitAt(f, scene, x, z, o = {}) {      // seated, facing +z
  into(scene, f.root); f.legs(o.legs ?? true); f.root.position.set(x, SEAT + 0.04 - f.legLen, z); f.root.rotation.set(0, o.ry ?? 0, 0);
  f.pose(Object.assign({ legL: { f: 1.5, k: 1.45, o: 0.06 }, legR: { f: 1.5, k: 1.45, o: 0.06 }, lean: -0.06, armL: { f: 0.55, o: 0.18, e: 1.0 }, armR: { f: 0.55, o: 0.18, e: 1.0 } }, o.pose || {}));
  f.root.updateMatrixWorld(true);
}
const headW = (f) => f.head.getWorldPosition(new THREE.Vector3());
// goggles (the lab only): black light-proof goggles over the eyes, a strap round the head
const gog = grp({ to: hugo.head }); { const hr = HUGO_DEF.hr; rbox(hr * 1.38, hr * 0.42, hr * 0.34, soft(0x16171B, { roughness: 0.5 }), { p: [0, hr * 0.06, hr * 0.84], to: gog, rad: hr * 0.12 });
  mesh(new THREE.TorusGeometry(hr * 1.03, hr * 0.05, 8, 32), soft(0x22242A), { p: [0, hr * 0.08, 0], r: [PI / 2, 0, 0], s: [1, 1.04, 1], to: gog }); } gog.visible = false;

// ---------------------------------------------------------------- the living room at night, the TV on
const LR = new THREE.Scene(); LR.background = new THREE.Color(0x0C1120);
const TVZ = 2.15, TVY = 1.0;
const tvL = new THREE.PointLight(0xC8DCFF, 7.5, 7, 1.3);
{ LR.add(new THREE.HemisphereLight(0x7E8CB8, 0x1A1820, 0.6)); tvL.position.set(0, TVY, TVZ - 0.25); LR.add(tvL);
  const lamp = new THREE.PointLight(0xFFB868, 3.2, 5, 1.5); lamp.position.set(-1.25, 1.55, -0.75); LR.add(lamp);
  const wallM = soft(0x2A3450, { roughness: 0.95 });
  mesh(new THREE.PlaneGeometry(6, 3), wallM, { p: [0, 1.4, -1.05], to: LR, cast: false });
  mesh(new THREE.PlaneGeometry(6, 3), soft(0x253049), { p: [-2.0, 1.4, 0.8], r: [0, PI / 2, 0], to: LR, cast: false });
  mesh(new THREE.PlaneGeometry(6, 3), soft(0x253049), { p: [2.0, 1.4, 0.8], r: [0, -PI / 2, 0], to: LR, cast: false });
  mesh(new THREE.PlaneGeometry(6, 6), new THREE.MeshStandardMaterial({ map: plankTex([3, 3], 7, [92, 66, 46]), roughness: 0.85 }), { r: [-PI / 2, 0, 0], to: LR, cast: false });
  const sofaM = soft(0x8A4B3C, { roughness: 0.95 }), sofaD = soft(0x733C30, { roughness: 0.95 });
  rbox(2.1, 0.44, 0.95, sofaM, { p: [0, 0.24, -0.32], to: LR, rad: 0.08 }); rbox(2.1, 0.8, 0.24, sofaD, { p: [0, 0.62, -0.74], r: [-0.12, 0, 0], to: LR, rad: 0.1 });
  for (const s of [-1, 1]) rbox(0.22, 0.62, 0.95, sofaD, { p: [s * 1.06, 0.36, -0.32], to: LR, rad: 0.09 });
  rbox(0.42, 0.34, 0.14, soft(0xD9B44A), { p: [0.72, 0.6, -0.55], r: [-0.2, -0.2, 0.08], to: LR, rad: 0.06 });          // a cushion
  // the floor lamp behind, left
  cyl(0.018, 0.018, 1.5, soft(0x2A2A2A), { p: [-1.25, 0.75, -0.75], to: LR }); cyl(0.2, 0.26, 0.28, soft(0xF2D9AE, { emissive: 0xFFB868, emissiveIntensity: 0.6 }), { p: [-1.25, 1.55, -0.75], to: LR, cast: false });
  glow(0xFFB868, 0.9, { p: [-1.25, 1.55, -0.75], a: 0.5, to: LR });
  // the TV: a low cabinet, a dark frame, the screen facing the sofa
  rbox(1.6, 0.48, 0.42, soft(0x3A2C24, { roughness: 0.7 }), { p: [0, 0.24, TVZ + 0.08], to: LR, rad: 0.03 });
  rbox(1.34, 0.8, 0.06, soft(0x111215, { roughness: 0.4 }), { p: [0, TVY, TVZ + 0.03], to: LR, rad: 0.02 });
  mesh(new THREE.PlaneGeometry(1.26, 0.71), new THREE.MeshBasicMaterial({ map: SHOW, toneMapped: false }), { p: [0, TVY, TVZ - 0.005], r: [0, PI, 0], to: LR, cast: false, recv: false });
  glow(0xBFD8FF, 2.2, { p: [0, TVY, TVZ - 0.1], a: 0.35, to: LR }); }

// ---------------------------------------------------------------- the lab: a dark room, a stool, a light source on a stand with a fibre to the mouth (schematic)
const LAB = new THREE.Scene(); LAB.background = new THREE.Color(0x151822);
const fibreM = new THREE.MeshBasicMaterial({ color: 0xBFF4FF, toneMapped: false }); let fibre = null, fibreGlow = null;
{ LAB.add(new THREE.HemisphereLight(0xA8B4D8, 0x202028, 0.8));
  const key = new THREE.PointLight(0xE8F0FF, 6, 6, 1.3); key.position.set(0.9, 2.0, 1.4); LAB.add(key);
  const rim = new THREE.PointLight(0x7FA6FF, 3, 5, 1.5); rim.position.set(-1.4, 1.6, -0.8); LAB.add(rim);
  const gridTex = canvasTex(256, 256, (g) => { g.fillStyle = '#2A2F3C'; g.fillRect(0, 0, 256, 256); g.strokeStyle = 'rgba(160,170,190,0.16)'; g.lineWidth = 2; for (let i = 0; i <= 256; i += 32) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 256); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(256, i); g.stroke(); } }, { repeat: [6, 3] });
  mesh(new THREE.PlaneGeometry(8, 4), new THREE.MeshStandardMaterial({ map: gridTex, roughness: 0.95 }), { p: [0, 2, -1.4], to: LAB, cast: false });
  mesh(new THREE.PlaneGeometry(8, 4), new THREE.MeshStandardMaterial({ map: gridTex, roughness: 0.95 }), { p: [2.2, 2, 0], r: [0, -PI / 2, 0], to: LAB, cast: false });
  mesh(new THREE.PlaneGeometry(8, 8), soft(0x3A3F4C), { r: [-PI / 2, 0, 0], to: LAB, cast: false });
  cyl(0.2, 0.22, 0.06, soft(0x5A6070), { p: [0, SEAT - 0.03, 0], to: LAB }); cyl(0.03, 0.03, SEAT - 0.05, soft(0x8A8F9A, { metalness: 0.5, roughness: 0.4 }), { p: [0, (SEAT - 0.05) / 2, 0], to: LAB });
  // the light source on its stand, in front and to Hugo's left
  cyl(0.025, 0.025, 1.0, soft(0x8A8F9A, { metalness: 0.5, roughness: 0.4 }), { p: [0.62, 0.5, 0.55], to: LAB }); rbox(0.26, 0.16, 0.2, soft(0xE6E8EE), { p: [0.62, 1.08, 0.55], to: LAB, rad: 0.03 });
  sph(0.025, basic(0xBFF4FF), { p: [0.5, 1.08, 0.55], to: LAB, cast: false }); }
function placeFibre() {      // a thin glowing fibre from the source to Hugo's lips (built once he is seated)
  const a = V(0.5, 1.08, 0.55), b = hugo.mouthPos().add(V(0, -0.004, 0.01)); const mid = a.clone().lerp(b, 0.5).add(V(0, -0.12, 0.05));
  const curve = new THREE.QuadraticBezierCurve3(a, mid, b); fibre = new THREE.Mesh(new THREE.TubeGeometry(curve, 40, 0.0045, 8, false), fibreM); LAB.add(fibre);
  fibreGlow = glow(0xBFF4FF, 0.08, { p: [b.x, b.y, b.z], a: 0.9, to: LAB });
}

// ---------------------------------------------------------------- the booths: one viewer per tile, lit by the screen just below the lens
const BOOTH = new THREE.Scene(); BOOTH.background = new THREE.Color(0x10131C);
const scrL = new THREE.PointLight(0xC8DCFF, 6.5, 4, 1.3);
{ BOOTH.add(new THREE.HemisphereLight(0x7E8CB8, 0x1A1820, 0.55)); scrL.position.set(0, 1.05, 0.75); BOOTH.add(scrL);
  const rim = new THREE.PointLight(0xFFB868, 2.2, 4, 1.5); rim.position.set(-0.8, 1.7, -0.7); BOOTH.add(rim);
  mesh(new THREE.PlaneGeometry(4, 3), soft(0x283048, { roughness: 0.95 }), { p: [0, 1.4, -0.85], to: BOOTH, cast: false });
  for (const s of [-1, 1]) mesh(new THREE.PlaneGeometry(2, 3), soft(0x323A54, { roughness: 0.95 }), { p: [s * 0.62, 1.4, 0.1], r: [0, -s * PI / 2, 0], to: BOOTH, cast: false });   // booth partitions
  rbox(1.3, 0.05, 0.6, soft(0x5A4636, { roughness: 0.7 }), { p: [0, 0.76, 0.62], to: BOOTH, rad: 0.015 }); }                                  // the desk edge
const VIEW_DEFS = [
  HUGO_DEF,
  { h: 1.66, hr: 0.14, skin: 0xC98C6A, hair: 0x1E1A18, style: 'bun', top: 0x5E8C6A, bottom: 0x39405A, hem: true, collar: true, cuff: true },
  { h: 1.78, hr: 0.143, skin: 0x8D5A3C, hair: 0x1A1412, style: 'short', top: 0xB0503A, bottom: 0x2E3440, glasses: 0x222222, hem: true, collar: true, cuff: true, sw: 0.245 },
  { h: 1.64, hr: 0.138, skin: 0xE8BFA0, hair: 0xB5652E, style: 'bob', top: 0x4A6FA0, bottom: 0x39405A, hem: true, collar: true, cuff: true },
  { h: 1.76, hr: 0.143, skin: 0xD9A88A, hair: 0xD8D4CC, brow: 0xBDB6AC, style: 'short', beard: 0xCFCBC2, top: 0x6B5B4A, bottom: 0x3A342C, hem: true, collar: true, cuff: true, sw: 0.245 },
  { h: 1.68, hr: 0.14, skin: 0x6E4430, hair: 0x151010, style: 'lowbun', top: 0xD9B44A, bottom: 0x39405A, hem: true, collar: true, cuff: true },
];
const viewers = VIEW_DEFS.map((d, i) => (i === 0 ? person(d) : person(d)));
viewers.forEach((f) => { sitAt(f, BOOTH, 0, 0, { legs: false }); f.root.visible = false; });
const camT = new THREE.PerspectiveCamera(30, 540 / 640, 0.03, 50);

// ---------------------------------------------------------------- shot helpers
let caption = true, flash = 0;
function finish(t) {
  const vg = ctx.createRadialGradient(W / 2, H * 0.46, H * 0.3, W / 2, H * 0.5, H * 0.75); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(10,8,6,0.32)'); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  if (flash > 0) { ctx.fillStyle = `rgba(255,255,255,${flash})`; ctx.fillRect(0, 0, W, H); }
  if (caption) drawCaption(t);
}
function tvFlicker(t) { tvL.intensity = 7.0 + 0.8 * Math.sin(t * 5.3) + 0.5 * Math.sin(t * 13.1); }
function sofaHugo(t, lid, o = {}) {
  gog.visible = false; sitAt(hugo, LR, 0, -0.28, { pose: Object.assign({ head: [0.02 * Math.sin(t * 0.6), -0.04, 0], lid, look: [0, -0.05], smile: 0.12, brow: 0.15 }, o) });
}
// the inset WHAT REACHES THE EYE: an eye-shaped window onto the show; it goes black only when the lid is down
function eyeInset(t, cx, cy, r, k, lid, label = true) {
  if (k <= 0) return; ctx.save(); ctx.globalAlpha = k;
  const alm = (rr, dx = 0, dy = 0) => { ctx.beginPath(); ctx.moveTo(cx - rr * 1.5 + dx, cy + dy); ctx.quadraticCurveTo(cx + dx, cy - rr * 1.25 + dy, cx + rr * 1.5 + dx, cy + dy); ctx.quadraticCurveTo(cx + dx, cy + rr * 1.25 + dy, cx - rr * 1.5 + dx, cy + dy); ctx.closePath(); };
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; alm(r + 14, 8, 10); ctx.fill(); ctx.fillStyle = '#FFFFFF'; alm(r + 14); ctx.fill();
  ctx.save(); alm(r); ctx.clip(); ctx.drawImage(SHOW.userData.canvas, cx - r * 1.6, cy - r * 0.9, r * 3.2, r * 1.8);
  if (lid > 0) { ctx.fillStyle = `rgba(0,0,0,${clamp(lid * 1.15)})`; ctx.fillRect(cx - r * 2, cy - r * 2, r * 4, r * 4); }
  ctx.restore(); ctx.restore();
  if (label) tag('WHAT REACHES THE EYE', cx, cy + r + 56, { size: 32, a: k });
}
function screenGlow(t) {         // the screen just below the lens: a cool glow from the bottom edge and its bright rim
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; const a = 0.5 + 0.06 * Math.sin(t * 5.3);
  const g = ctx.createLinearGradient(0, H, 0, H * 0.62); g.addColorStop(0, `rgba(150,195,255,${a})`); g.addColorStop(1, 'rgba(120,170,255,0)'); ctx.fillStyle = g; ctx.fillRect(0, H * 0.62, W, H * 0.38); ctx.restore();
  ctx.save(); ctx.fillStyle = '#0B0C10'; ctx.fillRect(0, H - 70, W, 70); const g2 = ctx.createLinearGradient(0, H - 70, 0, H - 52); g2.addColorStop(0, 'rgba(225,240,255,0.95)'); g2.addColorStop(1, 'rgba(160,200,255,0)'); ctx.fillStyle = g2; ctx.fillRect(0, H - 70, W, 18); ctx.restore();
}
function updateShow(t, leave = 0) { drawShow(showG, 320, 180, t, leave); SHOW.needsUpdate = true; }

// ---------------------------------------------------------------- the see-through head (schematic, 2D over the profile render)
function xray(o) {
  const C = P2(headW(hugo)), e3 = hugo.eyes[0].g.getWorldPosition(new THREE.Vector3()), E = P2(e3), M = P2(hugo.mouthPos());
  const top = P2(headW(hugo).add(V(0, HUGO_DEF.hr, 0))), Rr = Math.abs(C[1] - top[1]) * 1.04;
  ctx.save();
  // the head turns see-through
  ctx.globalAlpha = o.k ?? 1; ctx.fillStyle = 'rgba(196,228,255,0.62)'; ctx.beginPath(); ctx.arc(C[0], C[1], Rr, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(C[0] + Rr * 0.22, C[1] + Rr * 0.78, Rr * 0.62, Rr * 0.36, 0.2, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(C[0], C[1], Rr * 0.97, 0, 7); ctx.stroke();
  // brain areas: back (visual), top (parietal), front (prefrontal); they dim with each blink
  const bk = (o.brain ?? 0) * (1 - 0.8 * (o.dim ?? 0));
  if ((o.brain ?? 0) > 0) for (const [dx, dy, rx, ry] of [[-0.6, -0.12, 0.26, 0.2], [-0.12, -0.62, 0.3, 0.17], [0.42, -0.46, 0.24, 0.18]]) {
    const x = C[0] + dx * Rr, y = C[1] + dy * Rr; ctx.save(); ctx.globalAlpha = (o.brain ?? 0) * 0.35; ctx.strokeStyle = '#8A93A8'; ctx.lineWidth = 3; ctx.setLineDash([10, 8]); ctx.beginPath(); ctx.ellipse(x, y, rx * Rr, ry * Rr, 0, 0, 7); ctx.stroke(); ctx.restore();
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(x, y, 0, x, y, rx * Rr * 1.25); g.addColorStop(0, `rgba(255,150,40,${0.95 * bk})`); g.addColorStop(0.6, `rgba(255,110,30,${0.55 * bk})`); g.addColorStop(1, 'rgba(255,90,20,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, y, rx * Rr * 1.25, ry * Rr * 1.25, 0, 0, 7); ctx.fill(); ctx.restore();
  }
  // the eyeball, its back (the retina) and the lid in front
  const re = Rr * 0.17, ex = E[0] - re * 0.55, ey = E[1];
  ctx.fillStyle = 'rgba(255,255,255,0.95)'; ctx.beginPath(); ctx.arc(ex, ey, re, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(80,90,110,0.8)'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#3B2A1E'; ctx.beginPath(); ctx.ellipse(ex + re * 0.9, ey, re * 0.14, re * 0.42, 0, 0, 7); ctx.fill();
  const lit = o.lit ?? 0; ctx.save(); ctx.lineCap = 'round';
  ctx.strokeStyle = lit > 0 ? `rgba(255,${Math.round(lerp(120, 70, lit))},40,${0.4 + 0.6 * lit})` : 'rgba(150,70,60,0.5)'; ctx.lineWidth = 12; ctx.beginPath(); ctx.arc(ex, ey, re * 0.9, PI * 0.62, PI * 1.38); ctx.stroke();
  if (lit > 0) { ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(ex - re * 0.85, ey, 0, ex - re * 0.85, ey, re * 1.1); g.addColorStop(0, `rgba(255,140,60,${0.8 * lit})`); g.addColorStop(1, 'rgba(255,90,30,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(ex - re * 0.85, ey, re * 1.1, 0, 7); ctx.fill(); }
  ctx.restore();
  const bl = o.blink ?? 0; if (bl > 0) { ctx.fillStyle = '#D9A27E'; ctx.beginPath(); ctx.ellipse(ex + re * 0.82, ey, re * 0.42, re * 1.08 * bl, 0, -PI / 2, PI / 2); ctx.fill(); ctx.strokeStyle = '#A8735A'; ctx.lineWidth = 4; ctx.stroke(); }
  if ((o.goggle ?? 0) > 0) { ctx.save(); ctx.globalAlpha = 0.8 * o.goggle; ctx.fillStyle = '#16171B'; ctx.beginPath(); ctx.roundRect(ex + re * 1.05, ey - re * 1.35, re * 0.6, re * 2.7, 14); ctx.fill(); ctx.restore(); }
  // the roof of the mouth and the light from the fibre, up through it to the back of the eye
  const mx = M[0] - Rr * 0.02, my = M[1];
  ctx.strokeStyle = 'rgba(200,110,110,0.9)'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(mx, my - Rr * 0.06); ctx.quadraticCurveTo(mx - Rr * 0.28, my - Rr * 0.2, mx - Rr * 0.6, my - Rr * 0.08); ctx.stroke();
  ctx.strokeStyle = 'rgba(190,244,255,0.95)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(W + 40, my + Rr * 0.3); ctx.quadraticCurveTo(mx + Rr * 0.5, my + Rr * 0.25, mx - Rr * 0.12, my - Rr * 0.02); ctx.stroke();
  const bp = o.beam ?? 0; if (bp > 0) {
    const p0 = [mx - Rr * 0.12, my - Rr * 0.04], p1 = [mx - Rr * 0.4, my - Rr * 0.45], p2 = [ex - re * 0.85, ey + re * 0.2];
    const pt = (u) => [lerp(lerp(p0[0], p1[0], u), lerp(p1[0], p2[0], u), u), lerp(lerp(p0[1], p1[1], u), lerp(p1[1], p2[1], u), u)];
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
    for (const [lw, a] of [[46, 0.18], [22, 0.4], [8, 0.95]]) { ctx.strokeStyle = `rgba(200,245,255,${a})`; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(...p0); for (let i = 1; i <= 30; i++) { const u = (i / 30) * bp; ctx.lineTo(...pt(u)); } ctx.stroke(); }
    const h = pt(bp); const g = ctx.createRadialGradient(h[0], h[1], 0, h[0], h[1], 60); g.addColorStop(0, 'rgba(230,252,255,0.9)'); g.addColorStop(1, 'rgba(160,230,255,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(h[0], h[1], 60, 0, 7); ctx.fill(); ctx.restore();
  }
  ctx.restore();
  return { C, Rr, ex, ey, re, mx, my };
}
function profileCam(t, dist = 1.15, k = 0, aimDy = 0.02) { const hp = headW(hugo); look(V(hp.x - dist, hp.y + 0.03, hp.z + 0.06 + 0.04 * k), V(hp.x, hp.y - aimDy, hp.z + 0.06), 30); }

// ---------------------------------------------------------------- cuts
const C = {};
C.s01 = 0; C.s02 = L0(2) - 0.05; C.s03 = L0(3) - 0.08; C.s03b = T(3, 'through') - 0.12; C.s04 = L0(4) - 0.08; C.s05 = L0(5) - 0.08;
C.s06 = L0(6) - 0.08; C.s07 = L0(7) - 0.08; C.s08 = L0(8) - 0.08; C.s09 = L0(9) - 0.1;
const B1 = [0.04, T(1, 'blink') + 0.1];                                                                   // frame 0: the lids already falling
const B2 = [T(2, 'blinks') + 0.05, T(2, 'seconds') + 0.05, T(2, 'dark') + 0.1];
const B6 = [T(6, 'never') + 0.02];
const B9 = [T(9, 'blink') + 0.04, LAST - 0.05];

// s01: FRAME 0. Hugo close, his face lit by the screen just below the lens, the lids already falling. A slow push in.
function frame0Cam(t, k) { const hp = headW(hugo); look(V(hp.x + 0.06, hp.y - 0.1, hp.z + lerp(1.32, 1.18, k)), V(hp.x, hp.y - 0.02, hp.z), 30); }
function s01(t) {
  tvFlicker(t); updateShow(t); sofaHugo(t, lerp(0.14, 1, blinks(t, B1)), { look: [0, -0.04] }); frame0Cam(t, ease(seg(t, 0, C.s02)));
  paint(LR, cam); screenGlow(t); dramatized();
}
// s02: the side of the sofa: Hugo watching, the TV glowing; he blinks, the room stays bright; only the inset goes black
function s02(t) {
  tvFlicker(t); updateShow(t); const bl = blinks(t, B2); sofaHugo(t, lerp(0.14, 1, bl), { head: [0.05, -0.03, 0] });
  const hp = headW(hugo); const k = ease(seg(t, C.s02, C.s03)); look(V(hp.x + lerp(0.85, 0.75, k), hp.y + 0.02, hp.z + lerp(1.3, 1.15, k)), V(hp.x - 0.05, hp.y - 0.2, hp.z), 36); paint(LR, cam);
  eyeInset(t, W * 0.72, H * 0.1, 118, seg(t, C.s02 + 0.15, C.s02 + 0.45), bl);
  tag('EVERY FEW SECONDS', W * 0.5, H * 0.53, { size: 40, a: seg(t, T(2, 'every') - 0.15, T(2, 'every') + 0.1) });
  tag('SCREEN: NEVER DARK', W * 0.5, H * 0.59, { size: 40, a: seg(t, T(2, 'never') - 0.15, T(2, 'never') + 0.1), rule: '#2F7FD0' });
  dramatized();
}
// s03: the lab. Hugo on a stool in light-proof goggles, a glowing fibre at his lips. s03b: the head turns see-through, the light runs up through the roof of the mouth to the back of the eye.
function labHugo(t, lid = 0.14) { gog.visible = true; sitAt(hugo, LAB, 0, 0, { pose: { lid, head: [0, 0.02, 0], smile: 0, brow: 0.3, armL: { f: 0.45, o: 0.2, e: 1.1 }, armR: { f: 0.45, o: 0.2, e: 1.1 } } }); if (!fibre) placeFibre(); fibreGlow.material.opacity = 0.75 + 0.2 * Math.sin(t * 9); }
function s03(t) {
  labHugo(t); const k = ease(seg(t, C.s03, C.s03b)); const hp = headW(hugo);
  look(V(lerp(0.95, 0.8, k), hp.y + 0.12, lerp(1.25, 1.05, k)), V(0.05, hp.y - 0.12, 0), 34); paint(LAB, cam);
  tag('LIGHT-PROOF GOGGLES', W / 2, H * 0.2, { size: 40, a: seg(t, C.s03 + 0.2, C.s03 + 0.5) });
  const m = P2(hugo.mouthPos()); tag('LIGHT FIBRE', m[0] + 150, m[1] + 150, { size: 36, a: seg(t, T(3, 'from') - 0.2, T(3, 'from') + 0.1), rule: '#2F9FC0' });
  dramatized();
}
function s03b(t) {
  labHugo(t); profileCam(t, 1.15, ease(seg(t, C.s03b, C.s04))); paint(LAB, cam);
  const beam = eout(seg(t, T(3, 'through') - 0.05, T(3, 'mouth') + 0.15));
  xray({ k: seg(t, C.s03b, C.s03b + 0.25), beam, lit: seg(t, T(3, 'mouth') - 0.1, T(3, 'mouth') + 0.25), goggle: 1 });
  tag('THROUGH THE ROOF OF THE MOUTH', W / 2, H * 0.17, { size: 38, a: seg(t, T(3, 'roof') - 0.2, T(3, 'roof') + 0.1) });
  schematic();
}
// s04: close on the see-through eye: the lid comes down, the back of the eye stays lit
function s04(t) {
  const bl = blinks(t, [T(4, 'eyelid') + 0.15, T(4, 'block') + 0.05]); labHugo(t, 0.14);
  const hp = headW(hugo); const e3 = hugo.eyes[0].g.getWorldPosition(new THREE.Vector3()); const k = ease(seg(t, C.s04, C.s05));
  look(V(e3.x - lerp(0.62, 0.5, k), e3.y + 0.01, e3.z - 0.02), V(e3.x, e3.y - 0.02, e3.z - 0.03), 30); paint(LAB, cam);
  xray({ k: 1, beam: 1, lit: 1, blink: bl, goggle: 1 });
  tag('LID SHUT', W * 0.5, H * 0.2, { size: 40, a: bl > 0.5 ? 1 : 0 });
  tag('EYE STILL LIT', W / 2, H * 0.84, { size: 46, a: seg(t, T(4, 'block') - 0.15, T(4, 'block') + 0.1) });
  schematic();
}
// s05: STEP 2. The whole see-through head: brain areas glow; at each blink they dim, though the light never stops
function s05(t) {
  const bt = [T(5, 'blinks') + 0.12, T(5, 'quieted') + 0.18, T(5, 'change') + 0.05]; const bl = blinks(t, bt);
  const dim = bt.reduce((m, tb) => Math.max(m, clamp(1 - Math.abs(t - tb - 0.05) / 0.32)), 0);
  labHugo(t, 0.14); profileCam(t, 1.3, ease(seg(t, C.s05, C.s06)), 0.08); paint(LAB, cam);
  xray({ k: 1, beam: 1, lit: 1, blink: bl, brain: seg(t, C.s05, C.s05 + 0.35), dim, goggle: 1 });
  tag('LAB STUDY · 2005', W / 2, 250, { size: 34, a: seg(t, C.s05, C.s05 + 0.3) });
  tag('AREAS THAT NOTICE CHANGE', W / 2, H * 0.84, { size: 40, a: seg(t, T(5, 'areas') - 0.2, T(5, 'areas') + 0.1) });
  if (dim > 0.4) tag('QUIET', W * 0.3, H * 0.29, { size: 40, rot: -0.06 });
  schematic();
}
// s06: back on the sofa: he blinks, the room never goes dark for him; only the inset does
function s06(t) {
  tvFlicker(t); updateShow(t); const bl = blinks(t, B6); sofaHugo(t, lerp(0.14, 1, bl), { smile: 0.12 + 0.35 * seg(t, T(6, 'see') - 0.1, T(6, 'see') + 0.3), head: [-0.06, -0.02, 0] });
  const hp = headW(hugo); const k = ease(seg(t, C.s06, C.s07)); look(V(hp.x - lerp(0.8, 0.72, k), hp.y + 0.04, hp.z + lerp(1.15, 1.02, k)), V(hp.x + 0.08, hp.y - 0.18, hp.z), 34); paint(LR, cam);
  eyeInset(t, W * 0.68, H * 0.83, 110, seg(t, C.s06 + 0.1, C.s06 + 0.4), bl, false);
  tag('UNNOTICED', W * 0.68, H * 0.83 - 175, { size: 36, a: seg(t, T(6, 'never') - 0.1, T(6, 'never') + 0.15) });
  dramatized();
}
// s07, s08: STEP 3, the biggest surprise. Six viewers in six booths, each lit by the same silent comedy; their blinks bunch at the pause.
const PAUSE = () => T(8, 'together') - 0.04;
const VB = [                                   // each viewer's blinks: their own rhythm, then the pause (one is late)
  [0.9, 3.4], [1.6, 4.1], [0.3, 2.7], [2.1], [1.2, 3.8], [0.6, 3.0],
];
const SYNC = [0.0, 0.05, 0.09, 0.03, 0.07, 0.42];
function viewerBlinks(i, t) { const t7 = C.s07, list = VB[i].map((x) => t7 + x).filter((x) => x < PAUSE() - 0.5); list.push(PAUSE() + SYNC[i]); list.push(T(8, 'paused') + 0.1 + SYNC[(i + 2) % 6] * 0.6); return blinks(t, list); }
function tiles(t) {
  R.setScissorTest(true);
  for (let i = 0; i < 6; i++) {
    viewers.forEach((f, j) => (f.root.visible = j === i)); const f = viewers[i];
    const bl = viewerBlinks(i, t), laugh = clamp(Math.sin(t * 2.3 + i * 1.7) * 1.4 - 0.2) * (t < PAUSE() - 0.2 ? 1 : 0.3);
    f.pose({ lid: lerp(0.14, 1, bl), head: [0.04 * Math.sin(i * 1.3), -0.03, 0.02 * Math.cos(i)], smile: 0.25 + 0.35 * laugh, gape: 0.35 * laugh * (i % 2 ? 1 : 0.6), brow: 0.2 + 0.4 * laugh, look: [0, -0.06], lean: -0.04, armL: { f: 0.55, o: 0.18, e: 1.0 }, armR: { f: 0.55, o: 0.18, e: 1.0 } });
    f.root.updateMatrixWorld(true); scrL.intensity = 6.2 + 0.7 * Math.sin(t * 5 + i);
    const hp = headW(f); camT.position.set(hp.x + 0.03 * (i % 2 ? -1 : 1), hp.y - 0.06, hp.z + 1.05); camT.up.set(0, 1, 0); camT.lookAt(hp.x, hp.y - 0.04, hp.z); camT.updateMatrixWorld(true);
    const x = (i % 2) * 540, yTop = Math.floor(i / 2) * 640; R.setViewport(x, H - yTop - 640, 540, 640); R.setScissor(x, H - yTop - 640, 540, 640); R.render(BOOTH, camT);
  }
  R.setScissorTest(false); R.setViewport(0, 0, W, H); ctx.drawImage(R.domElement, 0, 0);
  ctx.fillStyle = '#0A0C12'; ctx.fillRect(536, 0, 8, H); ctx.fillRect(0, 636, W, 8); ctx.fillRect(0, 1276, W, 8);
}
function showInset(t, leave, k) {
  if (k <= 0) return; const w = 330, h = 186, x = W / 2 - w / 2, y = 640 - h / 2; ctx.save(); ctx.globalAlpha = k;
  ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(x + 8, y + 10, w, h); ctx.fillStyle = '#111'; ctx.fillRect(x - 8, y - 8, w + 16, h + 16);
  ctx.drawImage(SHOW.userData.canvas, x, y, w, h); ctx.restore();
  tag('ON EVERY SCREEN', W / 2, y + h + 44, { size: 28, a: k });
}
function timeline(t, k) {           // the blink timeline: one row per viewer, ticks where each blinked, the pause in yellow
  if (k <= 0) return; const x0 = 70, x1 = W - 70, y0 = 1722, rowH = 26, ta = C.s07, tb = L1(8) + 0.3; const X = (s) => lerp(x0, x1, (s - ta) / (tb - ta));
  ctx.save(); ctx.globalAlpha = k; ctx.fillStyle = 'rgba(8,10,16,0.78)'; ctx.beginPath(); ctx.roundRect(x0 - 24, y0 - 30, x1 - x0 + 48, rowH * 6 + 50, 16); ctx.fill();
  const p = PAUSE(); ctx.fillStyle = 'rgba(255,210,63,0.35)'; ctx.fillRect(X(p - 0.15), y0 - 18, X(p + 0.6) - X(p - 0.15), rowH * 6 + 22);
  for (let i = 0; i < 6; i++) { const list = VB[i].map((x) => ta + x).filter((x) => x < p - 0.5).concat([p + SYNC[i]]); ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fillRect(x0, y0 + i * rowH, x1 - x0, 2);
    for (const s of list) if (s <= t) { ctx.fillStyle = i === 0 ? '#FF6A4A' : '#FFFFFF'; ctx.fillRect(X(s) - 5, y0 + i * rowH - 9, 10, 20); } }
  ctx.fillStyle = YEL; ctx.fillRect(X(Math.min(t, tb)) - 2, y0 - 22, 4, rowH * 6 + 26); ctx.restore();
}
function s07(t) {
  updateShow(t, 0); tiles(t); showInset(t, 0, seg(t, C.s07 + 0.2, C.s07 + 0.5));
  tag('LAB STUDY · 2009', W / 2, 92, { size: 34, a: seg(t, C.s07, C.s07 + 0.3) }); tag('SAME SILENT COMEDY', W / 2, 1222 - 150, { size: 34, a: seg(t, T(7, 'same') - 0.2, T(7, 'same') + 0.1) });
  timeline(t, seg(t, C.s07 + 0.6, C.s07 + 1.0)); dramatized();
}
function s08(t) {
  const leave = seg(t, PAUSE() - 0.9, PAUSE() - 0.1); updateShow(t, leave); tiles(t); showInset(t, leave, 1);
  tag('LAB STUDY · 2009', W / 2, 92, { size: 34 });
  if (t > PAUSE() - 0.2) tag('PAUSE', W / 2, 640, { size: 44, bg: YEL, rule: RED, a: seg(t, PAUSE() - 0.2, PAUSE()) * (1 - seg(t, PAUSE() + 1.2, PAUSE() + 1.4)) });
  timeline(t, 1); dramatized();
}
// s09: the loop. Frame 0's camera, closer; the lids fall on the last word, then the end card.
function s09(t) {
  tvFlicker(t); updateShow(t); sofaHugo(t, lerp(0.14, 1, blinks(t, B9)), { look: [0, -0.04] }); frame0Cam(t, 1 - ease(seg(t, C.s09, LAST)));
  paint(LR, cam); screenGlow(t); dramatized(1 - seg(t, LAST, LAST + 0.1)); endCard(t);
}
function endCard(t) {
  const e = seg(t, LAST + 0.06, LAST + 0.3); if (e <= 0) return; caption = false;
  ctx.save(); ctx.globalAlpha = clamp(e * 1.6); ctx.fillStyle = '#F4F2EE'; ctx.fillRect(0, 0, W, H); ctx.restore();
  stamp('WHAT HAPPENS IF', W / 2, 760, seg(t, LAST + 0.2, LAST + 0.48), { size: 88, rot: -0.08 });
  const n = eout(seg(t, LAST + 1.6, LAST + 1.9)); if (n > 0) {
    ctx.save(); ctx.globalAlpha = n; ctx.translate(0, (1 - n) * 60);
    ctx.font = '800 40px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#555'; try { ctx.letterSpacing = '6px'; } catch (e) {} ctx.fillText('NEXT', W / 2, 1060); try { ctx.letterSpacing = '0px'; } catch (e) {}
    tag('WHAT IF YOU DRINK WATER', W / 2, 1150, { size: 50 }); tag('AFTER A MINT?', W / 2, 1240, { size: 50 });
    ctx.font = '900 34px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const label = 'TOMORROW · SUBSCRIBE', lw = ctx.measureText(label).width + 56;
    ctx.fillStyle = RED; ctx.beginPath(); ctx.roundRect(W / 2 - lw / 2, 1340, lw, 62, 31); ctx.fill(); ctx.fillStyle = '#FFFFFF'; ctx.fillText(label, W / 2, 1373); ctx.restore();
  }
}

// ---------------------------------------------------------------- timeline
const NAMES = ['s01', 's02', 's03', 's03b', 's04', 's05', 's06', 's07', 's08', 's09'];
const FN = { s01, s02, s03, s03b, s04, s05, s06, s07, s08, s09 };
const SHOTS = NAMES.map((n) => [C[n], FN[n], n]);
function frame(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = 'none'; ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); caption = true;
  let k = 0; for (let i = 0; i < SHOTS.length; i++) if (t >= SHOTS[i][0]) k = i; SHOTS[k][1](t);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  flash = 0; for (let i = 1; i < SHOTS.length; i++) { const c = SHOTS[i][0]; if (t >= c && t < c + 0.08) flash = Math.max(flash, (1 - (t - c) / 0.08) * 0.12); }
  if (t > LAST + 0.06) flash = 0; finish(t);
}
window.frame = frame; window.DUR = DUR; window.CUTLIST = C; window.CUTS = SHOTS.map((s) => s[0]); window.SHOTNAMES = NAMES; window.EVENTS = { last: LAST }; window.ready = true;
