// WHAT HAPPENS IF 2 (CutSignal HQ): What Happens If You Sleep With the Light On? Card WHI-A1, LEAD PLAN 30b (WHI1 to WHI8).
// Named change (TODAY line 2026-12-10, 17c): sentence one is the title question from 0.0 s; no taped phrase over frame 0 (captions start with line 2).
// Cast: the round clay figures of talewend/house_pilot/kit (cast.js), the returning lead HUGO. Never the block cast.
// Look: CutSignal's captions (black words on yellow tape, red key words), white tags with a red rule, the WHAT HAPPENS IF stamp.
// Dramatized: Hugo, his bedroom, his kitchen and the lab with two beds are invented. Rays, hearts, bars and the gauge are schematic. Facts in sources.md.
import { THREE, W, H, ctx, clamp, lerp, seg, ease, eout, V, soft, basic, mesh, box, rbox, cyl, sph, grp, canvasTex, glow, camera, aim, project, paint } from '../../talewend/house_pilot/kit/core.js';
import { person } from '../../talewend/house_pilot/kit/cast.js';
import { kitchen, plankTex } from '../../talewend/house_pilot/kit/sets.js';

await Promise.all([document.fonts.load('900 60px Inter'), document.fonts.load('800 40px Inter'), document.fonts.load('700 30px Inter')]);
const TM = await (await fetch('./timing.json')).json();
const CAPS = await (await fetch('./captions.json')).json();
const T = (l, w) => { const v = TM.w[`${l}:${w}`]; if (v === undefined) throw new Error(`no word ${l}:${w}`); return v; };
const LAST = TM.last, DUR = TM.dur, PI = Math.PI;
const RED = '#D7262E', YEL = '#FFD23F', INK = '#111111', GRN = '#1E8A4C';
const eback = (x) => { const c = 1.70158; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const cam = camera(40);
const look = (p, l, f = 40, up = null) => { cam.position.copy(p); if (up) cam.up.copy(up); else cam.up.set(0, 1, 0); cam.lookAt(l); cam.updateMatrixWorld(true); if (cam.fov !== f) { cam.fov = f; cam.updateProjectionMatrix(); } };
const P2 = (v) => project(v, cam);
const UPZ = V(0, 0, -1);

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
function bloom(x, y, r, a = 1) {            // the blazing bulb: a white-hot core, warm halo and soft rays
  if (a <= 0) return; ctx.save(); ctx.globalCompositeOperation = 'lighter';
  let g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(255,255,250,${0.95 * a})`); g.addColorStop(0.18, `rgba(255,246,220,${0.75 * a})`); g.addColorStop(0.5, `rgba(255,224,170,${0.28 * a})`); g.addColorStop(1, 'rgba(255,210,150,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  for (let i = 0; i < 12; i++) { const ang = i / 12 * PI * 2 + 0.2; ctx.strokeStyle = `rgba(255,240,210,${0.13 * a})`; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(x + Math.cos(ang) * r * 0.25, y + Math.sin(ang) * r * 0.25); ctx.lineTo(x + Math.cos(ang) * r * 1.5, y + Math.sin(ang) * r * 1.5); ctx.stroke(); }
  ctx.restore();
}
function heart2d(x, y, s, a = 1, col = '#E0303A') {   // a clay-red heart, drawn
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, 30); ctx.bezierCurveTo(-60, -10, -40, -60, 0, -30); ctx.bezierCurveTo(40, -60, 60, -10, 0, 30); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.ellipse(-20, -28, 10, 6, -0.6, 0, 7); ctx.fill(); ctx.restore();
}
const pulse = (t, per, ph = 0) => { const p = ((t + ph) % per) / per; return p < 0.18 ? Math.sin(p / 0.18 * PI) : 0; };

// ---------------------------------------------------------------- Hugo (WHI6: the returning lead), lying in bed
const HUGO_DEF = { h: 1.80, hr: 0.145, skin: 0xD6A07A, hair: 0x4E3322, style: 'short', top: 0xCDBA94, bottom: 0x39435E, feet: 0x5B4A3F, hem: true, collar: true, cuff: true, sw: 0.25, eye: 0x2A1B12 };
const hugo = person(HUGO_DEF), hugo2 = person(HUGO_DEF);
const LIDGLOW = new THREE.MeshStandardMaterial({ color: 0xD9967A, emissive: 0xFF4A1E, emissiveIntensity: 0, roughness: 0.8 });
hugo.eyes.forEach((e) => { e.lidP.children[0].material = LIDGLOW; e.lowP.children[0].material = LIDGLOW; });
const into = (scene, ...objs) => objs.forEach((o) => { if (o.parent !== scene) scene.add(o); });
const TILT = 0.12;
function lie(f, scene, x, headZ, o = {}) {      // on his back, head toward -z, face up; legs hidden under the blanket
  into(scene, f.root); f.legs(false); const hy = f.legLen + f.torsoLen + f.h * 0.02 + f.hr * 0.92;
  f.root.position.set(x, o.y ?? 0.66, headZ + hy * Math.cos(TILT)); f.root.rotation.set(-PI / 2 + TILT, 0, 0);
  f.pose(Object.assign({ head: [0, 0, 0], lid: 1, brow: 0.1, armL: { f: -0.02, o: 0.1, e: 0.05 }, armR: { f: -0.02, o: 0.1, e: 0.05 }, smile: 0.05 }, o.pose || {}));
  f.root.updateMatrixWorld(true);
}
const headW = (f) => f.head.getWorldPosition(new THREE.Vector3());
function lidGlow2d(a = 1, f = null) {        // the closed lids glow red-orange: light passing through skin
  f = f || hugo; if (a <= 0) return; ctx.save(); ctx.globalCompositeOperation = 'lighter';
  f.eyes.forEach((e) => { const p = P2(e.g.getWorldPosition(new THREE.Vector3())); const q = P2(e.g.localToWorld(new THREE.Vector3(f.hr * 0.16, 0, 0))); const r = Math.max(8, Math.hypot(q[0] - p[0], q[1] - p[1]) * 1.25);
    const g = ctx.createRadialGradient(p[0], p[1], 0, p[0], p[1], r); g.addColorStop(0, `rgba(255,90,40,${0.55 * a})`); g.addColorStop(0.6, `rgba(255,60,30,${0.3 * a})`); g.addColorStop(1, 'rgba(255,40,20,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, 7); ctx.fill(); });
  ctx.restore();
}
const chestW = (f) => f.body.localToWorld(new THREE.Vector3(0.03, f.torsoLen * 0.7, 0.2));

// ---------------------------------------------------------------- the bedroom at night, the big light on
const BR = new THREE.Scene(); BR.background = new THREE.Color(0x0E1220);
const BULB = V(0.05, 1.62, -2.15);
{ const hemi = new THREE.HemisphereLight(0xFFF2DC, 0x4A4238, 0.95); BR.add(hemi);
  const L = new THREE.PointLight(0xFFF1D6, 7.5, 9, 1.35); L.position.copy(BULB); L.castShadow = true; L.shadow.mapSize.set(1024, 1024); L.shadow.bias = -0.002; L.shadow.radius = 3; BR.add(L);
  const fill = new THREE.PointLight(0xFFE8C8, 3, 6, 1.5); fill.position.set(1.2, 1.8, 0.4); BR.add(fill);
  const wallM = soft(0xD8CFBF, { roughness: 0.95 }), wallM2 = soft(0xCFC5B3, { roughness: 0.95 });
  mesh(new THREE.PlaneGeometry(5, 3), wallM, { p: [0, 1.3, -2.3], to: BR, cast: false });
  mesh(new THREE.PlaneGeometry(5, 3), wallM2, { p: [-1.7, 1.3, 0], r: [0, PI / 2, 0], to: BR, cast: false });
  mesh(new THREE.PlaneGeometry(5, 3), wallM2, { p: [1.9, 1.3, 0], r: [0, -PI / 2, 0], to: BR, cast: false });
  mesh(new THREE.PlaneGeometry(5, 5), new THREE.MeshStandardMaterial({ map: plankTex([3, 3], 5, [150, 108, 72]), roughness: 0.85 }), { r: [-PI / 2, 0, 0], to: BR, cast: false });
  mesh(new THREE.PlaneGeometry(5, 5), soft(0xE9E3D6), { r: [PI / 2, 0, 0], p: [0, 2.6, 0], to: BR, cast: false });
  // window on the right wall: night outside
  mesh(new THREE.PlaneGeometry(1.0, 1.1), basic(0x1D2C5A), { p: [1.885, 1.45, -0.9], r: [0, -PI / 2, 0], to: BR, cast: false, recv: false });
  box(0.05, 1.18, 0.06, soft(0xEDE6DA), { p: [1.87, 1.45, -0.9], to: BR }); box(0.05, 0.06, 1.06, soft(0xEDE6DA), { p: [1.87, 1.45, -0.9], to: BR });
  // the bed: head against the back wall
  const wood = soft(0x7A5236, { roughness: 0.7 });
  rbox(1.36, 0.3, 2.12, wood, { p: [0, 0.15, -1.2], to: BR, rad: 0.03 }); rbox(1.26, 0.2, 2.02, soft(0xF1EDE4), { p: [0, 0.39, -1.2], to: BR, rad: 0.06 });
  rbox(1.42, 1.05, 0.08, wood, { p: [0, 0.6, -2.25], to: BR, rad: 0.03 });
  rbox(0.66, 0.16, 0.4, soft(0xF7F4EE, { roughness: 0.9 }), { p: [0, 0.58, -1.98], r: [0.12, 0, 0], to: BR, rad: 0.07 });
  // the blanket over Hugo from the chest down
  const bl = rbox(1.3, 0.32, 1.5, soft(0x3F6FB0, { roughness: 0.95 }), { p: [0, 0.69, -0.86], r: [0.045, 0, 0], to: BR, rad: 0.12 });
  rbox(1.32, 0.08, 0.22, soft(0xE8E2D6), { p: [0, 0.86, -1.55], r: [0.045, 0, 0], to: BR, rad: 0.035 }); bl.scale.z = 1.06; bl.position.z = -0.9;
  // nightstand, a glass of water, the switch by the door (left wall)
  rbox(0.46, 0.5, 0.42, wood, { p: [-1.05, 0.25, -1.95], to: BR, rad: 0.02 }); cyl(0.035, 0.03, 0.11, soft(0xBFD8E8, { transparent: true, opacity: 0.6, roughness: 0.1 }), { p: [-1.0, 0.555, -1.9], to: BR });
  rbox(0.08, 0.12, 0.02, soft(0xF4F1EA), { p: [-1.69, 1.2, 0.3], r: [0, PI / 2, 0], to: BR, rad: 0.01 }); rbox(0.025, 0.045, 0.02, soft(0xE6DFD2), { p: [-1.675, 1.215, 0.3], r: [0.35, PI / 2, 0], to: BR, rad: 0.006 });
  // the big light: a bare bulb on a cord over the head of the bed
  cyl(0.006, 0.006, 2.6 - BULB.y - 0.06, 0x222222, { p: [BULB.x, (2.6 + BULB.y + 0.06) / 2, BULB.z], to: BR, cast: false }, 6);
  cyl(0.024, 0.024, 0.06, soft(0x2A2A2A), { p: [BULB.x, BULB.y + 0.07, BULB.z], to: BR, cast: false });
  sph(0.045, basic(0xFFFBF0), { p: [BULB.x, BULB.y, BULB.z], to: BR, cast: false, recv: false }, 24);
  glow(0xFFEFC8, 0.32, { p: [BULB.x, BULB.y, BULB.z], a: 0.8, to: BR }); }

// ---------------------------------------------------------------- the lab: two beds side by side, one under room light, one dim (schematic)
const LAB = new THREE.Scene(); LAB.background = new THREE.Color(0x151822);
const LB = { lit: -0.85, dim: 0.85 }, LBULB = V(-0.85, 1.95, -1.4); const labCords = [];
const labBulbL = new THREE.PointLight(0xFFF1D6, 9, 6, 1.4);
{ LAB.add(new THREE.HemisphereLight(0x9AA6C8, 0x202028, 0.55));
  labBulbL.position.copy(LBULB); labBulbL.castShadow = true; labBulbL.shadow.mapSize.set(1024, 1024); labBulbL.shadow.bias = -0.002; LAB.add(labBulbL);
  const moon = new THREE.PointLight(0x6C84C8, 1.6, 5, 1.5); moon.position.set(1.3, 1.7, -0.8); LAB.add(moon);
  const gridTex = canvasTex(256, 256, (g) => { g.fillStyle = '#2A2F3C'; g.fillRect(0, 0, 256, 256); g.strokeStyle = 'rgba(160,170,190,0.16)'; g.lineWidth = 2; for (let i = 0; i <= 256; i += 32) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 256); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(256, i); g.stroke(); } }, { repeat: [6, 3] });
  mesh(new THREE.PlaneGeometry(8, 4), new THREE.MeshStandardMaterial({ map: gridTex, roughness: 0.95 }), { p: [0, 2, -2.35], to: LAB, cast: false });
  mesh(new THREE.PlaneGeometry(8, 8), new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (g) => { g.fillStyle = '#3A3F4C'; g.fillRect(0, 0, 256, 256); g.strokeStyle = 'rgba(170,180,200,0.18)'; g.lineWidth = 2; for (let i = 0; i <= 256; i += 32) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 256); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(256, i); g.stroke(); } }, { repeat: [8, 8] }), roughness: 0.95 }), { r: [-PI / 2, 0, 0], to: LAB, cast: false });
  rbox(0.08, 1.5, 2.3, soft(0x4A5060), { p: [0, 0.75, -1.2], to: LAB, rad: 0.02 });                     // a partition between the beds
  for (const [x, lit] of [[LB.lit, true], [LB.dim, false]]) {
    const wood = soft(0x7A5236, { roughness: 0.7 });
    rbox(1.2, 0.3, 2.1, wood, { p: [x, 0.15, -1.2], to: LAB, rad: 0.03 }); rbox(1.12, 0.2, 2.0, soft(0xF1EDE4), { p: [x, 0.39, -1.2], to: LAB, rad: 0.06 });
    rbox(1.26, 0.9, 0.08, wood, { p: [x, 0.55, -2.25], to: LAB, rad: 0.03 }); rbox(0.6, 0.16, 0.38, soft(0xF7F4EE), { p: [x, 0.58, -1.98], r: [0.12, 0, 0], to: LAB, rad: 0.07 });
    rbox(1.16, 0.32, 1.5, soft(lit ? 0x3F6FB0 : 0x3F6FB0, { roughness: 0.95 }), { p: [x, 0.69, -0.86], r: [0.045, 0, 0], to: LAB, rad: 0.12 });
    rbox(1.18, 0.08, 0.22, soft(0xE8E2D6), { p: [x, 0.86, -1.55], r: [0.045, 0, 0], to: LAB, rad: 0.035 });
  }
  labCords.push(cyl(0.006, 0.006, 2.8 - LBULB.y, 0x222222, { p: [LBULB.x, (2.8 + LBULB.y) / 2 + 0.03, LBULB.z], to: LAB, cast: false }, 6));
  sph(0.06, basic(0xFFFBF0), { p: [LBULB.x, LBULB.y, LBULB.z], to: LAB, cast: false, recv: false }, 24); glow(0xFFEFC8, 0.45, { p: [LBULB.x, LBULB.y, LBULB.z], a: 0.9, to: LAB });
  labCords.push(cyl(0.006, 0.006, 2.8 - LBULB.y, 0x222222, { p: [LB.dim, (2.8 + LBULB.y) / 2 + 0.03, LBULB.z], to: LAB, cast: false }, 6)); sph(0.06, soft(0x9A9A92, { roughness: 0.4 }), { p: [LB.dim, LBULB.y, LBULB.z], to: LAB, cast: false }, 24); }

// ---------------------------------------------------------------- the kitchen by day (kit), for the morning
const KT = kitchen(); const KS = KT.scene; KT.places.forEach((p) => (p.visible = false)); KT.chairs.forEach((c) => (c.visible = false));
KS.children.filter((m) => m.isMesh && (m.geometry.type === 'ConeGeometry' || (m.geometry.type === 'CylinderGeometry' && Math.abs(m.position.y - 2.2) < 0.01))).forEach((m) => (m.visible = false));
KT.pend.l.intensity = 0; KT.pend.h.material.opacity = 0;
KT.win.material = new THREE.MeshBasicMaterial({ map: canvasTex(32, 128, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#8EC4F2'); gr.addColorStop(0.7, '#CFE8FA'); gr.addColorStop(1, '#F2F6E8'); c.fillStyle = gr; c.fillRect(0, 0, w, h); }), fog: false });
{ const hemi = KS.userData.hemi; hemi.intensity = 2.6; hemi.color.set(0xFFF3DC); hemi.groundColor.set(0x9A8A70); KT.sun.intensity = 240; KT.sun.color.set(0xFFE8C0);
  KS.background.set(0xE8DDC4); KS.fog.color.set(0xE8DDC4); KS.fog.density = 0.004;
  const f1 = new THREE.PointLight(0xFFEBD0, 10, 6, 1.4); f1.position.set(0.7, 1.7, 2.0); KS.add(f1); const f2 = new THREE.PointLight(0xFFF4E6, 7, 7, 1.4); f2.position.set(-1.3, 1.9, 1.0); KS.add(f2); }
const TY = 0.772;
const kMug = grp(); cyl(0.045, 0.042, 0.1, soft(0xC2392F, { roughness: 0.4 }), { p: [0, 0.05, 0], to: kMug }, 20); cyl(0.04, 0.04, 0.002, soft(0x4A2A18), { p: [0, 0.092, 0], to: kMug, cast: false }, 20); mesh(new THREE.TorusGeometry(0.028, 0.008, 8, 16), soft(0xC2392F, { roughness: 0.4 }), { p: [0.05, 0.05, 0], to: kMug }); KS.add(kMug); kMug.position.set(0.25, TY, 0.2);
const kPlate = grp(); cyl(0.13, 0.1, 0.014, soft(0xF4F1EA, { roughness: 0.35 }), { p: [0, 0.007, 0], to: kPlate }, 32); rbox(0.11, 0.014, 0.11, soft(0xC98A44), { p: [0.01, 0.022, 0], r: [0, 0.4, 0], to: kPlate, rad: 0.006 }); KS.add(kPlate); kPlate.position.set(-0.05, TY, 0.3);
const blink = (t, every = 3.1, off = 0.4) => { const p = ((t + off) % every); return p < 0.12 ? Math.sin(p / 0.12 * PI) : 0; };

// ---------------------------------------------------------------- shot helpers
const HEADZ = -1.93;
function bedHugo(t, o = {}) { lie(hugo, BR, 0, HEADZ, { pose: Object.assign({ head: [0.18 + 0.03 * Math.sin(t * 0.7), 0.02, 0] }, o.pose || {}) }); hugo.root.position.y += 0.004 * Math.sin(t * 1.6); hugo.root.updateMatrixWorld(true); }
let caption = true, flash = 0;
function finish(t) {
  const vg = ctx.createRadialGradient(W / 2, H * 0.46, H * 0.3, W / 2, H * 0.5, H * 0.75); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(10,8,6,0.34)'); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  if (flash > 0) { ctx.fillStyle = `rgba(255,255,255,${flash})`; ctx.fillRect(0, 0, W, H); }
  if (caption) drawCaption(t);
}
function overheadCam(t, k0 = 0, push = 0) {   // frame 0's camera: above the face, the bulb in the top of the frame
  const k = ease(clamp(k0)); const hp = headW(hugo);
  look(V(hp.x, hp.y + lerp(1.5, 1.38, k) - push, hp.z - 0.06), V(hp.x, hp.y - 0.02, hp.z - 0.058), 30, UPZ);
}
function bulbBloom(scale = 1, a = 1) { const b = P2(BULB); if (b[2] < 1 && b[2] > -1) bloom(b[0], b[1], 260 * scale, a); }

// ---------------------------------------------------------------- shots
const C = {};
C.s01 = 0; C.s02 = T(2, 'hugo') - 0.04; C.s03 = T(3, 'his') - 0.08; C.s03b = T(3, 'but') - 0.1; C.s04 = T(4, 'his') - 0.08; C.s05 = T(5, 'his') - 0.08;
C.s06 = T(6, 'he') - 0.1; C.s07 = T(7, 'by') - 0.1; C.s08 = T(8, 'in') - 0.1; C.s08b = T(8, 'raised') - 0.18; C.s09 = T(9, 'in') - 0.12; C.s10 = T(10, 'you') - 0.12;

// s01: FRAME 0. Hugo asleep under the blazing bare bulb, close from above; the closed lids glow red-orange. Slow push in.
function s01(t) {
  LIDGLOW.emissiveIntensity = 0.55 + 0.1 * Math.sin(t * 3);
  bedHugo(t, { pose: { brow: 0.25, browIn: 0.35, smile: -0.05 } }); overheadCam(t, t / C.s02); paint(BR, cam); lidGlow2d(0.62 + 0.12 * Math.sin(t * 3)); bulbBloom(1.15);
  dramatized();
}
// s02: wider, from the foot corner: the whole bed under the bulb; the switch on the left wall
function s02(t) {
  LIDGLOW.emissiveIntensity = 0.45; bedHugo(t); const k = ease(seg(t, C.s02, C.s03));
  look(V(lerp(1.2, 1.1, k), lerp(1.45, 1.4, k), lerp(-0.35, -0.5, k)), V(-0.05, 0.9, -1.8), 46); paint(BR, cam); bulbBloom(0.55);
  const sw = P2(V(-1.68, 1.2, 0.3)); if (sw[2] < 1) tag('LIGHT: ON', sw[0] + 120, sw[1] - 90, { size: 38, a: seg(t, T(2, 'big') - 0.2, T(2, 'big') + 0.1) });
  dramatized();
}
// s03, s03b: STEP 1. The closed eye, very close. Rays from the bulb hit the lid; most stop, a few pass through. Inset: what reaches the eye.
const eyeW = () => hugo.eyes[1].g.getWorldPosition(new THREE.Vector3());
function eyeCam(t, k) { const e = eyeW(); look(V(e.x + 0.01, e.y + lerp(0.62, 0.5, k), e.z + 0.05), V(e.x - 0.01, e.y, e.z + 0.03), 30, UPZ); }
function s03(t) {
  LIDGLOW.emissiveIntensity = 0.5 + 0.35 * seg(t, C.s03, C.s03b); bedHugo(t); eyeCam(t, ease(seg(t, C.s03, C.s04))); paint(BR, cam); lidGlow2d(0.5 + 0.4 * seg(t, C.s03, C.s03b));
  tag('EYES SHUT', W / 2, 380, { size: 50, a: seg(t, T(3, 'shut') - 0.2, T(3, 'shut') + 0.1) }); dramatized();
}
function s03b(t) {
  LIDGLOW.emissiveIntensity = 0.9 + 0.15 * Math.sin(t * 5); bedHugo(t); eyeCam(t, ease(seg(t, C.s03, C.s04))); paint(BR, cam); lidGlow2d(0.95);
  const e = P2(eyeW()); const k = seg(t, C.s03b, C.s03b + 0.9), kin = seg(t, T(3, 'eyelids') - 0.3, T(3, 'eyelids') + 0.2);
  ctx.save(); ctx.lineCap = 'round';
  for (let i = 0; i < 9; i++) {          // rays from the top-right (the bulb), drawn in
    const sx = W * (0.55 + i * 0.07), sy = -60, ex = e[0] - 120 + i * 30, ey = e[1] - 40 + (i % 3) * 18, kk = clamp(k * 1.6 - i * 0.07);
    if (kk <= 0) continue; ctx.strokeStyle = 'rgba(255,236,170,0.85)'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(lerp(sx, ex, kk), lerp(sy, ey, kk)); ctx.stroke();
    if (i % 4 === 1 && kin > 0) { ctx.strokeStyle = `rgba(255,90,40,${0.9 * kin})`; ctx.lineWidth = 7; ctx.setLineDash([16, 12]); ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(ex + (ex - sx) * 0.12 * kin, ey + (ey - sy) * 0.12 * kin); ctx.stroke(); ctx.setLineDash([]); }
  }
  ctx.restore();
  tag('SOME LIGHT GETS THROUGH', W / 2, 330, { size: 46, a: seg(t, T(3, 'light') - 0.2, T(3, 'light') + 0.1) });
  // the inset: from inside the eye, the lid glows warm red, not black
  const ki = eout(seg(t, T(3, 'through') - 0.2, T(3, 'through') + 0.25)); if (ki > 0) {
    const cx = W * 0.5, cy = H * 0.43, r = 175 * ki; ctx.save(); ctx.globalAlpha = ki;
    const alm = (rr, dx = 0, dy = 0) => { ctx.beginPath(); ctx.moveTo(cx - rr * 1.5 + dx, cy + dy); ctx.quadraticCurveTo(cx + dx, cy - rr * 1.25 + dy, cx + rr * 1.5 + dx, cy + dy); ctx.quadraticCurveTo(cx + dx, cy + rr * 1.25 + dy, cx - rr * 1.5 + dx, cy + dy); ctx.closePath(); };
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; alm(r + 16, 8, 10); ctx.fill(); ctx.fillStyle = '#FFFFFF'; alm(r + 16); ctx.fill();
    ctx.save(); alm(r); ctx.clip(); const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, r * 1.4); g.addColorStop(0, '#D9542A'); g.addColorStop(0.6, '#9A2414'); g.addColorStop(1, '#4A0A08'); ctx.fillStyle = g; ctx.fillRect(cx - r * 2, cy - r * 2, r * 4, r * 4);
    const gb = ctx.createRadialGradient(cx + r * 0.45, cy - r * 0.25, 0, cx + r * 0.45, cy - r * 0.25, r * 0.7); gb.addColorStop(0, 'rgba(255,220,160,0.95)'); gb.addColorStop(1, 'rgba(255,140,80,0)'); ctx.fillStyle = gb; ctx.fillRect(cx - r * 2, cy - r * 2, r * 4, r * 4); ctx.restore(); ctx.restore();
    tag('WHAT REACHES THE EYE', cx, cy + r + 60, { size: 36, a: ki });
  }
  schematic();
}
// s04: STEP 2a (ChatGPT's never-seen shot). The lab: two identical Hugos, one under room light, one dim; see-through chests, the lit one's heart beats faster.
function labPeople(t, o = {}) {
  lie(hugo, LAB, LB.lit, HEADZ, { pose: { head: [0.12, 0.02, 0], smile: o.smile ?? 0 } }); lie(hugo2, LAB, LB.dim, HEADZ, { pose: { head: [-0.12, 0.02, 0], smile: o.smile2 ?? 0.1 } });
  LIDGLOW.emissiveIntensity = 0.6;
}
const UPX = V(-1, 0, 0);
function labWide(t, k, near = 0) { look(V(0.0, lerp(5.2, 5.0, k) - near, -1.5), V(0, 0.5, -1.55), 44, UPX); paint(LAB, cam); const b = P2(LBULB); bloom(b[0], b[1], 150, 1); }
function labClose(x, k) { labCords.forEach((c) => (c.visible = false)); look(V(x, lerp(4.1, 3.9, k), -1.66), V(x, 0.5, -1.68), 30, UPX); paint(LAB, cam); labCords.forEach((c) => (c.visible = true)); if (x < 0) { const b = P2(LBULB); bloom(b[0], b[1], 170, 1); } }
function bedTags(a = 1) { tag('ROOM LIGHT', W * 0.66, 120, { size: 38, a }); tag('DIM ROOM', W * 0.66, 1780, { size: 38, a, rule: '#4A6FB0' }); }
function s04(t) {
  labPeople(t); labWide(t, ease(seg(t, C.s04, C.s05)));
  const kc = seg(t, C.s04 + 0.2, C.s04 + 0.6); bedTags(seg(t, C.s04, C.s04 + 0.3));
  for (const [f, per, x] of [[hugo, 0.62, LB.lit], [hugo2, 0.95, LB.dim]]) {
    const c = P2(chestW(f)); ctx.save(); ctx.globalAlpha = 0.55 * kc; ctx.fillStyle = 'rgba(255,240,230,0.55)'; ctx.beginPath(); ctx.ellipse(c[0], c[1], 92, 70, 0, 0, 7); ctx.fill(); ctx.restore();
    const p = pulse(t, per, x > 0 ? 0.3 : 0); heart2d(c[0], c[1], 0.95 + 0.3 * p, kc);
    if (p > 0.05) { ctx.save(); ctx.globalAlpha = kc * p * 0.8; ctx.strokeStyle = '#FF6A6A'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(c[0], c[1], 70 + 50 * (1 - p), 0, 7); ctx.stroke(); ctx.restore(); }
  }
  const l = P2(chestW(hugo)); tag('FASTER', l[0] - 230, l[1], { size: 42, a: seg(t, T(4, 'faster') - 0.15, T(4, 'faster') + 0.15) });
  schematic();
}
// s05: STEP 2b. The same two, closer; two sleep bars: light sleep (N2) grows under the light, deep and REM shrink.
function sleepBar(x, y, w, fr, a) {     // fr = [light, deep, rem]
  if (a <= 0) return; const cols = ['#9FB7D8', '#2F4F8A', '#7B4FA8'], names = ['LIGHT (N2)', 'DEEP', 'REM'];
  ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(x - w / 2 + 6, y + 8, w, 92); let cx = x - w / 2;
  fr.forEach((f, i) => { const ww = w * f; ctx.fillStyle = cols[i]; ctx.fillRect(cx, y, ww, 92); ctx.font = '800 26px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = i ? '#FFFFFF' : INK; if (ww > 70) ctx.fillText(names[i], cx + ww / 2, y + 46); cx += ww; });
  ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 4; ctx.strokeRect(x - w / 2, y, w, 92); ctx.restore();
}
function s05(t) {
  labPeople(t); labWide(t, 1, 0.9 + ease(seg(t, C.s05, C.s06)) * 0.35);
  const a = seg(t, C.s05, C.s05 + 0.3), k = ease(seg(t, T(5, 'light') - 0.1, T(5, 'rem') + 0.3));
  const base = [0.5, 0.26, 0.24], lit = [lerp(0.5, 0.64, k), lerp(0.26, 0.18, k), lerp(0.24, 0.18, k)];
  const l = P2(V(LB.lit, 1.2, -1.3)), d = P2(V(LB.dim, 1.2, -1.3));
  bedTags(a); sleepBar(W * 0.5, 240, 900, lit, a); sleepBar(W * 0.5, 1560, 900, base, a);
  schematic();
}
// s06: back home: Hugo, peaceful, smiling in his sleep under the blazing bulb. He never notices.
function s06(t) {
  LIDGLOW.emissiveIntensity = 0.45; const k = ease(seg(t, C.s06, C.s07));
  bedHugo(t, { pose: { smile: 0.55 * seg(t, C.s06, C.s06 + 0.6), brow: 0.4, head: [0.35, 0.05, 0.05] } });
  look(V(lerp(0.6, 0.52, k), lerp(1.45, 1.4, k), lerp(-1.82, -1.86, k)), V(0.0, 0.84, -1.86), 34, UPZ); paint(BR, cam); bulbBloom(0.7); lidGlow2d(0.45);
  dramatized();
}
// s07: STEP 3. Next morning in the kitchen: Hugo yawns over breakfast; a gauge: his response to insulin, lower.
function s07(t) {
  into(KS, hugo.root); hugo.legs(true); hugo.root.scale.set(1, 1, 1); hugo.at(0.05, 0, -0.75, 0);
  const yawn = seg(t, C.s07 + 0.05, C.s07 + 0.6) * (1 - seg(t, C.s07 + 1.6, C.s07 + 2.1));
  hugo.pose({ lean: 0.18, head: [0.1, -0.1 + 0.2 * yawn, 0], look: [0.1, -0.2], gape: 0.8 * yawn, round: 0.3, lid: 0.55 + 0.4 * yawn, brow: -0.2 + 0.8 * yawn, armL: { f: 0.6, o: 0.1, e: 1.2 }, armR: { f: 0.3 + 1.6 * yawn, o: 0.2, e: 1.9 * yawn + 0.4 } });
  const k = ease(seg(t, C.s07, C.s08)); look(V(0.55 - 0.1 * k, 1.45, 1.35 - 0.2 * k), V(0.0, 1.5, -0.7), 40); paint(KS, cam);
  tag('NEXT MORNING', W / 2, 250, { size: 44, a: seg(t, C.s07, C.s07 + 0.25) });
  const kg = seg(t, T(7, 'his') - 0.2, T(7, 'his') + 0.2); if (kg > 0) {        // the gauge: response to insulin
    const cx = W * 0.5, cy = H * 0.3, r = 140; ctx.save(); ctx.globalAlpha = kg;
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.arc(cx + 6, cy + 8, r + 22, PI, 0); ctx.fill();
    ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(cx, cy, r + 22, PI, 0); ctx.closePath(); ctx.fill();
    const segs = [['#D7262E', PI, PI * 1.33], ['#F2B33D', PI * 1.33, PI * 1.66], ['#1E8A4C', PI * 1.66, PI * 2]];
    segs.forEach(([c, a0, a1]) => { ctx.strokeStyle = c; ctx.lineWidth = 34; ctx.beginPath(); ctx.arc(cx, cy, r - 10, a0, a1); ctx.stroke(); });
    const nk = ease(seg(t, T(7, 'responds') - 0.1, T(7, 'insulin') + 0.3)), ang = lerp(PI * 1.82, PI * 1.42, nk);
    ctx.strokeStyle = INK; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(ang) * (r - 20), cy + Math.sin(ang) * (r - 20)); ctx.stroke();
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(cx, cy, 16, 0, 7); ctx.fill(); ctx.restore();
    tag('RESPONSE TO INSULIN', cx, cy + 70, { size: 36, a: kg }); tag('LOWER', cx + 210, cy - 120, { size: 40, a: seg(t, T(7, 'insulin') - 0.1, T(7, 'insulin') + 0.2), rot: 0.06 });
  }
  schematic();
}
// s08, s09: THE BIGGEST STEP. The lab again, next morning's numbers: insulin resistance up about 15% after one night of room light; down in the dim room.
function resBar(x, base, val, a, col, label, up) {
  if (a <= 0) return; const h0 = 120, hh = h0 * (1 + val), w = 120; ctx.save(); ctx.globalAlpha = a;
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(x - w / 2 + 6, base - hh + 8, w, hh); ctx.fillStyle = col; ctx.fillRect(x - w / 2, base - hh, w, hh);
  ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 4; ctx.strokeRect(x - w / 2, base - hh, w, hh);
  ctx.setLineDash([12, 10]); ctx.beginPath(); ctx.moveTo(x - w / 2 - 30, base - h0); ctx.lineTo(x + w / 2 + 30, base - h0); ctx.stroke(); ctx.setLineDash([]); ctx.restore();
  if (label) tag(label, x, base - hh - 70, { size: 40, a, rule: up ? RED : GRN });
}
function s08(t) {
  labPeople(t, { smile: 0, smile2: 0.1 }); labWide(t, 0.6 + 0.4 * ease(seg(t, C.s08, C.s08b)));
  bedTags(1); const a = seg(t, C.s08, C.s08 + 0.3);
  tag('LAB STUDY · 20 ADULTS · PNAS 2022', W / 2, 235, { size: 34, a });
  tag('AFTER ONE NIGHT', W / 2, 325, { size: 42, a: seg(t, T(8, 'one') - 0.15, T(8, 'one') + 0.15) }); schematic();
}
function s08b(t) {             // close over the lit bed: the red bar rises
  labPeople(t, { smile: 0, smile2: 0.1 }); labClose(LB.lit, ease(seg(t, C.s08b, C.s09)));
  tag('ROOM LIGHT', W * 0.66, 120, { size: 38 }); tag('AFTER ONE NIGHT', W / 2, 235, { size: 42 });
  const k = eout(seg(t, T(8, 'raised') - 0.05, T(8, 'fifteen') + 0.2));
  resBar(W * 0.2, 1060, 0.15 * k * 4, 1, '#E0303A', k > 0.6 ? 'ABOUT +15%' : null, true);
  tag('INSULIN RESISTANCE', W * 0.5, 1130, { size: 34, a: seg(t, T(8, 'insulin') - 0.15, T(8, 'insulin') + 0.1) }); schematic();
}
function s09(t) {              // close over the dim bed: both bars side by side, the dim one fell
  labPeople(t, { smile: 0, smile2: 0.35 }); labClose(LB.dim, ease(seg(t, C.s09, C.s10)));
  tag('DIM ROOM', W * 0.66, 120, { size: 38, rule: '#4A6FB0' }); tag('AFTER ONE NIGHT', W / 2, 235, { size: 42 });
  const k = eout(seg(t, T(9, 'it') - 0.15, T(9, 'fell') + 0.2));
  resBar(W * 0.17, 1060, 0.6, 1, '#E0303A', null, true); resBar(W * 0.4, 1060, -0.16 * k, 1, '#6F86B8', k > 0.5 ? 'IT FELL' : null, false);
  tag('ROOM LIGHT +15%', W * 0.17, 760, { size: 30 }); tag('INSULIN RESISTANCE', W * 0.5, 1130, { size: 34 }); schematic();
}
// s10: the loop. Frame 0's camera: Hugo asleep under the blazing bulb, a faint heart glow through the blanket, then the end card.
function s10(t) {
  LIDGLOW.emissiveIntensity = 0.55 + 0.1 * Math.sin(t * 3); bedHugo(t, { pose: { brow: 0.25, browIn: 0.35, smile: -0.05 } });
  overheadCam(t, 1 - ease(seg(t, C.s10, LAST)) * 1.0); paint(BR, cam); lidGlow2d(0.62 + 0.12 * Math.sin(t * 3)); bulbBloom(1.15);
  const c = P2(chestW(hugo)); const p = pulse(t, 0.62); const kh = seg(t, T(10, 'your') - 0.2, T(10, 'body') + 0.1);
  if (kh > 0 && c[2] < 1) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(c[0], c[1], 0, c[0], c[1], 160 + 40 * p); g.addColorStop(0, `rgba(255,70,60,${0.5 * kh * (0.5 + 0.5 * p)})`); g.addColorStop(1, 'rgba(255,40,40,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(c[0], c[1], 220, 0, 7); ctx.fill(); ctx.restore(); }
  dramatized(1 - seg(t, LAST, LAST + 0.1)); endCard(t);
}
function endCard(t) {
  const e = seg(t, LAST + 0.06, LAST + 0.3); if (e <= 0) return; caption = false;
  ctx.save(); ctx.globalAlpha = clamp(e * 1.6); ctx.fillStyle = '#F4F2EE'; ctx.fillRect(0, 0, W, H); ctx.restore();
  stamp('WHAT HAPPENS IF', W / 2, 760, seg(t, LAST + 0.2, LAST + 0.48), { size: 88, rot: -0.08 });
  const n = eout(seg(t, LAST + 1.6, LAST + 1.9)); if (n > 0) {
    ctx.save(); ctx.globalAlpha = n; ctx.translate(0, (1 - n) * 60);
    ctx.font = '800 40px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#555'; try { ctx.letterSpacing = '6px'; } catch (e) {} ctx.fillText('NEXT', W / 2, 1060); try { ctx.letterSpacing = '0px'; } catch (e) {}
    tag('WHAT IF YOU HEAR', W / 2, 1150, { size: 52 }); tag('YOUR OWN VOICE?', W / 2, 1240, { size: 52 });
    ctx.font = '900 34px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const label = 'TOMORROW · SUBSCRIBE', lw = ctx.measureText(label).width + 56;
    ctx.fillStyle = RED; ctx.beginPath(); ctx.roundRect(W / 2 - lw / 2, 1340, lw, 62, 31); ctx.fill(); ctx.fillStyle = '#FFFFFF'; ctx.fillText(label, W / 2, 1373); ctx.restore();
  }
}

// ---------------------------------------------------------------- timeline
const NAMES = ['s01', 's02', 's03', 's03b', 's04', 's05', 's06', 's07', 's08', 's08b', 's09', 's10'];
const FN = { s01, s02, s03, s03b, s04, s05, s06, s07, s08, s08b, s09, s10 };
const SHOTS = NAMES.map((n) => [C[n], FN[n], n]);
function frame(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = 'none'; ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); caption = true;
  hugo.legs(false); let k = 0; for (let i = 0; i < SHOTS.length; i++) if (t >= SHOTS[i][0]) k = i; SHOTS[k][1](t);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  flash = 0; for (let i = 1; i < SHOTS.length; i++) { const c = SHOTS[i][0]; if (t >= c && t < c + 0.08) flash = Math.max(flash, (1 - (t - c) / 0.08) * 0.12); }
  if (t > LAST + 0.06) flash = 0; finish(t);
}
window.frame = frame; window.DUR = DUR; window.CUTLIST = C; window.CUTS = SHOTS.map((s) => s[0]); window.SHOTNAMES = NAMES; window.EVENTS = { last: LAST }; window.ready = true;
