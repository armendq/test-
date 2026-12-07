// Odd Postcards episode 12: the courthouse with two doors, Leszno Street, Warsaw, 1940 to 1942.
// Timeline and shots. window.frame(t) paints one frame onto #out.
// Every shot is keyed to LINE starts LT(i) / LE(i) / LF(i, fraction). Single words in use (TW falls back to a fraction of the line if a reworded line drops the word):
//   4:courthouse (cut to the front from outside)   5:sealed (the wall line)   5:four (the counter)   5:leaving (cut to the notice)   6:jewish, 6:polish (name pins)   6:bribes (the note changes hands)
//   7:armband (the sleeve, band on)   7:going (the sleeve, band off)   9:survives, 9:father (labels, the rise)   10:border (the route in)   10:door (the route out, the strip)   11:court (the postcard)
// A fallback in use is logged to the console ("TW fallback"): with the real timing files none is.
// GEOGRAPHY: the ghetto is +x and always on the screen right, the rest of the city is -x. Cameras stand on the +z side (two axis views excepted: the door from the street, the corridor).
import { THREE, W, H, ctx, R, clamp, lerp, seg, ease, eout, ein, eback, V, vlerp, rnd, toon, mesh, box, cyl, sph, lights, skyDome, Toon, project, label, dashed, setCaptions, finish, paint, camera, aim } from './core.js';
import * as S from './sets.js';

const TM = await (await fetch('./timing.json')).json();
setCaptions(await (await fetch('./captions.json')).json());
const LAST = TM.lines[TM.lines.length - 1].t1;
const LT = (i) => TM.lines[i - 1].t0, LE = (i) => TM.lines[i - 1].t1, LF = (i, f) => lerp(LT(i), LE(i), f);
const TW = (l, w, f) => { const v = TM.w[`${l}:${w}`]; if (v === undefined) console.warn(`TW fallback ${l}:${w}`); return v === undefined ? LF(l, f) : v; };
const cam = camera(40); cam.near = 0.1; cam.far = 2600; cam.updateProjectionMatrix();
const blink = (t, ph = 0) => (((t * 0.9 + Math.abs(ph) * 0.37 + 0.6) % 2.7) > 2.57 ? 1 : 0);
const pop = (t, t0, d = 0.22) => (t < t0 ? 0 : eback(seg(t, t0, t0 + d)));
const INK = '#1b1b2f', GOLD = '#FFD23F', PAPER = 'rgba(255,241,214,0.96)', TEALC = '#2A7F88', REDC = '#B8402E', NAVY = 'rgba(16,22,48,0.88)';
const { GX, CX, ZB, HB, CZ, CH, TX, SW, WZ } = S.K, LX = S.LAND.x, LZ = S.LAND.z;
const C = { b: LT(2) - 0.12, c: LT(3) - 0.12, d: LT(4) - 0.12, d2: TW(4, 'courthouse', 0.9) - 0.45, e: LT(5) - 0.12, e2: TW(5, 'leaving', 0.8) - 0.1, f: LT(6) - 0.12, f2: Math.max(LT(6) + 2.6, TW(6, 'bribes', 0.94) - 1.9),
  g: LT(7) - 0.12, g2: TW(7, 'armband', 0.62) - 1.1, g3: TW(7, 'going', 0.8) - 0.12, h: LT(8) - 0.12, i: LT(10) - 0.12, j: LT(11) - 0.12 };

// ---------- the one scene
const SC = new THREE.Scene(); SC.fog = new THREE.Fog(0xDCE6EC, 170, 900);
const dome = skyDome(SC, [[0, '#4F8FCB'], [0.3, '#8FBDE0'], [0.46, '#D6E8F0'], [0.5, '#EEF2EE'], [0.52, '#CFCBBE'], [1, '#C4C0B2']], 1000);
const LG = lights(SC, { span: 26, pos: [50, 40, 65], sunI: 2.15, hemi: 1.35, sky: 0xE6EEFF, ground: 0xB0A894, sun: 0xFFF2DC });
LG.sun.shadow.camera.far = 320; LG.sun.shadow.camera.updateProjectionMatrix(); LG.sun.shadow.bias = -0.0012;
const SUN = V(0.42, 0.6, 0.68).normalize();
function sunAt(x, y, z, span = 24) { LG.sun.target.position.set(x, y, z); LG.sun.position.set(x + SUN.x * 130, y + SUN.y * 130, z + SUN.z * 130); const c = LG.sun.shadow.camera; if (c.right !== span) { c.left = c.bottom = -span; c.right = c.top = span; c.updateProjectionMatrix(); } }
const WD = S.world(SC);
const gradeC = (() => { const c = document.createElement('canvas'); c.width = 64; c.height = 64; const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 64, 64); gr.addColorStop(0, '#FFF6E6'); gr.addColorStop(0.5, '#F4F7FF'); gr.addColorStop(1, '#DCE6F6'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return c; })();
const shoot = (grade = 0.45) => { dome.position.set(cam.position.x, 0, cam.position.z); paint(SC, cam); if (grade > 0) { ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = grade; ctx.drawImage(gradeC, 0, 0, W, H); ctx.restore(); } };
const camR = (r, tg, az = 0, pitch = 0.1) => V(tg.x + r * Math.sin(az) * Math.cos(pitch), tg.y + r * Math.sin(pitch), tg.z + r * Math.cos(az) * Math.cos(pitch));

// ---------- cast
const ALL = [];
function mk(o = {}) {
  const c = new Toon(o); SC.add(c.mesh); c.mesh.visible = false;
  c.sh = mesh(new THREE.CircleGeometry(0.44 * (o.h ?? 2) / 2, 20), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.2, depthWrite: false }), { cast: false, recv: false, r: [-Math.PI / 2, 0, 0], to: SC }); c.sh.visible = false; ALL.push(c); return c;
}
function put(c, t, x, y, z, st = {}, o = {}) {
  c.mesh.visible = true; c.mesh.position.set(x, y, z); if (o.flat !== undefined) c.mesh.rotation.y = o.flat === true ? 0 : o.flat; else c.face(cam);
  c.draw(t, Object.assign({ armL: 0.25, armR: 0.25, armLen: 1, look: [0, 0], mouth: 'flat', brow: 0, tilt: 0, walk: 0, cutY: 640, stepL: 0, stepR: 0, blink: blink(t, x + z), kneel: false, hammer: false, bag: false }, st));
  c.mesh.material.color.setScalar(Math.pow(o.tint ?? 1, 2.2)); c.sh.visible = o.sh !== false; c.sh.position.set(x, y + 0.03, z - 0.03); c.mesh.renderOrder = o.ro ?? 5;
}
const hideAll = () => ALL.forEach(c => { c.mesh.visible = false; c.sh.visible = false; });
// the world position of a point of a card (canvas pixels), and of a hand (sx -1 left, +1 right on the card), after put()
function cardPt(c, px, py) { const s = c.state, h = c.h, dx = px - 256, dy = py - 610, ct = Math.cos(s.tilt), sn = Math.sin(s.tilt), qx = 256 + dx * ct - dy * sn, qy = 610 + dx * sn + dy * ct, lx = (qx - 256) / 512 * 0.8 * h, ly = (640 - qy) / 640 * h, ry = c.mesh.rotation.y; return V(c.mesh.position.x + lx * Math.cos(ry), c.mesh.position.y + ly, c.mesh.position.z - lx * Math.sin(ry)); }
function hand(c, sx, ext = 0) { const s = c.state, L = 108 * (s.armLen ?? 1) + ext, a = sx < 0 ? s.armL : s.armR; return cardPt(c, 256 + sx * (86 + Math.sin(a) * L), 320 + Math.cos(a) * L); }
const WOM = { kind: 'woman', coat: '#8A3F52', coatD: '#642C3A', apron: '#9A4C60', kerchief: '#4F8E96', hair: '#5A3A22', face: '#FFE4CC', legs: '#4A4650', boots: '#2A2228', h: 1.95 };
const PPOL = { kind: 'police', coat: '#2F4276', coatD: '#1F2D56', belt: '#14182A', cap: '#2F4276', band: '#1A2444', hair: '#5A4632', face: '#F8D8B8', legs: '#263663', boots: '#14182A', stache: true, h: 2.05 };
const JPOL = { kind: 'man', coat: '#6E675C', coatD: '#4E483E', cap: '#3C4150', capBand: '#C9CED6', hair: '#3B2A20', face: '#FFE2C6', legs: '#3E3E46', boots: '#1b1b2f', h: 2.0 };
const PEO = (i) => [{ kind: 'man', coat: '#6A6258', coatD: '#4A443C', cap: '#4A4438', hair: '#3B2A20', face: '#FFE2C6', legs: '#3A3A44', boots: '#1b1b2f', h: 2.0 },
  { kind: 'woman', coat: '#5E6E7A', coatD: '#44525C', apron: '#6C7C88', kerchief: '#B8553A', face: '#FFE0C4', legs: '#5A5560', boots: '#2A2A30', h: 1.88 },
  { kind: 'man', coat: '#7A6A52', coatD: '#5A4E3A', fedora: '#5A4A3A', hair: '#6A4A2C', face: '#F8D8B8', legs: '#4A4638', boots: '#2A2420', stache: true, h: 2.0 },
  { kind: 'woman', coat: '#6E5A70', coatD: '#4E3E52', apron: '#7C6880', hair: '#3B2A20', face: '#FFE6CC', legs: '#5A5560', boots: '#2A2A30', h: 1.86 },
  { kind: 'man', coat: '#4E5A6A', coatD: '#38424E', hair: '#B9B2A0', face: '#F6D2B0', legs: '#3A3A44', boots: '#1b1b2f', stache: true, h: 1.96 },
  { kind: 'woman', coat: '#7A6248', coatD: '#5A4632', apron: '#8A7258', kerchief: '#D9CDB0', face: '#FFE2C6', legs: '#4A4650', boots: '#2A2228', h: 1.85 },
  { kind: 'man', coat: '#5E6652', coatD: '#444A3A', cap: '#3E4438', hair: '#2A2420', face: '#FFE6CC', legs: '#3E3E46', boots: '#2A2420', h: 2.0 },
  { kind: 'man', coat: '#7E6E64', coatD: '#5C5048', fedora: '#3E3A38', hair: '#3B2A20', face: '#FFE0C4', legs: '#3A3A44', boots: '#1b1b2f', h: 2.02 }][i % 8];
