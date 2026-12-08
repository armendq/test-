// Odd Postcards episode 13: the keeper's daughter. Lime Rock Light, Newport, Rhode Island, Monday 29 March 1869.
// Timeline and shots. window.frame(t) paints one frame onto #out.
// Every shot is keyed to LINE starts LT(i) / LE(i) / LF(i, fraction). Single words in use (TW falls back to a fraction of the line if a reworded line drops the word):
//   1:stockings (the label on her feet)  2:swamped (a wave lifts the hull)  3:sick (back to her face)  3:calls (she calls)  3:brother (cut to him)  3:goes (he grips the gunwale)
//   4:drag (the first soldier)  4:lighthouse (the turn)  5:hard (cut to the kitchen)  5:revive (his eyes open)  6:watch (the lid opens)  6:town (cut to the quay)
//   7:keepers (the tag)  7:not (it swings away)  8:mother (her mother at work)  8:title (the tag to her father)  8:father (the stroke label)  8:then (the tag to her mother)
//   9:government (the letter)  9:names, 9:keeper (the tag pins)  10:gave (the postcard)
// A fallback in use is logged to the console ("TW fallback"): with the real timing files none is.
// GEOGRAPHY (sets.js): cameras look roughly toward -z; Lime Rock and the lamp are on the LEFT, Fort Adams far RIGHT, the town far behind.
import { THREE, W, H, ctx, R, clamp, lerp, seg, ease, eout, ein, eback, V, vlerp, rnd, toon, flat, mesh, box, cyl, sph, lights, skyDome, glow, Toon, project, label, setCaptions, finish, paint, camera, aim } from './core.js';
import * as S from './sets.js';

const TM = await (await fetch('./timing.json')).json();
setCaptions(await (await fetch('./captions.json')).json());
const LAST = TM.lines[TM.lines.length - 1].t1;
const LT = (i) => TM.lines[i - 1].t0, LE = (i) => TM.lines[i - 1].t1, LF = (i, f) => lerp(LT(i), LE(i), f);
const TW = (l, w, f) => { const v = TM.w[`${l}:${w}`]; if (v === undefined) console.warn(`TW fallback ${l}:${w}`); return v === undefined ? LF(l, f) : v; };
const cam = camera(46); cam.near = 0.05; cam.far = 6000; cam.updateProjectionMatrix();
const blink = (t, ph = 0) => (((t * 0.9 + Math.abs(ph) * 0.37 + 0.6) % 2.7) > 2.57 ? 1 : 0);
const pop = (t, t0, d = 0.22) => (t < t0 ? 0 : eback(seg(t, t0, t0 + d)));
const INK = '#1b1b2f', GOLD = '#FFD23F', PAPER = 'rgba(255,241,214,0.96)', TEALC = '#2A7F88', REDC = '#B8402E', NAVY = 'rgba(16,22,48,0.88)';
const C = { b: LT(2) - 0.12, c: LT(3) - 0.12, c2: TW(3, 'sick', 0.27) - 0.15, c3: TW(3, 'brother', 0.68) - 0.15, d: LT(4) - 0.12, d2: Math.max(LT(5) + 0.9, TW(5, 'hard', 0.45) - 0.35),
  f: LT(6) - 0.12, f2: TW(6, 'town', 0.6) - 0.25, g: LT(7) - 0.12, h: LT(8) - 0.12, i: LT(9) - 0.12, j: LT(10) - 0.12 };
const TPC = TW(10, 'gave', 0.74) - 0.3;          // the postcard stamps in

// =====================================================================  THE HARBOUR
const WD = new THREE.Scene(); WD.fog = new THREE.Fog(0xC4CCCA, 300, 2600);
const MODE = {
  gale: { stops: [[0, '#56656F'], [0.3, '#8593A0'], [0.46, '#D3D8D2'], [0.5, '#F4EAD4'], [0.503, '#3E7C86'], [1, '#3E7C86']], hemi: [0xEEF2F2, 0x56686C, 1.45], sun: [0xFFF1D8, 2.3], fog: [0xC9D0CC, 260, 2400], sea: [0x3E8F99, 0xE9F4F2, 0x22616C], grade: ['#F2F4F6', '#E2ECEF'] },
  dusk: { stops: [[0, '#34506E'], [0.28, '#7586A6'], [0.43, '#E6A47C'], [0.5, '#FFD6A2'], [0.503, '#3C6E7A'], [1, '#3C6E7A']], hemi: [0xFFDCC0, 0x3E4C58, 1.3], sun: [0xFFBE8C, 1.6], fog: [0xE6BE9E, 320, 2600], sea: [0x447A86, 0xFFE2C0, 0x26505C], grade: ['#FFE8D0', '#F0E4F0'] },
  eve: { stops: [[0, '#1C2A48'], [0.3, '#3A4A72'], [0.44, '#B8788A'], [0.5, '#F0A070'], [0.503, '#2E5664'], [1, '#2E5664']], hemi: [0xC8C0DC, 0x2A3440, 1.12], sun: [0xFF9A70, 1.1], fog: [0x8A7C90, 300, 2400], sea: [0x2E5E6C, 0xF0C8A0, 0x1A3A48], grade: ['#F2DCE4', '#CCD4EA'] },
  calm: { stops: [[0, '#5E95B4'], [0.34, '#AACCDC'], [0.48, '#EEF0E8'], [0.5, '#F6F2E6'], [0.503, '#4C98A2'], [1, '#4C98A2']], hemi: [0xF6F6F4, 0x5E6E72, 1.4], sun: [0xFFF6E6, 2.0], fog: [0xDDE6E8, 320, 3000], sea: [0x4E9CA6, 0xE6F4F2, 0x2E6E78], grade: ['#FFFFFF', '#EEF4F8'] },
};
const DOME = {}; Object.keys(MODE).forEach((k, i) => { DOME[k] = skyDome(WD, MODE[k].stops, 3000 + i * 4); });
const WL = lights(WD, { span: 18 }); WL.sun.shadow.camera.far = 500; WL.sun.shadow.camera.updateProjectionMatrix();
const sea = S.makeSea(WD), sky = S.makeSky(WD), spray = S.makeSpray(WD, 110);
const LH = S.lighthouse(WD), FT = S.fort(WD), TN = S.town(WD);
const rb = S.skiff(); WD.add(rb); const oars = [S.oar(), S.oar()]; oars.forEach(o => WD.add(o));
const hookP = S.boatHook(); WD.add(hookP); const pail = S.bucket(); WD.add(pail);
const sb = S.skiff({ L: 4.0, B: 1.22, paint: 0x56626A, stripe: 0x2E3436, bottom: 0x3A2E28, wood: 0x6B5A48, rail: 0x2E2620, boards: 0x5A4A38, thwart: 0x7A6A52 }); WD.add(sb);
let MK = 'gale';
function mode(name, cx = 0, cz = 0, dir = [-0.35, 0.55, -0.75]) {
  MK = name; const m = MODE[name]; Object.entries(DOME).forEach(([k, d]) => { d.visible = k === name; });
  WL.hemi.color.set(m.hemi[0]); WL.hemi.groundColor.set(m.hemi[1]); WL.hemi.intensity = m.hemi[2]; WL.sun.color.set(m.sun[0]); WL.sun.intensity = m.sun[1];
  const d = V(...dir).normalize(); WL.sun.target.position.set(cx, 0, cz); WL.sun.position.set(cx + d.x * 120, d.y * 120, cz + d.z * 120);
  WD.fog.color.set(m.fog[0]); WD.fog.near = m.fog[1]; WD.fog.far = m.fog[2];
  const lit = name === 'dusk' || name === 'eve' ? 1 : 0; LH.wins.forEach((w, i) => { w.material.opacity = i < 2 ? 0 : 0.55 * lit; w.scale.setScalar(1.3); });      // the first two front windows sit behind the tower
}
function lamp(k, halo = 0) { LH.lamp.material.opacity = k; LH.halo.material.opacity = halo; LH.lampCore.material.color.set(k > 0.2 ? 0xFFF2C8 : 0xD8D4C8); }
const seaSet = (t, cx, cz, size, capA = 0.55, pw = 1.6) => { const s = MODE[MK].sea; sea.set(t, cx, cz, size * (pw > 1 ? 1.8 : 1), s[0], s[1], s[2], capA, { pw, holes: [{ b: rb }] }); };
function shadowAt(x, z, span) { const c = WL.sun.shadow.camera; WL.sun.target.position.set(x, 0, z); const d = WL.sun.position.clone().sub(WL.sun.target.position).normalize(); if (d.length() < 0.5) d.set(-0.3, 0.6, -0.7).normalize(); if (c.right !== span) { c.left = c.bottom = -span; c.right = c.top = span; c.updateProjectionMatrix(); } }
const gradeC = {}; function gradeCanvas(a, b) { const k = a + b; if (!gradeC[k]) { const c = document.createElement('canvas'); c.width = 64; c.height = 64; const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 64); gr.addColorStop(0, a); gr.addColorStop(1, b); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); gradeC[k] = c; } return gradeC[k]; }
function grade(a, b, k = 0.5) { ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = k; ctx.drawImage(gradeCanvas(a, b), 0, 0, W, H); ctx.restore(); }
const SKY = { az: -0.2, el: 0.2, k: 1, sun: 1, tint: null };
function shoot(o = {}) {
  const p = cam.position; Object.values(DOME).forEach(d => d.position.set(p.x, 0, p.z)); sky.set(STATE.t, cam, SKY.az, SKY.el, SKY.k, SKY.sun, SKY.tint);
  paint(WD, cam, o.alpha ?? 1); const g = MODE[MK].grade; grade(g[0], g[1], (o.grade ?? 0.5) * (o.alpha ?? 1));
  if (SKY.sun > 0.05 && (o.rays ?? (MK === 'gale' ? 1 : 0)) > 0) { const sd = V(Math.sin(SKY.az) * Math.cos(SKY.el), Math.sin(SKY.el), -Math.cos(SKY.az) * Math.cos(SKY.el)), q = project(cam.position.clone().addScaledVector(sd, 1000), cam); if (q[2] < 1) rays(q[0], q[1], SKY.sun * (o.rays ?? 1), STATE.t); }
}
// the sun break: a bright core and a fan of soft rays (screen blend)
function rays(x, y, k, t) {
  ctx.save(); ctx.globalCompositeOperation = 'screen';
  const gr = ctx.createRadialGradient(x, y, 10, x, y, 420); gr.addColorStop(0, `rgba(255,250,232,${0.95 * k})`); gr.addColorStop(0.18, `rgba(255,240,205,${0.55 * k})`); gr.addColorStop(1, 'rgba(255,236,200,0)'); ctx.fillStyle = gr; ctx.fillRect(x - 420, y - 420, 840, 840);
  for (let i = 0; i < 11; i++) { const a = Math.PI / 2 + (i - 5) * 0.17 + 0.03 * Math.sin(t * 0.4 + i), w = 0.035 + 0.025 * ((i * 7) % 3), L = 1500 + 300 * ((i * 5) % 3);
    const lg = ctx.createLinearGradient(x, y, x + Math.cos(a) * L * 0.7, y + Math.sin(a) * L * 0.7); lg.addColorStop(0, `rgba(255,244,216,${0.16 * k})`); lg.addColorStop(1, 'rgba(255,244,216,0)'); ctx.fillStyle = lg;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a - w) * L, y + Math.sin(a - w) * L); ctx.lineTo(x + Math.cos(a + w) * L, y + Math.sin(a + w) * L); ctx.closePath(); ctx.fill(); }
  ctx.restore();
}
const STATE = { t: 0 };

