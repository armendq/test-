// Odd Postcards episode 11: the train that did not stop at As, 11 Sep 1951 (OP-E1).
// Timeline and shots. window.frame(t) paints one frame onto #out.
// Every shot is keyed to LINE starts LT(i) / LE(i). Single words in use (TW falls back to a fraction of the line if a reworded line drops the word):
//   2:most (cut to the inside of the car)   6:breaks (the engine hits the pole)   8:days (cut to the Selb table)   9:about (the second counter)
//   10:shut (the cock turns)   10:that (emergency handles crossed out)   11:doctor (cut to the signal)   11:today (the pulse reaches the cab)   12:kidnapped (the postcard)
import { THREE, W, H, ctx, R, clamp, lerp, seg, ease, eout, ein, eback, V, vlerp, rnd, toon, mesh, box, cyl, sph, lights, skyDome, Toon, project, label, dashed, setCaptions, finish, paint, camera, aim } from './core.js';
import * as S from './sets.js';

const TM = await (await fetch('./timing.json')).json();
setCaptions(await (await fetch('./captions.json')).json());
const LAST = TM.lines[TM.lines.length - 1].t1;
const LT = (i) => TM.lines[i - 1].t0, LE = (i) => TM.lines[i - 1].t1, LF = (i, f) => lerp(LT(i), LE(i), f);
const TW = (l, w, f) => { const v = TM.w[`${l}:${w}`]; return v === undefined ? LF(l, f) : v; };
const cam = camera(40); cam.near = 0.1; cam.far = 2600; cam.updateProjectionMatrix();
const blink = (t, ph = 0) => (((t * 0.9 + Math.abs(ph) * 0.37 + 0.6) % 2.7) > 2.57 ? 1 : 0);
const pop = (t, t0, d = 0.22) => (t < t0 ? 0 : eback(seg(t, t0, t0 + d)));
const INK = '#101630', GOLD = '#FFD23F', PAPER = '#FFF1D6', TEALC = '#2A7F88', REDC = '#C8372F', NAVY = 'rgba(16,22,48,0.86)', FOREST = '#2A6B41';
const C = { two: LT(2) - 0.12, inside: TW(2, 'most', 0.54) - 0.1, station: LT(3) - 0.12, xray: LT(4) - 0.12, hero: LT(5) - 0.12, run: LT(7) - 0.12, asked: LT(8) - 0.12, selb: TW(8, 'days', 0.43) - 0.1, split: LT(9) - 0.12, mech: LT(10) - 0.12, sw: LT(11) - 0.12, doc: TW(11, 'doctor', 0.72) - 0.3, end: LT(12) - 0.12 };

// ---------- the one scene
const SC = new THREE.Scene(); SC.fog = new THREE.Fog(0xECE2BC, 150, 760);
const dome = skyDome(SC, [[0, '#3F86C4'], [0.3, '#7FB6DA'], [0.44, '#CFE2DC'], [0.495, '#F8E7B8'], [0.5, '#F3DDA8'], [0.52, '#B9C27A'], [1, '#9DAE60']], 1000);
const LG = lights(SC, { span: 26, pos: [50, 40, 65], sunI: 2.35, hemi: 1.3, sky: 0xDFEBFF, ground: 0xA8935C, sun: 0xFFE4B4 });
LG.sun.shadow.camera.far = 260; LG.sun.shadow.camera.updateProjectionMatrix(); LG.sun.shadow.bias = -0.0012;
const SUN = V(0.55, 0.43, 0.72).normalize();
function sunAt(x, y, z, span = 24) { LG.sun.target.position.set(x, y, z); LG.sun.position.set(x + SUN.x * 110, y + SUN.y * 110, z + SUN.z * 110); const c = LG.sun.shadow.camera; if (c.right !== span) { c.left = c.bottom = -span; c.right = c.top = span; c.updateProjectionMatrix(); } }
const WD = S.world(SC), TR = S.train(SC), TR2 = S.train(SC, { puffs: 1 }), ghosts = [0, 1, 2, 3, 4, 5].map(() => { const g = S.coalWagon(); SC.add(g); g.visible = false; return g; });
const gradeC = (() => { const c = document.createElement('canvas'); c.width = 64; c.height = 64; const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 64, 64); gr.addColorStop(0, '#FFD9A0'); gr.addColorStop(0.55, '#FFF3DC'); gr.addColorStop(1, '#E6E0F0'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return c; })();
const shoot = (grade = 0.5) => { dome.position.set(cam.position.x, 0, cam.position.z); paint(SC, cam); if (grade > 0) { ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = grade; ctx.drawImage(gradeC, 0, 0, W, H); ctx.restore(); } };
const camR = (r, tg, az = 0, pitch = 0.1) => V(tg.x + r * Math.sin(az) * Math.cos(pitch), tg.y + r * Math.sin(pitch), tg.z + r * Math.cos(az) * Math.cos(pitch));
const FY = S.K.fy;

// ---------- cast
function mk(o = {}) {
  const c = new Toon(o); SC.add(c.mesh); c.mesh.visible = false;
  c.sh = mesh(new THREE.CircleGeometry(0.44 * (o.h ?? 2) / 2, 20), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.2, depthWrite: false }), { cast: false, recv: false, r: [-Math.PI / 2, 0, 0], to: SC }); c.sh.visible = false; ALL.push(c); return c;
}
const ALL = [];
function put(c, t, x, y, z, st = {}, o = {}) {
  c.mesh.visible = true; c.mesh.position.set(x, y, z); if (o.flat !== undefined) c.mesh.rotation.y = o.flat === true ? 0 : o.flat; else c.face(cam);
  c.draw(t, Object.assign({ armL: 0.25, armR: 0.25, armLen: 1, look: [0, 0], mouth: 'flat', brow: 0, tilt: 0, walk: 0, cutY: 640, stepL: 0, stepR: 0, blink: blink(t, x + z), kneel: false, hammer: false, bag: false }, st));
  c.mesh.material.color.setScalar(Math.pow(o.tint ?? 1, 2.2)); c.sh.visible = o.sh === true || (y < 0.6 && o.sh !== false); c.sh.position.set(x, y + 0.03, z - 0.03); c.mesh.renderOrder = o.ro ?? 5;
}
const hideAll = () => ALL.forEach(c => { c.mesh.visible = false; c.sh.visible = false; });
// the world position of a hand (sx -1 left, +1 right on the card), after put()
function hand(c, sx, ext = 0) {
  const s = c.state, h = c.h, L = 108 * (s.armLen ?? 1) + ext, a = sx < 0 ? s.armL : s.armR; let px = 256 + sx * (86 + Math.sin(a) * L), py = 320 + Math.cos(a) * L;
  const dx = px - 256, dy = py - 610, ct = Math.cos(s.tilt), sn = Math.sin(s.tilt); px = 256 + dx * ct - dy * sn; py = 610 + dx * sn + dy * ct;
  const lx = (px - 256) / 512 * 0.8 * h, ly = (640 - py) / 640 * h, ry = c.mesh.rotation.y; return V(c.mesh.position.x + lx * Math.cos(ry), c.mesh.position.y + ly, c.mesh.position.z - lx * Math.sin(ry));
}
const POL = (i) => ({ kind: 'police', coat: '#9A9460', coatD: '#77723F', belt: '#5A3E22', cap: '#9A9460', band: '#8E1F1F', hair: ['#3B2A20', '#6A4A2C', '#2A2420'][i % 3], face: ['#FFE0C4', '#F6D2B0', '#FFE6CC'][i % 3], legs: '#77723F', boots: '#1b1b2f', stache: i % 3 === 1, h: 2.0 });
const GRD = (i) => [{ kind: 'man', coat: '#7A5230', coatD: '#5A3A20', fedora: '#9A9CA0', hair: '#3B2A20', face: '#FFE2C6', legs: '#3E4150', boots: '#2A2420', h: 2.0 },
  { kind: 'man', coat: '#5E6E50', coatD: '#44523A', cap: '#6A5A44', hair: '#6A4A2C', face: '#F8D8B8', legs: '#4A4638', boots: '#2A2420', stache: true, h: 2.0 },
  { kind: 'man', coat: '#8A6A4A', coatD: '#6A4E32', fedora: '#5A4A3A', hair: '#2A2420', face: '#FFE6CC', legs: '#3A3A44', boots: '#2A2420', h: 1.95 }][i];
const STB = (i) => ({ kind: 'man', coat: '#3A3E4A', coatD: '#282B34', fedora: ['#2A2C34', '#3A3430'][i % 2], hair: '#2A2420', face: '#F8D8B8', legs: '#2E3038', boots: '#1b1b2f', h: 2.0 });
const PAX = (i) => [{ kind: 'woman', coat: '#B8553A', coatD: '#8A3A26', apron: '#E9DCC0', hair: '#6B4226', legs: '#5A5560', boots: '#2A2A30', h: 1.85 },
  { kind: 'child', coat: '#4E6E8A', coatD: '#36506A', cap: '#36506A', hair: '#8A6A48', face: '#FFE6CC', legs: '#3A3A44', boots: '#5A3A20', scarf: '#E0B23E', h: 1.5 },
  { kind: 'man', coat: '#6E6A7A', coatD: '#4E4A5A', hair: '#B9B2A0', face: '#F6D2B0', legs: '#3A3A44', boots: '#1b1b2f', stache: true, tophat: undefined, h: 1.95 },
  { kind: 'woman', coat: '#3F6A8A', coatD: '#2A4A62', apron: '#3F6A8A', hair: '#C9A45A', legs: '#5A5560', boots: '#2A2A30', h: 1.85 },
  { kind: 'child', coat: '#8E4A5A', coatD: '#5E2E3A', hair: '#3B2A20', face: '#FFE0C4', legs: '#4A4638', boots: '#2A2420', scarf: '#F4E8C6', h: 1.45 },
  { kind: 'man', coat: '#A8845A', coatD: '#7A5E3A', cap: '#5A4A36', hair: '#3B2A20', face: '#FFE2C6', legs: '#4A4638', boots: '#2A2420', h: 2.0 },
  { kind: 'soldier', coat: '#7E8A5E', coatD: '#5E6A44', hat: '#6E7A52', face: '#FFE0C4', legs: '#5E6A44', boots: '#1b1b2f', h: 2.0 },
  { kind: 'woman', coat: '#7A6A9A', coatD: '#54487A', apron: '#F4E8C6', hair: '#3B2A20', legs: '#5A5560', boots: '#2A2A30', h: 1.8 },
  { kind: 'man', coat: '#4A5A7A', coatD: '#34425E', fedora: '#6A5A44', hair: '#6A4A2C', face: '#F8D8B8', legs: '#3A3A44', boots: '#1b1b2f', h: 2.0 },
  { kind: 'child', coat: '#5E8A5A', coatD: '#42663E', cap: '#42663E', hair: '#C9A45A', face: '#FFE6CC', legs: '#3A3A44', boots: '#5A3A20', scarf: '#B8553A', h: 1.5 }][i % 10];
