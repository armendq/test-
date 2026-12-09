// Odd Postcards episode 16: the rusted gate at Friendship Park, San Diego and Tijuana, Sunday 28 April 2013.
// Timeline and shots. window.frame(t) paints one frame onto #out. Every shot is keyed to LINE starts LT(i) / LE(i) / LF(i, fraction) and to single words TW(line, word).
// GEOGRAPHY: the fence runs along z at x = 0 into the sea at -z. MEXICO is -x (screen left for the side views from +z), USA is +x.
import { THREE, W, H, ctx, R, clamp, lerp, seg, ease, eout, ein, eback, V, vlerp, rnd, toon, mesh, box, cyl, sph, lights, skyDome, glow, Toon, project, label, dashed, setCaptions, finish, paint, camera, aim } from './core.js';
import * as S from './sets.js';

const TM = await (await fetch('./timing.json')).json();
setCaptions(await (await fetch('./captions.json')).json());
const LAST = TM.lines[TM.lines.length - 1].t1;
const LT = (i) => TM.lines[i - 1].t0, LE = (i) => TM.lines[i - 1].t1, LF = (i, f) => lerp(LT(i), LE(i), f);
const TW = (l, w, f) => { const v = TM.w[`${l}:${w}`]; if (v === undefined) console.warn(`TW fallback ${l}:${w}`); return v === undefined ? LF(l, f) : v; };
const cam = camera(40); cam.near = 0.05; cam.far = 3000; cam.updateProjectionMatrix();
const blink = (t, ph = 0) => (((t * 0.9 + Math.abs(ph) * 0.37 + 0.6) % 2.7) > 2.57 ? 1 : 0);
const pop = (t, t0, d = 0.22) => (t < t0 ? 0 : eback(seg(t, t0, t0 + d)));
const INK = '#1b1b2f', GOLD = '#FFD23F', PAPER = 'rgba(255,241,214,0.96)', TEALC = '#2A7F88', REDC = '#B8402E', NAVY = 'rgba(16,22,48,0.88)';
const { GW } = S.K;
// cut points
const C = { b: LT(2) - 0.12, c: LT(3) - 0.12, d: LT(4) - 0.12, e: LT(5) - 0.12, f: LT(6) - 0.12, g: LT(8) - 0.3, h: LT(9) - 0.12, h2: TW(9, 'he', 0.55) - 0.2, i: LT(10) - 0.12, k: LT(11) - 0.12, m: LT(12) - 0.12 };