const wom = mk(WOM), ppol = mk(PPOL), jpol = mk(JPOL), peo = Array.from({ length: 8 }, (_, i) => mk(PEO(i))), bk = [0, 1, 6, 5].map(i => mk(Object.assign(PEO(i), { back: true })));
const friend = mk({ kind: 'man', coat: '#55606E', coatD: '#3C4552', fedora: '#3A4150', hair: '#3B2A20', face: '#F8D8B8', legs: '#33363E', boots: '#1b1b2f', h: 2.0 });
const boy = mk({ kind: 'child', coat: '#7A8A5C', coatD: '#5A6A42', cap: '#4E5A40', hair: '#6A4A2C', face: '#FFE6CC', legs: '#4A4638', boots: '#5A3A20', h: 1.5 });
const manA = mk({ kind: 'man', coat: '#5A6A5E', coatD: '#3E4A42', hair: '#5A4632', face: '#FFE2C6', legs: '#3A3A44', boots: '#1b1b2f', h: 2.0 }), manB = mk({ kind: 'man', coat: '#5A6A5E', coatD: '#3E4A42', fedora: '#4A4038', hair: '#5A4632', face: '#FFE2C6', legs: '#3A3A44', boots: '#1b1b2f', h: 2.0 });
const trav = mk({ h: 1.95 });