const pol = [0, 1, 2, 3].map(i => mk(POL(i))), polK = [0, 1, 2, 3].map(i => mk(Object.assign(POL(i), { back: true }))), grd = [0, 1, 2].map(i => mk(GRD(i))), stb = [0, 1].map(i => mk(STB(i))), pax = Array.from({ length: 12 }, (_, i) => mk(PAX(i)));
const trav = mk({ h: 1.95 });
const drv = mk({ kind: 'man', coat: '#2F4A7A', coatD: '#22365A', cap: '#3A3F4A', scarf: '#D53A2E', hair: '#5A4632', face: '#F8D8B8', legs: '#2E3A56', boots: '#1b1b2f', stache: true, h: 2.0 });
const doc = mk({ kind: 'man', coat: '#EADFC4', coatD: '#C9BC9A', hair: '#6A4A2C', face: '#FFE2C6', legs: '#5A5560', boots: '#3A2A20', h: 2.0 }), docH = mk({ kind: 'man', coat: '#EADFC4', coatD: '#C9BC9A', fedora: '#B9A47A', hair: '#6A4A2C', face: '#FFE2C6', legs: '#5A5560', boots: '#3A2A20', h: 2.0 });
const master = mk({ kind: 'police', coat: '#2F3E6A', coatD: '#222E52', belt: '#1b1b2f', cap: '#D53A2E', band: '#8E1F1F', hair: '#8A8478', face: '#F6D2B0', legs: '#2A3250', boots: '#1b1b2f', stache: true, h: 2.0 });
const us = [0, 1, 2].map(i => mk({ kind: 'soldier', coat: '#6E7446', coatD: '#565C36', hat: '#5E6440', belt: '#3E3A22', face: ['#F6D2B0', '#C99A72', '#FFE0C4'][i], legs: '#6E7446', boots: '#3A2A20', h: 2.0 }));