// =====================================================================  THE QUAY (summer) and THE PARLOUR (own scenes)
const QS = new THREE.Scene(); QS.fog = new THREE.Fog(0xDDE8EA, 80, 600);
skyDome(QS, [[0, '#4F94C4'], [0.32, '#9CCBE2'], [0.48, '#EEF3EC'], [0.5, '#F6F2E2'], [0.503, '#3E95A2'], [1, '#3E95A2']], 900);
const QL = lights(QS, { span: 26, pos: [-14, 22, 18], sunI: 2.3, hemi: 1.3, sky: 0xF2F6FF, ground: 0x8A7E6A, sun: 0xFFF4DC });
const sea2 = S.makeSea(QS), QY = S.quay(QS);
const nb = S.skiff({ L: 4.4, paint: 0xC9935A, stripe: 0xFFD23F, bottom: 0x8A3B2E, wood: 0xD9B07A, rail: 0x7A4A28 }); QS.add(nb); nb.position.set(-1.2, 1.82, 1.9); nb.rotation.y = Math.PI / 2 + 0.04;
const RS = new THREE.Scene(); RS.fog = new THREE.Fog(0xF0E0C0, 30, 80);
const RL = lights(RS, { span: 8, pos: [-4, 6, -9], sunI: 1.3, hemi: 1.05, sky: 0xFFF0DC, ground: 0x8A6A48, sun: 0xFFF2DC });
const RM = S.room(RS); const warmL = new THREE.PointLight(0xFFB070, 7, 9, 1.4); warmL.position.set(2.2, 1.4, -1.0); RS.add(warmL);
const lap = box(0.8, 0.22, 0.55, toon(0x7A8E6A), { p: [-1.25, 0.6, -1.25], to: RS }); lap.visible = false;            // the blanket on the father's knees
const lap2 = box(0.4, 0.12, 0.3, toon(0x9A7A58), { to: RS }); lap2.visible = false; const can = S.oilCan(); RS.add(can); can.visible = false;

// =====================================================================  CAST
const ALL = []; let CUR = WD;
function mk(o = {}) {
  const c = new Toon(o); c.mesh.visible = false;
  c.sh = mesh(new THREE.CircleGeometry(0.44 * (o.h ?? 2) / 2, 20), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.2, depthWrite: false }), { cast: false, recv: false, r: [-Math.PI / 2, 0, 0] }); c.sh.visible = false; ALL.push(c); return c;
}
function put(c, t, x, y, z, st = {}, o = {}) {
  if (c.mesh.parent !== CUR) { CUR.add(c.mesh); CUR.add(c.sh); }
  c.mesh.visible = true; c.mesh.position.set(x, y, z); if (o.flat !== undefined) c.mesh.rotation.y = o.flat; else c.face(cam);
  c.draw(t, Object.assign({ armL: 0.25, armR: 0.25, armLen: 1, look: [0, 0], mouth: 'flat', brow: 0, tilt: 0, walk: 0, cutY: 640, stepL: 0, stepR: 0, blink: blink(t, x + z), kneel: false, noArms: false, wind: 0, wrap: null }, st));
  c.mesh.material.color.set(o.tint ?? 0xffffff); c.sh.visible = !!o.sh; c.sh.position.set(x, y + 0.03, z - 0.03); c.mesh.renderOrder = o.ro ?? 5;
}
const hideAll = () => ALL.forEach(c => { c.mesh.visible = false; c.sh.visible = false; });
function cardPt(c, px, py) { const s = c.state, h = c.h, dx = px - 256, dy = py - 610, ct = Math.cos(s.tilt), sn = Math.sin(s.tilt), qx = 256 + dx * ct - dy * sn, qy = 610 + dx * sn + dy * ct, lx = (qx - 256) / 512 * 0.8 * h, ly = (640 - qy) / 640 * h, ry = c.mesh.rotation.y; return V(c.mesh.position.x + lx * Math.cos(ry), c.mesh.position.y + ly, c.mesh.position.z - lx * Math.sin(ry)); }
function hand(c, sx, ext = 0) { const s = c.state, L = 108 * (s.armLen ?? 1) + ext, a = sx < 0 ? s.armL : s.armR; return cardPt(c, 256 + sx * (86 + Math.sin(a) * L), 320 + Math.cos(a) * L); }
const HIP = (c) => (640 - 470) / 640 * c.h;       // the card's hip line above its base
// the arm that points a card's hand at a world point (sx -1 screen left, +1 screen right): returns {a, len} for put()
function armTo(c, sx, p) { const sh = project(cardPt(c, 256 + sx * 86, 320), cam), q = project(p, cam), u = ppm(c.mesh.position) * (0.8 * c.h / 512); const dx = (q[0] - sh[0]) * sx / u, dy = (q[1] - sh[1]) / u; return { a: Math.atan2(dx, dy), len: clamp(Math.hypot(dx, dy) / 108, 0.4, 1.7) }; }

const IDA = { kind: 'woman', coat: '#2E3346', coatD: '#22263A', noApron: true, skirt: true, hair: '#2A1E1A', face: '#FFE2C6', legs: '#DCD7CB', boots: '#E6E1D5', sleeves: 0.46, h: 1.9 };
const ida = mk(IDA), idaC = mk(Object.assign({}, IDA, { res: 3 })), idaB = mk(Object.assign({}, IDA, { back: true })), idaS = mk(Object.assign({}, IDA, { shawl: '#4F7F86' })), idaSm = mk(Object.assign({}, IDA, { h: 1.9 }));
const BRO = { kind: 'man', coat: '#8A6A44', coatD: '#6A5034', cap: '#4A3A2A', hair: '#5A3A22', face: '#FFE6CC', legs: '#3E3E46', boots: '#2A2420', sleeves: 0.5, h: 1.74 };
const bro = mk(BRO);
const SOL1 = { kind: 'man', coat: '#26314E', coatD: '#1A2238', cap: '#1E2840', hair: '#5A4632', face: '#F8D8B8', legs: '#26314E', boots: '#14182A', h: 1.9 };
const SOL2 = { kind: 'man', coat: '#2B3653', coatD: '#1C2438', hair: '#2E2420', face: '#FFE2C6', legs: '#2B3653', boots: '#14182A', stache: true, h: 1.9 };
const sol1 = mk(SOL1), sol2 = mk(SOL2), solK = mk(Object.assign({}, SOL1, { cap: null }));
const dad = mk({ kind: 'man', coat: '#4A4A52', coatD: '#34343A', hair: '#CFCBC2', face: '#F6D8BC', legs: '#3A3A44', boots: '#1b1b2f', stache: true, h: 1.9 });
const mum = mk({ kind: 'woman', coat: '#5A4A5E', coatD: '#42364A', apron: '#F4EFE4', kerchief: '#F4EFE4', hair: '#B9B2A6', face: '#FFE2C6', skirt: true, legs: '#3A3A44', boots: '#2A2228', h: 1.84 });
const trav = mk({ h: 1.95 });
const TOWN = (i) => [{ kind: 'man', coat: '#3A3A44', coatD: '#2A2A30', tophat: '#24242A', hair: '#3B2A20', face: '#FFE2C6', legs: '#3A3A44', boots: '#1b1b2f', stache: true, h: 1.95 },
  { kind: 'woman', coat: '#7A5A70', coatD: '#5A4052', apron: '#E9DCC0', kerchief: '#E9DCC0', face: '#FFE6CC', skirt: true, legs: '#4A4650', boots: '#2A2228', h: 1.82 },
  { kind: 'man', coat: '#5A4A3A', coatD: '#40342A', fedora: '#3E3226', hair: '#6A4A2C', face: '#F8D8B8', legs: '#4A4638', boots: '#2A2420', h: 1.9 },
  { kind: 'woman', coat: '#4E6E7A', coatD: '#3A525C', apron: '#F4EFE4', kerchief: '#C9A66A', face: '#FFE2C6', skirt: true, legs: '#4A4650', boots: '#2A2228', h: 1.8 },
  { kind: 'man', coat: '#2E3A4E', coatD: '#202A3A', tophat: '#2A2A2E', hair: '#B9B2A0', face: '#F6D2B0', legs: '#2E3A4E', boots: '#1b1b2f', stache: true, h: 1.98 },
  { kind: 'child', coat: '#9A6A44', coatD: '#7A5034', cap: '#4A3A2A', hair: '#8A5A32', face: '#FFE6CC', legs: '#3E3E46', boots: '#2A2420', h: 1.35 },
  { kind: 'woman', coat: '#8A6A44', coatD: '#6A5034', apron: '#F4EFE4', hair: '#5A3A22', face: '#FFE2C6', skirt: true, legs: '#4A4650', boots: '#2A2228', h: 1.8 },
  { kind: 'man', coat: '#4A5A44', coatD: '#343F30', cap: '#2E3428', hair: '#3B2A20', face: '#FFE6CC', legs: '#3A3A44', boots: '#1b1b2f', h: 1.92 }][i % 8];
const folk = Array.from({ length: 8 }, (_, i) => mk(TOWN(i)));

// ---------- screen-space helpers
const ppm = (p) => 960 / Math.tan(cam.fov * Math.PI / 360) / Math.max(0.3, cam.position.distanceTo(p));
function ring(x, y, r, t, col = '#FFFFFF', lw = 8) { ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.setLineDash([16, 11]); ctx.lineDashOffset = -t * 40; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke(); ctx.restore(); }
function ringAt(p, rm, t, k, col = GOLD, minR = 34) { if (k <= 0) return; const q = project(p, cam), r = Math.max(minR, ppm(p) * rm) * eback(clamp(k)); ctx.save(); ctx.globalAlpha = 0.2; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(q[0], q[1], r, 0, 7); ctx.fill(); ctx.restore(); ring(q[0], q[1], r, t, INK, 14); ring(q[0], q[1], r, t, col, 9); }
function fitSize(text, size, weight, maxw = W - 100) { ctx.font = `${weight} ${size}px Inter`; while (ctx.measureText(text).width + size * 0.9 > maxw && size > 22) { size--; ctx.font = `${weight} ${size}px Inter`; } return size; }
function top(text, y, t0, t, o = {}) { const k = pop(t, t0); if (k <= 0) return; const size = fitSize(text, o.size ?? 40, o.weight ?? 800, o.maxw); label(text, o.x ?? W / 2, y, Object.assign({ bg: NAVY, fit: true }, o, { size, scale: k })); }
const paper = (o = {}) => Object.assign({ bg: PAPER, color: INK, border: INK, weight: 700 }, o);
function leader(x0, y0, p, a = 1) { const q = Array.isArray(p) ? p : project(p, cam); ctx.save(); ctx.globalAlpha = a; ctx.lineCap = 'round'; ctx.setLineDash([4, 12]); ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(q[0], q[1]); ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.stroke(); ctx.strokeStyle = '#FFF1D6'; ctx.lineWidth = 5; ctx.stroke(); ctx.restore(); }
function prop(p, fn, rot = 0, sc = 1) { const q = project(p, cam); if (q[2] > 1) return; const u = ppm(p) * sc; ctx.save(); ctx.translate(q[0], q[1]); ctx.rotate(rot); ctx.lineJoin = ctx.lineCap = 'round'; ctx.strokeStyle = INK; fn(u); ctx.restore(); }
function tick(c, dir, t) { const m = cardPt(c, 256 + dir * 112, 258), q = project(m, cam), u = ppm(m) * (c.h / 2), ph = Math.floor(t * 9) % 2; ctx.save(); ctx.lineCap = 'round'; [-0.55, 0, 0.55].forEach((a, i) => { const r0 = u * (0.03 + 0.012 * ph), r1 = u * (0.105 + 0.03 * ((i + ph) % 2)); ctx.beginPath(); ctx.moveTo(q[0] + dir * Math.cos(a) * r0, q[1] + Math.sin(a) * r0); ctx.lineTo(q[0] + dir * Math.cos(a) * r1, q[1] + Math.sin(a) * r1); ctx.strokeStyle = INK; ctx.lineWidth = u * 0.042; ctx.stroke(); ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = u * 0.02; ctx.stroke(); }); ctx.restore(); }
// an arm drawn in screen space from a card's shoulder to a world point (in front of the body): coat sleeve to the elbow, then skin (sleeves pushed up), a hand
function arm2(c, sx, p, o = {}) {
  const a = project(cardPt(c, 256 + sx * 80, 318), cam), b = project(p, cam), u = ppm(c.mesh.position) * (0.8 * c.h / 512);
  const mx = lerp(a[0], b[0], 0.5) + sx * u * 14, my = lerp(a[1], b[1], 0.5) + u * 10;
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const seg2 = (x0, y0, x1, y1, col, w) => { ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.strokeStyle = INK; ctx.lineWidth = w + u * 18; ctx.stroke(); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke(); };
  seg2(a[0], a[1], mx, my, c.o.coat, u * 34); seg2(mx, my, b[0], b[1], c.o.face, u * 27);
  ctx.beginPath(); ctx.moveTo(mx - u * 16, my - u * 4); ctx.lineTo(mx + u * 16, my + u * 4); ctx.strokeStyle = INK; ctx.lineWidth = u * 9; ctx.stroke();
  ctx.fillStyle = c.o.face; ctx.strokeStyle = INK; ctx.lineWidth = u * 9; ctx.beginPath(); ctx.arc(b[0], b[1], u * 25, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore();
}
// the KEEPER tag: a paper luggage tag with a pointed end (dir +1 points right), on a string from (sx, sy)
function keeperTag(x, y, rot, sc, dir = 1, o = {}) {
  if (sc <= 0) return; ctx.save(); if (o.sx !== undefined) { ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(o.sx, o.sy); ctx.quadraticCurveTo(lerp(o.sx, x, 0.5) + 10, lerp(o.sy, y, 0.5), x - dir * 92 * sc * Math.cos(rot), y - dir * 92 * sc * Math.sin(rot)); ctx.stroke(); ctx.strokeStyle = '#FFF1D6'; ctx.lineWidth = 3; ctx.stroke(); }
  ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc * dir, sc); ctx.globalAlpha = o.a ?? 1;
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.moveTo(-110, -46 + 8); ctx.lineTo(70, -46 + 8); ctx.lineTo(118, 8); ctx.lineTo(70, 54); ctx.lineTo(-110, 54); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#FFF1D6'; ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(-114, -50); ctx.lineTo(66, -50); ctx.lineTo(116, 0); ctx.lineTo(66, 50); ctx.lineTo(-114, 50); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(-88, 0, 11, 0, 7); ctx.fill(); ctx.stroke();
  ctx.scale(dir, 1); ctx.fillStyle = INK; ctx.font = '900 50px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('KEEPER', dir * 6, 3);
  ctx.restore();
}
// a pin flash: four short strokes around a point
function flash(x, y, k) { if (k <= 0 || k >= 1) return; ctx.save(); ctx.strokeStyle = GOLD; ctx.lineCap = 'round'; ctx.lineWidth = 9; ctx.globalAlpha = 1 - k; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r0 = 40 + 60 * k, r1 = r0 + 34; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * r0, y + Math.sin(a) * r0); ctx.lineTo(x + Math.cos(a) * r1, y + Math.sin(a) * r1); ctx.stroke(); } ctx.restore(); }