// ---------- the one scene
const SC = new THREE.Scene(); SC.fog = new THREE.Fog(0xDCE8EC, 90, 900);
const dome = skyDome(SC, [[0, '#5D9BD0'], [0.3, '#9CC8E6'], [0.46, '#E0EEF2'], [0.5, '#F4F2E8'], [0.52, '#7FB0B8'], [1, '#5E9AA4']], 1400);
const LG = lights(SC, { span: 20, pos: [-40, 60, 50], sunI: 2.25, hemi: 1.3, sky: 0xEAF4FF, ground: 0xC8B890, sun: 0xFFF2DA });
LG.sun.shadow.camera.far = 400; LG.sun.shadow.camera.updateProjectionMatrix(); LG.sun.shadow.bias = -0.0012;
const SUN = V(0.5, 0.72, 0.42).normalize();
function sunAt(x, y, z, span = 20) { LG.sun.target.position.set(x, y, z); LG.sun.position.set(x + SUN.x * 160, y + SUN.y * 160, z + SUN.z * 160); const c = LG.sun.shadow.camera; if (c.right !== span) { c.left = c.bottom = -span; c.right = c.top = span; c.updateProjectionMatrix(); } }
const WD = S.world(SC);
// the torch: a warm point light at the hinge, flame sprites and sparks
const TORCH = new THREE.PointLight(0xFF9A40, 0, 3.2, 1.6); SC.add(TORCH);
const flameA = glow(0x7FB8FF, 0.16), flameB = glow(0xFF9A30, 0.34), flameC = glow(0xFFE2A0, 0.22); SC.add(flameA, flameB, flameC);
const SPARK = Array.from({ length: 26 }, () => { const s = glow(0xFFC060, 0.035); SC.add(s); return s; });
const SPRAY = Array.from({ length: 30 }, () => { const s = glow(0xEDEFF2, 0.05, { a: 0.5 }); SC.add(s); return s; });
// the tiny spray can and the torch nozzle (3D props, no letters)
const can = new THREE.Group(); SC.add(can); can.scale.setScalar(0.62); cyl(0.032, 0.032, 0.12, 0xC8372D, { p: [0, 0, 0], to: can }, 14); cyl(0.032, 0.032, 0.03, 0xE8E4DA, { p: [0, 0.07, 0], to: can }, 14); cyl(0.008, 0.008, 0.02, 0x1b1b2f, { p: [0, 0.095, 0.0], to: can }, 8); sph(0.07, 0xF6D2B0, { p: [0.0, -0.02, 0.05], to: can }, 12);
const nozzle = new THREE.Group(); SC.add(nozzle); cyl(0.018, 0.022, 0.42, 0x3E3834, { p: [0, 0, 0], r: [0, 0, Math.PI / 2], to: nozzle }, 10); cyl(0.04, 0.04, 0.12, 0xC9A048, { p: [0.24, 0, 0], r: [0, 0, Math.PI / 2], to: nozzle }, 10); sph(0.075, 0xE8D0B0, { p: [0.33, -0.02, 0], to: nozzle }, 12);
function hideFx() { TORCH.intensity = 0; [flameA, flameB, flameC, ...SPARK, ...SPRAY].forEach(s => s.visible = false); can.visible = false; nozzle.visible = false; }
const gradeC = (() => { const c = document.createElement('canvas'); c.width = 64; c.height = 64; const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 64, 64); gr.addColorStop(0, '#FFF4DE'); gr.addColorStop(0.5, '#FBF8EE'); gr.addColorStop(1, '#E6F0F4'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return c; })();
function shoot(o = {}) {
  dome.position.set(cam.position.x, 0, cam.position.z); R.render(SC, cam);
  if (o.blur) { ctx.fillStyle = '#C9D6D8'; ctx.fillRect(0, 0, W, H); ctx.filter = `blur(${o.blur}px)`; ctx.drawImage(document.getElementById('gl'), 0, 0); ctx.filter = 'none'; } else ctx.drawImage(document.getElementById('gl'), 0, 0);
  const gr = o.grade ?? 0.38; if (gr > 0) { ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = gr; ctx.drawImage(gradeC, 0, 0, W, H); ctx.restore(); }
}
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
  c.sh.visible = o.sh !== false; c.sh.position.set(x, Math.max(y, S.groundAt(z)) + 0.03, z - 0.03); c.mesh.renderOrder = o.ro ?? 5; c.mesh.scale.x = o.sx ?? 1;
}
const hideAll = () => ALL.forEach(c => { c.mesh.visible = false; c.sh.visible = false; });
function cardPt(c, px, py) { const s = c.state, h = c.h, dx = px - 256, dy = py - 610, ct = Math.cos(s.tilt), sn = Math.sin(s.tilt), qx = 256 + dx * ct - dy * sn, qy = 610 + dx * sn + dy * ct, lx = (qx - 256) / 512 * 0.8 * h * c.mesh.scale.x, ly = (640 - qy) / 640 * h, ry = c.mesh.rotation.y; return V(c.mesh.position.x + lx * Math.cos(ry), c.mesh.position.y + ly, c.mesh.position.z - lx * Math.sin(ry)); }
// the girl (five, a yellow dress, dark hair), her father (a blue shirt), the agents (Border Patrol green), onlookers, the traveler
const girl = mk({ kind: 'woman', coat: '#F2C14E', coatD: '#D9A43A', apron: '#F7DA8A', hair: '#2E2018', face: '#E9BE96', legs: '#E9BE96', boots: '#D14E5E', h: 1.22 });
const girlB = mk(Object.assign({}, girl.o, { back: true }));
const dad = mk({ kind: 'man', coat: '#6FA3D6', coatD: '#4E80B4', hair: '#231812', face: '#DDAE86', legs: '#3A4458', boots: '#E8E2D6', h: 2.0 });
const AG = (o = {}) => Object.assign({ kind: 'police', coat: '#55663F', coatD: '#3E4C2E', belt: '#2A2A22', cap: '#55663F', band: '#2E3622', hair: '#5A4632', face: '#F2CCA8', legs: '#4E5C3A', boots: '#1b1b2f', h: 2.0 }, o);
const ag1 = mk(AG()), ag2 = mk(AG({ face: '#D9A982', hair: '#2A2420', stache: true }));
const ag1B = mk(AG({ back: true }));
const SHIRT = ['#E07A5F', '#81B29A', '#F2CC8F', '#9C89B8', '#5FA8D3', '#E9C46A', '#F4A261', '#90BE6D', '#D17A9A', '#7AA6C2'];
const r0 = rnd(2013);
const FOLK = Array.from({ length: 14 }, (_, i) => { const woman = i % 3 === 1; return mk(woman ? { kind: 'woman', coat: SHIRT[i % 10], coatD: SHIRT[(i + 5) % 10], apron: SHIRT[(i + 3) % 10], hair: ['#2E2018', '#5A3A22', '#8A5A3A'][i % 3], face: ['#E9BE96', '#F2CCA8', '#D9A982'][i % 3], legs: '#3A4458', boots: '#E8E2D6', h: 1.86 + 0.06 * r0() } : { kind: 'man', coat: SHIRT[i % 10], coatD: SHIRT[(i + 7) % 10], hair: ['#231812', '#3B2A20', '#6A4A2C'][i % 3], face: ['#DDAE86', '#F2CCA8', '#C99A74'][i % 3], legs: ['#3A4E7A', '#4A4A52', '#6A5A48'][i % 3], boots: '#E8E2D6', h: 1.94 + 0.1 * r0() }); });
const KIDS = [0, 1, 2].map(i => mk({ kind: i === 1 ? 'woman' : 'child', coat: ['#E76F51', '#8AB17D', '#5FA8D3'][i], coatD: '#7A5A48', apron: '#F7DA8A', hair: '#2E2018', face: '#E2B48C', legs: '#3A4458', boots: '#E8E2D6', h: 1.15 + 0.08 * i }));
const trav = mk({ h: 1.95 });
// onlookers: Mexico side (x < 0) and USA side (x > 0), standing back from the gate
const FOLKPOS = [[-2.2, -1.6], [-3.1, -0.4], [-2.6, 1.0], [-4.0, -2.4], [-3.6, 1.9], [-4.8, 0.4], [-5.4, -1.2], [2.6, -2.2], [3.4, -1.0], [2.9, 1.3], [4.2, -2.8], [4.4, 0.6], [5.2, -1.6], [3.8, 2.4]];
function folk(t, o = {}) {
  FOLK.forEach((c, i) => { const [x, z] = FOLKPOS[i]; if (o.clip && !o.clip(x, z)) return; put(c, t, x, 0, z, { look: [x < 0 ? 0.6 : -0.6, 0.05], mouth: i % 3 ? 'smile' : 'flat', armL: o.clap && i % 2 ? 1.1 + 0.2 * Math.sin(t * 14 + i) : 0.25, armR: o.clap && i % 2 ? 1.1 + 0.2 * Math.sin(t * 14 + i + 1) : 0.3, brow: 0.2 }); });
  KIDS.forEach((c, i) => { const x = [-1.6, -2.0, 2.0][i], z = [-0.9, 0.6, -1.4][i]; if (o.clip && !o.clip(x, z)) return; put(c, t, x, 0, z, { look: [x < 0 ? 0.7 : -0.7, -0.1], mouth: 'smile' }); });
}

