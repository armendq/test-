// WHAT HAPPENS IF 1 (CutSignal HQ): What Happens If You Drop Buttered Toast? Card WHI-A2, LEAD PLAN 30b (WHI1 to WHI8).
// Cast: the round clay figures of talewend/house_pilot/kit (cast.js, sets.js), one adult lead, HUGO. Never the block cast.
// Look: CutSignal's own captions (black words on yellow tape, red key words), white tags with a red rule, the WHAT HAPPENS IF stamp.
// Dramatized: Hugo, his kitchen and the lab are invented. Arrows, trails, rulers and the growing table are schematic. Facts in sources.md.
import { THREE, W, H, ctx, R, clamp, lerp, seg, ease, eout, ein, V, vlerp, rnd, soft, basic, mesh, box, rbox, cyl, sph, grp, canvasTex, camera, aim, project, paint } from '../../talewend/house_pilot/kit/core.js';
import { person } from '../../talewend/house_pilot/kit/cast.js';
import { kitchen } from '../../talewend/house_pilot/kit/sets.js';

await Promise.all([document.fonts.load('900 60px Inter'), document.fonts.load('800 40px Inter'), document.fonts.load('700 30px Inter')]);
const TM = await (await fetch('./timing.json')).json();
const CAPS = await (await fetch('./captions.json')).json();
const T = (l, w) => { const v = TM.w[`${l}:${w}`]; if (v === undefined) throw new Error(`no word ${l}:${w}`); return v; };
const LAST = TM.last, DUR = TM.dur, PI = Math.PI;
const RED = '#D7262E', YEL = '#FFD23F', INK = '#111111';
const eback = (x) => { const c = 1.70158; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const cam = camera(40);
const look = (p, l, f = 40, roll = 0) => { aim(cam, p, l, roll); if (cam.fov !== f) { cam.fov = f; cam.updateProjectionMatrix(); } };
const P2 = (v) => project(v, cam);

// ---------------------------------------------------------------- 2D in the CutSignal look
function drawCaption(t) {             // black words on a yellow tape strip at 0.66 of the height, red key words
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
function tag(text, x, y, o = {}) {            // white card, black type, red rule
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
function arrow(x0, y0, x1, y1, o = {}) {
  const a = o.a ?? 1; if (a <= 0) return; const k = clamp(o.k ?? 1); const xe = lerp(x0, x1, k), ye = lerp(y0, y1, k);
  ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = o.color ?? RED; ctx.fillStyle = o.color ?? RED; ctx.lineWidth = o.w ?? 14; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(xe, ye); ctx.stroke();
  const ang = Math.atan2(ye - y0, xe - x0), hl = o.head ?? 40; ctx.beginPath(); ctx.moveTo(xe + Math.cos(ang) * hl * 0.5, ye + Math.sin(ang) * hl * 0.5);
  ctx.lineTo(xe + Math.cos(ang + 2.5) * hl, ye + Math.sin(ang + 2.5) * hl); ctx.lineTo(xe + Math.cos(ang - 2.5) * hl, ye + Math.sin(ang - 2.5) * hl); ctx.closePath(); ctx.fill(); ctx.restore();
}
function arc(cx, cy, r, a0, a1, o = {}) {      // a curved spin arrow
  const a = o.a ?? 1; if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = o.color ?? RED; ctx.fillStyle = o.color ?? RED; ctx.lineWidth = o.w ?? 12; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(cx, cy, r, a0, a1, a1 < a0); ctx.stroke(); const dir = a1 < a0 ? -1 : 1, hx = cx + Math.cos(a1) * r, hy = cy + Math.sin(a1) * r, tg = a1 + dir * PI / 2, hl = 34;
  ctx.beginPath(); ctx.moveTo(hx + Math.cos(tg) * hl * 0.6, hy + Math.sin(tg) * hl * 0.6); ctx.lineTo(hx + Math.cos(tg + 2.5) * hl, hy + Math.sin(tg + 2.5) * hl); ctx.lineTo(hx + Math.cos(tg - 2.5) * hl, hy + Math.sin(tg - 2.5) * hl); ctx.closePath(); ctx.fill(); ctx.restore();
}
function ruler(base, topY, o = {}) {           // a vertical measuring stick drawn in screen space from world points: yellow and black, ticks every 0.25 m
  const a = o.a ?? 1; if (a <= 0) return; const p0 = P2(base), p1 = P2(base.clone().setY(topY)); ctx.save(); ctx.globalAlpha = a;
  const wpx = o.w ?? 34; ctx.fillStyle = YEL; ctx.fillRect(p0[0] - wpx / 2, p1[1], wpx, p0[1] - p1[1]); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeRect(p0[0] - wpx / 2, p1[1], wpx, p0[1] - p1[1]);
  for (let m = 0; m <= topY + 1e-6; m += 0.25) { const p = P2(base.clone().setY(m)); const big = Math.abs(m - Math.round(m * 2) / 2) < 1e-6; ctx.fillStyle = INK; ctx.fillRect(p[0] - wpx / 2, p[1] - 2, big ? wpx * 0.8 : wpx * 0.45, 4); }
  ctx.restore();
}
function stamp(text, x, y, k, o = {}) {       // red rubber stamp slamming in
  if (k <= 0) return; const s = lerp(1.9, 1, eout(clamp(k * 1.6))), a = clamp(k * 3), size = o.size ?? 92;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(o.rot ?? -0.1); ctx.scale(s, s);
  ctx.font = `900 ${size}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const w = ctx.measureText(text).width + size * 0.7, h = size * 1.45; ctx.strokeStyle = RED; ctx.lineWidth = Math.max(6, size * 0.13);
  ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 16); ctx.stroke(); ctx.lineWidth = Math.max(3, size * 0.045); ctx.beginPath(); ctx.roundRect(-w / 2 + 14, -h / 2 + 14, w - 28, h - 28, 10); ctx.stroke();
  ctx.fillStyle = RED; ctx.fillText(text, 0, size * 0.05); ctx.restore();
}

// ---------------------------------------------------------------- props
const TOP = soft(0xE7B562, { roughness: 0.9 }), BOT = soft(0xD9A458, { roughness: 0.95 }), CRUST = soft(0x9C5A28, { roughness: 0.85 }), BUT = soft(0xFFE27A, { roughness: 0.3 }), GLAZE = soft(0xF6CC55, { roughness: 0.25 });
function toast() {               // one slice, butter on +y; group origin at the slice's centre
  const g = grp(); rbox(0.11, 0.014, 0.11, CRUST, { to: g, rad: 0.006 });
  box(0.097, 0.002, 0.097, TOP, { p: [0, 0.0064, 0], to: g, cast: false }); box(0.097, 0.002, 0.097, BOT, { p: [0, -0.0064, 0], to: g, cast: false });
  box(0.082, 0.0018, 0.08, GLAZE, { p: [0, 0.0079, 0.002], to: g, cast: false }); rbox(0.036, 0.009, 0.029, BUT, { p: [0.006, 0.0125, -0.006], to: g, rad: 0.003 });
  return g;
}
const ghostMats = [0.5, 0.42, 0.35, 0.28, 0.22, 0.16].map((op) => ({ c: new THREE.MeshBasicMaterial({ color: 0xC9853E, transparent: true, opacity: op, depthWrite: false }), b: new THREE.MeshBasicMaterial({ color: 0xFFD84A, transparent: true, opacity: op * 1.3, depthWrite: false }) }));
function ghost(i) { const g = grp(), m = ghostMats[i]; mesh(new THREE.BoxGeometry(0.11, 0.014, 0.11), m.c, { to: g, cast: false, recv: false }); mesh(new THREE.BoxGeometry(0.09, 0.004, 0.09), m.b, { p: [0, 0.009, 0], to: g, cast: false, recv: false }); return g; }
function plate() { const g = grp(); cyl(0.13, 0.1, 0.014, soft(0xF4F1EA, { roughness: 0.35 }), { p: [0, 0.007, 0], to: g }, 32); cyl(0.095, 0.095, 0.002, soft(0xE6E1D6, { roughness: 0.4 }), { p: [0, 0.0145, 0], to: g, cast: false }, 32); return g; }
function mug() { const g = grp(); cyl(0.045, 0.042, 0.1, soft(0xC2392F, { roughness: 0.4 }), { p: [0, 0.05, 0], to: g }, 20); cyl(0.04, 0.04, 0.002, soft(0x4A2A18), { p: [0, 0.092, 0], to: g, cast: false }, 20); mesh(new THREE.TorusGeometry(0.028, 0.008, 8, 16), soft(0xC2392F, { roughness: 0.4 }), { p: [0.05, 0.05, 0], r: [0, 0, 0], to: g }); return g; }

// the tumble (Matthews 1995): the slice pivots on the edge until it slips, then falls and keeps the spin the overhang gave it.
// s = seconds of real time from the start of the tip. h = height of the table top. Returns position and rotation about x (positive tips the +z side down).
const G = 9.81, TIP = 0.13, A0 = 0.12, AS = 0.56, OMEGA = 7.3, HALF = 0.007;
function tumble(s, h, o = {}) {
  const ez = o.ez ?? 0.5, d = o.d ?? 0.012, om = o.om ?? OMEGA, vz = o.vz ?? 0.32, tip = o.tip ?? TIP;
  if (s <= 0) return { y: h + HALF * Math.cos(A0) - d * Math.sin(A0), z: ez + d * Math.cos(A0) + HALF * Math.sin(A0), a: A0, landed: false };
  if (s < tip) { const k = s / tip, a = lerp(A0, AS, k * k); return { y: h + HALF * Math.cos(a) - d * Math.sin(a), z: ez + d * Math.cos(a) + HALF * Math.sin(a), a, landed: false }; }
  const y0 = h + HALF * Math.cos(AS) - d * Math.sin(AS), z0 = ez + d * Math.cos(AS) + HALF * Math.sin(AS), u = s - tip, vy0 = -om * 0.06;
  const tl = (vy0 + Math.sqrt(vy0 * vy0 + 2 * G * (y0 - HALF))) / G;     // time to the floor
  if (u < tl) return { y: y0 + vy0 * u - 0.5 * G * u * u, z: z0 + vz * u, a: AS + om * u, landed: false };
  const al = AS + om * tl, flat = Math.round(al / PI) * PI;
  return { y: HALF, z: z0 + vz * tl, a: flat, landed: true, aLand: al, tl: tip + tl };
}
const fallTime = (h, o) => { const r = tumble(99, h, o); return r.tl; };
function place(obj, x, st) { obj.position.set(x, st.y, st.z); obj.rotation.set(st.a, 0, 0); }

// ---------------------------------------------------------------- Hugo (WHI6: one adult lead with a name that returns)
const HUGO_DEF = { h: 1.80, hr: 0.145, skin: 0xD6A07A, hair: 0x4E3322, style: 'short', top: 0xCDBA94, bottom: 0x39435E, feet: 0x5B4A3F, hem: true, collar: true, cuff: true, sw: 0.25, eye: 0x2A1B12 };
const hugo = person(HUGO_DEF);
const into = (scene, ...objs) => objs.forEach((o) => { if (o.parent !== scene) scene.add(o); });
const blink = (t, every = 3.1, off = 0.4) => { const p = ((t + off) % every); return p < 0.12 ? Math.sin(p / 0.12 * PI) : 0; };

// ---------------------------------------------------------------- the kitchen (kit) by day
const KT = kitchen(); const KS = KT.scene; KT.places.forEach((p) => (p.visible = false)); KT.chairs.forEach((c) => (c.visible = false));
KS.children.filter((m) => m.isMesh && (m.geometry.type === 'ConeGeometry' || (m.geometry.type === 'CylinderGeometry' && Math.abs(m.position.y - 2.2) < 0.01))).forEach((m) => (m.visible = false));
KT.pend.l.intensity = 0; KT.pend.h.material.opacity = 0;
KT.win.material = new THREE.MeshBasicMaterial({ map: canvasTex(32, 128, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#8EC4F2'); gr.addColorStop(0.7, '#CFE8FA'); gr.addColorStop(1, '#F2F6E8'); c.fillStyle = gr; c.fillRect(0, 0, w, h); }), fog: false });
{ const tileTex = canvasTex(128, 128, (g) => { for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { g.fillStyle = (i + j) % 2 ? '#EDE6D6' : '#B9C4CC'; g.fillRect(i * 64, j * 64, 64, 64); } g.strokeStyle = 'rgba(80,80,80,0.3)'; g.lineWidth = 3; for (const [x, y] of [[0, 0], [64, 0], [0, 64], [64, 64]]) g.strokeRect(x, y, 64, 64); }, { repeat: [10, 10] });
  mesh(new THREE.PlaneGeometry(5, 5), new THREE.MeshStandardMaterial({ map: tileTex, roughness: 0.6 }), { r: [-PI / 2, 0, 0], p: [0, 0.003, 0], to: KS, cast: false }); }
{ const hemi = KS.userData.hemi; hemi.intensity = 2.6; hemi.color.set(0xFFF3DC); hemi.groundColor.set(0x9A8A70); KT.sun.intensity = 240; KT.sun.color.set(0xFFE8C0);
  KS.background.set(0xE8DDC4); KS.fog.color.set(0xE8DDC4); KS.fog.density = 0.004;
  const f1 = new THREE.PointLight(0xFFEBD0, 10, 6, 1.4); f1.position.set(0.7, 1.7, 2.0); KS.add(f1); const f2 = new THREE.PointLight(0xFFF4E6, 7, 7, 1.4); f2.position.set(-1.3, 1.9, 1.0); KS.add(f2);
  const f3 = new THREE.PointLight(0xFFF0DC, 5, 4, 1.4); f3.position.set(0.3, 0.45, 1.6); KS.add(f3); }
const TY = 0.772;
const kPlate = plate(); kPlate.position.set(0.02, TY, 0.3); KS.add(kPlate);
const kMug = mug(); kMug.position.set(-0.32, TY, 0.12); KS.add(kMug);
const kToast = toast(); KS.add(kToast);
const kToast2 = toast(); KS.add(kToast2); kToast2.visible = false;
const kGhosts = [0, 1, 2, 3, 4, 5].map((i) => { const g = ghost(i); KS.add(g); g.visible = false; return g; });
const TX = 0.16;
const NEAR_LEG = KT.tb.children.filter((c) => Math.abs(c.position.x - 0.85) < 0.02 && Math.abs(c.position.z - 0.4) < 0.02);                               // the slice crosses the front edge (z = 0.5) at x = 0.16

// ---------------------------------------------------------------- the lab: a bright white-and-grey room for the model (schematic)
const LAB = new THREE.Scene(); LAB.background = new THREE.Color(0xF1EFEA); LAB.fog = new THREE.Fog(0xF1EFEA, 14, 40);
{ const hemi = new THREE.HemisphereLight(0xFFFFFF, 0xB8B2A6, 1.9); LAB.add(hemi); const d = new THREE.DirectionalLight(0xFFF4E2, 2.4); d.position.set(3.5, 7, 5); d.castShadow = true; d.shadow.mapSize.set(2048, 2048); Object.assign(d.shadow.camera, { left: -5, right: 5, top: 6, bottom: -2, near: 0.5, far: 30 }); d.shadow.bias = -0.001; LAB.add(d);
  const fl = new THREE.PointLight(0xFFFFFF, 14, 12, 1.2); fl.position.set(-2, 2.5, 4); LAB.add(fl);
  const gridTex = canvasTex(256, 256, (g) => { g.fillStyle = '#F6F4EF'; g.fillRect(0, 0, 256, 256); g.strokeStyle = 'rgba(120,120,130,0.18)'; g.lineWidth = 2; for (let i = 0; i <= 256; i += 32) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 256); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(256, i); g.stroke(); } }, { repeat: [8, 4] });
  mesh(new THREE.PlaneGeometry(24, 9), new THREE.MeshStandardMaterial({ map: gridTex, roughness: 0.95 }), { p: [0, 4.5, -2.2], to: LAB, cast: false });
  mesh(new THREE.PlaneGeometry(24, 14), soft(0xDCD8CE, { roughness: 0.9 }), { r: [-PI / 2, 0, 0], p: [0, 0, 3], to: LAB, cast: false }); }
function labTable(x) {                         // a plain table whose height can change (the model, not a real table)
  const g = grp({ p: [x, 0, 0] }); LAB.add(g); const wood = soft(0x9A6A40, { roughness: 0.7 }), legM = soft(0x6B462C);
  const topM = rbox(0.9, 0.05, 0.6, wood, { to: g, rad: 0.015 }); const legs = [[-0.4, -0.25], [0.4, -0.25], [-0.4, 0.25], [0.4, 0.25]].map(([lx, lz]) => rbox(0.05, 1, 0.05, legM, { p: [lx, 0.5, lz], to: g, rad: 0.01 }));
  const T = { g, setH(h) { topM.position.y = h - 0.025; legs.forEach((l) => { l.scale.y = h - 0.05; l.position.y = (h - 0.05) / 2; }); T.h = h; return T; } };
  return T.setH(0.75);
}
const LT = labTable(-0.62), RT = labTable(0.62);
const SC = 3.0;                                // the lab slices are drawn 2.2 times life size so they read in a wide shot (not to scale)
const lToastL = toast(), lToastR = toast(); [lToastL, lToastR].forEach((o) => { o.scale.setScalar(SC); LAB.add(o); });
const lGhostL = [0, 1, 2, 3, 4, 5].map((i) => { const g = ghost(i); g.scale.setScalar(SC); LAB.add(g); return g; }), lGhostR = [0, 1, 2, 3, 4, 5].map((i) => { const g = ghost(i); g.scale.setScalar(SC); LAB.add(g); return g; });
const tumbleL = (s, h) => { const st = tumble(s, h, { ez: 0.3, d: 0.012 * SC, vz: 0.4 }); if (!st.landed) return st; return Object.assign(st, { y: HALF * SC }); };
function fallScale(st, h) { return st; }

// ---------------------------------------------------------------- shared shot helpers
function hugoKitchenBehind(t, o = {}) {        // Hugo stands behind the table (z -0.8), facing the camera side
  into(KS, hugo.root); hugo.root.scale.set(1, 1, 1); hugo.root.rotation.set(0, 0, 0); hugo.at(o.x ?? 0.1, 0, o.z ?? -0.82, o.ry ?? 0);
  hugo.pose(Object.assign({ lean: 0.32, head: [0, -0.25, 0], look: [0, -0.7], brow: 0.6, armL: { f: 0.5, o: 0.15, e: 0.6 }, armR: { f: 0.6, o: 0.1, e: 0.5 }, lid: 0.1 + 0.9 * blink(t) }, o.pose || {}));
}
function ghostTrail(ghosts, sNow, h, x, dt, opts, gfn) {
  ghosts.forEach((g, i) => { const s = sNow - (i + 1) * dt; if (s <= 0.02) { g.visible = false; return; } const st = (gfn || ((s) => tumble(s, h, opts)))(s); g.visible = true; place(g, x, st); });
}
let caption = true, flash = 0;
function finish(t) {
  const vg = ctx.createRadialGradient(W / 2, H * 0.46, H * 0.3, W / 2, H * 0.5, H * 0.75); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(20,14,6,0.32)'); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  if (flash > 0) { ctx.fillStyle = `rgba(255,255,255,${flash})`; ctx.fillRect(0, 0, W, H); }
  if (caption) drawCaption(t);
}

// ---------------------------------------------------------------- shots
const C = {};
C.s01 = 0; C.s02 = 2.75; C.s03 = T(3, 'watch') - 0.1; C.s04 = T(3, 'so') - 0.06; C.s05 = T(4, 'a') - 0.1; C.s06 = T(5, 'thats') - 0.1; C.s07 = T(6, 'butter') - 0.08;
C.s08 = T(7, 'physicist') - 0.15; C.s08b = T(7, 'needs') - 0.12; C.s09 = T(8, 'then') - 0.1; C.s09b = T(8, 'based') - 0.1; C.s10 = T(9, 'so') - 0.1; C.s11 = T(10, 'his') - 0.12; C.s11b = T(10, 'swipe') - 0.32; C.s12 = T(11, 'your') - 0.1;

// s01, s02: frame 0. The slice is already over the edge, butter up, tipping in slow motion; Hugo's hand has just knocked it; his face, close, behind.
const SLOW1 = 0.022;                           // real seconds of fall per film second over the opening (deep slow motion)
function kitchenOpen(t, camP, camL, f, o = {}) {
  hugoKitchenBehind(t, { x: -0.3, pose: { lean: 0.22, head: [0.25, -0.22, 0], look: [0.45, -0.75], wide: 1, gape: 0.75, round: 0.3, brow: 1.8, browIn: 0.4,
    armR: { f: 1.25 + 0.08 * Math.sin(t * 4), o: 0.35, e: 1.5 }, armL: { f: 1.3 - 0.08 * Math.sin(t * 4), o: 0.35, e: 1.5 }, lid: 0 } });
  const s = (o.s0 ?? 0.11) + t * SLOW1; const st = tumble(s, TY); kToast.visible = true; place(kToast, TX, st);
  kToast2.visible = false; kGhosts.forEach((g) => (g.visible = false)); kPlate.position.set(0.04, TY, 0.36); kPlate.rotation.set(0, 0, 0.05 * Math.min(1, t));
  look(camP, camL, f); paint(KS, cam);
}
function s01(t) { const k = ease(seg(t, 0, C.s02)); kitchenOpen(t, V(0.36, 0.85, 0.98 - 0.04 * k), V(-0.26, 1.0, -0.7), 44); dramatized(); }
function s02(t) { const k = ease(seg(t, C.s02, C.s03)); kitchenOpen(t, V(TX + 0.24 - 0.03 * k, 0.87, 0.8 - 0.03 * k), V(TX - 0.01, 0.74, 0.5), 36); dramatized(); }

// s03: the moment frozen in a side view: the part sticking out tinted, gravity pulls it, the edge is the hinge
function sideEdge(t, sReal, camD = 0.62, o = {}) {
  into(KS, hugo.root); hugoKitchenBehind(t, { pose: { lean: 0.45, look: [0.4, -0.5], wide: 1, gape: 0.5, brow: 1.6, armR: { f: 1.2, o: 0.05, e: 0.2 } } });
  const st = tumble(sReal, TY); kToast.visible = true; place(kToast, TX, st); kGhosts.forEach((g) => (g.visible = false));
  look(V(TX + camD, TY + 0.06, 0.52), V(TX, TY - 0.02, 0.5), o.f ?? 32); paint(KS, cam); return st;
}
function s03(t) {
  const st = sideEdge(t, 0.035, 0.6); const dim = 0.32 * seg(t, C.s03, C.s03 + 0.25); ctx.fillStyle = `rgba(14,18,34,${dim})`; ctx.fillRect(0, 0, W, H);
  // the part sticking out: from the edge to the far end of the slice
  const a = st.a, half = 0.055 * 1.0; const c = V(TX, st.y, st.z), dir = V(0, -Math.sin(a), Math.cos(a));
  const e = P2(V(TX, TY, 0.5)), tip = P2(c.clone().add(dir.clone().multiplyScalar(half))), back = P2(c.clone().add(dir.clone().multiplyScalar(-half)));
  const k1 = seg(t, C.s03 + 0.25, C.s03 + 0.6), k2 = seg(t, T(3, 'the') - 0.1, T(3, 'the') + 0.3), k3 = seg(t, T(3, 'drops') - 0.15, T(3, 'drops') + 0.3);
  ctx.save(); ctx.globalAlpha = 0.9 * k2; ctx.strokeStyle = RED; ctx.lineWidth = 34; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(e[0], e[1]); ctx.lineTo(tip[0], tip[1]); ctx.stroke(); ctx.restore();
  ctx.save(); ctx.globalAlpha = k1; ctx.fillStyle = YEL; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(e[0], e[1], 22 + 6 * Math.sin(t * 8), 0, 7); ctx.fill(); ctx.stroke(); ctx.restore();
  tag('HINGE', e[0] + 40, e[1] + 150, { a: k1, size: 44 }); tag('THE PART STICKING OUT', W / 2, 420, { a: k2, size: 44 });
  arrow(tip[0], tip[1] + 30, tip[0], tip[1] + 210, { a: k3, k: eout(k3) }); tag('GRAVITY', tip[0] + 150, tip[1] + 140, { a: k3, size: 40 });
  schematic();
}
// s04: unfreeze in slow motion: the slice rotates around the edge before it slides off
function s04(t) {
  const u = t - C.s04, sReal = 0.035 + u * 0.06; const st = sideEdge(t, sReal, 0.72);
  const c = P2(V(TX, TY, 0.5)); const sp = seg(t, C.s04 + 0.2, C.s04 + 0.8); arc(c[0], c[1], 150, -PI * 0.9, -PI * 0.9 + 1.9 * eout(sp), { a: sp });
  tag(st.a < AS ? 'STILL ON THE TABLE' : 'ALREADY SPINNING', W / 2, 420, { a: seg(t, C.s04 + 0.3, C.s04 + 0.5), size: 46 }); schematic();
}
// s05, s06: the whole fall from a normal table, side view, the ruler at 75 cm, the ghost trail of its turns
function wideFall(t, sReal, camZoom) {
  into(KS, hugo.root); hugoKitchenBehind(t, { pose: { lean: 0.3, look: [0.6, -0.9], wide: 1, gape: 0.6, brow: 1.8, armR: { f: 0.9, o: 0.1, e: 0.4 } } });
  const st = tumble(sReal, TY); kToast.visible = true; place(kToast, TX, st); ghostTrail(kGhosts, sReal, TY, TX, 0.045);
  NEAR_LEG.forEach((l) => (l.visible = false)); look(V(TX + 2.2 * camZoom, 0.5, 0.6), V(TX, 0.44, 0.58), 34); paint(KS, cam); NEAR_LEG.forEach((l) => (l.visible = true)); return st;
}
function s05(t) {
  const u = t - C.s05; const sReal = Math.min(0.13 + u * 0.12, 0.13 + 0.32);
  const st = wideFall(t, sReal, 1); ruler(V(TX - 0.25, 0, 0.36), TY, { a: seg(t, C.s05 + 0.1, C.s05 + 0.4), w: 26 });
  const p = P2(V(TX - 0.25, TY, 0.36)); tag('75 CM', p[0] - 150, p[1] - 10, { a: seg(t, T(4, 'seventy-five') - 0.2, T(4, 'seventy-five') + 0.1), size: 52 }); schematic();
}
function s06(t) {
  const u = t - C.s06; const sReal = 0.45 + u * 0.06; const st = wideFall(t, sReal, 0.8);
  ruler(V(TX - 0.25, 0, 0.36), TY, { w: 26 }); const p = P2(V(TX, st.y, st.z));
  tag('NOT ENOUGH FALL', W / 2, 400, { a: seg(t, T(5, 'enough') - 0.1, T(5, 'enough') + 0.2), size: 50 });
  if (st.landed) tag('BUTTER DOWN', p[0], p[1] - 160, { a: seg(t, T(5, 'back') - 0.1, T(5, 'back') + 0.15), size: 44, rule: RED }); schematic();
}
// s07: floor level, close: butter down on the tiles, Hugo above, crushed
function s07(t) {
  hugoKitchenBehind(t, { z: -0.6, pose: { lean: 0.7, head: [0.22 * Math.sin((t - C.s07) * 7), -0.55, 0], look: [0, -0.9], brow: 0.3, browIn: 1, smile: -0.9, open: 0.2, armL: { f: 1.2, o: 0.2, e: 0.5 }, armR: { f: 1.2, o: 0.2, e: 0.5 }, lid: 0.2 + 0.8 * blink(t, 2.4) } });
  const st = tumble(5, TY); kToast.visible = true; place(kToast, TX, st); const sq = 1 + 0.25 * eout(seg(t, C.s07, C.s07 + 0.25)); kToast.scale.set(sq, 1 / sq, sq); kGhosts.forEach((g) => (g.visible = false));
  { const k = ease(seg(t, C.s07, C.s08)); look(V(TX + 0.1 - 0.06 * k, 0.18, 1.5 - 0.22 * k), V(TX, 0.42, 0.0), 58); } paint(KS, cam); kToast.scale.set(1, 1, 1);
  const p = P2(V(TX, 0.02, st.z)); ctx.save(); ctx.globalAlpha = seg(t, C.s07, C.s07 + 0.2); ctx.fillStyle = 'rgba(255,216,80,0.85)'; for (let i = 0; i < 7; i++) { const ang = i / 7 * PI * 2 + 0.3; ctx.beginPath(); ctx.ellipse(p[0] + Math.cos(ang) * 160, p[1] + Math.sin(ang) * 40, 26, 12, ang, 0, 7); ctx.fill(); } ctx.restore();
}
// s08, s08b: the model in the lab. Two tables, two slices. The right table grows to about 3 m, then both slices go at once (ChatGPT's never-seen shot, with Grok's continuous grow).
const hLab = (t) => lerp(0.75, 3.0, ease(seg(t, C.s08 + 0.35, C.s08b - 0.2)));
function lab(t, o = {}) {
  into(LAB, hugo.root); hugo.root.scale.set(1, o.sy ?? 1, 1); hugo.root.rotation.set(0, 0, o.tilt ?? 0); hugo.at(o.hx ?? 0, 0, o.hz ?? 0.55, o.hry ?? 0); hugo.root.rotation.z = o.tilt ?? 0;
  hugo.pose(Object.assign({ head: [0, 0.45, 0], look: [0, 0.8], brow: 1.4, wide: 0.7, gape: 0.3, armL: { f: 0.1, o: 0.2, e: 0.3 }, armR: { f: 0.1, o: 0.2, e: 0.3 }, lid: blink(t, 2.8) }, o.pose || {}));
}
function labCam(t, p, l, f = 40) { look(p, l, f); paint(LAB, cam); }
function s08(t) {
  const h = hLab(t); RT.setH(h); LT.setH(0.75); LT.g.visible = RT.g.visible = true;
  lab(t, { hx: 0.0, hz: -0.75, pose: { head: [0.35, 0.5 * seg(t, C.s08, C.s08b), 0], look: [0.4, 0.9] } });
  [lToastL, lToastR].forEach((o) => (o.visible = true)); place(lToastL, -0.62, tumbleL(0, 0.75)); place(lToastR, 0.62, tumbleL(0, h)); [...lGhostL, ...lGhostR].forEach((g) => (g.visible = false));
  const k = ease(seg(t, C.s08, C.s08b)); labCam(t, V(0.1, lerp(1.0, 1.75, k), lerp(4.2, 8.2, k)), V(0.1, lerp(0.8, 1.55, k), 0), 40);
  ruler(V(1.17, 0, 0.3), 3.0, { a: seg(t, C.s08 + 0.3, C.s08 + 0.6), w: 30 }); const pt = P2(V(1.17, h, 0.3));
  tag(h > 2.95 ? 'ABOUT 3 M' : (h * 100 | 0) + ' CM', Math.min(pt[0] - 150, W - 200), pt[1] - 60, { a: seg(t, C.s08 + 0.4, C.s08 + 0.7), size: 46 });
  tag('MODEL ESTIMATE · MATTHEWS 1995', W / 2, 240, { a: seg(t, T(7, 'matthews') - 0.1, T(7, 'matthews') + 0.2), size: 38 }); schematic();
}
function s08b(t) {
  RT.setH(3.0); LT.setH(0.75); const u = Math.max(0, t - C.s08b - 0.15), sl = 0.42;             // slow motion: 0.42 real seconds per film second
  const sR = u * sl, sL = u * sl; lab(t, { hx: 0.0, hz: -0.75, pose: { head: [0, 0.2, 0], look: [0, 0.4], gape: 0.7, wide: 1, brow: 2 } });
  const stL = tumbleL(sL, 0.75), stR = tumbleL(sR, 3.0); place(lToastL, -0.62, stL); place(lToastR, 0.62, stR);
  ghostTrail(lGhostL, sL, 0.75, -0.62, 0.06, null, (s) => tumbleL(s, 0.75)); ghostTrail(lGhostR, sR, 3.0, 0.62, 0.06, null, (s) => tumbleL(s, 3.0));
  labCam(t, V(0.1, 1.6, 7.6), V(0.1, 1.45, 0), 40); ruler(V(1.17, 0, 0.3), 3.0, { w: 30 }); const pt = P2(V(1.17, 3.0, 0.3)); tag('ABOUT 3 M', pt[0] - 150, pt[1] - 60, { size: 46 });
  const pl = P2(V(-0.62, 0.05, stL.z)), pr = P2(V(0.62, 0.05, stR.z));
  if (stL.landed) tag('BUTTER DOWN', pl[0] - 20, pl[1] + 110, { size: 38, a: 1 });
  if (stR.landed) tag('BUTTER UP', pr[0] + 20, pr[1] + 110, { size: 38, a: 1, rule: '#1E8A4C' });
  tag('MODEL ESTIMATE · MATTHEWS 1995', W / 2, 240, { size: 38 }); schematic();
}
// s09, s09b: the theoretical height limit: Hugo stretches up the ruler to about 3 m and wobbles (no fall shown)
function s09(t) {
  LT.g.visible = false; RT.g.visible = false; [lToastL, lToastR, ...lGhostL, ...lGhostR].forEach((o) => (o.visible = false));
  const k = eout(seg(t, C.s09 + 0.3, C.s09b - 0.3)), sy = lerp(1, 3.0 / 1.8, k), wob = 0.05 * Math.sin((t - C.s09) * 3.1) * k;
  lab(t, { hx: 0.2, hz: 0.4, sy, tilt: wob, pose: { head: [0, 0.1, 0], look: [-0.2, 0.2], wide: 0.6 + 0.4 * k, gape: 0.2 + 0.5 * k, brow: 1 + k, armL: { f: 0.2, o: 0.5 + 0.4 * k, e: 0.3 }, armR: { f: 0.2, o: 0.5 + 0.4 * k, e: 0.3 } } });
  labCam(t, V(0.6, 1.6, 6.8), V(0.6, 1.5, 0), 40); ruler(V(1.0, 0, 0.4), 3.0, { w: 30 }); const pt = P2(V(1.0, 3.0, 0.4)); tag('ABOUT 3 M', pt[0] + 60, pt[1], { size: 46 }); schematic();
}
function s09b(t) {
  const sy = 3.0 / 1.8, wob = 0.07 * Math.sin((t - C.s09) * 3.1);
  lab(t, { hx: 0.2, hz: 0.4, sy, tilt: wob, pose: { head: [0, 0.1, 0], look: [-0.3, 0.1], wide: 1, gape: 0.6, brow: 2, browIn: 0.8, armL: { f: 0.2, o: 1.1 + 0.2 * Math.sin(t * 5), e: 0.3 }, armR: { f: 0.2, o: 1.1 - 0.2 * Math.sin(t * 5), e: 0.3 } } });
  labCam(t, V(1.0, 2.3, 4.6), V(0.4, 2.1, 0), 40); ruler(V(1.0, 0, 0.4), 3.0, { w: 34 });
  tag('THEORETICAL HEIGHT LIMIT', W / 2, 300, { size: 42 }); tag('ABOUT 3 M · MATTHEWS 1995', W / 2, 390, { size: 34, a: seg(t, T(8, 'about') - 0.15, T(8, 'about') + 0.1) }); schematic();
}
// s10: back to normal: Hugo beside the tallest usable table, about 1.5 m, the gap up to 3 m shaded red
function s10(t) {
  LT.g.visible = false; RT.g.visible = true; RT.setH(lerp(0.75, 1.5, eout(seg(t, C.s10 + 0.2, T(9, 'half') + 0.1)))); [lToastL, lToastR, ...lGhostL, ...lGhostR].forEach((o) => (o.visible = false));
  lab(t, { hx: -0.25, hz: 0.55, pose: { head: [0.3 + 0.15 * Math.sin((t - C.s10) * 1.7), 0.35 + 0.25 * seg(t, T(9, 'half'), T(9, 'still')), 0], look: [0.5, 0.9], brow: 1.2, browIn: 0.6, smile: -0.3, armL: { f: 0.1, o: 0.15, e: 0.3 }, armR: { f: 0.6, o: 0.3, e: 0.6 } } });
  { const k = ease(seg(t, C.s10, C.s11)); labCam(t, V(0.3 + 0.15 * k, 1.6, 7.0 - 0.9 * k), V(0.3 + 0.1 * k, 1.5, 0), 40); } ruler(V(1.17, 0, 0.3), 3.0, { w: 30 });
  const g0 = P2(V(1.17, RT.h, 0.3)), g1 = P2(V(1.17, 3.0, 0.3)), tl = P2(V(0.17, RT.h, 0.3)); const kg = seg(t, T(9, 'still') - 0.2, T(9, 'still') + 0.2);
  ctx.save(); ctx.globalAlpha = 0.35 * kg; ctx.fillStyle = RED; ctx.fillRect(tl[0], g1[1], g0[0] - tl[0] + 20, g0[1] - g1[1]); ctx.restore();
  tag('TALLEST USABLE TABLE ≈ 1.5 M', W / 2, 300, { size: 38, a: seg(t, T(9, 'tallest') - 0.1, T(9, 'tallest') + 0.2) });
  tag('STILL TOO SHORT', (tl[0] + g0[0]) / 2, (g0[1] + g1[1]) / 2, { size: 46, a: kg }); schematic();
}
// s11, s11b: his fix: a slice tips at the front edge near the table's end, Hugo (at the end of the table) swipes it forward fast; it flies flat and lands butter up
const FX = 0.9;
function fixState(u) {                         // u = real seconds since the swipe; the slice leaves flat and fast, with little spin
  const v = 1.2, y0 = TY + 0.02, z0 = 0.5; const tl = Math.sqrt(2 * (y0 - HALF) / G);
  if (u <= 0) return { y: TY + 0.008, z: 0.47, a: 0.08, landed: false };
  if (u < tl) return { y: y0 - 0.5 * G * u * u, z: z0 + v * u, a: 0.08 + 1.1 * u, landed: false };
  return { y: HALF, z: z0 + v * tl + Math.min(0.12, (u - tl) * 0.5), a: 0, landed: true };
}
function fixHugo(t, reach, o = {}) {
  into(KS, hugo.root); hugo.root.scale.set(1, 1, 1); hugo.at(1.36, 0, 0.3, -PI / 2);
  hugo.pose({ lean: 0.3, head: [0.25, -0.35, 0], look: [0.3, -0.7], brow: 1.3, gape: o.gape ?? 0.15, smile: o.smile ?? 0.25, armL: { f: 0.9, o: 0.1, e: 0.4 }, armR: { f: 0.2, o: 0.15, e: 0.4 }, lid: blink(t) });
  if (reach) hugo.reach('L', reach, -0.3);
}
function s11(t) {
  const k = seg(t, C.s11, C.s11b); const st = { y: TY + 0.008 - 0.004 * k, z: 0.47 + 0.01 * k, a: 0.06 + 0.1 * k };
  kToast.visible = true; place(kToast, FX, st); kGhosts.forEach((g) => (g.visible = false)); kPlate.position.set(0.04, TY, 0.36);
  fixHugo(t, V(FX + 0.09, TY + 0.05, 0.36 + 0.03 * Math.sin(t * 2)));
  look(V(FX - 1.1, 1.15, 2.2), V(FX + 0.25, 0.95, 0.3), 40); paint(KS, cam); tag('HIS FIX', W / 2, 640, { size: 52, a: seg(t, C.s11, C.s11 + 0.2) }); dramatized();
}
function s11b(t) {
  const u = Math.max(0, t - (T(10, 'swipe') - 0.05)) * 0.55; const st = fixState(u); kToast.visible = true; place(kToast, FX, st);
  ghostTrail(kGhosts, u, TY, FX, 0.03, null, fixState); const hp = V(FX + 0.04, TY + 0.05, lerp(0.36, 0.72, eout(clamp(u / 0.12))));
  fixHugo(t, hp, { gape: 0.4, smile: 0.6 * seg(t, T(10, 'fast'), T(10, 'fast') + 0.3) }); look(V(-1.15, 0.55, 0.82), V(FX + 0.05, 0.48, 0.8), 40); paint(KS, cam);
  tag('SWIPE IT FORWARD', W / 2, 330, { size: 50 }); if (st.landed) { const p = P2(V(FX, 0.02, st.z)); tag('BUTTER UP', p[0], p[1] - 150, { size: 44, rule: '#1E8A4C' }); } dramatized();
}
// s12: the last line over frame 0's camera: Hugo with a fresh slice on the plate near the edge (the loop back to frame 0)
function s12(t) {
  hugoKitchenBehind(t, { x: -0.3, pose: { lean: 0.22, head: [0.25, -0.15, 0], look: [0.4, -0.3], brow: 1.0, smile: 0.35 - 0.6 * seg(t, T(11, 'youre') - 0.1, T(11, 'youre') + 0.2), wide: 0.3 * seg(t, T(11, 'youre'), T(11, 'height')),
    armR: { f: 0.25, o: 0.18, e: 0.35 }, armL: { f: 0.25, o: 0.18, e: 0.35 }, lid: blink(t, 2.2) } });
  const st = tumble(0, TY); kToast.visible = true; place(kToast, TX, { y: st.y, z: st.z - 0.01, a: A0 * 0.6 }); kGhosts.forEach((g) => (g.visible = false)); kPlate.position.set(0.04, TY, 0.36);
  look(V(0.36, 0.85, 0.94), V(-0.26, 1.0, -0.7), 44); paint(KS, cam); dramatized(1 - seg(t, LAST, LAST + 0.1));
  endCard(t);
}
function endCard(t) {    // fade to white, the WHAT HAPPENS IF stamp alone, then the next question and the promise of tomorrow
  const e = seg(t, LAST + 0.06, LAST + 0.3); if (e <= 0) return; caption = false;
  ctx.save(); ctx.globalAlpha = clamp(e * 1.6); ctx.fillStyle = '#F4F2EE'; ctx.fillRect(0, 0, W, H); ctx.restore();
  stamp('WHAT HAPPENS IF', W / 2, 760, seg(t, LAST + 0.2, LAST + 0.48), { size: 88, rot: -0.08 });
  const n = eout(seg(t, LAST + 1.6, LAST + 1.9)); if (n > 0) {
    ctx.save(); ctx.globalAlpha = n; ctx.translate(0, (1 - n) * 60);
    ctx.font = '800 40px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#555'; try { ctx.letterSpacing = '6px'; } catch (e) {} ctx.fillText('NEXT', W / 2, 1060); try { ctx.letterSpacing = '0px'; } catch (e) {}
    tag('WHAT IF YOU SLEEP', W / 2, 1150, { size: 52 }); tag('WITH THE LIGHT ON?', W / 2, 1240, { size: 52 });
    ctx.font = '900 34px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const label = 'TOMORROW · SUBSCRIBE', lw = ctx.measureText(label).width + 56;
    ctx.fillStyle = RED; ctx.beginPath(); ctx.roundRect(W / 2 - lw / 2, 1340, lw, 62, 31); ctx.fill(); ctx.fillStyle = '#FFFFFF'; ctx.fillText(label, W / 2, 1373); ctx.restore();
  }
}

// ---------------------------------------------------------------- timeline
const NAMES = ['s01', 's02', 's03', 's04', 's05', 's06', 's07', 's08', 's08b', 's09', 's09b', 's10', 's11', 's11b', 's12'];
const FN = { s01, s02, s03, s04, s05, s06, s07, s08, s08b, s09, s09b, s10, s11, s11b, s12 };
const SHOTS = NAMES.map((n) => [C[n], FN[n], n]);
function frame(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = 'none'; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); caption = true;
  kToast.scale.set(1, 1, 1); let k = 0; for (let i = 0; i < SHOTS.length; i++) if (t >= SHOTS[i][0]) k = i; SHOTS[k][1](t);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
  flash = 0; for (let i = 1; i < SHOTS.length; i++) { const c = SHOTS[i][0]; if (t >= c && t < c + 0.08) flash = Math.max(flash, (1 - (t - c) / 0.08) * 0.12); }
  if (t > LAST + 0.06) flash = 0; finish(t);
}
window.frame = frame; window.DUR = DUR; window.CUTLIST = C; window.CUTS = SHOTS.map((s) => s[0]); window.SHOTNAMES = NAMES; window.EVENTS = { last: LAST }; window.ready = true;