// ---------- resets
function begin(t, sc = WD, o = {}) {
  STATE.t = t; CUR = sc; hideAll(); cam.fov = o.fov ?? 46; cam.updateProjectionMatrix(); spray.reset();
  rb.visible = sb.visible = true; oars.forEach(x => { x.visible = false; }); hookP.visible = false; doorLit.visible = false; doorGlow.material.opacity = 0; pail.visible = false; lap.visible = lap2.visible = false; can.visible = false;
  SKY.az = -0.2; SKY.el = 0.2; SKY.k = 1; SKY.sun = 1; SKY.tint = null; S.SEA.amp = 1.25; S.SEA.big = 0.45; S.SEA.detail = 1; S.SEA.white = 1; lamp(0); LH.visible = true;
}

// =====================================================================  THE ROW: her boat, the oars, her pose
// u: stroke phase 0..1 (0 the catch, 0.42 the finish); k: 0 at the catch, 1 at the finish
function stroke(t, rate = 0.8, ph = 0) { const u = (((t * rate + ph) % 1) + 1) % 1, drive = u < 0.42; return { u, drive, k: drive ? ease(u / 0.42) : 1 - ease((u - 0.42) / 0.58) }; }
// boat-local point to world using only the boat's position and yaw (cameras ride with the boat without its roll)
const BL = (b, x, y, z) => { const c = Math.cos(b.rotation.y), s = Math.sin(b.rotation.y); return V(b.position.x + x * c + z * s, y, b.position.z - x * s + z * c); };
function boatAt(b, t, x, z, yaw, lift = 0, k = 0.75) { S.floatOn(b, x, z, t, yaw, lift, k); b.updateMatrixWorld(true); }
// the rower: she sits on the rowing thwart of boat b; the oars pivot in the locks; her arms reach the handles in screen space
function rower(c, t, b, P, st = {}, o = {}) {
  const lean = lerp(0.26, -0.06, P.k), seat = b.localToWorld(b.thwarts[0].clone().add(V(0, 0.14, lean)));
  put(c, t, seat.x, seat.y - HIP(c), seat.z, Object.assign({ noArms: true, cutY: 640, tilt: 0.04 * (P.k - 0.5) }, st), o);
  const th = P.drive ? lerp(-0.72, 0.62, P.k) : lerp(-0.72, 0.62, P.k), up = P.drive ? 0.33 : lerp(0.33, 0.08, Math.sin(Math.PI * clamp((P.u - 0.42) / 0.58)) ** 0.5);
  const HAND = [];
  b.locks.forEach((lk, i) => { const sx = Math.sign(lk.x), d = V(sx * Math.cos(th), -Math.sin(up), Math.sin(th)).normalize(), hl = lk.clone().addScaledVector(d, -0.72), ol = lk.clone().addScaledVector(d, 1.75);
    const hw = b.localToWorld(hl.clone()), lw = b.localToWorld(lk.clone()); oars[i].visible = true; const tip = S.oarAim(oars[i], hw, lw); HAND.push({ sx, hw, tip, lw }); });
  return HAND;
}
function rowerArms(c, HAND) { const sc = project(c.mesh.position, cam)[0]; HAND.forEach(h => { const q = project(h.hw, cam); arm2(c, q[0] < sc ? -1 : 1, h.hw); }); }
function bladeSplash(t, HAND, P, rate = 0.8) { HAND.forEach((h, i) => { const tc = t - P.u / rate; spray.burst(t, tc, V(h.tip.x, S.seaH(h.tip.x, h.tip.z, t), h.tip.z), { n: 4, h: 0.5, spread: 0.5, size: 0.55, dur: 0.6 }); }); }