// ---------- screen-space labels and props
const ppm = (p) => 960 / Math.tan(cam.fov * Math.PI / 360) / Math.max(0.3, cam.position.distanceTo(p));
function ring(x, y, r, t, col = '#FFFFFF', lw = 8) { ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.setLineDash([16, 11]); ctx.lineDashOffset = -t * 40; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke(); ctx.restore(); }
function ringAt(p, rm, t, k, col = GOLD, minR = 34) { if (k <= 0) return; const q = project(p, cam), r = Math.max(minR, ppm(p) * rm) * eback(clamp(k)); ctx.save(); ctx.globalAlpha = 0.2; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(q[0], q[1], r, 0, 7); ctx.fill(); ctx.restore(); ring(q[0], q[1], r, t, INK, 13); ring(q[0], q[1], r, t, col, 8); }
function fitSize(text, size, weight, maxw = W - 100) { ctx.font = `${weight} ${size}px Inter`; while (ctx.measureText(text).width + size * 0.9 > maxw && size > 22) { size--; ctx.font = `${weight} ${size}px Inter`; } return size; }
function top(text, y, t0, t, o = {}) { const k = pop(t, t0); if (k <= 0) return; const size = fitSize(text, o.size ?? 40, o.weight ?? 800, o.maxw); label(text, o.x ?? W / 2, y, Object.assign({ bg: NAVY, fit: true }, o, { size, scale: k })); }
function plate(lines, y, t0, t, o = {}) {
  const k = pop(t, t0); if (k <= 0) return; let size = o.size ?? 34; const wt = o.weight ?? 700, mw = () => { ctx.font = `${wt} ${size}px Inter`; return Math.max(...lines.map(l => ctx.measureText(l).width)); }; let w = mw(); while (w + size * 1.3 > (o.maxw ?? W - 84) && size > 22) { size--; w = mw(); }
  const lh = size * 1.34, hh = lh * lines.length + size * 0.62; ctx.save(); ctx.globalAlpha = o.a ?? 1; ctx.translate(o.x ?? W / 2, y); ctx.rotate(o.rot ?? 0); ctx.scale(k, k);
  ctx.fillStyle = o.bg ?? PAPER; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.roundRect(-w / 2 - size * 0.65, -hh / 2, w + size * 1.3, hh, size * 0.45); ctx.fill(); ctx.stroke();
  ctx.fillStyle = o.color ?? INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = `${wt} ${size}px Inter`; lines.forEach((l, i) => ctx.fillText(l, 0, (i - (lines.length - 1) / 2) * lh + 2)); ctx.restore();
}
const o_names = { front: false };
function names(a = 1, y = 318) { const m = project(V(-0.2, 2.75, 0.0), cam), u = project(V(1.2, 0.05, -1.05), cam); if (m[2] < 1 && u[2] < 1 && o_names.front) { label('MEXICO', clamp(m[0], 160, W - 330), clamp(m[1], 300, 1250), { size: 46, bg: 'rgba(30,107,69,0.92)', a }); label('USA', clamp(u[0], 330, W - 120), clamp(u[1], 300, 1250), { size: 46, bg: 'rgba(46,63,122,0.92)', a }); return; } const q = project(V(0, 2.4, -0.2), cam), x = clamp(q[0], 380, 700); label('MEXICO', x - 22, y, { size: 44, align: 'right', bg: 'rgba(30,107,69,0.92)', a }); label('USA', x + 22, y, { size: 44, align: 'left', bg: 'rgba(46,63,122,0.92)', a }); }
function lineOnSand(k = 1) {      // the dashed border line across the gateway (x = 0), drawn in screen space from 3D points
  if (k <= 0) return; const a = project(V(0, 0.02, GW / 2 + 0.1), cam), b = project(V(0, 0.02, -GW / 2 - 0.05), cam); if (a[2] > 1 || b[2] > 1) return;
  dashed(a[0], a[1], b[0], b[1], k, { color: '#FFFFFF', w: 9, a: 0.95 });
}
function tick(c, dir, t) { const m = cardPt(c, 256 + dir * 112, 258), q = project(m, cam), u = ppm(m) * (c.h / 2), ph = Math.floor(t * 9) % 2; ctx.save(); ctx.lineCap = 'round'; [-0.55, 0, 0.55].forEach((a, i) => { const r0 = u * (0.03 + 0.012 * ph), r1 = u * (0.105 + 0.03 * ((i + ph) % 2)); ctx.beginPath(); ctx.moveTo(q[0] + dir * Math.cos(a) * r0, q[1] + Math.sin(a) * r0); ctx.lineTo(q[0] + dir * Math.cos(a) * r1, q[1] + Math.sin(a) * r1); ctx.strokeStyle = INK; ctx.lineWidth = u * 0.042; ctx.stroke(); ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = u * 0.02; ctx.stroke(); }); ctx.restore(); }
function heart(x, y, s, a = 1) { ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(s, s); ctx.beginPath(); ctx.moveTo(0, 18); ctx.bezierCurveTo(-34, -6, -18, -34, 0, -16); ctx.bezierCurveTo(18, -34, 34, -6, 0, 18); ctx.fillStyle = '#E8413A'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore(); }

// ---------- resets
function begin(t, o = {}) {
  o_names.front = false; WD.gate.latch.visible = true; hideAll(); hideFx(); WD.near(o.near ?? true); WD.nearPost.visible = o.nearPost ?? true; WD.gate.open(o.gate ?? 1.5); WD.gate.lock.visible = o.lock ?? false; WD.wave(t);
  cam.fov = o.fov ?? 40; cam.updateProjectionMatrix();
}