// ---------- screen-space labels and props
const ppm = (p) => 960 / Math.tan(cam.fov * Math.PI / 360) / Math.max(0.5, cam.position.distanceTo(p));       // pixels per metre at a world point
function ring(x, y, r, t, col = '#FFFFFF', lw = 8) { ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.setLineDash([16, 11]); ctx.lineDashOffset = -t * 40; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke(); ctx.restore(); }
function ringAt(p, rm, t, k, col = GOLD, minR = 34) { if (k <= 0) return; const q = project(p, cam), r = Math.max(minR, ppm(p) * rm) * eback(clamp(k)); ctx.save(); ctx.globalAlpha = 0.2; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(q[0], q[1], r, 0, 7); ctx.fill(); ctx.restore(); ring(q[0], q[1], r, t, INK, clamp(ppm(p) * 0.045, 9, 13) + 5); ring(q[0], q[1], r, t, col, clamp(ppm(p) * 0.045, 8, 12)); }
function fitSize(text, size, weight, maxw = W - 100) { ctx.font = `${weight} ${size}px Inter`; while (ctx.measureText(text).width + size * 0.9 > maxw && size > 22) { size--; ctx.font = `${weight} ${size}px Inter`; } return size; }
function top(text, y, t0, t, o = {}) { const k = pop(t, t0); if (k <= 0) return; const size = fitSize(text, o.size ?? 40, o.weight ?? 800, o.maxw); label(text, o.x ?? W / 2, y, Object.assign({ bg: NAVY, fit: true }, o, { size, scale: k })); }
const paper = (o = {}) => Object.assign({ bg: PAPER, color: INK, border: INK, weight: 700 }, o);
function pin(text, p, t0, t, o = {}) { const k = pop(t, t0); if (k <= 0) return; const q = project(p, cam), size = fitSize(text, o.size ?? 36, o.weight ?? 800); label(text, clamp(q[0] + (o.dx ?? 0), 60, W - 60), Math.max(250, q[1] + (o.dy ?? 0)), Object.assign({ bg: NAVY, fit: true }, o, { size, scale: k })); }
// a paper plate with one or two lines (sources and quotations)
function plate(lines, y, t0, t, o = {}) {
  const k = pop(t, t0); if (k <= 0) return; let size = o.size ?? 34; const wt = o.weight ?? 700, mw = () => { ctx.font = `${wt} ${size}px Inter`; return Math.max(...lines.map(l => ctx.measureText(l).width)); }; let w = mw(); while (w + size * 1.3 > W - 84 && size > 22) { size--; w = mw(); }
  const lh = size * 1.34, hh = lh * lines.length + size * 0.62; ctx.save(); ctx.globalAlpha = o.a ?? 1; ctx.translate(o.x ?? W / 2, y); ctx.rotate(o.rot ?? 0); ctx.scale(k, k);
  ctx.fillStyle = o.bg ?? PAPER; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.roundRect(-w / 2 - size * 0.65, -hh / 2, w + size * 1.3, hh, size * 0.45); ctx.fill(); ctx.stroke();
  ctx.fillStyle = o.color ?? INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = `${wt} ${size}px Inter`; lines.forEach((l, i) => ctx.fillText(l, 0, (i - (lines.length - 1) / 2) * lh + 2)); ctx.restore();
}
function prop(p, fn, rot = 0, sc = 1) { const q = project(p, cam); if (q[2] > 1) return; const u = ppm(p) * sc; ctx.save(); ctx.translate(q[0], q[1]); ctx.rotate(rot); ctx.lineJoin = ctx.lineCap = 'round'; ctx.strokeStyle = INK; fn(u); ctx.restore(); }
// an open palm held up: "stop". It never touches anyone.
const palmProp = (p, flip = 1) => prop(p, (u) => { ctx.scale(flip, 1); ctx.lineWidth = u * 0.03; ctx.fillStyle = '#FFE2C6'; ctx.beginPath(); ctx.roundRect(-u * 0.068, -u * 0.14, u * 0.136, u * 0.25, u * 0.05); ctx.fill(); ctx.stroke(); ctx.beginPath(); [-0.034, 0, 0.034].forEach(x => { ctx.moveTo(u * x, -u * 0.14); ctx.lineTo(u * x, -u * 0.035); }); ctx.lineWidth = u * 0.015; ctx.stroke(); ctx.lineWidth = u * 0.03; ctx.beginPath(); ctx.ellipse(u * 0.088, u * 0.03, u * 0.03, u * 0.058, -0.5, 0, 7); ctx.fill(); ctx.stroke(); });
const hatProp = (p, col = '#4A4038') => prop(p, (u) => { ctx.lineWidth = u * 0.03; ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(0, 0, u * 0.24, u * 0.04, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-u * 0.135, -u * 0.005); ctx.bezierCurveTo(-u * 0.15, -u * 0.17, -u * 0.05, -u * 0.19, 0, -u * 0.145); ctx.bezierCurveTo(u * 0.05, -u * 0.19, u * 0.15, -u * 0.17, u * 0.135, -u * 0.005); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#2A2A2A'; ctx.fillRect(-u * 0.13, -u * 0.045, u * 0.26, u * 0.03); });
// a sheet of paper in a hand: grey lines, no letters
const paperProp = (p, rot = 0.1, sc = 1) => prop(p, (u) => { ctx.lineWidth = u * 0.022; ctx.fillStyle = '#FBF6E8'; ctx.beginPath(); ctx.rect(-u * 0.11, -u * 0.27, u * 0.22, u * 0.29); ctx.fill(); ctx.stroke(); ctx.strokeStyle = '#8A8A90'; ctx.lineWidth = u * 0.014; ctx.beginPath(); [-0.21, -0.16, -0.11, -0.06].forEach((y, i) => { ctx.moveTo(-u * 0.075, u * y); ctx.lineTo(u * (i === 3 ? 0.01 : 0.075), u * y); }); ctx.stroke(); }, rot, sc);
// the white armband with a small plain blue star, on the sleeve of a card: f runs along the arm (0 shoulder, 1 hand)
function hidden(p, self) {      // is a nearer figure in front of this point?
  const q = project(p, cam), d = cam.position.distanceTo(p);
  return ALL.some(c => { if (c === self || !c.mesh.visible) return false; const b = c.mesh.position, db = cam.position.distanceTo(b); if (db > d - 0.25) return false; const f0 = project(b, cam), f1 = project(V(b.x, b.y + c.h, b.z), cam), hw = 0.34 * c.h * 2637 / db * (40 / cam.fov); return q[0] > f0[0] - hw && q[0] < f0[0] + hw && q[1] > f1[1] && q[1] < f0[1]; });
}
function band(c, sx, f = 0.4, o = {}) {
  if (!c.mesh.visible) return; const L = 108 * (c.state.armLen ?? 1), p = o.at ?? hand(c, sx, -L * (1 - f)), a = project(p, cam), b0 = project(hand(c, sx, -L), cam), b1 = project(hand(c, sx, 0), cam); if (a[2] > 1 || hidden(p, c)) return;
  const u = ppm(p) * (c.h / 2) * (o.sc ?? 1), ang = Math.atan2(b1[1] - b0[1], b1[0] - b0[0]) - Math.PI / 2, w = u * 0.205, hh = u * 0.118;
  ctx.save(); ctx.globalAlpha = o.a ?? 1; ctx.translate(a[0], a[1]); ctx.rotate(o.rot ?? ang); ctx.lineJoin = 'round'; ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2, u * 0.024); ctx.beginPath(); ctx.roundRect(-w / 2, -hh / 2, w, hh, u * 0.02); ctx.fill(); ctx.stroke();
  const r = hh * 0.36; ctx.strokeStyle = '#2B58B8'; ctx.lineWidth = Math.max(1.4, u * 0.012); [0, Math.PI].forEach(ph => { ctx.beginPath(); for (let i = 0; i < 3; i++) { const an = ph - Math.PI / 2 + i * 2.0944; i ? ctx.lineTo(Math.cos(an) * r, Math.sin(an) * r) : ctx.moveTo(Math.cos(an) * r, Math.sin(an) * r); } ctx.closePath(); ctx.stroke(); });
  ctx.restore();
}
// the other arm crossing the body to a point on the sleeve (cards cannot draw that): sleeve and hand in screen space
function reach(c, sx, target, k = 1) {
  const a0 = cardPt(c, 256 + sx * 66, 332), pa = project(a0, cam), pt = project(target, cam), u = ppm(target) * (c.h / 2), x = lerp(pa[0] - sx * u * 0.02, pt[0], k), y = lerp(pa[1] + u * 0.33, pt[1], k);
  ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = u * 0.156; ctx.beginPath(); ctx.moveTo(pa[0], pa[1]); ctx.lineTo(x, y); ctx.stroke(); ctx.strokeStyle = c.o.coat; ctx.lineWidth = u * 0.1; ctx.stroke();
  ctx.fillStyle = c.o.face; ctx.strokeStyle = INK; ctx.lineWidth = u * 0.028; ctx.beginPath(); ctx.arc(x, y, u * 0.075, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore();
}
// small speech ticks beside a mouth
function tick(c, dir, t) { const m = cardPt(c, 256 + dir * 112, 258), q = project(m, cam), u = ppm(m) * (c.h / 2), ph = Math.floor(t * 9) % 2; ctx.save(); ctx.lineCap = 'round'; [-0.55, 0, 0.55].forEach((a, i) => { const r0 = u * (0.03 + 0.012 * ph), r1 = u * (0.105 + 0.03 * ((i + ph) % 2)); ctx.beginPath(); ctx.moveTo(q[0] + dir * Math.cos(a) * r0, q[1] + Math.sin(a) * r0); ctx.lineTo(q[0] + dir * Math.cos(a) * r1, q[1] + Math.sin(a) * r1); ctx.strokeStyle = INK; ctx.lineWidth = u * 0.042; ctx.stroke(); ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = u * 0.02; ctx.stroke(); }); ctx.restore(); }
function leader(x0, y0, p, a = 1) { const q = Array.isArray(p) ? p : project(p, cam); ctx.save(); ctx.globalAlpha = a; ctx.lineCap = 'round'; ctx.setLineDash([4, 12]); ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(q[0], q[1]); ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.stroke(); ctx.strokeStyle = '#FFF1D6'; ctx.lineWidth = 5; ctx.stroke(); ctx.restore(); }

// ---------- resets
function begin(t, o = {}) {
  hideAll(); WD.today(o.today ?? false); WD.mode(o.cut ?? false); WD.dash.visible = o.dash ?? false; WD.crowd.visible = o.crowd ?? false; WD.lit(o.lit ?? 0); WD.southCast(o.southCast ?? true); WD.inner.visible = o.inner ?? true;
  cam.fov = o.fov ?? 40; cam.updateProjectionMatrix(); LG.sun.intensity = 2.15; LG.hemi.intensity = 1.35;
}

// =====================================================================  lines 1 to 3, FRAME 0: the ghetto-side doorway as a section, seen from the side.
// Left: the hall of the courthouse, a tall window, daylight. Right: the street, the brick wall with wire across it. In the door stands the Polish policeman,
// palm up; the palm stops short of her (no contact). She has halted in mid-step, the white armband on her sleeve. A dashed line on the threshold.
const WXP = TX - 0.56, PXP = TX + 0.6;
function camA(k) { const tg = V(TX + 0.11, 1.075, 0); aim(cam, camR(lerp(5.85, 5.55, k), tg, 0, 0.14), tg); }
function pair(t, o = {}) {
  const up = o.up ?? 1, halt = o.halt ?? 1, lean = o.lean ?? 0;
  const sp = o.sep ?? 0;
  put(wom, t, WXP + sp - 0.1 * (1 - halt), 0, 0, Object.assign({ armR: 0.3, armL: 0.2 + 0.3 * (1 - halt), look: [0.9, -0.05], mouth: 'flat', brow: 0.45, tilt: lerp(0.065, -0.02, halt), stepR: 0.4 * (1 - halt) }, o.w));
  put(ppol, t, PXP - sp - 0.07 * lean - (o.px ?? 0), 0, 0.05, Object.assign({ armL: lerp(0.55, 1.5, up) + 0.015 * Math.sin(t * 5), armLen: 0.85, armR: 0.2, look: [-0.9, 0.05], mouth: 'flat', brow: -0.45, tilt: -0.075 * lean }, o.p));
}
function streetFolk(t) { put(peo[1], t, TX + 3.0, -0.12, WZ + 1.5, { look: [-0.5, 0.1 * Math.sin(t * 1.5)], armR: 0.2, tilt: 0.012 * Math.sin(t * 2) }); }      // one far figure by the wall, armband on
const folkBands = () => { band(peo[1], 1); };
function names(a = 1) { const x = clamp(project(V(TX, 3, -1.1), cam)[0], 440, 640); label('COURTHOUSE', x - 22, 318, { size: 40, align: 'right', bg: 'rgba(16,22,48,0.9)', a }); label('WARSAW GHETTO', x + 22, 318, { size: 40, align: 'left', bg: 'rgba(16,22,48,0.9)', a }); }
function sA(t) {
  begin(t, { cut: true, dash: true }); const k = seg(t, 0, C.b); sunAt(TX, 1, 0, 22);
  camA(ease(k)); cam.updateMatrixWorld();
  pair(t, { up: eout(seg(t, -0.25, 0.55)), halt: eout(seg(t, -0.2, 0.6)) }); streetFolk(t);
  shoot();
  folkBands(); band(wom, 1); palmProp(hand(ppol, -1), -1);
  const tr = LF(1, 0.26); if (t > tr) { const q = t - tr, pu = 0.5 + 0.5 * Math.cos(Math.min(q, 1.2) * 10.5) * Math.exp(-q * 2.2); ringAt(V(TX, 0.03, 0.2), 0.28 + 0.05 * pu, t, seg(t, tr, tr + 0.22)); }
  names();
  { const k2 = pop(t, LF(1, 0.62)), q = project(cardPt(ppol, 256, 40), cam); if (k2 > 0) label('sealed 16 Nov 1940', clamp(q[0] + 24, 700, 880), q[1] - 92, paper({ size: 33, scale: k2, fit: true })); }      // a plate on the wall above his cap
  label('dramatized', W - 132, 250, { size: 30, weight: 700, bg: 'rgba(16,22,48,0.7)', a: 0.9 });
}
// line 2: the same two, closer. He leans a little toward her and speaks.
function sB(t) {
  begin(t, { cut: true, dash: true }); const k = seg(t, C.b, C.c), tl = LF(2, 0.3), lean = ease(seg(t, tl, tl + 0.35)), talk = t > LT(2) && t < LE(2) + 0.05; sunAt(TX, 1, 0, 22);
  const tg = V(TX + 0.04, 1.2, 0); aim(cam, camR(lerp(4.95, 4.68, k), tg, 0, 0.13), tg, 0.003 * Math.sin(t * 1.7)); cam.updateMatrixWorld();
  pair(t, { lean, sep: 0.05, p: { mouth: talk && Math.sin(t * 15) > -0.2 ? 'o' : 'flat', brow: -0.2, armLen: 0.66, armL: 1.62 }, w: { brow: 0.6, look: [0.9, -0.1] } });
  shoot();
  band(wom, 1); palmProp(hand(ppol, -1), -1); if (talk) tick(ppol, -1, t);
  names();
}
// line 3: closer on her, the policeman at the frame edge. Her hand goes to her armband. Her line.
function sC(t) {
  begin(t, { cut: true, dash: true }); const k = seg(t, C.c, C.d), talk = t > LT(3) && t < LE(3) + 0.05, th = LF(3, 0.36), hk = ease(seg(t, th, th + 0.4)); sunAt(TX, 1, 0, 14);
  const tg = V(TX - 0.26, 1.2, 0); aim(cam, camR(lerp(4.05, 3.8, k), tg, 0, 0.09), tg, 0.003 * Math.sin(t * 1.9)); cam.updateMatrixWorld();
  pair(t, { lean: 1, px: 0.0, p: { brow: 0.25, mouth: 'flat', armLen: 0.7, armL: 1.6 }, w: { mouth: talk ? (Math.sin(t * 13) > 0 ? 'flat' : 'o') : 'flat', brow: 0.25, look: [0.9, -0.1], armL: lerp(0.2, -0.6, hk), tilt: -0.02 + 0.012 * Math.sin(t * 3) } });
  shoot();
  band(wom, 1); if (hk > 0) reach(wom, -1, hand(wom, 1, -108 * 0.42), hk); palmProp(hand(ppol, -1), -1); if (talk) tick(wom, 1, t);
  plate(['her own words, from her memoir (translated)'], 322, C.c + 0.3, t, { size: 36 });
}

// a small bunch of pussy-willow catkins lying on the floor: brown twigs, grey buds, a thread round the stems (inked like the figures)
function catkins(p) { prop(p, (u) => {
  ctx.fillStyle = 'rgba(40,30,20,0.2)'; ctx.beginPath(); ctx.ellipse(0, u * 0.012, u * 0.36, u * 0.03, 0, 0, 7); ctx.fill();
  [-0.2, -0.1, 0.0, 0.09, 0.17].forEach((a, i) => { ctx.save(); ctx.translate(u * 0.3, -u * 0.035); ctx.rotate(Math.PI + a * 0.9 + 0.1); const L = u * (0.6 - 0.04 * Math.abs(i - 2));
    ctx.beginPath(); ctx.moveTo(-u * 0.04, 0); ctx.lineTo(L, 0); ctx.strokeStyle = INK; ctx.lineWidth = u * 0.036; ctx.stroke(); ctx.strokeStyle = '#7A4E2A'; ctx.lineWidth = u * 0.018; ctx.stroke();
    for (let j = 0; j < 5; j++) { const x = L * (0.3 + 0.165 * j), sd = (j + i) % 2 ? 1 : -1; ctx.save(); ctx.translate(x, sd * u * 0.024); ctx.rotate(sd * 0.5); ctx.beginPath(); ctx.ellipse(0, 0, u * 0.046, u * 0.027, 0, 0, 7); ctx.fillStyle = '#E3E2DA'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = u * 0.012; ctx.stroke(); ctx.restore(); }
    ctx.restore(); });
  ctx.fillStyle = TEALC; ctx.strokeStyle = INK; ctx.lineWidth = u * 0.012; ctx.beginPath(); ctx.roundRect(u * 0.2, -u * 0.075, u * 0.07, u * 0.08, u * 0.01); ctx.fill(); ctx.stroke(); }); }
// =====================================================================  line 4a: a minute earlier, on a stair landing inside: she fastens the armband; her catkins lie in the corner
function sD(t) {
  begin(t); const k = seg(t, C.d, C.d2), q = t - C.d, D = C.d2 - C.d, tA = C.d + 0.2, tFl = C.d + 0.5 * D + 0.05, fk = ease(seg(q, 0.15, 0.42 * D)); sunAt(LX, 1, LZ, 12);
  const tg = V(LX + 0.12, 0.72, LZ); aim(cam, camR(lerp(5.65, 5.3, k), tg, 0.02, 0.11), tg); cam.updateMatrixWorld();
  const gl = ease(seg(t, tFl, tFl + 0.4));
  put(wom, t, LX - 0.42, 0, LZ + 0.1, { armR: 0.42, armL: -0.6, look: [lerp(0.55, 0.9, gl), lerp(0.75, 0.55, gl)], mouth: 'flat', brow: 0.3, tilt: 0.012 * Math.sin(t * 4) });
  shoot();
  const f = lerp(0.86, 0.4, fk), bp = hand(wom, 1, -108 * (1 - f)); band(wom, 1, f); reach(wom, -1, hand(wom, 1, -108 * (1 - f) + 20), 1);
  const cp = V(LX + 0.7, 0.02, LZ + 0.3); catkins(cp); ringAt(cp.clone().add(V(0, 0.1, 0)), 0.42, t, seg(t, tFl + 0.1, tFl + 0.35), GOLD, 60);
  const aA = 1 - seg(t, tFl - 0.22, tFl - 0.04); if (aA > 0 && t > tA) { const bq = project(bp, cam); leader(bq[0] + 60, 978, [bq[0] + 14, bq[1] + 40], aA * clamp(pop(t, tA))); top('the armband: ordered for all Jews since 1939', 1004, tA, t, { size: 33, a: aA }); }
  plate(['she left her flowers in a corner:', 'they would give her away (her memoir)'], 352, tFl, t, { size: 35 });
}
// line 4b, "Through a courthouse": the camera draws back out and up from the front on the ghetto street
function sD2(t) {
  begin(t, { fov: 46 }); const k = ease(seg(t, C.d2, C.e)); sunAt(GX, 0, 4, 34);
  aim(cam, vlerp(V(GX + 10.5, 3.0, 12), V(GX + 17.5, 11.5, 25), k), vlerp(V(GX - 0.5, 3.7, -0.6), V(GX - 3, 6.3, -1), k)); cam.updateMatrixWorld();
  put(ppol, t, GX + 0.9, 0, 1.75, { look: [0.3, 0] }); put(jpol, t, GX + 0.9, 0, -1.75, { look: [0.5, 0] }); put(peo[0], t, GX + 2.5, -0.12, 0.5, { look: [-0.7, 0] }); put(peo[5], t, GX + 3.4, -0.12, -0.5, { look: [-0.7, 0] }); put(peo[1], t, GX + 4.4, -0.12, -2.4, { look: [-0.4, 0] });
  shoot(); band(jpol, 1); band(peo[0], 1); band(peo[5], 1); band(peo[1], -1);
  top('the Courts, Leszno Street 53/55', 322, C.d2 + 0.2, t, { size: 44, bg: TEALC });
}

// =====================================================================  line 5: the stakes. The walled district from about 45 degrees, then the notice on the wall.
const WALLPTS = [[GX + 0.2, 72], [GX + 0.2, ZB], null, [GX + 0.2, -ZB], [GX + 0.2, WZ], [GX + SW, WZ], [GX + SW, -84]];
function wallLine(t, k, solid = false) {      // the line of the wall, drawn over the picture
  if (k <= 0) return; ctx.save(); ctx.globalAlpha = k; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; if (!solid) { ctx.setLineDash([26, 18]); ctx.lineDashOffset = -t * 60; } ctx.strokeStyle = solid ? '#B8402E' : '#FFFFFF'; ctx.lineWidth = solid ? 12 : 7; ctx.beginPath(); let pen = false;
  WALLPTS.forEach((p, i) => { if (!p) { pen = false; return; } const n = WALLPTS[i + 1]; const q = project(V(p[0], 3.4, p[1]), cam); if (q[2] > 1) { pen = false; return; } pen ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); pen = true; if (n) for (let j = 1; j < 8; j++) { const m = project(V(lerp(p[0], n[0], j / 8), 3.4, lerp(p[1], n[1], j / 8)), cam); if (m[2] < 1) ctx.lineTo(m[0], m[1]); } });
  ctx.stroke(); ctx.restore();
}
function sE(t) {
  begin(t, { crowd: true, fov: 44 }); const k = seg(t, C.e, C.e2); sunAt(GX + 14, 0, 0, 80);
  aim(cam, vlerp(V(GX - 20, 40, 50), V(GX - 13, 46, 54), ease(k)), V(GX + 17, 0, -5)); cam.updateMatrixWorld();
  shoot();
  { const ts = TW(5, 'sealed', 0.2), tw = C.e2 - 1.1; wallLine(t, 0.9 * ease(seg(t, ts - 0.1, ts + 0.3)) * (1 - seg(t, tw, tw + 0.2))); wallLine(t, ease(seg(t, tw, tw + 0.3)), true); }
  top('about 400,000 people', 330, TW(5, 'four', 0.3) + 0.1, t, { size: 56, bg: REDC });
}
function sE2(t) {
  begin(t); const k = seg(t, C.e2, C.f); sunAt(GX + 5, 1, WZ + 3, 12);
  const np = V(GX + 5.2, 1.45, WZ + 0.2); aim(cam, V(GX + 5.2 + 0.25 * (1 - k), 1.62, WZ + lerp(5.2, 4.4, ease(k))), V(np.x, 1.17, WZ), 0.004 * Math.sin(t * 1.3)); cam.updateMatrixWorld();
  shoot(0.3);
  ringAt(np, 0.72, t, seg(t, C.e2 + 0.9, C.e2 + 1.15), GOLD, 60);
  plate(['decree of 15 Oct 1941:', 'death penalty for leaving the ghetto'], 1345, C.e2 + 0.3, t, { size: 38 });
}

// =====================================================================  line 6: the door from the ghetto street, front on. A queue with papers, armbands on; two policemen at the door.
function sF(t) {
  begin(t); const k = seg(t, C.f, C.f2); sunAt(GX + 3, 0, 0, 16);
  aim(cam, V(GX + lerp(14.2, 13.4, k), 4.3, 0.3), V(GX, 1.0, 0.3)); cam.updateMatrixWorld();
  const tl = TW(6, 'jewish', 0.3), tp = TW(6, 'polish', 0.5), sh = Math.sin(t * 1.3);
  put(ppol, t, GX + 0.85, 0, 1.75, { look: [0.5, 0.2], brow: -0.3, armR: 0.2 }); put(jpol, t, GX + 0.85, 0, -1.8, { look: [-0.5, 0.2], brow: -0.2, armL: 0.9 + 0.05 * sh, armLen: 0.8 });
  [[1.95, 0.05], [3.1, 0.8], [4.3, 1.55]].forEach(([dx, z], i) => put(bk[i], t, GX + dx, -0.12, z, { armL: i === 0 ? 1.15 : 0.3, armR: 0.5, armLen: i === 0 ? 0.9 : 1, tilt: 0.01 * Math.sin(t * 2 + i) }));
  shoot();
  band(jpol, -1); bk.slice(0, 3).forEach((c, i) => { band(c, i % 2 ? 1 : -1, 0.38); paperProp(hand(c, i === 0 ? -1 : 1, 6), 0.1 - 0.2 * (i % 2)); });
  pin('a Jewish policeman', cardPt(jpol, 256, 40), tl - 0.05, t, { dy: -52, size: 34 }); pin('a Polish policeman', cardPt(ppol, 256, 40), tp - 0.05, t, { dy: -52, size: 34 });
  plate(['entry only with a summons or a payment order', '(Gazeta Żydowska, 1941)'], 352, C.f + 0.4, t, { size: 34 });
}
// "bribes": two hands, a folded banknote passing. Hands only.
function sleeve(x0, y0, x1, y1, col, skin, open, closeK = 0) {
  const a = Math.atan2(y1 - y0, x1 - x0); ctx.save(); ctx.lineCap = 'butt'; ctx.lineJoin = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 214; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); ctx.strokeStyle = col; ctx.lineWidth = 194; ctx.stroke();
  ctx.translate(x1, y1); ctx.rotate(a); ctx.fillStyle = '#F4EFE2'; ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.beginPath(); ctx.roundRect(-12, -92, 46, 184, 12); ctx.fill(); ctx.stroke();        // cuff
  ctx.fillStyle = skin; ctx.beginPath(); ctx.roundRect(30, -74, 150, 148, 44); ctx.fill(); ctx.stroke();                                                                                    // palm
  for (let i = 0; i < 4; i++) { ctx.save(); ctx.translate(165, -57 + i * 38); ctx.rotate(open ? (0.1 - 0.5 * closeK) : 0.5); ctx.beginPath(); ctx.roundRect(0, -17, open ? 104 - 8 * Math.abs(i - 1.4) : 84, 34, 17); ctx.fill(); ctx.stroke(); ctx.restore(); }
  ctx.save(); ctx.translate(92, -76); ctx.rotate(-0.9 + (open ? 0 : 0.5)); ctx.beginPath(); ctx.roundRect(0, -19, 96, 38, 19); ctx.fill(); ctx.stroke(); ctx.restore();                         // thumb
  ctx.restore();
}
function note(x, y, rot, sc = 1) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc); ctx.lineJoin = 'round'; ctx.fillStyle = '#C9D8B4'; ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.beginPath(); ctx.roundRect(-112, -62, 224, 124, 8); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#AEC29A'; ctx.fillRect(-106, -2, 212, 58); ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-108, -2); ctx.lineTo(108, -2); ctx.stroke(); ctx.strokeStyle = '#7C9070'; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(-52, -30, 26, 18, 0, 0, 7); ctx.moveTo(4, -40); ctx.lineTo(84, -40); ctx.moveTo(4, -22); ctx.lineTo(60, -22); ctx.stroke(); ctx.restore(); }
function sF2(t) {
  begin(t, { fov: 16 }); const k = seg(t, C.f2, C.g), tb = TW(6, 'bribes', 0.94), g = ease(seg(t, tb - 0.55, tb + 0.05)), cl = ease(seg(t, tb + 0.05, tb + 0.4)); sunAt(GX + 3, 0, 0, 16);
  aim(cam, V(GX + 13, 2.6, 0.9), V(GX, 1.5, 0.9)); cam.updateMatrixWorld(); put(ppol, t, GX + 0.85, 0, 1.75, {}); put(bk[1], t, GX + 3.1, -0.12, 0.3, {});
  dome.position.set(cam.position.x, 0, cam.position.z); R.render(SC, cam); ctx.filter = 'blur(16px)'; ctx.drawImage(document.getElementById('gl'), -30, -30, W + 60, H + 60); ctx.filter = 'none';
  ctx.fillStyle = 'rgba(232,226,210,0.5)'; ctx.fillRect(0, 0, W, H);
  const y = 760 + 6 * Math.sin(t * 2.2), xr = lerp(1010, 800, g) + 40 * cl, xl = lerp(60, 110, g);
  sleeve(-160, y + 150, xl, y + 60, '#3D4658', '#F8D8B8', true, cl);
  note(lerp(xr - 265, 430, g) , lerp(y - 78, y + 30, g) + 14 * cl, lerp(-0.25, -0.08, g), 1 - 0.06 * cl);
  if (cl < 0.5) sleeve(W + 160, y - 150, xr, y - 60, '#7A6248', '#FFE2C6', false); else sleeve(W + 160, y - 150, xr, y - 60, '#7A6248', '#FFE2C6', true, 0);
  if (cl > 0) { ctx.save(); ctx.translate(lerp(60, 110, g), y + 60); ctx.rotate(Math.atan2(-90, 270)); ctx.fillStyle = '#F8D8B8'; ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.save(); ctx.translate(92, -76); ctx.rotate(-0.9 + 0.75 * cl); ctx.beginPath(); ctx.roundRect(0, -19, 96, 38, 19); ctx.fill(); ctx.stroke(); ctx.restore(); ctx.restore(); }
  plate(['“both of them were expecting a bribe”', "(a lawyer's account, Ringelblum Archive)"], 352, C.f2 + 0.3, t, { size: 36 });
}