// =====================================================================  line 1, FRAME 0: off the stern quarter, low, facing her. She pulls hard; the swamped boat
// and the two soldiers behind her; the rock with the lamp small at the left edge. Bright gale daylight, a sun break over the rock.
// The rig: the camera rides on the boat (boat-local point, the boat's own up), so she stays steady and the horizon pitches.
// fx: her bearing right of the view centre (rad); fy: her face's screen offset from the centre (px, negative is up);
// lh: the rock's bearing left of the view centre (rad), which fixes the boat's heading at the shot's start point B0.
const ROCKC = S.ROCK.clone();
function rig(t, t0, B0, o = {}) {
  const cp = o.cam ?? V(0.4, 0.74, 3.35), faceY = o.faceY ?? 1.24, herL = V(0, faceY, 0.08), dl = herL.clone().sub(cp);
  const aH = Math.atan2(-dl.x, -dl.z), aV = aH + (o.fx ?? 0.09), f = 960 / Math.tan(cam.fov * Math.PI / 360);
  const yaw = o.yaw ?? (Math.atan2(-(ROCKC.x - B0.x), -(ROCKC.z - B0.z)) - (o.lh ?? 0.21) - aV);
  const d = o.d ?? (t - t0) * (o.spd ?? SPD), x = B0.x - Math.sin(yaw) * d, z = B0.z - Math.cos(yaw) * d;
  boatAt(rb, t, x, z, yaw + 0.025 * Math.sin(t * 0.9), 0, o.tilt ?? 0.32);
  const dist = Math.hypot(dl.x, dl.z), pitch = Math.atan2(faceY - cp.y, dist) - Math.atan(-(o.fy ?? -340) / f);
  const lookL = cp.clone().add(V(-Math.sin(aV) * Math.cos(pitch) * 5, Math.sin(pitch) * 5, -Math.cos(aV) * Math.cos(pitch) * 5));
  const c = rb.localToWorld(cp.clone()), l = rb.localToWorld(lookL), up = rb.localToWorld(cp.clone().add(V(0, 1, 0))).sub(c);
  cam.position.copy(c); cam.up.copy(up.lerp(V(0, 1, 0), 0.4).normalize()); cam.lookAt(l); cam.updateMatrixWorld();
  return { x, z, yaw, az: yaw + aV };
}
const SPD = 1.15, B0 = V(-3.2, 0, 21.5);
const bearing = (az, d, y = 0) => V(cam.position.x - Math.sin(az) * d, y, cam.position.z - Math.cos(az) * d);
function soldiers(t, P, o = {}) {      // the swamped boat with the two soldiers clinging on its near side; P: world centre, yaw
  sb.visible = true; boatAt(sb, t, P.x, P.z, o.yaw ?? 1.2, -0.36 + (o.lift ?? 0), 0.5); sb.rotation.z += 0.32; sb.updateMatrixWorld(true);
  const n1 = sb.localToWorld(V(0.62, 0, 0.6)), n2 = sb.localToWorld(V(0.62, 0, -0.75)), w1 = S.seaH(n1.x, n1.z, t), w2 = S.seaH(n2.x, n2.z, t);
  const a1 = o.arm1 ?? 0, s2 = o.slip ?? 0;
  put(sol1, t, n1.x, w1 - 0.86 + 0.05 * Math.sin(t * 2.3), n1.z, { armL: lerp(1.45, 2.75, a1) + 0.1 * Math.sin(t * 7) * a1, armR: 1.35, armLen: 0.9, look: [0.2, -0.2], mouth: a1 > 0.3 ? 'o' : 'worry', brow: 0.7, cutY: 470, tilt: 0.05 * Math.sin(t * 1.7) });
  put(sol2, t, n2.x, w2 - 0.86 - 0.34 * s2 + 0.04 * Math.sin(t * 2.1 + 1), n2.z, { armL: 1.3 + 0.3 * s2, armR: 1.45, armLen: 0.92, look: [0.4, -0.3], mouth: s2 > 0.2 ? 'o' : 'worry', brow: 0.8, cutY: 470, tilt: -0.06 + 0.1 * s2 }); return [n1, n2];
}
const RA = { cam: V(0.4, 0.92, 3.35), cam2: V(0.34, 0.94, 2.95), fx: 0.09, fy: -330, lh: 0.21 };
const YAW0 = (() => { const dl = V(0, 1.1, 0.08).sub(RA.cam), aV = Math.atan2(-dl.x, -dl.z) + RA.fx; return Math.atan2(-(ROCKC.x - B0.x), -(ROCKC.z - B0.z)) - RA.lh - aV; })();
function sA(t) {
  begin(t); mode('gale', -4, 10); S.SEA.amp = 0.55; S.SEA.big = 0.22; const P = stroke(t, 0.82, 0.1), push = ease(seg(t, 2.55, C.b + 0.3));
  const r = rig(t, 0, B0, { cam: vlerp(RA.cam, RA.cam2, push), fx: RA.fx, fy: RA.fy, yaw: YAW0 });
  // the swamped boat: about 18 m off, left of her, closing
  const sP = bearing(r.az + 0.15, lerp(15.5, 13.0, t / C.b));
  soldiers(t, sP, { yaw: r.yaw + 1.2, arm1: ease(seg(t, 1.9, 2.35)) * (1 - 0.6 * seg(t, 3.7, 4.3)) });
  const HAND = rower(ida, t, rb, P, { look: [-0.12, 0.05], mouth: P.drive ? 'flat' : 'o', brow: -0.5, wind: -0.8, blink: t < 3.6 ? 0 : blink(t, 1) });
  seaSet(t, cam.position.x - 6, cam.position.z - 34, 96, 0.6); bladeSplash(t, HAND, P);
  { const bw = rb.localToWorld(V(-0.75, 0.45, -1.5)), dr = rb.localToWorld(V(-2.1, 0.8, -0.6)).sub(bw); spray.burst(t, 1.25, bw, { n: 22, h: 2.4, spread: 1.2, size: 1.3, dur: 1.4, dir: dr }); const bw2 = rb.localToWorld(V(0.8, 0.45, -1.2)); spray.burst(t, 3.25, bw2, { n: 12, h: 1.8, spread: 1.0, size: 1.2, dur: 1.2, dir: dr.clone().multiplyScalar(0.7) }); }
  shoot(); rowerArms(ida, HAND);
  { const ts = TW(1, 'stockings', 0.85) - 0.1; if (t > ts) { const fp = project(cardPt(ida, 256, 568), cam); ringAt(cardPt(ida, 256, 566), 0.2, t, seg(t, ts, ts + 0.25), GOLD, 70); top(STOCK, 1290, ts, t, { size: 40, bg: TEALC }); } }
}
const STOCK = 'no shoes, no hat: just stockings';
// line 2: closer on her; she looks over her shoulder at the two soldiers, now close. One raises an arm, one slips; a wave lifts the hull.
function sB(t) {
  begin(t); mode('gale', -4, 6); S.SEA.amp = 0.55; S.SEA.big = 0.22; const P = stroke(t, 0.85, 0.3), k = ease(seg(t, C.b, C.c));
  const r = rig(t, 0, B0, { cam: vlerp(V(0.3, 1.18, 2.55), V(0.26, 1.18, 2.35), k), fx: 0.075, fy: -380, yaw: YAW0 });
  const lw = TW(2, 'swamped', 0.45) + 0.1, lift = 0.55 * Math.sin(Math.PI * clamp((t - lw) / 1.3));
  const sP = bearing(r.az + 0.15, lerp(9.0, 7.6, k));
  soldiers(t, sP, { yaw: r.yaw + 1.35, lift, arm1: ease(seg(t, C.b + 0.5, C.b + 0.9)), slip: ease(seg(t, lw + 0.3, lw + 0.6)) * (1 - ease(seg(t, lw + 1.4, lw + 1.9))) });
  const HAND = rower(ida, t, rb, P, { look: [-0.95, 0.0], mouth: 'worry', brow: 0.8, wind: -0.9 });
  seaSet(t, cam.position.x - 4, cam.position.z - 24, 80, 0.6); bladeSplash(t, HAND, P);
  if (lift > 0.05) spray.burst(t, lw, V(sP.x, 0.3, sP.z), { n: 12, h: 1.6, spread: 1.6, size: 1.1, dur: 1.2 });
  { const tsp = TW(2, 'spent', 0.85) - 0.1, bw = rb.localToWorld(V(-0.75, 0.45, -1.4)), dr = rb.localToWorld(V(-2.0, 0.8, -0.4)).sub(bw); spray.burst(t, tsp, bw, { n: 18, h: 2.2, spread: 1.1, size: 1.2, dur: 1.2, dir: dr }); }      // a wave over the bow at "spent"
  shoot(); rowerArms(ida, HAND);
  top('two soldiers, on their way back to Fort Adams', 330, C.b + 0.35, t, { size: 40 });
  { const a = 1 - seg(t, C.b + 0.75, C.b + 0.95); if (a > 0) top(STOCK, 1290, -1, t, { size: 40, bg: TEALC, a }); }
}
// line 3a: close on her face: a red nose, breath in the cold; at "shouts" she shouts toward the stern (toward us)
function sC(t) {
  begin(t); mode('gale', -4, 6); S.SEA.amp = 0.55; S.SEA.big = 0.22; const P = stroke(t, 0.7, 0.55), k = ease(seg(t, C.c2, C.c3)), tc = TW(3, 'calls', 0.6) - 0.05, sh = t > tc && t < tc + 0.55;
  rig(t, 0, B0, { cam: vlerp(V(0.14, 1.16, 2.2), V(0.12, 1.16, 2.0), k), fx: 0.0, fy: -400, yaw: YAW0 });
  const HAND = rower(idaC, t, rb, P, { look: sh ? [0, 0.05] : [-0.25, 0.15], mouth: sh ? (Math.sin(t * 16) > -0.3 ? 'o' : 'grin') : 'flat', brow: sh ? 0.2 : 0.75, wind: -0.9, blink: sh ? 0 : blink(t, 3) });
  seaSet(t, cam.position.x - 4, cam.position.z - 24, 80, 0.6);
  shoot();
  // the red nose and the breath
  const nose = cardPt(idaC, 256, 236); prop(nose, (u) => { const r = u * 0.04; ctx.fillStyle = '#E8665A'; ctx.lineWidth = u * 0.011; ctx.beginPath(); ctx.ellipse(0, 0, r * 1.1, r * 0.85, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.beginPath(); ctx.arc(-r * 0.35, -r * 0.3, r * 0.25, 0, 7); ctx.fill(); });
  const mth = project(cardPt(idaC, 256, 262), cam), u = ppm(idaC.mesh.position);
  for (let i = 0; i < 3; i++) { const ph = ((t - C.c2) * 0.9 + i / 3) % 1, x = mth[0] + u * (0.05 + 0.5 * ph), y = mth[1] + u * (0.06 - 0.12 * ph); ctx.save(); ctx.globalAlpha = 0.55 * Math.sin(Math.PI * ph); ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.ellipse(x, y, u * (0.05 + 0.1 * ph), u * (0.035 + 0.06 * ph), 0, 0, 7); ctx.fill(); ctx.restore(); }
  if (sh) tick(idaC, 1, t);
  rowerArms(idaC, HAND);
}
// line 3c: reverse, over her shoulder (from behind her): her younger brother on the stern seat, bailing; at "goes" he grabs the boat hook
function sC3(t) {
  begin(t); mode('gale', -4, 6, [-0.3, 0.6, 0.75]); S.SEA.amp = 0.55; S.SEA.big = 0.22; const k = ease(seg(t, C.c3, C.d)), tg = TW(3, 'goes', 0.9) - 0.1, hk = ease(seg(t, tg, tg + 0.35));
  rig(t, 0, B0, { yaw: YAW0 }); SKY.sun = 0;
  const cl = vlerp(V(-1.75, 1.25, -1.2), V(-1.6, 1.22, -0.95), k), c = rb.localToWorld(cl.clone()), l = rb.localToWorld(V(0.05, 0.95, 1.55)), up = rb.localToWorld(cl.clone().add(V(0, 1, 0))).sub(c);
  cam.fov = 40; cam.updateProjectionMatrix(); cam.position.copy(c); cam.up.copy(up.lerp(V(0, 1, 0), 0.5).normalize()); cam.lookAt(l); cam.updateMatrixWorld();
  const seat = rb.localToWorld(rb.thwarts[1].clone()), bail = Math.sin(t * 6.2), scoop = bail > 0, heard = t > C.c3 + 0.2;
  put(bro, t, seat.x, seat.y - HIP(bro) + 0.08, seat.z, { armL: hk > 0 ? lerp(0.7, 1.45, hk) : lerp(0.45, 1.1, 0.5 + 0.5 * bail), armR: hk > 0 ? lerp(0.7, 1.5, hk) : lerp(0.45, 1.25, 0.5 + 0.5 * bail), armLen: 0.95, look: heard ? [0.7, -0.2] : [-0.2, 0.6], mouth: hk > 0 ? 'o' : (heard ? 'o' : 'flat'), brow: heard ? 0.7 : 0.3, cutY: 640, wind: -0.5, tilt: 0.06 * bail * (1 - hk) });
  const P2 = stroke(t, 0.85, 0.2), H2 = rower(ida, t, rb, P2, { look: [0.8, 0], brow: -0.4, wind: -0.8 });
  seaSet(t, cam.position.x, cam.position.z, 60, 0.6);
  if (hk <= 0) { pail.visible = true; const hp = vlerp(hand(bro, -1), hand(bro, 1), 0.5); pail.position.set(hp.x, hp.y - 0.2, hp.z); pail.rotation.set(0, 0, scoop ? 0.2 : -1.6 * (0.5 + 0.5 * bail)); const tb = Math.floor(t * 6.2 / 6.283) * 6.283 / 6.2 + 0.25; spray.burst(t, tb, rb.localToWorld(V(-0.8, 0.6, 1.4)), { n: 6, h: 0.7, spread: 0.6, size: 0.6, dur: 0.6 }); }
  shoot({ rays: 0 });
  // her shout reaches him from the left edge (she is out of frame)
  const ts = C.c3; if (t > ts && t < ts + 0.8) { const u = 0.5 + 0.5 * Math.sin(t * 18); ctx.save(); ctx.lineCap = 'round'; [-0.4, 0, 0.4].forEach((a, i) => { const r0 = 30, r1 = 90 + 26 * ((i + Math.floor(t * 9)) % 2); ctx.beginPath(); ctx.moveTo(20 + Math.cos(a) * r0, 560 + Math.sin(a) * r0); ctx.lineTo(20 + Math.cos(a) * r1, 560 + Math.sin(a) * r1); ctx.strokeStyle = INK; ctx.lineWidth = 20; ctx.stroke(); ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 10; ctx.stroke(); }); ctx.restore(); }
  top('her younger brother', 1345, C.c3 + 0.25, t, { size: 44 });
}
// line 3 opens: her mother at the lit doorway of the keeper's house, pointing out to the water (she saw them first: Harper's, 1869)
const doorLit = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 2.15), new THREE.MeshBasicMaterial({ color: 0xFFD08A })); doorLit.position.set(1.7, LH.H0 + 1.08, LH.HZ / 2 + 0.11); LH.add(doorLit); doorLit.visible = false;
const doorGlow = glow(0xFFC070, 3.2, { p: [1.7, LH.H0 + 1.3, LH.HZ / 2 + 0.4], to: LH, a: 0 });
function sMum(t) {
  begin(t, WD, { fov: 40 }); rb.visible = sb.visible = false; const k = ease(seg(t, C.c, C.c2)), pt = ease(seg(t, C.c + 0.1, C.c + 0.45));
  mode('gale', LH.position.x, LH.position.z, [0.55, 0.5, 0.7]); SKY.az = 0.45; SKY.el = 0.2; S.SEA.amp = 0.7; S.SEA.big = 0.3;
  const L = (x, y, z) => LH.position.clone().add(V(x, y, z));
  aim(cam, L(lerp(3.7, 3.45, k), 2.75, lerp(8.4, 8.0, k)), L(1.35, 2.55, 3.8), 0.006 * Math.sin(t * 1.4)); cam.updateMatrixWorld();
  doorLit.visible = true; doorGlow.material.opacity = 0.85; lamp(0.5, 0.15);
  put(mum, t, LH.position.x + 1.7, 1.4, LH.position.z + LH.HZ / 2 + 0.35, { armR: lerp(0.4, 1.62, pt) + 0.04 * Math.sin(t * 9), armL: 0.3, armLen: lerp(1, 1.25, pt), look: [0.9, -0.1], mouth: 'o', brow: 0.75, tilt: -0.04 * pt }, { tint: 0xFFF4E6 });
  seaSet(t, cam.position.x, cam.position.z - 14, 70, 0.6);
  spray.burst(t, C.c + 0.1, L(9.5, 0.6, 8.5), { n: 14, h: 2.6, spread: 2.2, size: 1.8, dur: 1.4 }); spray.burst(t, C.c + 0.8, L(-2, 0.6, 9), { n: 12, h: 2.2, spread: 2, size: 1.6, dur: 1.3 });
  shoot({ rays: 0 });
}
function dome() { const p = cam.position; Object.values(DOME).forEach(d => d.position.set(p.x, 0, p.z)); sky.set(STATE.t, cam, SKY.az, SKY.el, SKY.k, SKY.sun, SKY.tint); }