// =====================================================================  lines 1 to 3, FRAME 0 and two cuts closer: the gate from the side at child height.
// Left (Mexico): the girl, mid-stride over the line. Right (USA): her father kneeling at the threshold, arms out, not touching.
// An agent stands at the end of the open leaf holding it; the onlookers stay back; the fence runs away toward the sea.
const DX = 0.9;
const girlX = (t) => lerp(-0.06, 0.34, ease(seg(t, 0, C.d)));
function pair(t, o = {}) {
  const gx = girlX(t) + (o.gx ?? 0), step = Math.sin(t * 5.2);
  put(girl, t, gx, 0, 0.24, Object.assign({ walk: t * 5.2, armL: 0.9 + 0.1 * Math.sin(t * 3), armR: 1.0 + 0.1 * Math.sin(t * 3 + 1), armLen: 0.85, look: [-0.85, -0.15], mouth: o.gm ?? 'smile', brow: 0.35, tilt: 0.05, stepR: 0.15 + 0.1 * step }, o.g));
  put(dad, t, DX + (o.dx ?? 0), -0.24, -0.44, Object.assign({ kneel: true, armL: 1.35 + 0.04 * Math.sin(t * 2.2), armR: 1.25 + 0.04 * Math.sin(t * 2.2 + 1), armLen: 0.95, look: [0.85, 0.2], mouth: o.dm ?? 'o', brow: 0.65, tilt: -0.04 }, o.d), { sh: false });
}
function agentAtLeaf(t, o = {}) { const end = V(Math.sin(1.5) * (GW - 0.06), 0, -GW / 2 + Math.cos(1.5) * (GW - 0.06)); put(ag1, t, end.x + 0.35, 0, end.z - 0.55, Object.assign({ armL: 0.9, armR: 0.25, armLen: 0.9, look: [0.6, 0.1], mouth: 'smile', brow: 0.2 }, o)); }
function camA(k) { cam.fov = 50; cam.updateProjectionMatrix(); aim(cam, V(lerp(3.4, 3.15, k), 0.92, lerp(0.36, 0.28, k)), V(0, 0.74, 0.0)); }
function sA(t) {
  begin(t, { near: true }); o_names.front = true; const k = seg(t, 0, C.b); sunAt(0, 1, 0, 10);
  camA(ease(k)); cam.updateMatrixWorld();
  pair(t); agentAtLeaf(t); folk(t, { clip: (x, z) => x < -3.5 && Math.abs(z) < 0.6 });
  shoot(); lineOnSand();
  names();
  label('dramatized', W - 132, 250, { size: 30, weight: 700, bg: 'rgba(16,22,48,0.7)', a: 0.9 });
}
function sB(t) {
  begin(t, { near: true }); o_names.front = true; const k = seg(t, C.b, C.c); sunAt(0, 1, 0, 10);
  cam.fov = 40; cam.updateProjectionMatrix(); aim(cam, V(lerp(3.0, 2.8, ease(k)), 0.92, lerp(-0.02, -0.08, ease(k))), V(0.42, 0.76, -0.12), 0.003 * Math.sin(t * 1.6)); cam.updateMatrixWorld();
  pair(t, { gm: 'grin', d: { mouth: 'smile', brow: 0.5 } }); agentAtLeaf(t); folk(t, { clip: (x, z) => x < -3.5 && Math.abs(z) < 0.6 });
  shoot(); lineOnSand();
  names(1, 318);
  plate(['the gate: open for minutes'], 1345, TW(2, 'close', 0.6) - 0.2, t, { size: 38, bg: '#FFF1D6' });
}
function sC(t) {
  begin(t, { near: true }); o_names.front = true; const k = seg(t, C.c, C.d); sunAt(0, 1, 0, 8);
  cam.fov = 36; cam.updateProjectionMatrix(); cam.fov = 40; cam.updateProjectionMatrix(); aim(cam, V(lerp(2.95, 2.75, ease(k)), 0.95, lerp(-0.1, -0.12, ease(k))), V(0.5, 0.8, -0.1), 0.003 * Math.sin(t * 1.9)); cam.updateMatrixWorld();
  pair(t, { gm: 'smile', d: { mouth: 'smile', brow: 0.7 } }); agentAtLeaf(t);
  shoot(); lineOnSand();
  names(1, 318);
  { const g = project(cardPt(girl, 256, 60), cam), d = project(cardPt(dad, 256, 40), cam); top('5, born in Tijuana', clamp(g[1] - 130, 420, 1200), TW(3, 'five', 0.2) - 0.1, t, { size: 38, x: clamp(g[0] - 60, 220, W - 220), bg: 'rgba(30,107,69,0.94)' });
    top('lives in San Diego', clamp(d[1] - 190, 420, 1200), TW(3, 'he', 0.5) - 0.05, t, { size: 38, x: clamp(d[0] + 40, 230, W - 200), bg: 'rgba(46,63,122,0.94)' });
    top("can't travel to Mexico", clamp(d[1] - 120, 490, 1270), TW(3, 'mexico', 0.9) - 0.5, t, { size: 34, x: clamp(d[0] + 40, 230, W - 200), bg: 'rgba(46,63,122,0.94)' }); }
}