// ---------- screen-space labels and props
const ppm = (p) => 960 / Math.tan(cam.fov * Math.PI / 360) / Math.max(0.5, cam.position.distanceTo(p));       // pixels per metre at a world point
function ring(x, y, r, t, col = '#FFFFFF', lw = 8) { ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.setLineDash([16, 11]); ctx.lineDashOffset = -t * 40; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke(); ctx.restore(); }
function pin(text, p, t0, t, o = {}) { const k = pop(t, t0); if (k <= 0) return; const q = project(p, cam); label(text, clamp(q[0] + (o.dx ?? 0), 60, W - 60), Math.max(250, q[1] + (o.dy ?? 0)), Object.assign({ size: 40, scale: k, bg: NAVY, fit: true }, o)); }
function top(text, y, t0, t, o = {}) { const k = pop(t, t0); if (k > 0) label(text, W / 2, y, Object.assign({ size: 44, scale: k, bg: NAVY, fit: true }, o)); }
function prop(p, fn, rot = 0, sc = 1) { const q = project(p, cam); if (q[2] > 1) return; const u = ppm(p) * sc; ctx.save(); ctx.translate(q[0], q[1]); ctx.rotate(rot); ctx.lineJoin = ctx.lineCap = 'round'; ctx.strokeStyle = '#1b1b2f'; fn(u); ctx.restore(); }
// a small pistol hanging from a hand, muzzle to the floor (never aimed at anyone)
const pistol = (p, flip = 1, sc = 1) => prop(p, (u) => { ctx.scale(flip, 1); ctx.lineWidth = u * 0.03; ctx.fillStyle = '#56606E'; ctx.beginPath(); ctx.roundRect(-u * 0.035, u * 0.0, u * 0.075, u * 0.27, u * 0.02); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#3A2A20'; ctx.beginPath(); ctx.roundRect(-u * 0.04, -u * 0.07, u * 0.16, u * 0.085, u * 0.02); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#C9D0DA'; ctx.fillRect(-u * 0.012, u * 0.03, u * 0.022, u * 0.2); }, 0, sc);
const palmProp = (p, flip = 1) => prop(p, (u) => { ctx.scale(flip, 1); ctx.lineWidth = u * 0.028; ctx.fillStyle = '#FFE2C6'; ctx.beginPath(); ctx.roundRect(-u * 0.068, -u * 0.14, u * 0.136, u * 0.25, u * 0.05); ctx.fill(); ctx.stroke(); ctx.beginPath(); [-0.034, 0, 0.034].forEach(x => { ctx.moveTo(u * x, -u * 0.14); ctx.lineTo(u * x, -u * 0.035); }); ctx.lineWidth = u * 0.015; ctx.stroke(); ctx.lineWidth = u * 0.028; ctx.beginPath(); ctx.ellipse(u * 0.088, u * 0.03, u * 0.03, u * 0.058, -0.5, 0, 7); ctx.fill(); ctx.stroke(); });
const capProp = (p, col = '#9A9460', band = '#8E1F1F') => prop(p, (u) => { ctx.lineWidth = u * 0.03; ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-u * 0.17, 0); ctx.bezierCurveTo(-u * 0.18, -u * 0.16, u * 0.18, -u * 0.16, u * 0.17, 0); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = band; ctx.fillRect(-u * 0.165, -u * 0.045, u * 0.33, u * 0.04); ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(u * 0.05, u * 0.01, u * 0.17, u * 0.03, 0.04, 0, 7); ctx.fill(); ctx.stroke(); });
const hatProp = (p, col = '#B9A47A') => prop(p, (u) => { ctx.lineWidth = u * 0.03; ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(0, 0, u * 0.24, u * 0.04, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-u * 0.135, -u * 0.005); ctx.bezierCurveTo(-u * 0.15, -u * 0.17, -u * 0.05, -u * 0.19, 0, -u * 0.145); ctx.bezierCurveTo(u * 0.05, -u * 0.19, u * 0.15, -u * 0.17, u * 0.135, -u * 0.005); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#2A2A2A'; ctx.fillRect(-u * 0.13, -u * 0.045, u * 0.26, u * 0.03); });
const caseProp = (p, col = '#8A5A34', w = 0.5, h = 0.34) => prop(p, (u) => { ctx.lineWidth = u * 0.03; ctx.beginPath(); ctx.arc(0, u * 0.02, u * 0.07, Math.PI, 0); ctx.stroke(); ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(-u * w / 2, u * 0.02, u * w, u * h, u * 0.04); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-u * w / 2, u * (0.02 + h * 0.3)); ctx.lineTo(u * w / 2, u * (0.02 + h * 0.3)); ctx.lineWidth = u * 0.018; ctx.stroke(); });
const discProp = (p, rot = 0) => prop(p, (u) => { ctx.lineWidth = u * 0.03; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -u * 0.34); ctx.lineWidth = u * 0.05; ctx.stroke(); ctx.lineWidth = u * 0.03; ctx.fillStyle = '#F7F3E8'; ctx.beginPath(); ctx.arc(0, -u * 0.5, u * 0.19, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#2E9A52'; ctx.beginPath(); ctx.arc(0, -u * 0.5, u * 0.12, 0, 7); ctx.fill(); }, rot);
// a long straight arm runs off the card's canvas: draw the rest of the sleeve and the hand in screen space
function armFix(c, sx) { const s = c.state, L = 108 * (s.armLen ?? 1); if (L < 150 || !c.mesh.visible) return; const a = hand(c, sx, -(L - 112)), b = hand(c, sx, 0), pa = project(a, cam), pb = project(b, cam), u = ppm(b); ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = '#1b1b2f'; ctx.lineWidth = u * 0.156; ctx.beginPath(); ctx.moveTo(pa[0], pa[1]); ctx.lineTo(pb[0], pb[1]); ctx.stroke(); ctx.strokeStyle = c.o.coat; ctx.lineWidth = u * 0.1; ctx.stroke(); ctx.fillStyle = c.o.face; ctx.lineWidth = u * 0.028; ctx.strokeStyle = '#1b1b2f'; ctx.beginPath(); ctx.arc(pb[0], pb[1], u * 0.075, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore(); }
function crossAt(p, k, sc = 1) { if (k <= 0) return; const q = project(p, cam), u = Math.min(64, ppm(p) * 0.3 * sc) * eback(clamp(k)); ctx.save(); ctx.translate(q[0], q[1]); ctx.strokeStyle = '#FFFFFF'; ctx.lineCap = 'round'; ctx.lineWidth = u * 0.46; ctx.beginPath(); ctx.moveTo(-u, -u); ctx.lineTo(u, u); ctx.moveTo(u, -u); ctx.lineTo(-u, u); ctx.stroke(); ctx.strokeStyle = '#E3261C'; ctx.lineWidth = u * 0.26; ctx.stroke(); ctx.restore(); }
function ringAt(p, rm, t, k, col = GOLD) { if (k <= 0) return; const q = project(p, cam), r = Math.max(34, ppm(p) * rm) * eback(clamp(k)); ctx.save(); ctx.globalAlpha = 0.22; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(q[0], q[1], r, 0, 7); ctx.fill(); ctx.restore(); ring(q[0], q[1], r, t, col, clamp(ppm(p) * 0.045, 8, 12)); }

// ---------- resets
function begin(t, o = {}) {
  hideAll(); travG.mesh.material.clippingPlanes = null; TR.show(true); TR2.show(false); TR.cut(false); TR.cars.forEach(c => { c.benchN.visible = true; c.pipeM.color.set(0xF2C22E); c.hb.userData.spin(0); }); TR.hoseM.color.set(0xF2C22E); TR.lever.rotation.z = 0;
  WD.tornUp(false); WD.breakAt(o.broken ?? -1, o.hang ?? 1); WD.loose.forEach(m => { m.visible = false; }); WD.wind(t, o.wind ?? 0); WD.setSwitch(1); ghosts.forEach(g => { g.visible = false; });
  cam.fov = o.fov ?? 40; cam.updateProjectionMatrix(); LG.sun.intensity = 2.35; LG.hemi.intensity = 1.3;
  STK.forEach(m => { m.visible = false; }); BIGF.visible = false; WD.mid.position.x = 0; WD.sHome.scale.setScalar(1); WD.sStay.scale.setScalar(1); WD.fSelb.scale.setScalar(1); WD.table.visible = WD.truck.visible = WD.jeep.visible = true;
}
const STK = Array.from({ length: 16 }, () => { const m = mesh(new THREE.BoxGeometry(1, 0.03, 0.03), new THREE.MeshBasicMaterial({ color: 0xFFFFFF, transparent: true, opacity: 0.7, depthWrite: false }), { cast: false, recv: false, to: SC }); m.visible = false; return m; });
const BIGF = new THREE.Group(); SC.add(BIGF); [[-0.5, 0xD53A2E], [0, 0xF7F3E8], [0.5, 0xD53A2E]].forEach(([x, c]) => cyl(0.1, 0.1, 0.5, toon(c), { p: [x, 0, 0], r: [0, 0, Math.PI / 2], to: BIGF }, 8)); [[0.86, 0.3], [0.84, -0.35]].forEach(([x, a]) => box(0.3, 0.06, 0.07, toon(0xF7F3E8), { p: [x, 0.02, 0], r: [0, 0, a], to: BIGF })); BIGF.visible = false;

// =====================================================================  line 1, FRAME 0: the open platforms between the first and the second car, at the border.
// Left: a policeman strains for the handbrake wheel and does not reach it. Right: an armed passenger holds an open palm toward him ("stop"), a hand's
// width short of him, the pistol low at his side. Between them the wheel on its post and, behind it, the border post, the dashed line and the stumps
// of the broken pole, with both flags and both names. The train moves: smoke streams back, the sleepers run under the platforms.
const JOFF = (S.CX[0] + S.CX[1]) / 2;                         // the coupling between car 1 and car 2, in train coordinates
const HBX = S.CX[0] - 4.12 - JOFF;                            // the handbrake post, relative to the coupling
const POST = V(0, 2.6, -5.2);
function cam0(jx, k) { const tg = V(jx + 0.05, 2.27, 0.3); aim(cam, camR(lerp(5.95, 5.62, k), tg, -0.2, 0.17), tg); }
function solveJ(px, k) { let a = -3, b = 3; for (let i = 0; i < 30; i++) { const m = (a + b) / 2; cam0(m, k); cam.updateMatrixWorld(); const q = project(POST, cam); if (q[0] > px) a = m; else b = m; } return (a + b) / 2; }
let J0 = 0, J1 = 0; { cam0(0, 0); cam.updateMatrixWorld(); const w0 = project(V(HBX, FY + 1.25, -0.5), cam)[0]; J0 = solveJ(w0 + 44, 0); cam0(0, 1); cam.updateMatrixWorld(); const w1 = project(V(HBX, FY + 1.25, -0.5), cam)[0]; J1 = solveJ(w1 - 112, 1); }
const BXW = J0 + 0.32; WD.bar.position.x = BXW - S.BX;          // the barrier stands just east of the line; both stumps are in the frame-0 picture
function names(t, a = 1) {            // the two country names, pinned to the border post
  const q = project(V(0, 4.0, -5.2), cam), x = clamp(q[0], 430, 650);
  label('CZECHOSLOVAKIA', x - 24, 318, { size: 40, align: 'right', bg: 'rgba(16,22,48,0.9)', a }); label('WEST GERMANY', x + 24, 318, { size: 40, align: 'left', bg: 'rgba(16,22,48,0.9)', a }); label('U.S. ZONE', x + 236, 384, { size: 28, align: 'left', weight: 700, bg: 'rgba(16,22,48,0.78)', a });
}
// the traveler behind the glass of an end door: the card is clipped to the pyramid from the lens through the pane, so the face shows in the glass only
const travG = mk({ h: 1.95 }); travG.mesh.material.depthTest = false; R.localClippingEnabled = true;
const GP = [0, 1, 2, 3].map(() => new THREE.Plane());
function inGlass(t, i, sx, up, st = {}, back = 1.0) {
  const x = TR.x + S.CX[i] + sx * 3.22, q = [V(x, FY + 1.0, -0.19), V(x, FY + 1.86, -0.19), V(x, FY + 1.86, 0.69), V(x, FY + 1.0, 0.69)], c = V(x, FY + 1.43, 0.25), P = cam.position;
  q.forEach((a, j) => { GP[j].setFromCoplanarPoints(P, a, q[(j + 1) % 4]); if (GP[j].distanceToPoint(c) < 0) GP[j].negate(); }); travG.mesh.material.clippingPlanes = GP;
  const d = c.clone().sub(P).normalize(), p = c.clone().addScaledVector(d, back);
  put(travG, t, p.x, p.y - 1.3 - 1.1 * (1 - up), p.z, Object.assign({ look: [-0.8, 0], mouth: 'o', brow: 0.6 }, st), { sh: false, ro: 4.5 });
}
// the open platforms between car 1 and car 2 for the close shots: no railings, no canopies; the train is moving:
// a band of smoke streams back over the roofs, speed streaks behind and below, the sleepers run under the platforms
function between(t, jx) {
  [0, 1].forEach(i => { const c = TR.cars[i]; c.railN.visible = false; c.railF.visible = false; }); TR.cars[0].canopy[1].visible = false; TR.cars[1].canopy[0].visible = false;
  WD.mid.position.x = -((t * 5.6) % 0.7);
  const n = TR.smoke.length; TR.smoke.forEach((s, i) => { const r = rnd(i * 31 + 3), ph = ((t * 0.42 + i / n) % 1); s.visible = true; s.position.set(jx + 3.7 - ph * 7.8, 4.36 + 0.2 * r() + 0.1 * Math.sin(ph * 9 + i), -0.9 + 1.9 * r()); const sz = 1.0 + 0.45 * r(); s.scale.set(sz * 2.4, sz, 1); s.material.opacity = 0.96 * Math.min(1, ph * 8, (1 - ph) * 6); });
  STK.forEach((m, i) => { const r = rnd(i * 67 + 11), far = i < 10, ph = ((t * (0.9 + 0.5 * r()) + r()) % 1), L = 0.5 + 0.9 * r(); m.visible = true; m.scale.x = L; m.position.set(jx + 4.4 - ph * 8.8, far ? 1.55 + 1.5 * r() : 0.92 + 0.5 * r(), far ? -1.7 - 1.5 * r() : 1.6 + 0.45 * r()); m.material.opacity = 0.75 * Math.min(1, ph * 6, (1 - ph) * 6); });
}
const BITS = [[-1.55, 3.75, 1.3], [1.15, 4.05, -2.4], [1.5, 1.25, 1.9], [-1.4, 1.2, 2.2], [0.9, 3.5, -1.6], [0.35, 3.75, -1.2], [-0.7, 4.1, -2.2], [0.95, 3.7, 1.1], [-0.2, 3.3, -2.6], [0.5, 1.9, -2.4], [-1.1, 3.4, -2.8], [1.7, 3.1, -3.2]];
function looseBits(t, jx, slow) {     // pieces of the barrier in the air around the platforms, slow motion
  WD.loose.forEach((m, i) => { const r = rnd(i * 53 + 17), b = BITS[i]; m.visible = true; m.position.set(jx + b[0] + 0.5 - slow * (0.45 + r() * 0.35), b[1] + slow * (0.18 - r() * 0.3) - 0.035 * slow * slow, b[2]); m.rotation.set(r() * 6 + slow * (1 + r() * 1.6), r() * 6 + slow * (0.6 + r()), r() * 6 + slow * (1.2 + r() * 1.5)); });
}
// the two men at the handbrake. No contact: he strains toward the wheel and stays short of it; the passenger's open palm stays a hand's width short of him.
function duel(t, jx, lun = 0, z0 = 0.12, up = 0, back = 0) {       // back: he stands a little farther from the wheel (for the wider views from other angles)
  const str = Math.sin(t * 11);
  put(pol[0], t, jx - 0.84 - 0.1 * back + 0.03 * lun + 0.01 * str, FY, z0, { armR: 2.1 + 0.04 * str, armLen: 0.9 - 0.1 * back + 0.05 * lun + 0.03 * str, armL: -1.9 + 0.08 * Math.sin(t * 9 + 1), look: [0.9, -0.2], mouth: Math.sin(t * 7) > 0.2 ? 'o' : 'flat', brow: -0.9, tilt: 0.05 + 0.02 * lun + 0.01 * str, walk: 0.5 * Math.sin(t * 9) }, { sh: true });
  put(grd[0], t, jx + 0.68 + 0.006 * Math.sin(t * 11 + 2), FY, z0 + 0.43, { armL: 1.5 + 0.2 * up + 0.02 * Math.sin(t * 5 + 2), armLen: 1.2, armR: 0.16, look: [-0.9, 0.05], mouth: 'flat', brow: -0.75, tilt: -0.03 }, { sh: true });
}
const duelProps = (sc = 0.75) => { palmProp(hand(grd[0], -1)); pistol(hand(grd[0], 1, 4), 1, sc); };
function sOpen(t) {
  begin(t, { broken: 1.2, hang: 3 }); const k = seg(t, 0, C.two), jx = lerp(J0, J1, k), tb = lerp(0, C.two, 0.64);
  TR.set(jx - JOFF, t * 1.6); between(t, jx); sunAt(jx, 1, 0, 14);
  cam0(jx, ease(k)); cam.updateMatrixWorld();
  duel(t, jx);
  inGlass(t, 0, -1, eout(seg(t, 0.95, 1.4)), { look: [-0.9, 0.05], mouth: 'o', brow: 0.7 });
  TR.cars[0].hb.userData.spin(0.05 * Math.sin(t * 11)); looseBits(t, jx, t * 0.5);
  { const q = t - tb; BIGF.visible = q > -0.1; BIGF.position.set(jx + 2.7 - 2.6 * q, 3.25 - 0.1 * q - 0.12 * q * q, -1.5); BIGF.rotation.set(0.4 * q, 0.5, 0.5 + 1.5 * q); }      // a long piece of the pole tumbles in from the right
  shoot();
  duelProps();
  names(t);
  label('dramatized', W - 132, 250, { size: 30, weight: 700, bg: 'rgba(16,22,48,0.7)', a: 0.9 });
}

// =====================================================================  line 2a: the same two, closer; his fingertips short of the wheel
function sClose(t) {
  begin(t, { broken: 3, hang: 3 }); const k = seg(t, C.two, C.inside), jx = J1 + 0.22 * k, t2 = lerp(C.two, C.inside, 0.5), lun = eout(seg(t, t2, t2 + 0.3)) * (1 - seg(t, t2 + 0.9, t2 + 1.3));
  TR.set(jx - JOFF, t * 1.6); between(t, jx); sunAt(jx, 1, 0, 14);
  const tg = V(jx + 0.03, 2.44, 0.3); aim(cam, camR(lerp(5.0, 4.72, k), tg, lerp(-0.2, -0.14, k), 0.13), tg, 0.004 * Math.sin(t * 1.7)); cam.updateMatrixWorld();
  duel(t, jx, lun, 0.12, 1);
  inGlass(t, 0, -1, 1, { look: [-0.9, 0.05], mouth: 'o', brow: 0.7 });
  TR.cars[0].hb.userData.spin(0.05 * Math.sin(t * 12)); looseBits(t, jx, 2.2 + (t - C.two) * 0.5);
  shoot();
  duelProps();
  ringAt(V(jx + HBX, FY + 1.25, -0.5), 0.36, t, seg(t, t2 - 0.05, t2 + 0.2));
  top('passenger train 3717 · Cheb to Aš', 322, C.two + 0.3, t, { size: 42, bg: FOREST });
}

// =====================================================================  line 2b: inside the second car (cut-away): passengers on their feet at the door
const INSIDE = [[6, 0.5, -0.55], [2, 1.08, -0.35], [0, 2.2, -0.3], [5, 2.78, 0.3], [1, 1.62, 0.45]];          // pax index, place in the car: the same people stand here again in Selb
function insideCam(cx, k) { const tg = V(cx + 1.72 + 0.12 * k, 2.02, 0); aim(cam, camR(lerp(8.3, 7.7, k), tg, lerp(0.09, 0.03, k), 0.06), tg); }
function sInside(t) {
  begin(t); const k = seg(t, C.inside, C.station), x = -668 + 15 * (t - C.inside); TR.set(x); TR.puff(t, 15); const c = TR.cars[1]; c.cut(true); c.benchN.visible = false;
  const cx = x + S.CX[1]; insideCam(cx, k); cam.updateMatrixWorld(); sunAt(cx, 1, 0, 18);
  const sw = (i) => 0.03 * Math.sin(t * 3.1 + i * 1.7), wt = lerp(C.inside, C.station, 0.44), wk = eout(seg(t, wt, wt + 0.35)), tin = eout(seg(t, C.inside + 1.0, C.inside + 1.8));
  const P = (c2, lx, z, st) => put(c2, t, cx + lx, FY, z, st, { sh: true });
  P(pax[6], 0.5 + sw(5), -0.55, { look: [0.7, 0], mouth: 'flat', brow: 0.1 });
  P(pax[2], 1.08 + sw(1), -0.35, { armL: lerp(0.3, 1.25, wk), armLen: 0.9, look: [lerp(0.6, -0.5, wk), lerp(0, 0.9, wk)], mouth: 'flat', brow: lerp(0, -0.4, wk) });
  P(pax[0], 2.2 + sw(2), -0.3, { armR: 0.2, look: [0.8, 0], mouth: 'smile', brow: 0.2 });
  P(pax[5], 2.78 + sw(3), 0.3, { armR: 1.3, armLen: 0.8, look: [0.9, 0], mouth: 'flat', brow: 0.1 });
  P(pax[1], 1.62 + sw(4), 0.45, { look: [0.8, 0.2], mouth: 'smile', brow: 0.3 });
  put(trav, t, cx + lerp(-1.3, 0.42, tin) + sw(6), FY, 0.55, { look: [0.8, 0], mouth: 'smile', brow: 0.3, walk: tin < 1 ? t * 12 : 0 }, { sh: true });
  shoot();
  caseProp(hand(pax[0], 1, 8), '#8A5A34', 0.52, 0.36); caseProp(hand(pax[1], -1, 2), '#B8553A', 0.34, 0.28); caseProp(hand(pax[6], -1, 6), '#6E7446', 0.4, 0.44);
  top('more than 100 aboard: students, spa guests, soldiers', 322, C.inside + 0.3, t, { size: 34 });
}

// =====================================================================  line 3: As station from the platform; the train runs through, the faces at the windows turn to the name board
const pw = (s, pts) => { for (let i = 0; i < pts.length - 1; i++) if (s <= pts[i + 1][0]) return lerp(pts[i][1], pts[i + 1][1], (s - pts[i][0]) / (pts[i + 1][0] - pts[i][0])); return pts[pts.length - 1][1]; };
const STP = [[-0.2, 40], [0, 17], [0.13, -7.5], [0.86, -25], [1, -55], [1.2, -95]], stLoc = (q) => (pw(q - 0.03, STP) + pw(q, STP) + pw(q + 0.03, STP)) / 3;
function sStation(t) {
  begin(t); const D = C.xray - C.station, s = seg(t, C.station, C.xray), camX = S.AS + 0.9, loc = stLoc(s), v = -(stLoc(s + 0.01) - stLoc(s - 0.01)) / 0.02 / D;
  TR.set(camX - loc); TR.puff(t, v, 2.0, 1.3); sunAt(camX, 0, 2, 24);
  const fast = clamp((v - 9) / 14); aim(cam, V(camX, 2.6, 12.0), V(camX - 0.25, 0.32, 0), 0.006 * fast * Math.sin(t * 43)); cam.updateMatrixWorld();
  [[0, -2.25, 0], [0, -0.75, 1], [0, 0.75, 2], [0, 2.25, 8], [1, -2.25, 3], [1, 0.75, 5], [1, 2.25, 7], [2, -0.75, 9], [2, 2.25, 4]].forEach(([ci, lx, pi]) => { const wx = TR.x + S.CX[ci] + lx; put(pax[pi], t, wx, FY, 0.5, { look: [clamp((S.AS - wx) / 2.2, -1, 1), 0], mouth: 'o', brow: 0.8 }, { sh: false }); });
  { const wx = TR.x + S.CX[1] - 0.75; put(trav, t, wx, FY, 0.5, { look: [clamp((S.AS - wx) / 2.2, -1, 1), 0], mouth: 'o', brow: 0.7 }, { sh: false }); }
  const up = eout(seg(t, C.station + 0.15, C.station + 0.6)), ex = TR.x - camX;
  put(master, t, camX + 0.4, 0.5, 7.0, { armL: lerp(0.3, 1.45, up) + 0.04 * Math.sin(t * 9), armLen: 1.0, look: [clamp(ex / 6, -1, 1), -0.5], mouth: 'o', brow: 0.9, tilt: 0.03 * Math.sin(t * 5) }, { sh: true });
  shoot();
  discProp(hand(master, -1, 8), -0.35 + 0.25 * (1 - up));
  if (fast > 0.05) { ctx.save(); ctx.strokeStyle = '#FFFFFF'; ctx.lineCap = 'round'; for (let i = 0; i < 16; i++) { const r = rnd(i * 77 + Math.floor(t * 30) * 13), low = i % 3 === 0, y = low ? 720 + r() * 220 : 530 + r() * 160, x0 = low ? r() * 380 : r() * W, L = 120 + r() * 260; ctx.globalAlpha = 0.5 * fast * r(); ctx.lineWidth = 3 + r() * 4; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(low ? Math.min(480, x0 + L) : x0 + L, y); ctx.stroke(); } ctx.restore(); }
  { const k2 = pop(t, lerp(C.station, C.xray, 0.36)); if (k2 > 0) label('about 70 km/h', 290, 1345, { size: 48, scale: k2, bg: REDC, fit: true }); }
}

// =====================================================================  line 4: the three cars as an X-ray: policemen push toward the car ends, a guard at each handbrake
function crew(t, o = {}) {      // guards on the rear platforms (back to the wheel, a hand up), policemen and state security pushing toward the car ends, passengers
  const P = (c, ci, lx, z, st) => put(c, t, TR.x + S.CX[ci] + lx, FY, z, st, { sh: true }), push = Math.sin(t * 7);
  if (o.police !== false) duel(t, TR.x + JOFF, 0, 0.1, 0, 1); else if (o.guards !== false) P(grd[0], 0, -3.69, 0.5, { armL: 0.3, armR: 0.16, look: [-0.8, 0], mouth: 'flat', brow: -0.5 });
  if (o.guards !== false) [1, 2].forEach(i => P(grd[i], i, -3.7, 0.45, { armR: 2.75 + 0.04 * Math.sin(t * 6 + i), armLen: 1.1, armL: 0.16, look: [0.8, 0], mouth: 'flat', brow: -0.7 }));
  if (o.police !== false) { [1, 2].forEach(i => P(pol[i], i, -2.02 - 0.04 * push * (i % 2 ? 1 : -1), 0.25, { armL: 1.8 + 0.08 * push, armLen: 0.75, look: [-0.9, 0], mouth: push > 0 ? 'o' : 'flat', brow: -0.9, tilt: -0.08 }));
    P(stb[0], 0, -2.05 + 0.03 * push, 0.2, { look: [-0.9, 0], brow: -0.8, tilt: -0.06, armL: 1.5, armLen: 0.8 }); P(stb[1], 2, -1.1, -0.25, { look: [-0.9, 0], brow: -0.8, tilt: -0.06 }); }
  [[0, 0.6, -0.6, 0], [0, 2.0, 0.55, 3], [1, 0.2, -0.6, 2], [1, 2.3, 0.5, 4], [2, 0.7, 0.6, 7], [2, 2.2, -0.55, 5]].forEach(([ci, lx, z, pi]) => P(pax[pi], ci, lx, z, { look: [-0.7, 0], mouth: 'o', brow: 0.8 }));
  P(trav, 1, 1.25, 0.2, { look: [-0.8, 0], mouth: 'o', brow: 0.7 });
}
function guns(police = true) { if (police) palmProp(hand(grd[0], -1)); pistol(hand(grd[0], 1, 4), 1, 0.78); [1, 2].forEach(i => pistol(hand(grd[i], -1, 4), -1, 0.78)); }
function sXray(t) {      // one tracking move along the open (cut-away) cars, from the rear platform of the last car to the one of the first
  begin(t); const k = seg(t, C.xray, C.hero), x = -404 + 14 * (t - C.xray); TR.set(x); TR.puff(t, 14); TR.cut(true); TR.cars.forEach(c => { c.benchN.visible = false; });
  const fx = x + lerp(S.CX[2] - 3.1, S.CX[0] - 4.2, ease(k)); sunAt(fx, 0, 0, 20);
  aim(cam, V(fx - 1.1, 3.5, 9.3), V(fx + 0.45, 2.3, 0), 0.004 * Math.sin(t * 2.1)); cam.updateMatrixWorld(); crew(t);
  shoot(); guns();
  const t2 = LF(4, 0.5); [0, 1, 2].forEach(i => ringAt(TR.hbWorld(i), 0.42, t, seg(t, t2, t2 + 0.25)));
  top('police and state security among the passengers', 322, C.xray + 0.3, t, { size: 34 }); top('armed men of the plot in every car', 402, t2, t, { size: 40, bg: REDC });
}

// =====================================================================  lines 5 and 6, THE HERO IMAGE, one continuous move:
// a long lens on the pole across the rails in the spruce cutting, the engine already big behind it; the lens opens as the engine comes on; it bursts
// through, the pieces hang; the camera steps aside, swings with the three cars, rises over the last car and looks west down the line: the stumps,
// the dashed line, the post and both flags below, the train running on into Bavaria.
const TB = Math.max(C.hero + 1.2, TW(6, 'breaks', 0.18)), HD = C.run - TB, V0 = 26, XHIT = BXW - S.FRONT;
const trainHero = (t) => XHIT + V0 * (t - TB) * (t < TB ? 1 : 1 - 0.2 * clamp((t - TB) / HD));        // it runs on and only slows a little
const HK = [TB, TB + 0.2 * HD, TB + 0.5 * HD, TB + 0.76 * HD, C.run], HC0 = V(24, 1.45, 0.25), HC1 = V(7.3, 1.45, 0.5), HL1 = V(BXW, 1.8, 0);
const HP = new THREE.CatmullRomCurve3([HC1, V(7.6, 2.3, 8.4), V(-1.5, 5.2, 6.6), V(-13, 9.6, 2.0), V(-25, 13, -0.2)], false, 'centripetal');
const HLk = new THREE.CatmullRomCurve3([HL1, V(7.5, 2.0, 0), V(13, 2.0, -0.5), V(12, 0.6, -1.9), V(8, 0, -3.5)], false, 'centripetal');
const HFOV = [clamp(2 * Math.atan(4.2 / (2 * (HC1.x - BXW) * 0.8)) * 180 / Math.PI, 5, 36), 44, 46, 44, 42];
function riders(t) {       // the men on the platforms and the faces at the windows, as the cars pass
  const put1 = (c, lx, z, st) => put(c, t, TR.x + lx, FY, z, st, { sh: false });
  duel(t, TR.x + JOFF, 0, 0.1, 0, 1);
  put1(grd[1], S.CX[1] - 3.62, 0.45, { armR: 2.6, armLen: 1.1, armL: 0.16, look: [0.7, 0], brow: -0.7 }); put1(grd[2], S.CX[2] - 3.62, 0.3, { armR: 2.6, armLen: 1.1, armL: 0.16, look: [0.3, 0], brow: -0.6 });
  [[0, 1.5, 0], [0, -0.8, 2], [1, 0.9, 3], [1, -2.2, 5], [2, 2.2, 7], [2, 0.0, 8]].forEach(([ci, lx, pi]) => put1(pax[pi], S.CX[ci] + lx, 0.55, { look: [0.6, 0.1], mouth: 'o', brow: 0.7 }));
}
function sHero(t) {
  const tau = t - TB; begin(t, { broken: tau, hang: 2.3, wind: -1.2 }); TR.set(trainHero(t)); TR.puff(t, V0, 2.4, 1.5); riders(t);
  let p, lk, fov;
  if (t < TB) {       // the approach: dolly in and open the lens so that the engine is big from the first second
    const k = seg(t, C.hero, TB), s = lerp(0.3, 0.8, Math.pow(k, 1.6)), ex = TR.x + S.FRONT; p = vlerp(HC0, HC1, Math.pow(k, 1.25)); const d = p.x - ex;
    fov = clamp(2 * Math.atan(4.2 / (2 * d * s)) * 180 / Math.PI, 5, 36); lk = V(ex, 2.2 - 0.08 * 4.2 / s, 0); if (k > 0.85) lk.lerp(HL1, seg(k, 0.85, 1));
  } else { let i = 0; while (i < HK.length - 2 && t > HK[i + 1]) i++; const f = seg(t, HK[i], HK[i + 1]), u = (i + f) / (HK.length - 1); p = HP.getPoint(u); lk = HLk.getPoint(u); fov = lerp(HFOV[i], HFOV[i + 1], ease(f)); }
  const sh = 0.05 * (1 - clamp(Math.abs(tau - 0.15) / 0.5)) * Math.sin(t * 47); p.y += sh; aim(cam, p, lk, 0.003 * Math.sin(t * 1.3) + 0.4 * sh);
  cam.fov = fov; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); sunAt(lerp(p.x, lk.x, t < TB ? 0.15 : 0.6), 0, 0, tau > HD * 0.6 ? 44 : 30);
  shoot();
  const a1 = 1 - seg(t, TB - 0.25, TB); if (a1 > 0) pin('the border barrier', V(BXW, S.PY, 0), C.hero + 0.45, t, { dy: -250, size: 44, bg: REDC, a: a1 });
  const te = TB + 0.72 * HD; if (t > te) { const k1 = pop(t, te), k2 = pop(t, te + 0.12); if (k1 > 0) label('CZECHOSLOVAKIA', W / 2, 1416, { size: 38, scale: k1 }); if (k2 > 0) label('WEST GERMANY', W / 2, 1000, { size: 38, scale: k2 }); }
}

// =====================================================================  line 7: the train stands in the meadow; policemen jump down and run back toward the broken pole.
// The lens stays by the last car, on the west side, and watches them go.
const TSTOP = 84.3, RX = TSTOP + S.REAR;         // where the engine stops; RX is the rear end of the train
function meadow(t) { begin(t, { broken: 30, hang: 2.3, wind: -1.5 }); TR.set(TSTOP); TR.puff(t, 0.5, 3.4, 1.4); WD.hut.position.set(RX - 3.4, 0, -7.6); }
const RK = [C.run, C.run + 0.95, C.asked], RP = new THREE.CatmullRomCurve3([V(RX + 7.2, 2.7, 6.2), V(RX + 7.4, 3.0, 6.0), V(RX + 8.0, 3.7, 5.0)], false, 'centripetal'), RL = new THREE.CatmullRomCurve3([V(RX + 0.6, 1.5, 0.4), V(RX - 7, 0.9, 1.0), V(RX - 30, 0.5, 0.2)], false, 'centripetal');
function sRun(t) {
  meadow(t); const q = t - C.run; let i = t > RK[1] ? 1 : 0; const f = ease(seg(t, RK[i], RK[i + 1])), u = (i + f) / 2;
  aim(cam, RP.getPoint(u), RL.getPoint(u), 0.003 * Math.sin(t * 7)); cam.fov = lerp(40, 30, seg(t, RK[1], C.asked)); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); sunAt(RX - 6, 0, 0, 34);
  const xs = RX + 0.47;         // the steps of the rear platform
  [[1.75, 0.0, 7.4], [1.75, 0.34, 7.0], [-1.75, 0.18, 7.8], [1.75, 0.7, 6.6]].forEach(([z, d, v], n) => { const j = seg(q, d, d + 0.4), run = Math.max(0, q - d - 0.34), y = lerp(FY, 0.12, j * j) + 0.45 * Math.sin(j * Math.PI), zz = j <= 0 ? Math.sign(z) * 0.9 : z + 0.5 * Math.sin(n * 2.1) * clamp(run);
    put(polK[n], t, xs - v * run, y, zz, { walk: run > 0 ? t * 16 + n * 2 : 0, armL: 0.7 + 0.5 * Math.sin(t * 16 + n), armR: 0.7 - 0.5 * Math.sin(t * 16 + n), tilt: 0.06 * Math.sin(t * 16 + n) }, { sh: j >= 1 }); polK[n].mesh.visible = q > d - 0.25; });
  put(grd[2], t, RX + 0.62, FY, -0.35, { look: [-0.9, 0], brow: -0.3, armL: 0.3 }, { sh: false });
  put(trav, t, RX + 2.05, FY, 0.5, { look: [-0.9, 0], mouth: 'o', brow: 0.6 }, { sh: false });
  shoot();
}
// =====================================================================  line 8a: nobody had asked the passengers. They stand beside the stopped train in the meadow and look around.
function sAsked(t) {
  meadow(t); const k = seg(t, C.asked, C.selb), q = t - C.asked; aim(cam, V(RX - 0.55 + 0.2 * k, 2.6, 12.1 - 0.4 * k), V(RX + 0.1, 0.98, 0), 0.003 * Math.sin(t * 1.4)); cam.updateMatrixWorld(); sunAt(RX, 0, 0, 22);
  TR.cars[2].railN.visible = false; const turn = (i) => Math.sin(q * 2.3 + i * 1.9), G = (c, x, z, st) => put(c, t, RX + x, 0.1, z, st);
  G(pax[0], -0.5, 2.5, { look: [0.8 * turn(0), 0], mouth: 'worry', brow: 0.8, armR: 0.2 }); G(pax[1], -1.3, 3.1, { look: [0.7 * turn(1), -0.4], mouth: 'o', brow: 0.7 });
  G(pax[2], 0.6, 3.3, { look: [0.8 * turn(2), 0], mouth: 'worry', brow: 0.9, armL: 0.75, armR: 0.75 }); G(pax[9], -1.95, 2.3, { look: [-0.8, -0.2], mouth: 'o', brow: 0.7 });
  put(pax[5], t, RX + 0.5, FY, 0.2, { look: [0.8 * turn(3), -0.2], mouth: 'worry', brow: 0.8, armR: 0.9 }, { sh: false });
  put(pax[3], t, RX + 2.05, FY, 0.5, { look: [0.8 * turn(4), -0.2], mouth: 'o', brow: 0.9 }, { sh: false });
  put(trav, t, RX + 0.42, 0.1, 8.6, { look: [-0.5, -0.6], mouth: 'o', brow: 0.6 }, { sh: false });
  shoot();
  caseProp(hand(pax[0], 1, 8), '#8A5A34', 0.52, 0.36); caseProp(hand(pax[1], -1, 2), '#B8553A', 0.34, 0.28);
  top('about 1 km inside Bavaria', 322, C.asked + 0.3, t, { size: 44, bg: TEALC });
}

// =====================================================================  line 8b: Selb, days later. An army table in the station yard, two signs, one queue
TR2.g.rotation.y = Math.PI;
const SX = S.SELB;
function sSelb(t) {       // eye level: one signpost with both arrows above the heads, the table and the two soldiers, the queue at the left
  begin(t); TR.show(false); TR2.show(true); TR2.smoke.forEach(s => { s.visible = false; }); TR2.set(SX - 36); WD.table.position.set(SX + 0.8, 0, 16.5); WD.sHome.position.set(SX - 0.15, 1.0, 15.9); WD.sStay.position.set(SX - 0.15, 0.05, 15.9);
  WD.truck.position.set(SX + 4.4, 0, 6.0); WD.truck.rotation.y = Math.PI / 2; WD.jeep.position.set(SX + 6.5, 0, 12); WD.jeep.rotation.y = 0.35; WD.fSelb.position.set(SX - 1.9, 0, 2.9); sunAt(SX, 0, 14, 30);
  const k = seg(t, C.selb, C.split); aim(cam, V(SX + 0.1 - 0.1 * k, 1.5, 25.6 - 0.5 * k), V(SX, 2.7, 16.2)); cam.updateMatrixWorld();
  const tm = lerp(C.selb, C.split, 0.45), stp = eout(seg(t, tm, tm + 0.45));
  put(us[0], t, SX + 0.4, 0, 15.75, { armR: 1.3 + 0.2 * Math.sin(t * 5), armLen: 0.9, look: [-0.6, 0.2], mouth: 'smile', brow: 0.2 }); put(us[1], t, SX + 1.3, 0, 15.75, { armL: 0.3, look: [-0.5, 0.2], mouth: 'flat', brow: 0 });
  put(pax[0], t, SX - 0.95 + 0.12 * stp, 0, 17.3 - 0.2 * stp, { look: [0.7, 0], mouth: 'o', brow: 0.6, walk: stp > 0 && stp < 1 ? t * 10 : 0, armR: 0.22 });
  put(trav, t, SX - 1.5 + 0.12 * stp, 0, 18.5 - 0.3 * stp, { look: [0.7, 0], mouth: 'o', brow: 0.5, walk: stp > 0 && stp < 1 ? t * 10 : 0 });
  shoot();
  caseProp(hand(pax[0], 1, 8), '#8A5A34', 0.5, 0.36);
}

// =====================================================================  line 9: THE SAME CARRIAGE, BEFORE AND AFTER. The framing of line 2b and the same people in the same places,
// the car now standing in the Selb yard. The camera draws back: they leave through the two ends, the larger group to the left under HOME and the
// Czechoslovak flag, the smaller group to the right under STAY, the driver in his flat cap among them. Flat, even daylight for both.
const CXS = SX - 1.0;      // the centre of the carriage in the yard
const LEFTG = [[pax[6], 0.5, -0.55, -2.65, 2.7], [pax[2], 1.08, -0.35, -3.0, 3.8], [pax[1], 1.62, 0.45, -3.35, 2.7], [pax[0], 2.2, -0.3, -2.3, 4.7], [pax[3], -0.9, 0.4, -4.05, 2.7], [pax[4], -1.7, -0.4, -3.7, 3.8], [pax[7], -2.4, 0.3, -4.75, 2.8], [pax[9], -0.2, -0.5, -4.4, 3.8], [pol[1], -2.9, 0.2, -4.9, 4.7]];
const RIGHTG = [[pax[5], 2.78, 0.3, 4.6, 2.9], [pax[8], -0.6, 0.5, 3.0, 2.8], [grd[1], -1.9, -0.5, 3.9, 3.9]];
function leave(c, t, q, lx, z, sx, sz, side, delay, i) {
  const xe = side * 2.95, xp = side * 3.62, pts = [[lx, z, FY], [xe, 0.25, FY], [xp, 0.25, FY], [xp, 1.3, FY], [xp, 2.15, 0.4], [sx, sz, 0.4]]; let d = Math.max(0, q - delay) * 3.4, n = 0, pos = pts[0];
  for (; n < pts.length - 1; n++) { const a = pts[n], b = pts[n + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d <= L) { const f = d / L; pos = [lerp(a[0], b[0], f), lerp(a[1], b[1], f), lerp(a[2], b[2], f)]; break; } d -= L; pos = b; }
  const moving = q > delay && n < pts.length - 1, arrived = n >= pts.length - 1;
  put(c, t, CXS + pos[0], pos[2], pos[1], { walk: moving ? t * 11 + i : 0, look: [arrived ? -side * 0.5 : side * 0.7, 0.1], mouth: 'flat', brow: 0.3 }, { sh: pos[2] < 1 });
}
function sSplit(t) {
  begin(t); TR.set(CXS - S.CX[1]); TR.smoke.forEach(s => { s.visible = false; }); const c = TR.cars[1]; c.cut(true); c.benchN.visible = false; WD.truck.visible = false; WD.table.position.set(CXS, 0, 13.0); WD.jeep.position.set(CXS + 2.9, 0, 12.6); WD.jeep.rotation.y = 0.35;
  WD.sHome.scale.setScalar(1.3); WD.sStay.scale.setScalar(1.3); WD.sHome.position.set(CXS - 3.75, 0.4, 2.2); WD.sStay.position.set(CXS + 3.75, 0.4, 2.2); WD.fSelb.scale.setScalar(1.4); WD.fSelb.position.set(CXS - 4.6, 0, -2.4);
  const q = t - C.split, back = ease(seg(q, 0.75, 2.2)); sunAt(CXS, 0, 3, 30);
  insideCam(CXS, 1); const p0 = cam.position.clone(), tg0 = V(CXS + 1.84, 2.02, 0), tg1 = V(CXS, 1.5, 1.4), p1 = camR(25.5, tg1, 0, 0.2); aim(cam, vlerp(p0, p1, back), vlerp(tg0, tg1, back)); cam.updateMatrixWorld();
  LEFTG.forEach(([cc, lx, z, sx, sz], i) => leave(cc, t, q, lx, z, sx, sz, -1, 0.75 + 0.2 * [3, 2, 1.2, 4.2, 0.6, 0.3, 0, 2.6, 0.1][i], i));
  RIGHTG.forEach(([cc, lx, z, sx, sz], i) => leave(cc, t, q, lx, z, sx, sz, 1, 0.8 + 0.5 * i, i + 3));
  put(trav, t, CXS + 0.42, FY, 0.55, { look: [q < 2.4 ? -0.8 : 0.8, 0], mouth: 'o', brow: 0.5 }, { sh: true });
  put(drv, t, CXS + 3.1, 0.4, 4.8, { look: [-0.5, 0.1], mouth: 'flat', brow: 0.2 }); drv.mesh.visible = back > 0.3; drv.sh.visible = drv.mesh.visible;
  put(us[0], t, CXS - 0.7, 0, 12.2, { look: [-0.6, -0.5], mouth: 'flat', armR: 0.3 }); put(us[1], t, CXS + 0.7, 0, 12.2, { look: [0.6, -0.5], mouth: 'flat', armL: 0.3 });
  shoot(0);
  { const k1 = pop(t, C.split + 0.2), k2 = pop(t, TW(9, 'about', 0.42) - 0.1); if (k1 > 0) label('77 go home', 250, 330, { size: 50, scale: k1, bg: FOREST, fit: true }); if (k2 > 0) label('about 30 stay (US record: 31)', W - 44, 408, { size: 36, align: 'right', scale: k2, bg: '#5E6440' }); }
  const td = TW(9, 'driver', 0.76) - 0.1; if (t > td) ringAt(V(drv.mesh.position.x, 1.4, drv.mesh.position.z), 1.1, t, seg(t, td, td + 0.25));
}

// =====================================================================  line 10, MECHANISM 1: Hazlov, the stop before. The driver shuts the cock of the brake pipe between tender and first car;
// the camera runs back along the train: the pipe turns grey car by car, the emergency handles are crossed out, the three handbrake wheels stay lit.
const HX = S.HAZ, MTX = HX + 9.0, TSH = TW(10, 'shut', 0.37), TTH = Math.max(TSH + 0.8, TW(10, 'that', 0.66)), TON = Math.max(TTH + 0.6, LE(10) - 1.2);
const MK = [C.mech, TTH - 0.25, lerp(TTH, TON, 0.7), TON + 0.3, C.sw];
const MP = new THREE.CatmullRomCurve3([V(HX + 1.35, 1.72, 6.75), V(HX + 1.3, 1.68, 6.4), V(HX - 15, 8.5, 10.5), V(HX - 35.5, 12.6, 6.6), V(HX - 37, 13.2, 6.2)], false, 'centripetal');
const MLk = new THREE.CatmullRomCurve3([V(HX + 1.08, 1.08, 1.4), V(HX + 1.08, 1.08, 1.4), V(HX - 6.5, 1.4, 0), V(HX - 11.5, 1.0, -0.6), V(HX - 12, 1.0, -0.6)], false, 'centripetal');
function sMech(t) {
  begin(t); TR.set(MTX); TR.puff(t, 0.3, 3.4, 1.2); TR.cut(true, false);
  let i = 0; while (i < MK.length - 2 && t > MK[i + 1]) i++; const f = seg(t, MK[i], MK[i + 1]), u = (i + ease(f)) / (MK.length - 1), lk = MLk.getPoint(u); aim(cam, MP.getPoint(u), lk, 0.003 * Math.sin(t * 1.5)); cam.updateMatrixWorld(); sunAt(lk.x, 0, 0, t > TTH ? 34 : 14);
  const shut = ease(seg(t, TSH - 0.1, TSH + 0.3)); TR.lever.rotation.z = shut * Math.PI / 2; const grey = new THREE.Color(0x8E949C), yel = new THREE.Color(0xF2C22E);
  TR.cars.forEach((c, j) => c.pipeM.color.copy(yel).lerp(grey, seg(t, TSH + 0.25 + j * (TON - TSH) * 0.3, TSH + 0.55 + j * (TON - TSH) * 0.3)));
  const reach = eout(seg(t, C.mech + 0.1, C.mech + 0.6));
  put(drv, t, HX + 1.62, 0.3, 2.6, { kneel: true, armL: lerp(0.4, 1.42, reach) - 0.3 * shut, armLen: 1.25, armR: 0.3, look: [-0.8, 0.5], mouth: shut > 0.9 ? 'smile' : 'flat', brow: -0.4, tilt: -0.05 }, { sh: true });
  const gk = seg(t, TON - 0.1, TON + 0.2); crew(t, { police: false, guards: gk > 0 }); put(trav, t, HX - 9.5, 0.3, 4.3, { look: [0.8, 0], mouth: 'o', brow: 0.5 }, { sh: true });
  shoot();
  [0, 1, 2].forEach(j => crossAt(TR.emergWorld(j), seg(t, TTH + 0.05 + 0.2 * j, TTH + 0.3 + 0.2 * j), 1.5));
  [0, 1, 2].forEach(j => ringAt(TR.hbWorld(j), 0.55, t, seg(t, TON + 0.1 * j, TON + 0.1 * j + 0.25)));
  if (t < TSH + 0.4) ringAt(V(MTX + S.COCK, 1.25, 1.42), 0.42, t, seg(t, C.mech + 1.0, C.mech + 1.25));
  if (gk > 0) guns(false);
  top('the main brake pipe: shut', 322, TSH + 0.1, t, { size: 44, bg: REDC, a: 1 - seg(t, TTH - 0.1, TTH + 0.1) });
  top('emergency brakes: dead', 322, TTH + 0.12, t, { size: 46 }); top('handbrakes: guarded', 404, TON + 0.05, t, { size: 46, bg: GOLD, color: INK });
}

// =====================================================================  line 11a, MECHANISM 2: As station from above. One track ends at the platform, one runs on to Selb; coal wagons pass as ghosts
function sSwitch(t) {
  begin(t); TR.show(false); const k = seg(t, C.sw, C.doc), q = t - C.sw, tb = LF(11, 0.42), kb = ease(seg(t, tb - 0.5, tb)); WD.setSwitch(kb);
  aim(cam, V(S.SW - 39 + 3 * k, 30.5 - 1.0 * k, 3.6), V(S.SW + 9.5 + 2 * k, 0, 2.0)); cam.updateMatrixWorld(); sunAt(S.SW + 20, 0, 2, 60);
  ghosts.forEach((g, i) => { g.visible = true; g.position.set(S.SW - 44 + 21 * q - 7.6 * i, 0, 0); });
  put(trav, t, S.SW + 3.4, 0, -5.4, { look: [0.6, 0.2], mouth: 'o', brow: 0.5 }); put(master, t, S.SW + 1.5, 0, -4.1, { armL: 1.2, look: [0.5, 0.2], mouth: 'flat' });
  shoot(0.4);
  // the through route, drawn on the ground once the blades lie west
  if (kb > 0.2) { ctx.save(); ctx.strokeStyle = GOLD; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.setLineDash([26, 20]); ctx.lineDashOffset = -t * 60; ctx.globalAlpha = 0.9 * seg(kb, 0.2, 1); ctx.beginPath(); const n = seg(t, tb - 0.3, tb + 0.9); for (let j = 0; j <= 24; j++) { const p = project(V(S.SW + 2 + j * 4.6 * n, 0.5, 0), cam); j ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); } ctx.stroke(); ctx.restore(); }
  { const pb = project(V(S.BUF, 1.2, 4.6), cam), k1 = pop(t, C.sw + 0.45), pt = project(V(S.SW + 48, 0.5, 0), cam), k2 = pop(t, C.sw + 1.5), ps = project(V(S.SW + 7, 0.3, 0.3), cam), k3 = pop(t, tb);
    if (k1 > 0) { dashed(pb[0] + 14, pb[1] + 10, 800, 512, k1, { w: 6, color: '#FFFFFF' }); label('END OF THE LINE', 800, 545, { size: 40, scale: k1, bg: REDC, fit: true }); }
    if (k2 > 0) { dashed(pt[0] - 10, pt[1], 330, 420, k2, { w: 6, color: '#FFFFFF' }); label('TO SELB, GERMANY · coal trains', 330, 388, { size: 34, scale: k2, bg: TEALC, fit: true }); }
    if (k3 > 0) { ring(ps[0], ps[1], 84 * k3, t, GOLD, 9); label('the switch, set west', clamp(ps[0] + 250, 300, W - 300), ps[1] - 20, { size: 42, scale: k3, bg: GOLD, color: INK, fit: true }); } }
}
// =====================================================================  line 11b: at Hazlov the doctor stands on the car platform; his signal to the cab is drawn as a pulsing dashed line (no gesture is on record)
function sDoc(t) {
  begin(t); TR.set(MTX); TR.puff(t, 0.3, 3.4, 1.2); TR.cars[0].railN.visible = false; const k = seg(t, C.doc, C.end);
  aim(cam, V(HX - 7.9 + 0.5 * k, 2.3, 5.6 - 0.2 * k), V(HX + 2.3, 2.42, 1.42), 0.003 * Math.sin(t * 2)); cam.updateMatrixWorld(); sunAt(HX + 2, 0, 0, 20);
  const dx = MTX + S.CX[0] + 3.62;
  put(docH, t, dx + 0.1, FY, 1.6, { armR: 0.25, armL: 0.2, look: [0.9, -0.1], mouth: 'flat', brow: 0.2 }, { sh: false });
  put(drv, t, MTX - 2.3, 1.72, 1.36, { cutY: 410, look: [-0.9, 0.1], mouth: 'flat', brow: 0.2, armL: 0.3 }, { sh: false });
  put(trav, t, MTX + S.CX[0] + 0.75, FY, 0.5, { look: [0.8, 0], mouth: 'o', brow: 0.5 }, { sh: false });
  shoot();
  caseProp(hand(docH, -1, 6), '#4A3424', 0.46, 0.34);
  const ts = TW(11, 'doctor', 0.72), tt = TW(11, 'today', 0.9), a = project(V(dx + 0.55, FY + 1.5, 1.6), cam), b = project(V(MTX - 2.75, 3.05, 1.4), cam), g = seg(t, ts, ts + 0.45);
  if (g > 0) { const mx = (a[0] + b[0]) / 2, my = Math.min(a[1], b[1]) - 170; ctx.save(); ctx.strokeStyle = GOLD; ctx.lineCap = 'round'; ctx.lineWidth = 11; ctx.setLineDash([26, 20]); ctx.lineDashOffset = -t * 150; ctx.globalAlpha = 0.75 + 0.25 * Math.sin(t * 12);
    ctx.beginPath(); for (let j = 0; j <= 30 * g; j++) { const u = j / 30, x = (1 - u) * (1 - u) * a[0] + 2 * u * (1 - u) * mx + u * u * b[0], y = (1 - u) * (1 - u) * a[1] + 2 * u * (1 - u) * my + u * u * b[1]; j ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); ctx.restore();
    ring(a[0], a[1], 34, t, GOLD, 8); if (t > tt - 0.1) ring(b[0], b[1], 70 * pop(t, tt - 0.1), t, GOLD, 10); }
}

// =====================================================================  line 12, the last line: the frame-0 camera on the same post, flags and names; the rails are gone, the traveler alone
function sEnd(t) {
  begin(t, { broken: 30, hang: 2.3 }); TR.show(false); WD.tornUp(true); const k = seg(t, C.end, TM.dur); sunAt(J0, 1, 0, 16);
  cam0(lerp(J1, J0, ease(k)), 1 - ease(k)); cam.updateMatrixWorld();
  put(trav, t, 1.25, 0, -7.6, { look: [-0.6, -0.2], mouth: 'flat', brow: 0.4, armL: 0.3 });
  shoot();
  names(t);
  const tp = TW(12, 'kidnapped', 0.62) - 0.3;
  { const k1 = pop(t, C.end + 0.35); if (k1 > 0) label('Rudé právo: "kidnapping of citizens by a terrorist gang"', W / 2, 1340, { size: 33, weight: 700, scale: k1, bg: 'rgba(255,241,214,0.96)', color: '#1b1b2f', border: '#1b1b2f', rot: -0.012, fit: true }); }
  top('afterwards: border tracks torn up', 1422, lerp(C.end, tp, 0.5), t, { size: 36 });
  postcard(t, tp, 'AŠ', 'Last stop: the next country');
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
  // stamp: a handbrake wheel on teal
  g.save(); g.translate(cw / 2 - 118, -ch / 2 + 122); g.rotate(0.07); g.fillStyle = '#FFC83D'; g.fillRect(-66, -80, 132, 160);
  g.strokeStyle = '#1b1b2f'; g.lineWidth = 4; g.strokeRect(-54, -68, 108, 136); g.fillStyle = '#2A7F88'; g.fillRect(-52, -66, 104, 132);
  g.strokeStyle = '#1b1b2f'; g.lineWidth = 9; g.beginPath(); g.moveTo(0, 6); g.lineTo(0, 62); g.stroke(); g.lineCap = 'round';
  g.strokeStyle = '#F2C14E'; g.lineWidth = 6; for (let i = 0; i < 5; i++) { const a = i / 5 * 6.2832 - 0.3; g.beginPath(); g.moveTo(0, -12); g.lineTo(Math.cos(a) * 30, -12 + Math.sin(a) * 30); g.stroke(); }
  g.strokeStyle = '#1b1b2f'; g.lineWidth = 11; g.beginPath(); g.arc(0, -12, 32, 0, 7); g.stroke(); g.fillStyle = '#F2C14E'; g.beginPath(); g.arc(0, -12, 8, 0, 7); g.fill(); g.fillStyle = '#E8413A'; g.beginPath(); g.arc(31, -18, 7, 0, 7); g.fill(); g.lineCap = 'butt'; g.restore();
  g.save(); g.translate(cw / 2 - 240, -ch / 2 + 200); g.rotate(-0.18); g.strokeStyle = 'rgba(40,60,120,0.6)'; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, 58, 0, 7); g.stroke(); g.beginPath(); g.arc(0, 0, 44, 0, 7); g.stroke();
  g.fillStyle = 'rgba(40,60,120,0.78)'; g.font = '900 22px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('AŠ', 0, -13); g.font = '900 28px Inter'; g.fillText('1951', 0, 15); g.restore();
  g.textAlign = 'left'; g.textBaseline = 'alphabetic'; const x0 = -cw / 2 + 62, maxw = cw - 62 - 300;
  g.fillStyle = '#E8413A'; g.font = 'italic 700 58px "Crimson Text", Georgia, serif'; g.fillText('Greetings from', x0 + 2, -ch / 2 + 118);
  let fs = 104; g.font = `900 ${fs}px Inter`; while (g.measureText(place).width > maxw + 40 && fs > 52) { fs -= 2; g.font = `900 ${fs}px Inter`; }
  g.fillStyle = '#1b1b2f'; g.fillText(place, x0, -ch / 2 + 140 + fs * 0.86);
  let f2 = 60; g.font = `800 ${f2}px Inter`; while (g.measureText(line2).width > cw - 124 && f2 > 38) { f2 -= 2; g.font = `800 ${f2}px Inter`; }
  g.fillText(line2, x0 + 2, -ch / 2 + 330);
  g.fillStyle = '#2A7F88'; g.font = '800 34px Inter'; g.fillText('Czechoslovakia, 1951', x0 + 2, -ch / 2 + 386);
  g.strokeStyle = '#DCC8A5'; g.lineWidth = 4; g.beginPath(); g.moveTo(x0 + 2, ch / 2 - 110); g.lineTo(cw / 2 - 62, ch / 2 - 110); g.stroke();
  g.fillStyle = '#1b1b2f'; g.font = '900 46px Inter'; g.fillText('ODD POSTCARDS', x0 + 2, ch / 2 - 56);
  g.textAlign = 'right'; g.fillStyle = '#7a6a55'; g.font = '700 36px Inter'; g.fillText('@oddpostcards', cw / 2 - 62, ch / 2 - 58);
  g.restore();
}
function postcard(t, t0, place, line2) {
  const k = seg(t, t0, t0 + 0.45); if (k <= 0) return;
  if (pcKey !== place + line2) { drawCard(place, line2); pcKey = place + line2; }
  const e = eback(k); ctx.save(); ctx.translate(W / 2, 520 - (1 - e) * 900); ctx.rotate(lerp(0.5, -0.045, e)); ctx.scale(0.92, 0.92);
  ctx.globalAlpha = 0.3; ctx.filter = 'blur(8px)'; ctx.fillStyle = '#000'; ctx.fillRect(-396, -240, 820, 520); ctx.filter = 'none'; ctx.globalAlpha = 1;
  ctx.drawImage(PC, -440, -290);
  const s = ease(seg(t, LAST + 0.02, LAST + 0.4)); if (s > 0) { const sub = 'NEXT POSTCARD TOMORROW · SUBSCRIBE'; ctx.globalAlpha = s; ctx.font = '800 36px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const tw = ctx.measureText(sub).width + 76; ctx.fillStyle = '#17525A'; ctx.strokeStyle = '#FFF1D6'; ctx.lineWidth = 5; ctx.beginPath(); ctx.roundRect(-tw / 2, 268, tw, 76, 38); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#FFF1D6'; ctx.fillText(sub, 0, 307); ctx.globalAlpha = 1; }
  ctx.restore();
}

// =====================================================================================  TIMELINE
function chip(t) {
  const era = t < C.station ? 'Aš, Czechoslovakia · 11 Sep 1951' : t < C.xray ? 'Aš station · 11 Sep 1951' : t < C.run ? 'Aš, Czechoslovakia · 11 Sep 1951' : t < C.selb ? 'near Selb, Bavaria · 11 Sep 1951' : t < C.mech ? 'Selb, U.S. zone · days later' : t < C.sw ? 'Hazlov · the stop before' : t < C.doc ? 'Aš station · 11 Sep 1951' : t < C.end ? 'Hazlov · the stop before' : 'Aš, Czechoslovakia · 11 Sep 1951';
  const tp = TW(12, 'kidnapped', 0.62) - 0.3, a = 1 - seg(t, tp - 0.35, tp - 0.15); if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; ctx.font = '800 38px Inter'; const w = ctx.measureText(era).width + 122;
  ctx.fillStyle = 'rgba(16,22,48,0.82)'; ctx.beginPath(); ctx.roundRect(48, 128, w, 76, 38); ctx.fill(); ctx.fillStyle = '#E8413A'; ctx.beginPath(); ctx.arc(92, 160, 17, 0, 7); ctx.fill(); ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(92, 177); ctx.lineTo(92, 192); ctx.stroke();
  ctx.fillStyle = '#FFFFFF'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillText(era, 126, 168); ctx.restore();
  if (t >= C.two && t < C.end) label('dramatized', 150, 242, { size: 28, weight: 700, bg: 'rgba(16,22,48,0.7)', a: 0.9 * a });
}
const CUTS = [C.two, C.inside, C.station, C.xray, C.hero, C.run, C.asked, C.selb, C.split, C.mech, C.sw, C.doc, C.end];
export function frame(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  if (t < C.two) sOpen(t);
  else if (t < C.inside) sClose(t);
  else if (t < C.station) sInside(t);
  else if (t < C.xray) sStation(t);
  else if (t < C.hero) sXray(t);
  else if (t < C.run) sHero(t);
  else if (t < C.asked) sRun(t);
  else if (t < C.selb) sAsked(t);
  else if (t < C.split) sSelb(t);
  else if (t < C.mech) sSplit(t);
  else if (t < C.sw) sMech(t);
  else if (t < C.doc) sSwitch(t);
  else if (t < C.end) sDoc(t);
  else sEnd(t);
  chip(t);
  let fl = 0; for (const c of CUTS) if (t >= c && t < c + 0.1) fl = Math.max(fl, (1 - (t - c) / 0.1) * 0.25);
  finish(t, { flash: fl });
}
window.frame = frame; window.DUR = TM.dur; window.ready = true;