// =====================================================================  lines 4 and 5, THE HERO IMAGE: THE HAUL. ONE camera move, no cut.
// The swamped boat lies at the origin, long axis along x. The camera starts at water level at the end of the gap and looks along -x.
// Her boat slides in alongside (bow toward -x, so she faces us). The brother hooks the hull; she hauls the first soldier over the side, then the second.
// The camera rises and swings back until the boat, the white-capped harbour, the rock with its lit lamp (left) and Fort Adams (far right) share one frame;
// the boat turns for the light.
// Layout: the swamped boat lies at the origin, long axis along x. The two soldiers cling to its far (-z) side, their backs to us.
// Her boat slides in broadside beyond them (bow toward -x, so she faces us across the gap); the rock and the sun break lie behind her (-z).
const tD = TW(4, 'drag', 0.2), tH1 = tD - 0.25, tH2 = tH1 + 1.0, tR0 = Math.max(tH2 + 0.9, C.d + 2.5), tR1 = C.d2 - 0.05, tTurn = Math.max(tH2 + 0.95, TW(4, 'lighthouse', 0.85) - 0.5);
const RZ = -2.25, RX = 0.35;                            // her boat's centre when alongside
function heroBoat(t) {
  const slide = eout(seg(t, C.d, C.d + 0.6)), turn = ease(seg(t, tTurn, tR1 + 0.2)), go = Math.max(0, t - tTurn - 0.3);
  const yaw = lerp(Math.PI / 2, 0.26, turn), x0 = lerp(6.8, RX, slide), hx = -Math.sin(yaw), hz = -Math.cos(yaw);
  boatAt(rb, t, x0 + hx * go * 1.1, RZ + hz * go * 1.1, yaw, 0.04, 0.5); return { yaw, turn, slide };
}
const HC = [V(2.1, 1.7, 2.85), V(-0.95, -0.4, -6.34)];                               // start: 1.7 m up, a three-quarter view from the front right, looking a little down
const HW = [V(-4, 20, 38), V(-0.29, -5.5, -58.6)];                                // end: the wide (boat low centre, rock left, fort far right)
function sD(t) {
  begin(t); const hb = heroBoat(t), rise = ease(seg(t, tR0, tR1)), r1 = ease(seg(t, tR0, tR0 + 0.6 * (tR1 - tR0)));
  mode('gale', 0, -2, [-0.25, 0.42, -0.85]); SKY.az = -0.24; SKY.el = 0.13; S.SEA.amp = lerp(0.5, 0.85, rise); S.SEA.big = 0.25;
  // the camera: a slow drift at water level, then it rises and swings back (a quadratic path through a midpoint)
  const ride = 0.85 * rb.position.y * (1 - rise);      // until the rise the camera rides the boat's height, so the haul stays put in the frame
  const p0 = HC[0].clone().add(V(-0.1 * seg(t, C.d, tR0), ride + 0.03 * Math.sin(t * 1.6), -0.3 * seg(t, C.d, tR0))), mid = V(4, 5.5, 13), p1 = HW[0];
  const cp = vlerp(vlerp(p0, mid, rise), vlerp(mid, p1, rise), rise); cp.y = Math.max(cp.y, S.seaH(cp.x, cp.z, t) + 0.35);
  const ba = Math.atan2(-(rb.position.x - HW[0].x), -(rb.position.z - HW[0].z)), bp = Math.atan2(rb.position.y - HW[0].y, Math.hypot(rb.position.x - HW[0].x, rb.position.z - HW[0].z)) + 0.2, az = lerp(ba, -0.0384, 0.6) + 0.05;
  const lkW = HW[0].clone().add(V(-Math.sin(az) * Math.cos(bp) * 100, Math.sin(bp) * 100, -Math.cos(az) * Math.cos(bp) * 100));
  const lk = vlerp(vlerp(HC[1].clone().add(V(0, ride, 0)), V(-0.6, -0.4, -6), r1), lkW, rise);
  cam.fov = lerp(39, 54, rise); cam.updateProjectionMatrix(); aim(cam, cp, lk, 0.01 * Math.sin(t * 1.2) * (1 - rise)); cam.updateMatrixWorld();
  sb.visible = true; boatAt(sb, t, 0.08 * (t - C.d), -0.25, Math.PI / 2 + 0.3, -0.43, 0.5); sb.rotation.z -= 0.22; sb.updateMatrixWorld(true);
  // the soldiers: in the water on the far side of the swamped hull, backs to us; then hauled over her near gunwale into her boat
  const g1 = seg(t, tH1, tH1 + 0.9), g2 = seg(t, tH2, tH2 + 0.9);
  const in1 = rb.localToWorld(V(0, 0, -1.2)), in2 = rb.localToWorld(V(0, 0, -0.62)), floor = rb.position.y - 0.1;
  const hauled = (c, g, wx, ins, st, th = tH1, sink = 0.74) => {
    const wz = -1.1, w = S.seaH(wx, wz, t) + 0.05 * Math.sin(t * 2.3 + wx), a = V(wx, w - lerp(sink, 0.5, ease(seg(t, th - 0.45, th))), wz), m = V(lerp(wx, ins.x, 0.35), rb.position.y + 0.32, lerp(wz, ins.z, 0.5)), b = V(ins.x, floor - 0.28, ins.z);
    const p = g < 0.6 ? vlerp(a, m, eout(g / 0.6)) : vlerp(m, b, ease((g - 0.6) / 0.4)); if (g >= 0.6) p.y = lerp(m.y, b.y, ein((g - 0.6) / 0.4));
    put(c, t, p.x, p.y, p.z, Object.assign({ cutY: g < 0.6 ? 470 : 500, tilt: 0.45 * Math.sin(Math.PI * g) * Math.sign(ins.x - wx) * -1 }, st)); return p;
  };
  const inBoat = (c, p, st) => put(c, t, p.x, floor - 0.28, p.z, Object.assign({ cutY: 500 }, st));
  if (g1 < 1) hauled(sol1, g1, -0.3, in1, { armL: 2.4, armR: 2.5, armLen: 0.9, look: [0.2, -0.8], mouth: g1 > 0 ? 'o' : 'worry', brow: 0.8 }); else inBoat(sol1, in1, { armL: 0.3, armR: 0.5, look: [0.2, 0.3], blink: 1, tilt: 0.55, mouth: 'flat' });
  if (g2 < 1) hauled(sol2, g2, 0.95, in2, { armL: lerp(1.4, 2.4, g2 > 0 ? 1 : 0), armR: 2.5, armLen: 0.9, look: [-0.3, -0.8], mouth: g2 > 0 ? 'o' : 'worry', brow: 0.8 }, tH2, 1.05); else inBoat(sol2, in2, { armL: 1.2, armR: 0.4, look: [0.3, 0.1], brow: 0.5, mouth: 'flat', tilt: -0.08 });
  // she: rows in, ships the oars, hauls (hands to the man's collar), then rows for the light
  const hauling = t > C.d + 0.5 && hb.turn < 0.05, P = stroke(t, 0.8, 0.0); let HAND = null;
  if (!hauling) HAND = rower(ida, t, rb, P, { look: [0.2, 0.2], mouth: P.drive ? 'flat' : 'o', brow: -0.4, wind: -0.8 });
  else {
    const seat = rb.localToWorld(rb.thwarts[0].clone().add(V(-0.4, 0.14, 0))), who = t < tH2 - 0.05 ? [sol1, g1] : [sol2, g2];
    const lean = who[1] > 0 && who[1] < 1 ? 0.1 * Math.sin(Math.PI * who[1]) : 0;
    put(ida, t, seat.x, seat.y - HIP(ida) - lean, seat.z, { cutY: 640, wind: -0.8 });
    const L = armTo(ida, 1, cardPt(who[0], 300, 300)), Rr = armTo(ida, -1, cardPt(who[0], 212, 300));
    put(ida, t, seat.x, seat.y - HIP(ida) - lean, seat.z, { cutY: 640, wind: -0.8, brow: -0.5, noArms: who[1] > 0 && who[1] < 0.98, armR: L.a, armL: Rr.a, armLen: (L.len + Rr.len) / 2, look: [0, 0.55], mouth: who[1] > 0.05 && who[1] < 0.95 ? 'o' : 'flat', tilt: -0.12 * Math.sin(Math.PI * who[1]) * (who[0] === sol1 ? -1 : 1) });
    oars.forEach((o, i) => { o.visible = true; const lk = rb.localToWorld(rb.locks[i].clone()), inb = rb.localToWorld(rb.locks[i].clone().add(V(-Math.sign(rb.locks[i].x) * 0.5, 0.06, -1.0))); S.oarAim(o, inb, lk); });
  }
  // the brother kneels aft of her and holds the swamped hull with both hands; during the second haul he helps pull
  const bs = rb.localToWorld(V(-0.5, rb.thwarts[0].y + 0.05, 1.0)), holdOn = t > C.d + 0.5 && t < tR0 + 0.3, help = g2 > 0.15 && g2 < 0.75;
  put(bro, t, bs.x, bs.y - HIP(bro), bs.z, { cutY: 640, wind: -0.6 });
  if (holdOn) { const tgL = help ? cardPt(sol2, 200, 320) : sb.localToWorld(V(0.62, 0.32, 0.7)), tgR = help ? cardPt(sol2, 312, 320) : sb.localToWorld(V(0.62, 0.32, 1.3)), A = armTo(bro, -1, tgL), B = armTo(bro, 1, tgR);
    put(bro, t, bs.x, bs.y - HIP(bro) - 0.06, bs.z, { armL: A.a, armR: B.a, armLen: (A.len + B.len) / 2, look: [0.3, 0.6], mouth: help ? 'o' : 'flat', brow: -0.4, cutY: 640, wind: -0.6, tilt: -0.08 }); }
  else put(bro, t, bs.x, bs.y - HIP(bro), bs.z, { armL: 0.5, armR: 0.5, armLen: 1.0, look: [-0.3, 0.2], mouth: 'flat', brow: -0.3, cutY: 640, wind: -0.6 });
  // the traveler stands small on the rock (present, never the subject); the sea follows the camera; the lamp burns on the rock
  if (rise > 0.25) put(trav, t, LH.position.x + 5.6, 1.4, LH.position.z + 5.0, { armL: 0.3, armR: 1.5 + 0.3 * Math.sin(t * 5), look: [0.4, 0.2], mouth: 'o', brow: 0.5 });
  seaSet(t, lerp(cam.position.x, -2, rise), lerp(cam.position.z - 6, -20, rise), lerp(40, 150, rise), lerp(0.45, 0.8, rise)); lamp(0.85 + 0.15 * Math.sin(t * 5), 0.3 + 0.4 * rise);
  if (HAND) bladeSplash(t, HAND, P);
  if (hb.turn > 0.2) for (let i = 0; i < 4; i++) { const ph = (t * 1.6 + i / 4) % 1, w = rb.localToWorld(V((i % 2 ? 1 : -1) * 0.5 * ph, 0.05, 2.3 + 3.5 * ph)); spray.burst(t, t - ph * 0.9, w, { n: 2, h: 0.2, spread: 0.5 + ph, size: 1.0 + 1.2 * ph, dur: 0.9, a: 0.8 }); }
  spray.burst(t, tH1 + 0.05, V(-0.3, 0.1, -1.1), { n: 12, h: 1.3, spread: 0.9, size: 0.8, dur: 1.0 }); spray.burst(t, tH2 + 0.05, V(0.95, 0.1, -1.1), { n: 12, h: 1.3, spread: 0.9, size: 0.8, dur: 1.0 });
  spray.burst(t, C.d + 0.25, V(0.2, 0.2, -0.3), { n: 14, h: 2.0, spread: 1.6, size: 1.2, dur: 1.2 }); spray.burst(t, tR0 - 0.4, V(-1.2, 0.2, 0.2), { n: 14, h: 2.2, spread: 1.6, size: 1.2, dur: 1.3 });
  shoot({ rays: 1 - rise * 0.6 }); if (HAND) rowerArms(ida, HAND);
  if (!HAND && ida.state.noArms) { const who = t < tH2 - 0.05 ? sol1 : sol2; arm2(ida, -1, cardPt(who, 214, 304)); arm2(ida, 1, cardPt(who, 298, 304)); }      // her hands on his coat at the collar, in front of him
  // labels: Fort Adams (far right) once the wide holds it; a ring on the lamp
  const lf = lerp(tR0, tR1, 0.72); if (t > lf) { const q = project(FT.labelP, cam); leader(clamp(q[0] - 40, 700, 980), 405, [q[0], q[1] - 6], clamp(pop(t, lf))); top('Fort Adams', 370, lf, t, { size: 40, x: clamp(q[0] - 40, 780, 950), bg: TEALC }); }
  if (rise > 0.6) ringAt(LP(), 5, t, seg(t, lf - 0.5, lf - 0.2), GOLD, 42);
}
// line 5, second half: the lighthouse kitchen, warm lamplight; a soldier in a blanket by the stove; she kneels with a hand on his shoulder; his eyes open at "revive" (no method shown)
function sD2(t) {
  begin(t, RS, { fov: 40 }); rb.visible = sb.visible = false; const k = seg(t, C.d2, C.f), to = TW(5, 'revive', 0.85) - 0.15, op = t > to;
  cam.fov = 44; cam.updateProjectionMatrix(); aim(cam, V(lerp(0.85, 0.78, k), 1.36, lerp(3.25, 2.95, ease(k))), V(0.9, 0.86, -1.25)); cam.updateMatrixWorld();
  const sp = RM.stool.position; put(solK, t, sp.x, 0.52 - HIP(solK), sp.z + 0.05, { wrap: '#9A8468', armL: 0.5, armR: 0.95, armLen: 0.85, look: op ? [-0.6, 0.1] : [0, 0.3], blink: op ? blink(t, 2) : 1, brow: op ? 0.5 : 0.1, mouth: op ? 'o' : 'flat', cutY: 640, tilt: op ? 0 : 0.08 }, { tint: 0xFFE8CC });
  const shp = cardPt(solK, 256 - 92, 300);
  put(ida, t, sp.x - 0.74, 0, sp.z + 0.3, { kneel: true, look: [0.7, 0.25], brow: 0.75, mouth: 'flat' }, { tint: 0xFFE8CC });
  { const A = armTo(ida, 1, shp); put(ida, t, sp.x - 0.74, 0, sp.z + 0.3, { kneel: true, armR: A.a, armL: 0.35, armLen: A.len, look: op ? [0.7, 0.0] : [0.7, 0.25], brow: op ? 0.3 : 0.75, mouth: op ? 'smile' : 'flat' }, { tint: 0xFFE8CC }); }
  shootRoom();
  top('brought round at the lighthouse', 1345, C.d2 + 0.3, t, { size: 42, bg: TEALC });
}
function shootRoom(o = {}) { R.render(RS, cam); ctx.drawImage(document.getElementById('gl'), 0, 0); grade('#FFF0DC', '#F4E2CC', o.grade ?? 0.35); }