// =====================================================================  line 7: the corridor. People from both sides meet; coming in the armband goes on, going out it comes off.
function meet(t, x0, z0, alongZ = false) {     // two who embrace (one from each side: one armband)
  const s = Math.sin(t * 1.6), d = 0.27;
  put(peo[3], t, x0 - (alongZ ? 0 : d), 0, z0 + (alongZ ? d : 0), { armR: 1.25 + 0.05 * s, armL: 0.3, look: [0.9, 0], mouth: 'smile', blink: 1, tilt: 0.07, brow: 0.5 }); put(peo[6], t, x0 + (alongZ ? 0.04 : d), 0, z0 - (alongZ ? d : -0.04), { armL: 1.25 - 0.05 * s, armR: 0.3, look: [-0.9, 0], mouth: 'smile', blink: 1, tilt: -0.07, brow: 0.5 });
}
function sG(t) {       // the corridor seen along its length (toward the far door): windows on the right, shafts of daylight across the floor
  begin(t, { fov: 55, southCast: false }); const k = seg(t, C.g, C.g2); sunAt(GX - 12, 1, 0, 26);
  aim(cam, V(GX - lerp(1.6, 2.5, k), 1.68, 0.75), V(CX, -0.35, -0.3)); cam.updateMatrixWorld();
  const s = Math.sin(t * 2.1), wkx = (t - C.g) * 1.1, tk = eout(seg(t, C.g + 1.3, C.g + 1.7));
  meet(t, GX - 9.2, -0.55, true);
  put(peo[2], t, GX - 13.4, 0, 1.55, { armR: lerp(0.3, 0.9, tk) + 0.2 * s * tk, armLen: 0.85, look: [0.8, 0], mouth: s > 0 ? 'o' : 'smile', brow: 0.3 }); put(peo[1], t, GX - 13.4, 0, 0.7, { look: [-0.8, 0], mouth: 'smile', brow: 0.4, armL: 0.5 });
  put(peo[4], t, GX - 17.5 - wkx, 0, -1.3, { walk: t * 9, look: [-0.3, 0] }); put(peo[5], t, GX - 20.5, 0, 0.9, { look: [0.7, 0], mouth: 'smile' }); put(peo[7], t, GX - 20.5, 0, 0.1, { look: [-0.7, 0], armL: 0.7 });
  put(peo[0], t, GX - 22 + (t - C.g) * 2.2, 0, -1.55, { walk: t * 10, look: [0.2, 0] });
  shoot(0.4);
  band(peo[6], 1); band(peo[1], -1); band(peo[5], 1); band(peo[0], 1);
}
// a blurred view of the corridor behind the two close-ups of hands and sleeves
function blurBack(t, tint = 'rgba(232,226,210,0.45)') { dome.position.set(cam.position.x, 0, cam.position.z); R.render(SC, cam); ctx.filter = 'blur(16px)'; ctx.drawImage(document.getElementById('gl'), -30, -30, W + 60, H + 60); ctx.filter = 'none'; ctx.fillStyle = tint; ctx.fillRect(0, 0, W, H); }
function bigBand(x, y, rot, sc = 1, a = 1) { ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc); ctx.lineJoin = 'round'; ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.beginPath(); ctx.roundRect(-62, -121, 124, 242, 14); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#2B58B8'; ctx.lineWidth = 7; [0, Math.PI].forEach(ph => { ctx.beginPath(); for (let i = 0; i < 3; i++) { const an = ph - Math.PI / 2 + i * 2.0944; i ? ctx.lineTo(Math.cos(an) * 34, Math.sin(an) * 34) : ctx.moveTo(Math.cos(an) * 34, Math.sin(an) * 34); } ctx.closePath(); ctx.stroke(); }); ctx.restore(); }
function sG2(t) {       // close on a sleeve: the white armband slides on (hands and sleeve only)
  begin(t, { fov: 30, southCast: false }); const q = t - C.g2, fk = ease(seg(q, 0.3, 1.3)); sunAt(GX - 12, 1, 0, 26);
  aim(cam, V(GX - 7, 1.6, 1.6), V(GX - 13, 1.7, -2.6)); cam.updateMatrixWorld(); blurBack(t);
  const y = 800 + 6 * Math.sin(t * 2.4), bx = lerp(585, 215, fk), by = lerp(y + 60, y - 20, (bx + 200) / 840), rot = Math.atan2(-80, 840);
  sleeve(-200, y + 60, 640, y - 20, '#7A6248', '#FFE2C6', true, 0.15);
  bigBand(bx, by, rot);
  const d = [-0.6, 0.8]; sleeve(bx + 96 - d[0] * 520, by - 292 - d[1] * 520, bx + 96, by - 292, '#7A6248', '#FFE2C6', false);
  ctx.save(); ctx.strokeStyle = '#FFFFFF'; ctx.lineCap = 'round'; ctx.lineWidth = 9; ctx.globalAlpha = 0.85 * Math.sin(Math.PI * fk); [-70, 0, 70].forEach(dy => { ctx.beginPath(); ctx.moveTo(bx + 110, by + dy); ctx.lineTo(bx + 190, by + dy - 8); ctx.stroke(); }); ctx.restore();
  plate(["(a historian's account)"], 1345, C.g2 + 0.3, t, { size: 38 });
}
function sG3(t) {       // another sleeve: the armband slides off into a coat pocket, a hat goes on, the man walks away into a group
  begin(t, { cut: true }); const q = t - C.g3, D = C.h - C.g3, fx = S.WINX[4] + 1.2, off = ease(seg(q, 0.08, 0.32 * D)), pk = ease(seg(q, 0.32 * D, 0.46 * D)), hat = ease(seg(q, 0.42 * D, 0.58 * D)), wk = Math.max(0, q - 0.6 * D), back = ease(seg(q, 0.5 * D, D)); sunAt(fx - 2, 1, 0, 14);
  const x = fx - 2.4 * wk * Math.min(1, wk * 3), tg = V(x - 0.2 - 0.6 * back, lerp(0.8, 1.0, back), -0.5); aim(cam, camR(lerp(4.4, 8.2, back), tg, 0, 0.07), tg); cam.updateMatrixWorld();
  const m = hat >= 1 ? manB : manA; put(m, t, x, 0, -0.5, { armR: 0.42, armL: 0.25, look: [wk > 0 ? -0.8 : 0.5, wk > 0 ? 0 : 0.6 * (1 - pk)], mouth: 'flat', brow: 0.2, walk: wk > 0 ? t * 11 : 0 });
  put(peo[2], t, fx - 2.95, 0, -0.9, { look: [0.8, 0], mouth: 'smile', armL: 0.7 }); put(peo[3], t, fx - 3.5, 0, -0.55, { look: [0.8, 0], mouth: 'smile' });
  shoot();
  { const pq = project(cardPt(m, 256 + 58, 430), cam), u = ppm(m.mesh.position); ctx.save(); ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.lineWidth = u * 0.024; ctx.beginPath(); ctx.moveTo(pq[0] - u * 0.09, pq[1] - u * 0.01); ctx.lineTo(pq[0] + u * 0.09, pq[1] + u * 0.01); ctx.stroke(); ctx.restore(); }
  if (pk < 1) { const f = lerp(0.4, 1.12, off), a = hand(m, 1, -108 * (1 - f)), pocket = cardPt(m, 256 + 58, 436), p = vlerp(a, pocket, pk); band(m, 1, f, { at: p, sc: 1 - 0.5 * pk, a: 1 - seg(pk, 0.8, 1) }); }
  if (hat > 0 && hat < 1) hatProp(cardPt(m, 256, 108).add(V(0, 0.6 * (1 - hat), 0)));
  plate(["(a historian's account)"], 1345, C.g3 - 1, t, { size: 38 });
}