// =====================================================================  line 4: EARLIER THAT DAY. The gate shut; from the US side, close: the dense mesh fills the frame,
// her face behind it; her small fingers come through two holes and his hand (from the lower right) holds them.
function meshOverlay(a = 1, ox = 0, oy = 0, cell = 30) {      // a near, slightly out-of-focus layer of mesh over the whole frame
  ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(44,40,38,0.82)';
  for (let x = -cell + (ox % cell); x < W + cell; x += cell) ctx.fillRect(x, 0, cell * 0.38, H);
  for (let y = -cell + (oy % (cell * 1.6)); y < H + cell; y += cell * 1.6) ctx.fillRect(0, y, W, cell * 0.42);
  ctx.restore();
}
function sD(t) {
  begin(t, { near: true, gate: 0, lock: true, fov: 34 }); const k = seg(t, C.d, C.e); sunAt(0, 1, 0, 8);
  aim(cam, V(lerp(1.25, 1.1, ease(k)), 0.86, lerp(0.16, 0.12, ease(k))), V(-0.34, 0.76, 0.1)); cam.updateMatrixWorld();
  put(girl, t, -0.34, 0, 0.12, { look: [0.6, -0.1], mouth: 'smile', brow: 0.5, armL: 0.25, armR: 1.1, armLen: 0.8 });
  folk(t, { clip: (x, z) => x < 0 });
  shoot({ grade: 0.3 });
  meshOverlay(0.93, 0, 10, 52);
  // her fingers through two holes and his hand around them
  const tf = TW(4, 'fingers', 0.5), kf = ease(seg(t, tf - 0.4, tf + 0.25)), kh = ease(seg(t, tf + 0.1, tf + 0.7));
  const fx = 548, fy = 1310;
  if (kf > 0) { ctx.save(); ctx.lineJoin = 'round'; [[-16, 0], [18, 6]].forEach(([dx, dy]) => { ctx.fillStyle = '#E9BE96'; ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.beginPath(); ctx.roundRect(fx + dx * 2.6 - 24, fy + dy - 8, 50, 40 + 110 * kf, 25); ctx.fill(); ctx.stroke(); }); ctx.restore(); }
  if (kh > 0) { ctx.save(); ctx.translate(lerp(W + 260, fx + 150, kh), lerp(H + 200, fy + 230, kh)); ctx.rotate(-0.6); ctx.scale(1.15, 1.15); ctx.fillStyle = '#6FA3D6'; ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.beginPath(); ctx.roundRect(40, -70, 520, 150, 60); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#DDAE86'; ctx.beginPath(); ctx.ellipse(0, 0, 112, 84, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.ellipse(-92, -20, 46, 26, -0.4, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore(); }
  plate(['earlier that day: their first meeting', '(PRI The World, 2013)'], 1700, C.d + 0.25, t, { size: 34 });
}

// =====================================================================  line 5, FIRST WIDE VIEW: the fence from above, from the bluff into the Pacific; the little gate ringed, rusted shut
function sE(t) {
  begin(t, { gate: 0, lock: true, fov: 46 }); const k = ease(seg(t, C.e, C.f)); sunAt(0, 0, -6, 40);
  aim(cam, vlerp(V(16, 13, 21), V(12.5, 10.5, 17), k), vlerp(V(-2, -1, -12), V(-1.5, -0.5, -10), k)); cam.updateMatrixWorld();
  folk(t); put(girl, t, -1.0, 0, 0.4, { look: [0.7, 0], mouth: 'smile' }); put(dad, t, 1.1, 0, 0.3, { look: [-0.7, 0], mouth: 'flat' }); put(ag1, t, 1.5, 0, -1.2, {}); put(ag2, t, 1.9, 0, -0.6, {});
  shoot();
  ringAt(V(0, 1.2, 0), 1.3, t, seg(t, TW(5, 'gate', 0.2) - 0.1, TW(5, 'gate', 0.2) + 0.25));
  { const g = project(V(0, 2.6, 0), cam); top('a maintenance gate', clamp(g[1] - 110, 380, 1200), TW(5, 'maintenance', 0.3) - 0.3, t, { size: 38, x: clamp(g[0], 220, W - 220), bg: TEALC }); }
  { const q = project(V(-14, 4, -14), cam); top('MEXICO', clamp(q[1], 360, 1300), C.e + 0.2, t, { size: 40, x: clamp(q[0], 140, W - 140), bg: 'rgba(30,107,69,0.92)' }); const u = project(V(12, 4, -4), cam); top('USA', clamp(u[1], 360, 1300), C.e + 0.2, t, { size: 40, x: clamp(u[0], 140, W - 140), bg: 'rgba(46,63,122,0.92)' }); }
  { const s = project(V(0, 0, -40), cam); top('the Pacific', clamp(s[1] - 40, 300, 1200), C.e + 0.5, t, { size: 32, x: clamp(s[0] - 80, 160, W - 160), bg: 'rgba(16,22,48,0.7)' }); }
  plate(['built for maintenance, never opened, rusted shut', '(KPBS, 29 Apr 2013)'], 1345, TW(5, 'rusted', 0.4) - 0.3, t, { size: 34 });
}

// =====================================================================  THE HERO, lines 6 and 7, ONE continuous camera move (THE TORCH AND THE GAP).
// Macro on the upper rusted hinge: the tiny can sprays, nothing moves; the blowtorch flame lights the rust (sparks, warm light);
// the hinge gives, the leaf swings into the USA, the camera pulls back through the opening and rises until the steel fence towers over
// the girl on the Mexico side and her father on the US side; he hesitates at the line; she walks through; the camera settles at child height.
const tSpray = TW(6, 'sprays', 0.15) - 0.1, tTorch = TW(6, 'agents', 0.55) - 0.1, tOpen = TW(6, 'blowtorch', 0.9) + 0.45, tPull = tOpen - 0.2, tHes = TW(7, 'hesitates', 0.5), tWalk = TW(7, 'she', 0.7);
const HINGE = V(0.04, 1.85, -GW / 2 - 0.02);
function heroCam(t) {
  const p0 = V(1.35, 2.02, -0.2), l0 = HINGE.clone().add(V(0.08, -0.04, 0.1));                                 // macro, US side, close on the hinge
  const p1 = V(6.2, 0.7, 1.6), l1 = V(0, 2.7, -0.1);                                  // pulled back and low: the fence towers over them
  const p2 = V(3.4, 0.92, 0.3), l2 = V(0, 0.74, 0.0);                              // settled at child height for the walk-through
  const a = ease(seg(t, tPull, tPull + 2.6)), b = ease(seg(t, tHes - 0.6, tWalk + 0.6));
  const drift = V(0.03 * Math.sin(t * 1.3), 0.02 * Math.sin(t * 1.7), 0);
  let p = vlerp(p0, p1, a), l = vlerp(l0, l1, a); if (b > 0) { p = vlerp(p, p2, b); l = vlerp(l, l2, b); }
  aim(cam, p.add(drift), l);
}
function sF(t) {
  const ang = 1.5 * eout(seg(t, tOpen, tOpen + 1.6)) + (t > tOpen ? 0.02 * Math.sin((t - tOpen) * 9) * (1 - seg(t, tOpen, tOpen + 1.2)) : 0.006 * Math.sin(t * 40) * seg(t, tTorch + 0.8, tOpen));
  begin(t, { near: true, gate: ang, lock: false, fov: lerp(30, 50, ease(seg(t, tPull, tPull + 2.6))) - 4 * ease(seg(t, tHes - 0.6, tWalk + 0.6)) }); sunAt(0, 1, 0, 10);
  heroCam(t); cam.updateMatrixWorld();
  // the spray: a tiny can in a hand, a mist of droplets onto the hinge
  if (t > tSpray - 0.4 && t < tTorch + 0.2) {
    can.visible = true; const cp = V(0.22, 1.93, -0.52); can.position.copy(cp); can.lookAt(HINGE); can.rotateX(Math.PI / 2);
    if (t > tSpray && t < tTorch - 0.3) SPRAY.forEach((s, i) => { const ph = ((t * 3.2 + i / SPRAY.length) % 1); s.visible = true; s.position.copy(vlerp(cp.clone().add(V(-0.02, 0.06, -0.05)), HINGE.clone().add(V(0.04 * Math.sin(i * 7), 0.06 * Math.cos(i * 5), 0)), ph)); s.material.opacity = 0.55 * (1 - ph); s.scale.setScalar(0.02 + 0.05 * ph); });
  }
  // the torch: the nozzle from the right, the flame, the glow on the rust, sparks
  const fl = seg(t, tTorch, tTorch + 0.25) * (1 - seg(t, tOpen - 0.1, tOpen + 0.3));
  if (fl > 0) {
    nozzle.visible = true; nozzle.position.set(0.34, 1.8, -0.78); nozzle.lookAt(HINGE); nozzle.rotateY(Math.PI / 2);
    const tip = vlerp(V(0.34, 1.8, -0.78), HINGE, 0.62), fk = 0.85 + 0.15 * Math.sin(t * 47) * Math.sin(t * 13);
    [[flameA, 0.035, 0.0], [flameB, 0.085, 0.06], [flameC, 0.055, 0.03]].forEach(([s, sz, off]) => { s.visible = true; s.position.copy(vlerp(tip, HINGE, 0.3 + off)); s.scale.setScalar(sz * fk * fl); });
    TORCH.position.copy(HINGE.clone().add(V(0.1, 0, 0.05))); TORCH.intensity = 1.1 * fl * fk;
    SPARK.forEach((s, i) => { const ph = ((t * 1.7 + i * 0.137) % 1), dir = V(0.4 + 0.6 * Math.sin(i * 3.1), -0.3 - 0.9 * ph, 0.5 * Math.cos(i * 2.3)); s.visible = true; s.position.copy(HINGE.clone().add(dir.multiplyScalar(0.35 * ph))); s.scale.setScalar(0.03 * (1 - ph) * fl + 0.004); });
  }
  // people: the agent with the torch, the architect, then the father and the girl
  if (t > tPull - 0.3) {
    folk(t, { clip: (x, z) => x < -1.2 && Math.abs(z) < 0.6 });
    const hes = seg(t, tHes - 0.3, tHes + 0.2), walk = ease(seg(t, tWalk, LE(7) + 0.3));
    put(dad, t, lerp(2.2, 0.9, ease(seg(t, LT(7), tHes))), 0, lerp(-1.2, -0.5, ease(seg(t, LT(7), tHes))), { look: [0.9, 0.05], mouth: hes > 0.5 ? 'worry' : 'flat', brow: 0.6, armL: lerp(0.3, 0.7, hes), armR: lerp(0.3, 0.55, hes), walk: t < tHes ? t * 5 : 0 });
    put(girl, t, lerp(-0.7, -0.06, walk), 0, 0.22, { walk: walk > 0 && walk < 1 ? t * 6 : 0, look: [-0.85, -0.2], mouth: walk > 0 ? 'grin' : 'smile', brow: 0.4, armL: 0.5 + 0.4 * walk, armR: 0.5 + 0.5 * walk });
    put(ag1, t, 1.45, 0, -1.2, { look: [0.6, 0.1], armL: 0.9, armR: 0.3, mouth: 'smile' }); put(ag2, t, 1.0, 0, 1.15, { look: [0.6, 0.1], armR: 0.4 });
  }
  shoot({ grade: 0.3 });
  if (t > tPull + 1.2) lineOnSand(seg(t, tPull + 1.2, tPull + 1.8));
  if (t > tPull + 1.6) { o_names.front = true; names(clamp(seg(t, tPull + 1.6, tPull + 2.0)), 318); }
  if (t < tPull + 0.4) { top('a tiny can', 420, TW(6, 'tiny', 0.4) - 0.1, t, { size: 40, bg: TEALC }); top('a blowtorch', 520, TW(6, 'blowtorch', 0.5) - 0.2, t, { size: 40, bg: REDC }); }
  if (t > tHes - 0.2 && t < tWalk + 0.4) tick(dad, -1, t);
  if (t < tPull + 0.4) plate(['(KPBS, 29 Apr 2013)'], 1345, tSpray + 0.3, t, { size: 32 });
}

// =====================================================================  line 8, ChatGPT's never-seen shot: from the Mexico side behind the dense mesh, his face broken up by the steel;
// the camera tracks sideways into the open gateway until his whole face is clear as he lifts her.
function sG(t) {
  begin(t, { near: false, nearPost: false, gate: 1.5, fov: 34 }); const k = ease(seg(t, C.g + 0.1, C.h - 0.4)); sunAt(0, 1, 0, 8);
  aim(cam, V(-1.75, 1.32, lerp(0.6, 0.0, k)), V(0.55, 1.22, lerp(0.25, 0.0, k))); cam.updateMatrixWorld();
  const lift = ease(seg(t, C.g, C.g + 0.7));
  put(dad, t, 0.55, 0, 0.05, { look: [-0.4, -0.2], mouth: t > LT(8) && t < LE(8) && Math.sin(t * 15) > -0.3 ? 'o' : 'smile', brow: 0.7, armL: 1.0, armR: 1.05, armLen: 0.8, tilt: 0.04 });
  put(girlB, t, 0.42, lerp(0.3, 0.72, lift), -0.46, { armL: 1.6, armR: 1.6, armLen: 0.8 }, { sh: false, ro: 6 });
  put(ag1, t, 1.4, 0, -1.25, { look: [-0.6, 0.1], mouth: 'smile' });
  shoot();
  { const edge = lerp(W + 140, -260, k); if (edge > -200) { ctx.save(); ctx.beginPath(); ctx.rect(0, 0, Math.max(0, edge), H); ctx.clip(); ctx.filter = 'blur(1.5px)'; meshOverlay(0.97, 0, 0, 46); ctx.filter = 'none'; ctx.restore(); ctx.fillStyle = '#3E3834'; ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.beginPath(); ctx.rect(edge, -10, 110, H + 20); ctx.fill(); ctx.stroke(); } }
  if (t > LT(8) - 0.1) { const q = project(cardPt(dad, 256, 330), cam); heart(clamp(q[0], 120, W - 120), clamp(q[1] - 10, 300, H - 300), 2.2 + 0.25 * Math.sin(t * 9), clamp(seg(t, TW(8, 'heart', 0.6) - 0.1, TW(8, 'heart', 0.6) + 0.2)) * (1 - seg(t, C.h - 0.4, C.h))); }
  plate(["his words, as reported", '(PRI The World, 6 May 2013)'], 1345, LT(8) - 0.1, t, { size: 34 });
}

// =====================================================================  line 9a: about two minutes later, two agents swing the leaf shut and lock it; the father on the US side, the girl back on the Mexico side
function sH(t) {
  begin(t, { near: true, gate: 1.5 * (1 - ease(seg(t, C.h + 0.2, TW(9, 'locked', 0.3) - 0.05))), lock: t > TW(9, 'locked', 0.3), fov: 40 }); const k = ease(seg(t, C.h, C.h2)); sunAt(0, 1, 0, 10);
  aim(cam, vlerp(V(3.6, 1.25, 0.35), V(3.35, 1.2, 0.3), k), V(0, 1.0, 0.0)); cam.updateMatrixWorld();
  const sh = 1.5 * (1 - ease(seg(t, C.h + 0.2, TW(9, 'locked', 0.3) - 0.05))), end = V(Math.sin(sh) * (GW - 0.06), 0, -GW / 2 + Math.cos(sh) * (GW - 0.06));
  put(ag1, t, end.x + 0.3, 0, end.z + 0.15, { look: [-0.7, 0], armL: 0.9, armR: 0.3, mouth: 'flat' }); put(ag2, t, 0.5, 0, -1.0, { look: [-0.6, -0.1], armL: 0.8, armR: 0.3, mouth: 'flat' });
  put(dad, t, 1.45, 0, -1.35, { look: [0.8, 0], mouth: 'worry', brow: 0.7 }); put(girl, t, -0.55, 0, 0.05, { look: [0.2, 0], mouth: 'worry', brow: 0.6 });
  folk(t, { clip: (x, z) => z < -0.3 });
  shoot();
  names(1, 318);
  top('about 2 minutes later', 430, C.h + 0.15, t, { size: 40, bg: REDC });
  plate(['(PRI The World: about two minutes; KPBS: a few minutes)'], 1345, TW(9, 'locked', 0.3), t, { size: 30 });
}
// line 9b: the father crouched at the mesh on the US side, her face on the other side: the fence edge-on between them
function sH2(t) {
  begin(t, { near: false, nearPost: false, gate: 0, lock: false, fov: 34 }); WD.gate.latch.visible = false; const k = ease(seg(t, C.h2, C.i)); sunAt(0, 1, 0, 8);
  const tg = V(0.0, 0.9, 0.0); aim(cam, camR(lerp(2.6, 2.35, k), tg, 0.0, 0.03), tg); cam.updateMatrixWorld();
  put(dad, t, 0.36, -0.24, 0.05, { kneel: true, look: [-0.9, 0.05], mouth: 'flat', brow: 0.7, armL: 1.25, armR: 0.3, armLen: 0.7, tilt: -0.1 }, { sh: false });
  put(girl, t, -0.3, 0, 0.05, { look: [0.9, 0.05], mouth: 'flat', brow: 0.6, armL: 0.3, armR: 1.2, armLen: 0.7, tilt: 0.08 });
  shoot();
  names(1, 318);
  plate(['he stayed long after it closed', '(San Diego Reader, 29 Apr 2013)'], 1345, TW(9, 'crouched', 0.3) - 0.1, t, { size: 34 });
}

// =====================================================================  line 10: the years after. The gate from above; small groups meet in the doorway and part
function sI(t) {
  begin(t, { near: true, gate: 0, fov: 44 }); const k = ease(seg(t, C.i, C.k)); sunAt(0, 0, 0, 14);
  aim(cam, vlerp(V(5.5, 8.5, 6.5), V(4.6, 7.6, 5.4), k), V(0, 0.4, -0.2)); cam.updateMatrixWorld();
  const n = 4, per = (C.k - C.i) / n, i = Math.min(n - 1, Math.floor((t - C.i) / per)), ph = (t - C.i - i * per) / per;
  WD.gate.open(1.5 * Math.sin(Math.PI * clamp(ph * 1.2)));
  const pairs = [[3, 9], [1, 11], [5, 8], [2, 10]]; const [a, b] = pairs[i]; const meet = Math.sin(Math.PI * clamp(ph * 1.2));
  put(FOLK[a], t, lerp(-1.6, -0.25, meet), 0, -0.1, { look: [0.8, 0], mouth: 'smile', armL: 1.1 * meet, armR: 1.1 * meet });
  put(FOLK[b], t, lerp(1.6, 0.3, meet), 0, 0.1, { look: [-0.8, 0], mouth: 'smile', armL: 1.1 * meet, armR: 1.1 * meet });
  put(ag1, t, 1.4, 0, -1.3, {}); put(ag2, t, 1.6, 0, 1.0, {});
  shoot();
  ringAt(V(0, 1.0, 0), 1.1, t, seg(t, C.i, C.i + 0.3));
  top('later openings, a few minutes each', 400, C.i + 0.15, t, { size: 38, bg: TEALC });
  plate(['six openings from 2013 to 2017', '(AFP, Jan 2018; VOA, May 2016)'], 1345, C.i + 0.3, t, { size: 34 });
}

// =====================================================================  line 11: the gate shut, close; a stamp comes down: MAINTENANCE PURPOSES ONLY
function stampMark(t, t0) {
  const k = seg(t, t0, t0 + 0.18); if (k <= 0) return; const sc = lerp(1.6, 1.0, eout(k)), a = clamp(k * 2);
  ctx.save(); ctx.translate(W / 2, 760); ctx.rotate(-0.12); ctx.scale(sc, sc); ctx.globalAlpha = 0.92 * a;
  ctx.fillStyle = '#FFF4DC'; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.rect(-450, -150, 900, 300); ctx.fill(); ctx.stroke(); ctx.strokeStyle = '#C8372D'; ctx.lineWidth = 12; ctx.beginPath(); ctx.roundRect(-400, -110, 800, 220, 26); ctx.stroke(); ctx.lineWidth = 6; ctx.beginPath(); ctx.roundRect(-380, -92, 760, 184, 18); ctx.stroke();
  ctx.fillStyle = '#C8372D'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '900 64px Inter'; ctx.fillText('MAINTENANCE', 0, -32); ctx.font = '900 56px Inter'; ctx.fillText('PURPOSES ONLY', 0, 40); ctx.restore();
}
function sJ(t) {
  begin(t, { near: true, gate: 0, lock: true, fov: 34 }); const k = ease(seg(t, C.k, C.m)); sunAt(0, 1, 0, 8);
  aim(cam, vlerp(V(1.9, 1.35, 1.9), V(1.55, 1.25, 1.45), k), V(0, 1.05, -0.05)); cam.updateMatrixWorld();
  put(ag1, t, 1.3, 0, -1.4, { look: [-0.5, 0], mouth: 'flat' });
  shoot();
  stampMark(t, TW(11, 'maintenance', 0.4) - 0.15);
  plate(['the Border Patrol, January 2018', '(AFP, Jan 2018)'], 1345, TW(11, 'border', 0.2), t, { size: 34 });
}

// =====================================================================  line 12, the last shot: the frame-0 camera at the same gate that day, shut. The father crouched at the mesh,
// the girl on the other side; the traveler a step back on the US side. The postcard over the last words.
function sK(t) {
  begin(t, { near: true, gate: 0, lock: true }); const k = seg(t, C.m, TM.dur); sunAt(0, 1, 0, 10);
  cam.fov = 50; cam.updateProjectionMatrix(); aim(cam, V(lerp(3.15, 3.4, ease(k)), 0.92, lerp(0.28, 0.36, ease(k))), V(0, 1.62, 0.0)); cam.updateMatrixWorld();
  put(dad, t, 0.42, -0.24, -0.22, { kneel: true, look: [-0.2, 0.05], mouth: 'flat', brow: 0.7, armL: 0.3, armR: 1.25, armLen: 0.7, tilt: 0.06 }, { sh: false });
  put(girl, t, -0.3, 0, 0.36, { look: [0.2, 0.05], mouth: 'flat', brow: 0.6, armL: 0.3, armR: 1.2, armLen: 0.7 });
  put(trav, t, 0.45, 0, 0.85, { look: [-0.7, -0.05], mouth: 'flat', brow: 0.35, armL: 0.25, armR: 0.25 });
  folk(t, { clip: (x, z) => x < -1.2 && Math.abs(z) < 0.5 });
  shoot(); lineOnSand();
  names(1);
  top('the same gate, that day', 1790, C.m + 0.3, t, { size: 38, bg: TEALC });
  postcard(t, TW(12, 'repairing', 0.3) - 0.45, 'FRIENDSHIP PARK', 'Gate: built for maintenance');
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
  // stamp: a small open gate in a tall fence on teal, the sea below
  g.save(); g.translate(cw / 2 - 118, -ch / 2 + 122); g.rotate(0.07); g.fillStyle = '#FFC83D'; g.fillRect(-66, -80, 132, 160);
  g.strokeStyle = '#1b1b2f'; g.lineWidth = 4; g.strokeRect(-54, -68, 108, 136); g.fillStyle = '#2A7F88'; g.fillRect(-52, -66, 104, 132); g.fillStyle = '#1F5F66'; g.fillRect(-52, 40, 104, 26);
  g.fillStyle = '#3E3834'; g.fillRect(-6, -56, 12, 96); g.fillStyle = '#FFF1D6'; g.fillRect(-4, 2, 8, 38); g.strokeStyle = '#FFF1D6'; g.lineWidth = 4; g.beginPath(); g.moveTo(4, 2); g.lineTo(26, 12); g.lineTo(26, 46); g.lineTo(4, 40); g.stroke();
  g.restore();
  g.save(); g.translate(cw / 2 - 240, -ch / 2 + 200); g.rotate(-0.18); g.strokeStyle = 'rgba(40,60,120,0.6)'; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, 58, 0, 7); g.stroke(); g.beginPath(); g.arc(0, 0, 44, 0, 7); g.stroke();
  g.fillStyle = 'rgba(40,60,120,0.78)'; g.font = '900 15px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('SAN DIEGO', 0, -13); g.font = '900 28px Inter'; g.fillText('2013', 0, 15); g.restore();
  g.textAlign = 'left'; g.textBaseline = 'alphabetic'; const x0 = -cw / 2 + 62, maxw = cw - 62 - 300;
  g.fillStyle = '#E8413A'; g.font = 'italic 700 58px "Crimson Text", Georgia, serif'; g.fillText('Greetings from', x0 + 2, -ch / 2 + 118);
  let fs = 104; g.font = `900 ${fs}px Inter`; while (g.measureText(place).width > maxw - 30 && fs > 52) { fs -= 2; g.font = `900 ${fs}px Inter`; }
  g.fillStyle = '#1b1b2f'; g.fillText(place, x0, -ch / 2 + 140 + fs * 0.86);
  let f2 = 56; g.font = `800 ${f2}px Inter`; while (g.measureText(line2).width > cw - 124 && f2 > 34) { f2 -= 2; g.font = `800 ${f2}px Inter`; }
  g.fillText(line2, x0 + 2, -ch / 2 + 330);
  g.fillStyle = '#2A7F88'; g.font = '800 34px Inter'; g.fillText('San Diego-Tijuana, 28 Apr 2013', x0 + 2, -ch / 2 + 386);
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
  const A = 'Friendship Park · San Diego-Tijuana · 28 Apr 2013', era = t < C.d ? A : t < C.e ? 'earlier that day' : t < C.i ? A : t < C.m ? 'the years after · 2013 to 2018' : 'that day, after it closed';
  const tp = TW(12, 'repairing', 0.3) - 0.45, a = 1 - seg(t, tp - 0.35, tp - 0.15); if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; let fs = 38; ctx.font = `800 ${fs}px Inter`; while (ctx.measureText(era).width + 122 > W - 80 && fs > 28) { fs--; ctx.font = `800 ${fs}px Inter`; } const w = ctx.measureText(era).width + 122;
  ctx.fillStyle = 'rgba(16,22,48,0.82)'; ctx.beginPath(); ctx.roundRect(48, 128, w, 76, 38); ctx.fill(); ctx.fillStyle = '#E8413A'; ctx.beginPath(); ctx.arc(92, 160, 17, 0, 7); ctx.fill(); ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(92, 177); ctx.lineTo(92, 192); ctx.stroke();
  ctx.fillStyle = '#FFFFFF'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillText(era, 126, 168); ctx.restore();
  if (t >= C.b && t < C.m) label('dramatized', 150, 242, { size: 28, weight: 700, bg: 'rgba(16,22,48,0.7)', a: 0.9 * a });
}
const SHOTS = [[0, sA], [C.b, sB], [C.c, sC], [C.d, sD], [C.e, sE], [C.f, sF], [C.g, sG], [C.h, sH], [C.h2, sH2], [C.i, sI], [C.k, sJ], [C.m, sK]];
const CUTS = SHOTS.slice(1).map(s => s[0]);
export function frame(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none'; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  let fn = sA; for (const [t0, f] of SHOTS) if (t >= t0) fn = f;
  fn(t);
  chip(t);
  let fl = 0; for (const c of CUTS) if (t >= c && t < c + 0.1) fl = Math.max(fl, (1 - (t - c) / 0.1) * 0.22);
  finish(t, { flash: fl });
}
window.frame = frame; window.DUR = TM.dur; window.CUT = C; window.ready = true;