// =====================================================================  line 6: the gold watch opens in her palm (drawn); then the quay of Newport, 5 July 1869
function watchShot(t) {
  begin(t, RS, { fov: 40 }); const q = t - C.f, tw = TW(6, 'watch', 0.5) - 0.25, op = eout(seg(t, tw, tw + 0.35));
  aim(cam, V(1.2, 1.4, 1.6), V(1.0, 0.8, -1.6)); cam.updateMatrixWorld();
  R.render(RS, cam); ctx.filter = 'blur(14px)'; ctx.drawImage(document.getElementById('gl'), -30, -30, W + 60, H + 60); ctx.filter = 'none'; grade('#FFF0DC', '#F4E2CC', 0.3);
  const y = 820 + 8 * Math.sin(t * 1.7), x = 540;
  ctx.save(); ctx.lineJoin = ctx.lineCap = 'round'; ctx.strokeStyle = INK;
  // the sleeve (dark, pushed up), the forearm, the open palm from below
  ctx.lineWidth = 230; ctx.beginPath(); ctx.moveTo(x - 160, 1900); ctx.lineTo(x - 40, 1400); ctx.stroke(); ctx.strokeStyle = '#2E3346'; ctx.lineWidth = 210; ctx.stroke();
  ctx.strokeStyle = INK; ctx.lineWidth = 200; ctx.beginPath(); ctx.moveTo(x - 50, 1420); ctx.lineTo(x, 1060); ctx.stroke(); ctx.strokeStyle = '#FFE2C6'; ctx.lineWidth = 180; ctx.stroke();
  ctx.fillStyle = '#FFE2C6'; ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.beginPath(); ctx.ellipse(x, y + 150, 250, 200, 0, 0, 7); ctx.fill(); ctx.stroke();
  [[-200, 40, -0.5], [-90, -30, -0.15], [30, -40, 0.1], [140, -10, 0.35]].forEach(([dx, dy, a]) => { ctx.save(); ctx.translate(x + dx, y + dy); ctx.rotate(a); ctx.beginPath(); ctx.roundRect(-36, -170, 72, 190, 36); ctx.fill(); ctx.stroke(); ctx.restore(); });
  ctx.save(); ctx.translate(x + 230, y + 170); ctx.rotate(0.9); ctx.beginPath(); ctx.roundRect(-38, -150, 76, 170, 38); ctx.fill(); ctx.stroke(); ctx.restore();
  // the watch: case, crown and bow, a chain; the lid opens on its hinge; inside a white dial with hands (no letters)
  const wx = x + 10, wy = y + 120, r = 150; ctx.strokeStyle = '#B08A2A'; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(wx - 40, wy + r - 10); ctx.bezierCurveTo(wx - 120, wy + 330, wx + 160, wy + 360, wx + 260, wy + 520); ctx.stroke();
  ctx.fillStyle = '#E8B83A'; ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(wx, wy, r, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.roundRect(wx - 22, wy - r - 44, 44, 50, 10); ctx.fill(); ctx.stroke(); ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(wx, wy - r - 52, 26, Math.PI, 0); ctx.stroke();
  ctx.fillStyle = '#FFF8E8'; ctx.beginPath(); ctx.arc(wx, wy, r - 22, 0, 7); ctx.fill(); ctx.lineWidth = 5; ctx.stroke(); ctx.fillStyle = INK; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; ctx.beginPath(); ctx.arc(wx + Math.cos(a) * (r - 46), wy + Math.sin(a) * (r - 46), i % 3 ? 5 : 9, 0, 7); ctx.fill(); }
  ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(wx, wy); ctx.lineTo(wx + 52, wy - 40); ctx.moveTo(wx, wy); ctx.lineTo(wx - 14, wy - 86); ctx.stroke(); ctx.beginPath(); ctx.arc(wx, wy, 10, 0, 7); ctx.fill();
  // the lid: a gold disc hinged on the left, swinging open (squashed horizontally as it turns)
  const la = op * Math.PI * 0.92, sx = Math.cos(la); ctx.save(); ctx.translate(wx - r, wy); ctx.scale(Math.max(0.04, Math.abs(sx)), 1); ctx.fillStyle = sx > 0 ? '#F0C440' : '#C99A28'; ctx.beginPath(); ctx.arc(sx >= 0 ? r : -r, 0, r, 0, 7); ctx.fill(); ctx.lineWidth = 10 / Math.max(0.04, Math.abs(sx)); ctx.strokeStyle = INK; ctx.stroke();
  if (sx > 0) { ctx.strokeStyle = 'rgba(140,100,20,0.6)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(r, 0, r * 0.62, 0, 7); ctx.stroke(); } ctx.restore();
  ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.beginPath(); ctx.ellipse(wx - 60 + 90 * op, wy - 70, 30, 12, -0.6, 0, 7); ctx.fill();
  ctx.restore();
  const gl = 0.5 + 0.5 * Math.sin(t * 6); ctx.save(); ctx.globalAlpha = 0.5 * gl * op; ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(wx + 80, wy - 90, 16, 0, 7); ctx.fill(); ctx.restore();
  top('a gold watch from the two soldiers', 360, C.f + 0.3, t, { size: 42, bg: TEALC });
}
function sQuay(t) {
  begin(t, QS, { fov: 44 }); rb.visible = sb.visible = false; const k = seg(t, C.f2, C.g);
  S.SEA.amp = 0.35; S.SEA.big = 0.1; S.SEA.white = 0; sea2.set(t, 0, 20, 90, 0x3E95A2, 0xE6F4F2, 0x2A7480, 0);
  cam.fov = 46; cam.updateProjectionMatrix(); aim(cam, V(lerp(1.0, 0.6, ease(k)), 2.9, lerp(11.6, 10.8, ease(k))), V(-0.3, 2.45, 0.0)); cam.updateMatrixWorld();
  const qy = 1.4, sw = (i) => 0.03 * Math.sin(t * 2 + i);
  put(ida, t, 1.15, qy, 2.75, { armL: 1.05, armR: 0.3, armLen: 0.95, look: [-0.5, 0.1], mouth: 'smile', brow: 0.3 }, { sh: true });
  [[-3.4, 0.2], [-2.2, -0.4], [-1.0, 0.0], [0.2, -0.5], [-4.4, -0.9], [1.4, 0.4], [-0.3, -1.6], [2.9, -0.8]].forEach(([x, z], i) => put(folk[i], t, x, qy, z, { armL: 0.3 + (i % 3 === 0 ? 1.6 * (0.5 + 0.5 * Math.sin(t * 5 + i)) : 0), armR: 0.3, look: [x < -2 ? 0.5 : -0.5, 0], mouth: i % 2 ? 'smile' : 'grin', brow: 0.3, tilt: sw(i) }, { sh: true }));
  put(trav, t, 2.25, qy, -0.9, { armL: 0.3, armR: 0.4, look: [-0.7, 0.1], mouth: 'smile', brow: 0.3 }, { sh: true });
  R.render(QS, cam); ctx.drawImage(document.getElementById('gl'), 0, 0); grade('#FFF8EC', '#EEF4F6', 0.3);
  // the ribbon: a big bow on the new boat's bow
  prop(nb.localToWorld(V(-0.72, 0.52, 0.1)), (u) => { ctx.lineWidth = Math.max(4, u * 0.02); ctx.fillStyle = '#C8473A'; ctx.beginPath(); ctx.rect(-u * 0.07, 0, u * 0.14, u * 0.56); ctx.fill(); ctx.stroke(); const s = u * 0.0052; ctx.scale(s, s); ctx.lineWidth = 9; ctx.fillStyle = '#C8473A'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(-90, -80, -150, 10, -10, 12); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(90, -80, 150, 10, 10, 12); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 4, 18, 0, 7); ctx.fill(); ctx.stroke(); });
  top('5 July 1869: a boat from the town', 360, C.f2 + 0.25, t, { size: 42, bg: TEALC });
}

// =====================================================================  lines 7 to 9: ONE COMPOSITION ACROSS THE YEARS (ChatGPT's never-seen shot, gate 2). No cut.
// A fixed camera on the front of the keeper's house with a slight drift. The light changes by cross-fades: dusk (line 7), evening (line 8), clear day with calm water (line 9).
// Dusk and evening: the daughter trims the wick in the lit lantern, every period. Evening: her mother polishes the lantern glass on the gallery (both at work);
// her father sits at the lit parlour window. Day (January 1879): the daughter at the door with the letter; the lamp is out and the father's window is empty
// (he died in 1872, sources.md 15). The KEEPER tag: beside the lantern pointing away from her (line 7), to her father's window ("title"), to her mother ("then"),
// then it flies to the daughter's shawl ("names" to "keeper").
const LP = () => LH.lampP.clone().add(LH.position);
const HL = (x, y, z) => LH.position.clone().add(V(x, y, z)), HZF = LH.HZ / 2;
const PER = { dusk: { mode: 'dusk', az: 0.55, el: 0.06, k: 0.55, sun: 0.8, tint: [0xC98A7A, 0x9A7A8A, 0xD9A08A], amp: 0.5, lamp: [0.95, 0.8], card: 0xFFE2B8 },
  eve: { mode: 'eve', az: 0.5, el: 0.02, k: 0.45, sun: 0.35, tint: [0x5A5A7A, 0x6A5A7A, 0x8A6A80], amp: 0.4, lamp: [1, 1.1], card: 0xFFE0C4 },
  day: { mode: 'calm', az: -0.6, el: 0.5, k: 0.25, sun: 0.3, tint: [0xE6ECEE, 0xD9E2E6], amp: 0.22, lamp: [0, 0], card: 0xFFFFFF } };