// =====================================================================  lines 8 to 10, THE HERO IMAGE and the mechanism: ONE camera move, no cut.
// The building is cut open toward the camera. A man in a hat and a boy of twelve walk in at the ghetto door (right); the camera travels the corridor
// with them, right to left, through the shafts of light, the two tiny under the stone; out of the far door into an open street with trees and no wall.
// They walk on to the left. The camera rises and looks back from above: one man stands at the ghetto door and looks at the building.
// Nothing happens to him on screen. The rise ends above the building: the wall, both doors, the ghetto right, the city left.
const tExit = LE(8) + 0.1, tSw = tExit + 0.66, tF = TW(9, 'father', 0.45) + 0.1, tR0 = Math.max(tSw + 0.05, tF - 2.0), tR1 = tR0 + 1.9, tI1 = C.i + 1.5, HX0 = GX + 2.2, HX1 = CX - 0.8;
const walkX = (t) => (t <= tExit ? lerp(HX0, HX1, seg(t, C.h, tExit)) : HX1 - 3.1 * (t - tExit));
// the look back: from the south-west, over the courthouse roof (left) to the walled district beyond (right). No figure stands for the father.
const TG1 = V(GX + 9, 0, -8), P1 = camR(112, TG1, -0.42, 0.62), TG2 = V(2.0, 0, 1.5), P2 = camR(135, TG2, 0.1, 0.9);
function heroCam(t) {
  const wx = walkX(t), kin = ease(seg(t, C.h + 0.1, C.h + 1.9)), out = ease(seg(t, tExit - 0.5, tExit + 0.5));
  const p = V(wx + 2.5, lerp(2.2, 4.9, kin), lerp(10.6, 23.5, kin)), lk = V(wx - lerp(0.5, lerp(1.9, 3.0, out), kin), lerp(1.0, 4.2, kin), 0.7);
  const u = ease(seg(t, tR0, tR1)), v = ease(seg(t, C.i - 0.2, tI1));
  const mid = V(-22, 40, 54), a = vlerp(p, mid, u), b = vlerp(mid, P1, u), dr = seg(t, tR1, C.i), pin = vlerp(P2, TG2, 0.07 * seg(t, tI1, C.j));
  aim(cam, vlerp(vlerp(a, b, u).add(V(2.5 * dr * (1 - v), 0, -2.5 * dr * (1 - v))), pin, v), vlerp(vlerp(lk, TG1, u), TG2, v));
}
// a drawn route: a dashed line with an arrowhead from a to b (world points at floor level), projected on the 2D canvas; k grows it
function route(a, b, k, col, t) {
  if (k <= 0) return; const n = 24, pts = []; for (let i = 0; i <= n; i++) pts.push(project(vlerp(a, b, i / n * k), cam));
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.setLineDash([24, 17]); ctx.lineDashOffset = -t * 50; ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.strokeStyle = INK; ctx.lineWidth = 17; ctx.stroke(); ctx.strokeStyle = col; ctx.lineWidth = 10; ctx.stroke(); ctx.setLineDash([]);
  const e = pts[n], d = pts[n - 2], an = Math.atan2(e[1] - d[1], e[0] - d[0]); ctx.translate(e[0], e[1]); ctx.rotate(an); ctx.beginPath(); ctx.moveTo(30, 0); ctx.lineTo(-12, -22); ctx.lineTo(-12, 22); ctx.closePath(); ctx.fillStyle = col; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.fill(); ctx.stroke(); ctx.restore();
}
function sH(t) {
  const whole = t >= tSw; begin(t, { cut: !whole, crowd: whole, inner: !whole }); heroCam(t); cam.updateMatrixWorld();
  const wx = walkX(t), u = seg(t, tR0, tR1), lt = LT(10) + 0.4, lit = t < C.i ? 0 : ease(seg(t, lt, lt + 0.5)) * (0.82 + 0.18 * Math.sin(t * 5));
  WD.lit(lit); sunAt(u > 0.4 ? (GX + CX) / 2 + 12 : wx, 0, 0, u > 0.4 ? 90 : 30);
  put(friend, t, wx, wx > GX ? -0.12 : 0, 0.7, { walk: t * 14, look: [-0.8, 0], armL: 0.5, armR: 0.2, tilt: -0.02 }); put(boy, t, wx - 0.62, wx > GX + 0.6 ? -0.12 : 0, 1.0, { walk: t * 15.5 + 1, look: [-0.7, 0.1 * Math.sin(t * 2)], armR: 0.55, armL: 0.2, mouth: 'flat', brow: 0.5 });
  put(ppol, t, GX + 1.0, 0, -1.55, { look: [0.4, 0] }); put(jpol, t, GX + 2.2, -0.12, -2.5, { look: [-0.2, 0] });      // the two policemen stay at the ghetto door for the whole move
  if (!whole) {      // people in the corridor, small groups from both sides
    const s = Math.sin(t * 2);
    meet(t, 3.4, -1.0); put(peo[2], t, -3.2, 0, -0.9, { armL: 0.8 + 0.2 * s, armLen: 0.85, look: [-0.8, 0], mouth: s > 0 ? 'o' : 'smile' }); put(peo[1], t, -4.1, 0, -1.2, { look: [0.8, 0], mouth: 'smile', armR: 0.5 });
    put(peo[5], t, -9.6, 0, -1.1, { look: [0.7, 0] }); put(peo[7], t, -10.5, 0, -0.8, { look: [-0.7, 0], armL: 0.7, mouth: 'smile' }); put(peo[4], t, -10.1, 0, -1.7, { look: [0.3, 0] }); put(peo[0], t, -14.6 + 0.5 * (t - C.h), 0, -1.3, { walk: t * 8, look: [0.7, 0] });
  }
  shoot();
  if (!whole) { band(peo[6], 1); band(peo[1], 1); band(peo[5], -1); band(peo[0], 1); }
  band(jpol, 1);
  if (t >= tF) { const kb = ease(seg(t, tF, tF + 0.4)), ks = ease(seg(t, C.i + 0.4, C.i + 1.2)); wallLine(t, 0.9 * kb * (1 - ks)); wallLine(t, 0.95 * ks, true); }      // the wall line: dashed over the look back, a solid map line in the mechanism view
  // labels
  const a8 = 1 - seg(t, tExit - 0.3, tExit); if (a8 > 0) plate(["a boy of 12, led by his father's friend"], 420, C.h + 0.45, t, { size: 40, a: a8 });
  const ts = TW(9, 'survives', 0.2) - 0.25, a9 = 1 - seg(t, tF - 0.3, tF - 0.05); if (a9 > 0 && t < tF) plate(['he survived the war, on forged papers'], 420, ts, t, { size: 40, a: a9 });
  if (t >= tF && t < C.i + 0.25) plate(['his father stayed. Killed in August 1942'], 420, tF, t, { size: 40, a: 1 - seg(t, C.i - 0.1, C.i + 0.25) });
  if (t >= C.i) {     // the mechanism: both doors and their sides named; then two routes through the same building
    const dG = project(V(GX + 1.4, 0.3, 0), cam), dC = project(V(CX - 1.4, 0.3, 0), cam), tl = lt + 0.25, tl2 = lt + 0.8, kd = seg(t, lt, lt + 0.3);
    const tb = TW(10, 'border', 0.2), td = TW(10, 'door', 0.75), zr = 1.5;
    route(V(CX - 2.6, 0.3, -zr), V(GX + 2.7, 0.3, -zr), ease(seg(t, tb, tb + 0.9)), '#35B3BC', t);        // she went in: from the outside door to the ghetto door
    route(V(GX + 2.7, 0.3, zr), V(CX - 2.6, 0.3, zr), ease(seg(t, td, td + 0.8)), GOLD, t);              // he went out: from the ghetto door out of the outside door
    if (kd > 0) { ctx.save(); ctx.globalAlpha = kd; [dG, dC].forEach(d => { ring(d[0], d[1], 46, t, INK, 13); ring(d[0], d[1], 46, t, GOLD, 8); }); ctx.restore(); }
    if (t > tl) { leader(clamp(dG[0] + 30, 300, W - 120), 1316, [dG[0], dG[1] + 50], clamp(pop(t, tl))); top('Leszno Street: the ghetto', 1345, tl, t, { size: 36, x: W - 44, align: 'right', bg: REDC }); }
    if (t > tl2) { leader(clamp(dC[0] + 40, 110, 400), 1390, [dC[0], dC[1] + 50], clamp(pop(t, tl2))); top('a side street: outside the wall', 1418, tl2, t, { size: 36, x: 44, align: 'left', bg: TEALC }); }
    { const q = project(V(GX - 8.5, 0.3, -zr), cam); top('she went in', q[1] - 62, tb + 0.55, t, { size: 38, x: q[0], bg: TEALC }); }
    { const q = project(V(CX + 8.5, 0.3, zr), cam); top('he went out', q[1] + 64, td + 0.45, t, { size: 38, x: q[0], bg: GOLD, color: INK, border: INK }); }
    plate(['“There is one entrance for Jews, another for Christians.”', '(note in the Ringelblum Archive)'], 356, td - 0.95, t, { size: 34 });
  }
}