// one continuous path for every period: a slow push-in throughout; it opens on the lantern, settles to hold the gallery and her father's window together,
// then descends to the door for line 9. Keys: [time, x centre, height centre, distance] in house coordinates; a smooth monotone curve through them.
const HKEYS = [[C.g, -2.35, 11.65, 10.0], [C.h, -2.1, 11.4, 9.55], [TW(8, 'title', 0.5) - 0.35, -2.0, 11.2, 9.35], [TW(8, 'father', 0.6) - 0.25, -1.4, 8.75, 12.0], [C.i - 0.1, -1.35, 8.7, 11.8], [C.i + 1.5, 1.05, 2.55, 9.4], [C.j, 1.15, 2.45, 8.8]];
function herm(t, K, ch) {
  if (t <= K[0][0]) return K[0][ch]; if (t >= K[K.length - 1][0]) return K[K.length - 1][ch];
  const sl = K.map((k, i) => { if (i === 0 || i === K.length - 1) return 0; const a = (k[ch] - K[i - 1][ch]) / (k[0] - K[i - 1][0]), b = (K[i + 1][ch] - k[ch]) / (K[i + 1][0] - k[0]); return a * b <= 0 ? 0 : 2 / (1 / a + 1 / b); });
  let i = 0; while (t > K[i + 1][0]) i++; const h = K[i + 1][0] - K[i][0], u = (t - K[i][0]) / h, u2 = u * u, u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * K[i][ch] + (u3 - 2 * u2 + u) * h * sl[i] + (-2 * u3 + 3 * u2) * K[i + 1][ch] + (u3 - u2) * h * sl[i + 1];
}
function houseCam(t) { const xc = herm(t, HKEYS, 1), yc = herm(t, HKEYS, 2), d = herm(t, HKEYS, 3); cam.fov = 44; cam.updateProjectionMatrix(); aim(cam, HL(xc, yc + 0.35, HZF + d), HL(xc, yc, HZF)); cam.updateMatrixWorld(); }
const MUMP = () => HL(LH.TX + 1.25, LH.LY, LH.TZ + 0.75);
function houseStage(t, key, alpha) {
  const P = PER[key]; hideAll(); rb.visible = sb.visible = false; houseCam(t);
  mode(P.mode, LH.position.x, LH.position.z, [0.5, 0.45, 0.75]); SKY.az = P.az; SKY.el = P.el; SKY.k = P.k; SKY.sun = P.sun; SKY.tint = P.tint; S.SEA.amp = P.amp; S.SEA.big = 0.12; S.SEA.white = key === 'day' ? 0 : 0.2;
  lamp(P.lamp[0] * (0.92 + 0.08 * Math.sin(t * 4)), P.lamp[1]);
  const lp = LP();
  if (key !== 'day') put(idaSm, t, lp.x - 0.3, lp.y - 1.2, lp.z + 0.25, { armL: 0.3, armR: 2.2 + 0.12 * Math.sin(t * 5), armLen: 0.75, look: [0.6, -0.3], brow: 0.3, mouth: 'flat', cutY: 560 }, { tint: P.card, ro: 6 });
  if (key === 'eve') { const mp = MUMP(); put(mum, t, mp.x, mp.y, mp.z, { armL: 2.05 + 0.25 * Math.sin(t * 6.5), armR: 0.35, armLen: 0.8 + 0.08 * Math.cos(t * 6.5), look: [-0.7, -0.2], brow: 0.3, mouth: 'flat' }, { tint: P.card }); }
  if (key === 'day') { const dp = HL(1.7, 1.4, HZF + 0.35); put(idaS, t, dp.x, dp.y, dp.z, { armL: 0.35, armR: 0.35, armLen: 0.82, look: [0.1, 0.6], brow: 0.5, mouth: t > TW(9, 'keeper', 0.95) + 0.05 ? 'smile' : 'flat' }); }
  seaSet(t, cam.position.x, cam.position.z - 30, 120, 0.25);
  shoot({ grade: 0.35, alpha, rays: 0 });
  if (key !== 'day') fatherWindow(t, alpha);
}
// her father's window (the upper front window right of the tower): warm lamplight, an armchair back, her father with a blanket, drawn from his card
function winQuad() { const z = HZF + 0.11, H0 = LH.H0; return [HL(-0.05, H0 + 4.325, z), HL(0.85, H0 + 4.325, z), HL(0.85, H0 + 5.675, z), HL(-0.05, H0 + 5.675, z)].map(p => project(p, cam)); }
function fatherWindow(t, alpha) {
  const c = winQuad(), x0 = Math.min(...c.map(q => q[0])), x1 = Math.max(...c.map(q => q[0])), y0 = Math.min(...c.map(q => q[1])), y1 = Math.max(...c.map(q => q[1])), w = x1 - x0, h = y1 - y0;
  ctx.save(); ctx.globalAlpha = alpha; ctx.beginPath(); c.forEach((q, i) => (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]))); ctx.closePath();
  const gr = ctx.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, '#FFE6B0'); gr.addColorStop(1, '#E8A060'); ctx.fillStyle = gr; ctx.fill(); ctx.clip();
  ctx.fillStyle = '#8A3B3E'; ctx.beginPath(); ctx.roundRect(x0 + w * 0.1, y0 + h * 0.25, w * 0.8, h * 0.8, w * 0.15); ctx.fill();
  dad.draw(t, { armL: 0.3, armR: 0.25, armLen: 1, look: [0.35, 0.1], mouth: 'flat', brow: 0.3, tilt: 0.05, blink: blink(t, 5), cutY: 640, walk: 0, stepL: 0, stepR: 0, kneel: false, noArms: false, wind: 0, wrap: null });
  const sc = w * 0.8 / 232; ctx.drawImage(dad.c, x0 + w / 2 - 256 * sc, y0 + h * 0.04 - 75 * sc, 512 * sc, 640 * sc);
  ctx.fillStyle = '#7A8E6A'; ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2, w * 0.03); ctx.beginPath(); ctx.roundRect(x0 + w * 0.12, y0 + h * 0.8, w * 0.76, h * 0.3, w * 0.06); ctx.fill(); ctx.stroke();
  ctx.restore();
  ctx.save(); ctx.globalAlpha = alpha; ctx.strokeStyle = '#F4EFE4'; ctx.lineWidth = Math.max(3, w * 0.045); ctx.beginPath(); ctx.moveTo(x0, y0 + h * 0.74); ctx.lineTo(x1, y0 + h * 0.74); ctx.stroke(); ctx.restore();
}
function sHouse(t) {
  begin(t, WD, { fov: 48 }); const hA = C.h - 0.2, iA = C.i - 0.15, f1 = seg(t, hA, hA + 0.8), f2 = seg(t, iA, iA + 0.8);
  if (t < hA) houseStage(t, 'dusk', 1);
  else if (f1 < 1) { houseStage(t, 'dusk', 1); houseStage(t, 'eve', ease(f1)); }
  else if (t < iA) houseStage(t, 'eve', 1);
  else if (f2 < 1) { houseStage(t, 'eve', 1); houseStage(t, 'day', ease(f2)); }
  else houseStage(t, 'day', 1);
  // the anchor points of the tag on screen
  const lq = project(LP(), cam), wq = winQuad(), wx1 = Math.max(...wq.map(q => q[0])), wy0 = Math.min(...wq.map(q => q[1])), wy1 = Math.max(...wq.map(q => q[1])), mq = project(MUMP().add(V(0, 1.45, 0)), cam);
  const wcx = (wq[0][0] + wx1) / 2, A = [clamp(lq[0] + 560, 560, 910), clamp(lq[1], 330, 760)], B = [clamp(wcx, 160, W - 140), wy0 - 85], Cc = [Math.min(W - 130, mq[0] + 250), mq[1] + 30];
  const t7 = TW(7, 'keepers', 0.3) - 0.1, tTi = TW(8, 'title', 0.5) - 0.15, tTh = TW(8, 'then', 0.84) - 0.05, tNa = TW(9, 'names', 0.75) + 0.05, tKe = TW(9, 'keeper', 0.95) + 0.05;
  const away = ease(seg(t, TW(7, 'not', 0.75) - 0.1, TW(7, 'not', 0.75) + 0.4)), m1 = ease(seg(t, tTi, tTi + 0.75)), m2 = ease(seg(t, tTh, tTh + 0.75));
  let x = A[0] + 40 * away, y = A[1] + 20 * away, dir = 1, rot = 0.25 * away + 0.12 * Math.sin((t - t7) * 3.2) * Math.exp(-(t - t7) * 0.8);
  if (m1 > 0) { x = lerp(x, B[0], m1); y = lerp(y, B[1], m1) - 90 * Math.sin(Math.PI * m1); dir = m1 > 0.5 ? -1 : 1; rot = 0.3 * Math.sin(Math.PI * m1) + 0.06 * Math.sin((t - tTi) * 3) * Math.exp(-(t - tTi)); }
  if (m2 > 0) { x = lerp(B[0], Cc[0], m2); y = lerp(B[1], Cc[1], m2) - 120 * Math.sin(Math.PI * m2); dir = -1; rot = -0.3 * Math.sin(Math.PI * m2) + 0.06 * Math.sin((t - tTh) * 3) * Math.exp(-(t - tTh)); }
  if (t < tNa) keeperTag(x, y, rot, 1.05 * pop(t, t7, 0.3), dir, { sx: x - dir * 30, sy: 0 });
  // labels
  { const a = 1 - seg(t, tTi - 0.2, tTi); if (a > 0) top('her mother', clamp(mq[1] + 170, 330, 1000), TW(8, 'mother', 0.2) - 0.1, t, { size: 40, x: clamp(mq[0] + 40, 200, 880), a }); }
  { const a = 1 - seg(t, C.i - 0.3, C.i - 0.1); if (a > 0 && t > tTh) top('her mother', clamp(mq[1] + 170, 330, 1000), tTh + 0.35, t, { size: 40, x: clamp(mq[0] + 40, 200, 880), a }); }
  { const tf = TW(8, 'father', 0.6) - 0.3, a = 1 - seg(t, tTh + 0.15, tTh + 0.4); if (a > 0 && t > tf) { const lx = clamp(wq[0][0] - 280, 260, 600), fy = clamp(wy0 + 40, 1290, 1330); leader(lx + 120, fy, [wq[0][0] + 6, wy0 + (wy1 - wy0) * 0.25], a * clamp(pop(t, tf))); top('her father', fy, tf, t, { size: 40, x: lx, a }); top('paralyzed by a stroke', fy + 78, tf + 0.45, t, { size: 40, x: Math.max(290, lx - 20), a }); } }
  // line 9: the letter at her hands, then large as she reads; the tag flies to her shawl and pins
  if (t > C.i) {
    top('January 1879', 420, C.i + 0.3, t, { size: 46, bg: TEALC });
    const tg = TW(9, 'government', 0.4) - 0.2, rd = ease(seg(t, tg, tg + 0.4)) * (1 - ease(seg(t, tNa, tNa + 0.35)));
    const hp = vlerp(hand(idaS, -1), hand(idaS, 1), 0.5), q = project(hp, cam), u = ppm(hp) * 0.0017, lx = lerp(q[0], 540, rd), ly = lerp(q[1] - 10, 720, rd), ls = lerp(u, 1.45, rd);
    ctx.save(); ctx.translate(lx, ly); ctx.rotate(lerp(0.04, -0.03, rd)); ctx.scale(ls, ls);
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(-260, -170, 540, 380); ctx.fillStyle = '#FBF6E8'; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.fillRect(-270, -180, 540, 370); ctx.strokeRect(-270, -180, 540, 370);
    ctx.fillStyle = '#8A8A90'; [[-150, 0.55], [-128, 0.4]].forEach(([yy, ww]) => ctx.fillRect(-270 * ww, yy, 540 * ww, 8));
    ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '900 64px Inter'; ctx.fillText('APPOINTED KEEPER', 0, -50);
    ctx.font = 'italic 700 34px "Crimson Text", Georgia, serif'; ctx.fillText('for your noble and heroic efforts', 0, 30);
    ctx.fillStyle = '#8A8A90'; for (let i = 0; i < 3; i++) ctx.fillRect(-220, 84 + i * 22, i === 2 ? 240 : 440, 7); ctx.restore();
    if (t > tNa) { const fl = seg(t, tNa, tKe), sp = project(cardPt(idaS, 314, 318), cam), fx = lerp(Cc[0], sp[0], ease(fl)), fy = lerp(Cc[1], sp[1], ease(fl)) - 160 * Math.sin(Math.PI * fl); keeperTag(fx, fy, lerp(-0.4, 0.08, fl), lerp(1.05, 0.72, ease(fl)), fl > 0.5 ? 1 : -1); flash(sp[0], sp[1], seg(t, tKe, tKe + 0.45)); }
  }
}