// =====================================================================  line 11, the last shot: the frame-0 camera at the same doorway, today. The wall and the wire are gone.
function sJ(t) {
  begin(t, { cut: true, today: true }); const k = seg(t, C.j, TM.dur); sunAt(TX, 1, 0, 14);
  camA(1 - ease(k)); cam.updateMatrixWorld();
  put(trav, t, WXP, 0, 0, { look: [0.75, -0.1], mouth: 'flat', brow: 0.35, armL: 0.25, armR: 0.25 });
  shoot();
  const tp = TW(11, 'court', 0.42) - 0.3;
  top('today: the Regional Court in Warsaw', 1345, C.j + 0.35, t, { size: 42, bg: TEALC });
  postcard(t, tp, 'WARSAW', 'Courthouse: a door on each side');
}

// ---------- end card: a postcard flips in over the upper part of the frame, then the subscribe line once the last word has ended.
const PC = document.createElement('canvas'); PC.width = 880; PC.height = 580; const pg = PC.getContext('2d'); let pcKey = '';
function drawCard(place, line2) {
  const g = pg, cw = 820, ch = 520; g.clearRect(0, 0, 880, 580); g.save(); g.translate(440, 290);
  g.fillStyle = '#FFF1D6'; g.fillRect(-cw / 2, -ch / 2, cw, ch);
  g.globalCompositeOperation = 'destination-out';
  for (let i = -cw / 2 + 16; i <= cw / 2; i += 32) { g.beginPath(); g.arc(i, -ch / 2, 11, 0, 7); g.fill(); g.beginPath(); g.arc(i, ch / 2, 11, 0, 7); g.fill(); }
  for (let j = -ch / 2 + 16; j <= ch / 2; j += 32) { g.beginPath(); g.arc(-cw / 2, j, 11, 0, 7); g.fill(); g.beginPath(); g.arc(cw / 2, j, 11, 0, 7); g.fill(); }
  g.globalCompositeOperation = 'source-over';
  g.strokeStyle = '#DCC8A5'; g.lineWidth = 5; g.strokeRect(-cw / 2 + 26, -ch / 2 + 26, cw - 52, ch - 52);
  // stamp: a simple door on teal
  g.save(); g.translate(cw / 2 - 118, -ch / 2 + 122); g.rotate(0.07); g.fillStyle = '#FFC83D'; g.fillRect(-66, -80, 132, 160);
  g.strokeStyle = '#1b1b2f'; g.lineWidth = 4; g.strokeRect(-54, -68, 108, 136); g.fillStyle = '#2A7F88'; g.fillRect(-52, -66, 104, 132);
  g.fillStyle = '#1F5F66'; g.fillRect(-52, 44, 104, 22); g.lineJoin = 'round'; g.fillStyle = '#FFF1D6'; g.strokeStyle = '#1b1b2f'; g.lineWidth = 6; g.beginPath(); g.rect(-27, -44, 54, 90); g.fill(); g.stroke();
  g.lineWidth = 3.5; g.strokeRect(-17, -34, 34, 28); g.strokeRect(-17, 4, 34, 32); g.fillStyle = '#E8413A'; g.beginPath(); g.arc(18, 0, 4.5, 0, 7); g.fill(); g.restore();
  g.save(); g.translate(cw / 2 - 240, -ch / 2 + 200); g.rotate(-0.18); g.strokeStyle = 'rgba(40,60,120,0.6)'; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, 58, 0, 7); g.stroke(); g.beginPath(); g.arc(0, 0, 44, 0, 7); g.stroke();
  g.fillStyle = 'rgba(40,60,120,0.78)'; g.font = '900 17px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('WARSAW', 0, -13); g.font = '900 28px Inter'; g.fillText('1941', 0, 15); g.restore();
  g.textAlign = 'left'; g.textBaseline = 'alphabetic'; const x0 = -cw / 2 + 62, maxw = cw - 62 - 300;
  g.fillStyle = '#E8413A'; g.font = 'italic 700 58px "Crimson Text", Georgia, serif'; g.fillText('Postcard from', x0 + 2, -ch / 2 + 118);
  let fs = 104; g.font = `900 ${fs}px Inter`; while (g.measureText(place).width > maxw - 30 && fs > 52) { fs -= 2; g.font = `900 ${fs}px Inter`; }
  g.fillStyle = '#1b1b2f'; g.fillText(place, x0, -ch / 2 + 140 + fs * 0.86);
  let f2 = 60; g.font = `800 ${f2}px Inter`; while (g.measureText(line2).width > cw - 124 && f2 > 38) { f2 -= 2; g.font = `800 ${f2}px Inter`; }
  g.fillText(line2, x0 + 2, -ch / 2 + 330);
  g.fillStyle = '#2A7F88'; g.font = '800 34px Inter'; g.fillText('Leszno Street, 1941', x0 + 2, -ch / 2 + 386);
  g.strokeStyle = '#DCC8A5'; g.lineWidth = 4; g.beginPath(); g.moveTo(x0 + 2, ch / 2 - 110); g.lineTo(cw / 2 - 62, ch / 2 - 110); g.stroke();
  g.fillStyle = '#1b1b2f'; g.font = '900 46px Inter'; g.fillText('ODD POSTCARDS', x0 + 2, ch / 2 - 56);
  g.textAlign = 'right'; g.fillStyle = '#7a6a55'; g.font = '700 36px Inter'; g.fillText('@oddpostcards', cw / 2 - 62, ch / 2 - 58);
  g.restore();
}
function postcard(t, t0, place, line2) {
  const k = seg(t, t0, t0 + 0.45); if (k <= 0) return;
  if (pcKey !== place + line2) { drawCard(place, line2); pcKey = place + line2; }
  const e = eback(k); ctx.save(); ctx.translate(W / 2 - 96, 690 - (1 - e) * 1080); ctx.rotate(lerp(0.5, -0.045, e)); ctx.scale(0.92, 0.92);
  ctx.globalAlpha = 0.3; ctx.filter = 'blur(8px)'; ctx.fillStyle = '#000'; ctx.fillRect(-396, -240, 820, 520); ctx.filter = 'none'; ctx.globalAlpha = 1;
  ctx.drawImage(PC, -440, -290);
  const s = ease(seg(t, LAST + 0.02, LAST + 0.4)); if (s > 0) { const sub = 'NEXT POSTCARD TOMORROW · SUBSCRIBE'; ctx.globalAlpha = s; ctx.font = '800 36px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const tw = ctx.measureText(sub).width + 76; ctx.fillStyle = '#17525A'; ctx.strokeStyle = '#FFF1D6'; ctx.lineWidth = 5; ctx.beginPath(); ctx.roundRect(-tw / 2, 268, tw, 76, 38); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#FFF1D6'; ctx.fillText(sub, 0, 307); ctx.globalAlpha = 1; }
  ctx.restore();
}

// =====================================================================================  TIMELINE
function chip(t) {
  const A = 'Leszno Street, Warsaw · 1940 to 1942', era = t < C.d ? A : t < C.d2 ? 'inside the Courts · a minute earlier' : t < C.h ? A : t < C.i ? 'the Courts on Leszno Street · June 1941' : t < C.j ? A : 'Warsaw · today';
  const tp = TW(11, 'court', 0.42) - 0.3, a = 1 - seg(t, tp - 0.35, tp - 0.15); if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; ctx.font = '800 38px Inter'; const w = ctx.measureText(era).width + 122;
  ctx.fillStyle = 'rgba(16,22,48,0.82)'; ctx.beginPath(); ctx.roundRect(48, 128, w, 76, 38); ctx.fill(); ctx.fillStyle = '#E8413A'; ctx.beginPath(); ctx.arc(92, 160, 17, 0, 7); ctx.fill(); ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(92, 177); ctx.lineTo(92, 192); ctx.stroke();
  ctx.fillStyle = '#FFFFFF'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillText(era, 126, 168); ctx.restore();
  if (t >= C.b && t < C.j) label('dramatized', 150, 242, { size: 28, weight: 700, bg: 'rgba(16,22,48,0.7)', a: 0.9 * a });
}
const SHOTS = [[0, sA], [C.b, sB], [C.c, sC], [C.d, sD], [C.d2, sD2], [C.e, sE], [C.e2, sE2], [C.f, sF], [C.f2, sF2], [C.g, sG], [C.g2, sG2], [C.g3, sG3], [C.h, sH], [C.j, sJ]];
const CUTS = SHOTS.slice(1).map(s => s[0]);
export function frame(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none'; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  let fn = sA; for (const [t0, f] of SHOTS) if (t >= t0) fn = f;
  fn(t);
  chip(t);
  let fl = 0; for (const c of CUTS) if (t >= c && t < c + 0.1) fl = Math.max(fl, (1 - (t - c) / 0.1) * 0.25);
  finish(t, { flash: fl });
}
window.frame = frame; window.DUR = TM.dur; window.CUT = C; window.ready = true;