// =====================================================================  line 10, THE LOOP: the frame-0 camera and light. She pushes off from the rock and backs out into the whitecaps,
// the tag on her shawl; the traveler small on the rock. The postcard stamps in over the last words; then the subscribe line.
function sJ(t) {
  begin(t); mode('gale', LH.position.x, LH.position.z + 30); const P = stroke(t, 0.82, 0.1), q = t - C.j;
  const B1 = LH.position.clone().add(V(24, 0, 36)), dist = -(0.7 * q + 1.5 * Math.max(0, q - 0.7) + 0.4 * Math.max(0, q - 0.7) ** 2 / 2);
  const r = rig(t, C.j, B1, { cam: RA.cam, fx: RA.fx, fy: -250, lh: 0.17, d: dist });
  const HAND = rower(idaS, t, rb, P, { look: [-0.12, 0.12], mouth: 'flat', brow: 0.6, wind: -0.8 });
  put(trav, t, LH.position.x + 5.6, 1.4, LH.position.z + 5.0, { armL: 0.3, armR: 1.6 + 0.3 * Math.sin(t * 6), look: [0.5, 0], mouth: 'smile', brow: 0.4, wind: 0 });
  seaSet(t, cam.position.x - 6, cam.position.z - 34, 96, 0.6); bladeSplash(t, HAND, P); lamp(0.6, 0.2);
  spray.burst(t, C.j + 0.9, LH.position.clone().add(V(9, 1.0, 9)), { n: 14, h: 3.2, spread: 3, size: 2.2, dur: 1.6 }); spray.burst(t, C.j + 3.2, LH.position.clone().add(V(4, 1.0, 10)), { n: 14, h: 3.2, spread: 3, size: 2.2, dur: 1.6 });
  shoot(); rowerArms(idaS, HAND);
  { const sp = project(cardPt(idaS, 314, 318), cam), s = ppm(idaS.mesh.position) * 0.00125; keeperTag(sp[0], sp[1], 0.08 + 0.04 * Math.sin(t * 3), Math.max(0.42, s), 1); }
  postcard(t, TPC, 'NEWPORT', 'Keeper: long before the title');
}

// ---------- end card: a postcard flips in over the upper part of the frame, then the subscribe line once the last word has ended
const PC = document.createElement('canvas'); PC.width = 880; PC.height = 580; const pg = PC.getContext('2d'); let pcKey = '';
function drawCard(place, line2) {
  const g = pg, cw = 820, ch = 520; g.clearRect(0, 0, 880, 580); g.save(); g.translate(440, 290);
  g.fillStyle = '#FFF1D6'; g.fillRect(-cw / 2, -ch / 2, cw, ch);
  g.globalCompositeOperation = 'destination-out';
  for (let i = -cw / 2 + 16; i <= cw / 2; i += 32) { g.beginPath(); g.arc(i, -ch / 2, 11, 0, 7); g.fill(); g.beginPath(); g.arc(i, ch / 2, 11, 0, 7); g.fill(); }
  for (let j = -ch / 2 + 16; j <= ch / 2; j += 32) { g.beginPath(); g.arc(-cw / 2, j, 11, 0, 7); g.fill(); g.beginPath(); g.arc(cw / 2, j, 11, 0, 7); g.fill(); }
  g.globalCompositeOperation = 'source-over';
  g.strokeStyle = '#DCC8A5'; g.lineWidth = 5; g.strokeRect(-cw / 2 + 26, -ch / 2 + 26, cw - 52, ch - 52);
  // stamp: a small lighthouse on a rock, on teal, with whitecaps
  g.save(); g.translate(cw / 2 - 118, -ch / 2 + 122); g.rotate(0.07); g.fillStyle = '#FFC83D'; g.fillRect(-66, -80, 132, 160);
  g.strokeStyle = '#1b1b2f'; g.lineWidth = 4; g.strokeRect(-54, -68, 108, 136); g.fillStyle = '#2A7F88'; g.fillRect(-52, -66, 104, 132);
  g.fillStyle = '#1F5F66'; g.fillRect(-52, 40, 104, 26); g.fillStyle = '#5E5A55'; g.beginPath(); g.moveTo(-44, 46); g.quadraticCurveTo(-10, 24, 40, 46); g.closePath(); g.fill();
  g.lineJoin = 'round'; g.fillStyle = '#E6E1D5'; g.strokeStyle = '#1b1b2f'; g.lineWidth = 4; g.beginPath(); g.rect(-30, 2, 46, 34); g.fill(); g.stroke(); g.beginPath(); g.rect(-30, -26, 16, 28); g.fill(); g.stroke();
  g.fillStyle = '#FFE29A'; g.beginPath(); g.rect(-30, -40, 16, 14); g.fill(); g.stroke(); g.fillStyle = '#8A2E28'; g.beginPath(); g.moveTo(-34, -40); g.lineTo(-22, -52); g.lineTo(-10, -40); g.closePath(); g.fill(); g.stroke();
  g.strokeStyle = '#FFF1D6'; g.lineWidth = 3; [[-40, 56], [6, 60], [30, 52]].forEach(([x, y]) => { g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 6, y - 4, x + 12, y); g.stroke(); }); g.restore();
  g.save(); g.translate(cw / 2 - 240, -ch / 2 + 200); g.rotate(-0.18); g.strokeStyle = 'rgba(40,60,120,0.6)'; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, 58, 0, 7); g.stroke(); g.beginPath(); g.arc(0, 0, 44, 0, 7); g.stroke();
  g.fillStyle = 'rgba(40,60,120,0.78)'; g.font = '900 15px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('NEWPORT', 0, -13); g.font = '900 28px Inter'; g.fillText('1869', 0, 15); g.restore();
  g.textAlign = 'left'; g.textBaseline = 'alphabetic'; const x0 = -cw / 2 + 62, maxw = cw - 62 - 300;
  g.fillStyle = '#E8413A'; g.font = 'italic 700 58px "Crimson Text", Georgia, serif'; g.fillText('Greetings from', x0 + 2, -ch / 2 + 118);
  let fs = 104; g.font = `900 ${fs}px Inter`; while (g.measureText(place).width > maxw - 30 && fs > 52) { fs -= 2; g.font = `900 ${fs}px Inter`; }
  g.fillStyle = '#1b1b2f'; g.fillText(place, x0, -ch / 2 + 140 + fs * 0.86);
  let f2 = 60; g.font = `800 ${f2}px Inter`; while (g.measureText(line2).width > cw - 124 && f2 > 38) { f2 -= 2; g.font = `800 ${f2}px Inter`; }
  g.fillText(line2, x0 + 2, -ch / 2 + 340);
  g.strokeStyle = '#DCC8A5'; g.lineWidth = 4; g.beginPath(); g.moveTo(x0 + 2, ch / 2 - 110); g.lineTo(cw / 2 - 62, ch / 2 - 110); g.stroke();
  g.fillStyle = '#1b1b2f'; g.font = '900 46px Inter'; g.fillText('ODD POSTCARDS', x0 + 2, ch / 2 - 56);
  g.textAlign = 'right'; g.fillStyle = '#7a6a55'; g.font = '700 36px Inter'; g.fillText('@oddpostcards', cw / 2 - 62, ch / 2 - 58);
  g.restore();
}
const PCX = 300, PCY = 330, PCS = 0.66;
function postcard(t, t0, place, line2) {
  const k = seg(t, t0, t0 + 0.45); if (k <= 0) return;
  if (pcKey !== place + line2) { drawCard(place, line2); pcKey = place + line2; }
  const e = eback(k); ctx.save(); ctx.translate(PCX, PCY - (1 - e) * 1080); ctx.rotate(lerp(0.5, -0.045, e)); ctx.scale(PCS, PCS);
  ctx.globalAlpha = 0.3; ctx.filter = 'blur(8px)'; ctx.fillStyle = '#000'; ctx.fillRect(-396, -240, 820, 520); ctx.filter = 'none'; ctx.globalAlpha = 1;
  ctx.drawImage(PC, -440, -290);
  ctx.restore();
  const s = ease(seg(t, LAST + 0.02, LAST + 0.4)); if (s > 0) { const sub = 'NEXT POSTCARD TOMORROW · SUBSCRIBE'; ctx.save(); ctx.globalAlpha = s; ctx.font = '800 36px Inter'; const tw = ctx.measureText(sub).width + 76, ps = 0.7; ctx.translate(Math.max(PCX - 12, tw * ps / 2 + 26), PCY + PCS * 260 + 50); ctx.scale(ps, ps); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#17525A'; ctx.strokeStyle = '#FFF1D6'; ctx.lineWidth = 5; ctx.beginPath(); ctx.roundRect(-tw / 2, -38, tw, 76, 38); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#FFF1D6'; ctx.fillText(sub, 0, 1); ctx.restore(); }
}

// =====================================================================================  TIMELINE
function chip(t) {
  const era = t < C.f ? 'Newport, Rhode Island · 29 March 1869' : (t >= C.i + 1.2 && t < C.j ? 'Newport, Rhode Island · January 1879' : null);      // January: once the camera has left the lantern roof
  const a = 1 - seg(t, TPC - 0.35, TPC - 0.15); if (a <= 0) return;
  if (era) { ctx.save(); ctx.globalAlpha = a; ctx.font = '800 36px Inter'; const w = ctx.measureText(era).width + 118;
    ctx.fillStyle = 'rgba(16,22,48,0.82)'; ctx.beginPath(); ctx.roundRect(44, 128, w, 74, 37); ctx.fill(); ctx.fillStyle = '#E8413A'; ctx.beginPath(); ctx.arc(87, 159, 16, 0, 7); ctx.fill(); ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(87, 175); ctx.lineTo(87, 190); ctx.stroke();
    ctx.fillStyle = '#FFFFFF'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillText(era, 120, 166); ctx.restore(); }
  label('dramatized', W - 120, 242, { size: 28, weight: 700, bg: 'rgba(16,22,48,0.7)', a: 0.9 * a });
}
const SHOTS = [[0, sA], [C.b, sB], [C.c, sMum], [C.c2, sC], [C.c3, sC3], [C.d, sD], [C.d2, sD2], [C.f, watchShot], [C.f2, sQuay], [C.g, sHouse], [C.j, sJ]];
const CUTS = SHOTS.slice(1).map(s => s[0]);
export function frame(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none'; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  let fn = sA; for (const [t0, f] of SHOTS) if (t >= t0) fn = f;
  fn(t);
  chip(t);
  let fl = 0; for (const c of CUTS) if (t >= c && t < c + 0.1) fl = Math.max(fl, (1 - (t - c) / 0.1) * 0.22);
  finish(t, { flash: fl });
}
// measuring aid: her figure in frame 0 (top of the hair to the hip line), in pixels
window.measure = (t) => { frame(t); const a = project(cardPt(ida, 256, 70), cam), b = project(cardPt(ida, 256, 470), cam); return { top: a[1], hip: b[1], x: a[0], share: (b[1] - a[1]) / H }; };
window.frame = frame; window.DUR = TM.dur; window.CUT = C; window.ready = true;
