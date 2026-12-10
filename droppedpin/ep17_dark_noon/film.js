// Odd Postcards episode 17 (TRUE SCARY PLACE 2): the State House where noon turned to night. Hartford, Connecticut, 19 May 1780.
// Sources: T. Dwight, Travels vol. III (1822), Letter VII; S. Williams, Memoirs of the American Academy 1 (1785); McMurry et al. 2007; Univ. of Missouri 2008.
// window.frame(t) paints one frame onto #out. Every cut and event is keyed to line starts LT(i) and single words TW(line, word).
// Scenes: SCT the town (the State House at the origin, the council room on the upper floor, the street toward +z; the House room at z -200;
// a rain tub corner at x 80), SCF the Ontario forest, SCM the relief map. A camera looking toward +z puts +x on the screen left.
import { THREE, W, H, ctx, R, clamp, lerp, seg, ease, eout, ein, eback, V, vlerp, rnd, toon, flat, mesh, box, cyl, sph, cone, glow, Toon, project, label, setCaptions, finish, camera, aim, canvasTex, skyDome } from './core.js';
import * as S from './sets.js';

const TM = await (await fetch('./timing.json')).json();
const NE = await (await fetch('./ne_region.json')).json();
setCaptions(await (await fetch('./captions.json')).json());
const DUR = TM.dur, LAST = TM.lines[TM.lines.length - 1].t1;
const LT = (i) => TM.lines[i - 1].t0, LE = (i) => TM.lines[i - 1].t1, LF = (i, f) => lerp(LT(i), LE(i), f);
const TW = (l, w, f = 0.5) => { const v = TM.w[`${l}:${w}`]; if (v === undefined) console.warn(`TW fallback ${l}:${w}`); return v === undefined ? LF(l, f) : v; };
const cam = camera(40); cam.near = 0.03; cam.far = 3000; cam.updateProjectionMatrix();
const blink = (t, ph = 0) => (((t * 0.9 + Math.abs(ph) * 0.37 + 0.6) % 2.7) > 2.57 ? 1 : 0);
const pop = (t, t0, d = 0.22) => (t < t0 ? 0 : eback(seg(t, t0, t0 + d)));
const INK = '#1b1b2f', GOLD = '#FFD23F', PAPER = 'rgba(255,241,214,0.96)', TEALC = 'rgba(42,127,136,0.94)', NAVY = 'rgba(16,22,48,0.88)';
const setFov = (f) => { if (cam.fov !== f) { cam.fov = f; cam.updateProjectionMatrix(); } };

// cuts
const C = { b: LT(2) - 0.12, c: LT(3) - 0.12, d: LT(4) - 0.12, e: LT(5) - 0.12, f: LT(6) - 0.12, g: LT(7) - 0.12, h: LT(8) - 0.12, i: LT(9) - 0.12, j: LT(10) - 0.12 };
const HX = {      // the hero, one move: the tub seen from above, the ring, the fire, the smoke column, the map, the town, the window
  match: C.j - 0.12, ring: C.j + 0.22, fire: LT(11) - 0.1, rise: TW(11, 'seventeen') - 0.25, map: TW(12, 'smoke') - 0.05, mapEnd: TW(13, 'day') + 0.25,
  win: TW(13, 'likely') - 0.12, room: TW(13, 'likely') + 0.16,
};
HX.town = HX.mapEnd;
const TPC = TW(13, 'fire') - 0.3;          // the postcard stamps in

// =====================================================================  SCENE 1: THE TOWN at black noon
const SCT = new THREE.Scene(); SCT.background = new THREE.Color('#0C0907'); SCT.fog = new THREE.Fog(0x1E140D, 30, 190);
const domeT = skyDome(SCT, [[0, '#080605'], [0.28, '#120C08'], [0.4, '#22160E'], [0.47, '#30200F'], [0.5, '#3A2214'], [0.52, '#2A1A10'], [0.6, '#120C08'], [1, '#0A0806']], 900);
const hemiT = new THREE.HemisphereLight(0xA8784E, 0x1C140E, 0.6); SCT.add(hemiT);
const sunT = new THREE.DirectionalLight(0xE07A44, 1.3); sunT.castShadow = true; sunT.shadow.mapSize.set(2048, 2048); sunT.shadow.bias = -0.0015; SCT.add(sunT); SCT.add(sunT.target);
function sunAt(x, y, z, span = 12, I = 1.3) { sunT.target.position.set(x, y, z); sunT.position.set(x + S.SUN_DIR.x * 60, y + S.SUN_DIR.y * 60, z + S.SUN_DIR.z * 60); const c = sunT.shadow.camera; if (c.right !== span) { Object.assign(c, { left: -span, right: span, top: span, bottom: -span, near: 1, far: 140 }); c.updateProjectionMatrix(); } sunT.intensity = I; }
const T = S.town(SCT), SH = T.sh;
const HR = S.houseRoom(SCT, [0, 0, -200]); const HRO = V(0, 0, -200);
const RT = S.rainTub(SCT, [80, 0, 0]); const RTO = V(80, 0, 0);
// the dull red sun, its copper halo and the smoke that drifts across it (placed along SUN_DIR from the camera each frame)
const discTex = canvasTex(256, 256, (g) => { const gr = g.createRadialGradient(128, 128, 4, 128, 128, 124); gr.addColorStop(0, 'rgba(170,52,30,0.85)'); gr.addColorStop(0.3, 'rgba(150,44,26,0.6)'); gr.addColorStop(0.65, 'rgba(120,34,20,0.25)'); gr.addColorStop(1, 'rgba(100,28,16,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); });
const wispTex = canvasTex(256, 128, (g) => { const r = rnd(71); for (let i = 0; i < 40; i++) { const x = 30 + r() * 196, y = 40 + r() * 48, rr = 14 + r() * 30; const gr = g.createRadialGradient(x, y, 2, x, y, rr); gr.addColorStop(0, 'rgba(255,255,255,0.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 128); } });
function mkSun(scene, d = 800) {
  const halo = glow(0xB0482A, d * 0.3, { a: 0.32 }); scene.add(halo); const halo2 = glow(0x8A3A22, d * 0.9, { a: 0.1 }); scene.add(halo2);
  const disc = new THREE.Sprite(new THREE.SpriteMaterial({ map: discTex, transparent: true, depthWrite: false, fog: false })); disc.scale.setScalar(d * 0.16); scene.add(disc);
  const wisps = Array.from({ length: 4 }, (_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: wispTex, color: 0x24160E, transparent: true, depthWrite: false, fog: false, opacity: 0.6 })); s.scale.set(d * 0.17, d * 0.035, 1); s.userData.i = i; scene.add(s); return s; });
  return { halo, halo2, disc, wisps, d };
}
const SUNT = mkSun(SCT);
// smoke over the disc: returns the cover 0..1; tt is the loop time (the last shot runs it so the end meets frame 0)
const WISP = [[0.0, 0.9, -0.12], [0.37, 0.75, 0.1], [0.61, 1.05, -0.02], [0.83, 0.8, 0.22]];
function wispX(tt, i) { const [ph, sp] = WISP[i]; return ((ph + tt * 0.055 * sp) % 1 + 1) % 1 * 2.4 - 1.2; }
function sunCover(tt) { let c = 0; for (let i = 0; i < 4; i++) { const x = wispX(tt, i), y = WISP[i][2]; c = Math.max(c, Math.exp(-(x * x) / 0.05 - (y * y) / 0.04)); } return c; }
function placeSun(SN, dir, tt, o = {}) {
  const p = cam.position, d = SN.d; SN.disc.position.copy(p).addScaledVector(dir, d); SN.halo.position.copy(SN.disc.position); SN.halo2.position.copy(SN.disc.position);
  const right = new THREE.Vector3().crossVectors(dir, V(0, 1, 0)).normalize(), up = new THREE.Vector3().crossVectors(right, dir).normalize();
  SN.wisps.forEach((s, i) => { s.position.copy(p).addScaledVector(dir, d * 0.97).addScaledVector(right, wispX(tt, i) * d * 0.1).addScaledVector(up, WISP[i][2] * d * 0.1); s.material.opacity = o.wisp ?? 0.8; });
  const cov = sunCover(tt), dim = o.dim ?? 1; SN.disc.material.opacity = (1 - 0.45 * cov) * dim; SN.halo.material.opacity = (o.halo ?? 0.22) * (1 - 0.4 * cov) * dim;
  SN.disc.visible = SN.halo.visible = SN.halo2.visible = o.vis ?? true; SN.wisps.forEach(s => (s.visible = o.vis ?? true));
  return cov;
}
// lanterns (tin lanterns carried by people: the traveler, two House members)
const LAN = [S.lantern(SCT), S.lantern(SCT), S.lantern(SCT)]; LAN.forEach(l => (l.g.visible = false));

// =====================================================================  cast (flat inked cards)
const ALL = [];
function mk(o = {}) { const c = new Toon(o); SCT.add(c.mesh); c.mesh.visible = false; c.mesh.rotation.order = 'YXZ'; ALL.push(c); return c; }
function put(c, t, x, y, z, st = {}, o = {}) {
  c.mesh.visible = true; c.mesh.position.set(x, y, z); c.mesh.rotation.x = o.rx ?? 0; c.mesh.rotation.z = o.rz ?? 0;
  if (o.flat !== undefined) c.mesh.rotation.y = o.flat === true ? 0 : o.flat; else c.face(cam);
  c.draw(t, Object.assign({ armL: 0.2, armR: 0.2, armLen: 1, look: [0, 0], mouth: 'flat', brow: 0, tilt: 0, walk: 0, cutY: 640, stepL: 0, stepR: 0, blink: blink(t, x + z), kneel: false, noArms: false, turn: 0, lit: null }, st));
  c.mesh.material.color.set(o.tint ?? 0xffffff); c.mesh.material.opacity = o.a ?? 1; c.mesh.material.transparent = true; c.mesh.renderOrder = o.ro ?? 5;
}
const hideAll = () => { ALL.forEach(c => { c.mesh.visible = false; }); LAN.forEach(l => { l.g.visible = false; l.L.intensity = 0; }); };
const M1780 = (o) => Object.assign({ kind: 'man', old: true, ear: true, stock: '#F4EFE4', cuffs: '#EEE8DC', legs: '#2A2620', boots: '#1b1b2f', face: '#F2D3B5', queue: '#15121A', browC: '#5A5650', h: 1.9 }, o);
// the councillor (unnamed, no likeness): an older man, dark coat, white neckcloth, grey hair tied back
const MANO = M1780({ coat: '#2B2A33', coatD: '#22212A', vest: '#5A4636', hair: '#A9A59D', rolls: '#B8B4AC', h: 1.92 });
const MAN = mk(Object.assign({}, MANO, { res: 2 }));
const CO = [      // the others at the Council table: the head (presiding), two on the back side, two on the window side
  M1780({ coat: '#4A3654', coatD: '#3A2A44', vest: '#8A7A5A', hair: '#E2DED6', rolls: '#E8E4DC' }),
  M1780({ coat: '#2E3A2E', coatD: '#243024', vest: '#6A5A40', hair: '#8A8680', rolls: '#9A968E', tricorn: '#1E1A1A' }),
  M1780({ coat: '#4A3424', coatD: '#3A2818', vest: '#C8B898', hair: '#D8D4CC', rolls: '#E0DCD4', old: false }),
  M1780({ coat: '#2A3346', coatD: '#202838', vest: '#7A6A50', hair: '#9A968E', rolls: '#A8A49C' }),
  M1780({ coat: '#3A3A3E', coatD: '#2E2E32', vest: '#5A4A3A', hair: '#6A5E52', rolls: '#76695C', tricorn: '#1E1A1A', old: false }),
];
const COC = CO.map(o => mk(o)), COB = [mk(Object.assign({}, CO[3], { back: true })), mk(Object.assign({}, CO[4], { back: true }))];
// the House members (hats on when they rise)
const HMO = [M1780({ coat: '#3E3226', coatD: '#30261C', vest: '#9A8A6A', hair: '#B0ACA4', rolls: '#BCB8B0' }), M1780({ coat: '#2A3A4A', coatD: '#202E3C', vest: '#6A5A4A', hair: '#5A4A3E', rolls: '#665648', old: false }), M1780({ coat: '#4A2E2A', coatD: '#3A2420', vest: '#C8B898', hair: '#D8D4CC', rolls: '#E0DCD4' }), M1780({ coat: '#3A4234', coatD: '#2E3628', vest: '#7A6A50', hair: '#8A8680', rolls: '#969288' }), M1780({ coat: '#2E2A30', coatD: '#242028', vest: '#5A4A3A', hair: '#6E6256', rolls: '#7A6E62', old: false })];
const HM = HMO.map(o => mk(o));
const TRAV = mk({ h: 1.9 });

// =====================================================================  helpers: render, grade, labels, props
const ppm = (p) => 960 / Math.tan(cam.fov * Math.PI / 360) / Math.max(0.05, cam.position.distanceTo(p));
const gradeC = (() => { const c = document.createElement('canvas'); c.width = 64; c.height = 64; const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 64); gr.addColorStop(0, '#E0B888'); gr.addColorStop(0.55, '#F0D2A6'); gr.addColorStop(1, '#C89A70'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return c; })();
const GL = document.getElementById('gl');
function shoot(scene, o = {}) {
  domeT.position.copy(cam.position); cam.updateMatrixWorld();
  R.render(scene, cam);
  if (o.blur) { ctx.filter = `blur(${o.blur}px)`; ctx.drawImage(GL, -20, -20, W + 40, H + 40); ctx.filter = 'none'; } else ctx.drawImage(GL, 0, 0);
  const gr = o.grade ?? 0.32; if (gr > 0) { ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = gr; ctx.drawImage(gradeC, 0, 0, W, H); ctx.restore(); }
  if (o.dark) { ctx.fillStyle = `rgba(8,5,3,${o.dark})`; ctx.fillRect(0, 0, W, H); }
}
// depth of field without a second scene (episode 14): after a blurred draw, the sharp render masked softly around a point
const SNAP = document.createElement('canvas'); SNAP.width = W; SNAP.height = H; const snapG = SNAP.getContext('2d');
const OFFC = document.createElement('canvas'); OFFC.width = W; OFFC.height = H; const og = OFFC.getContext('2d');
function sharpPatch(cx, cy, rx, ry, gr = 0.32) {
  og.globalCompositeOperation = 'source-over'; og.clearRect(0, 0, W, H); og.drawImage(GL, 0, 0);
  og.globalCompositeOperation = 'destination-in'; og.save(); og.translate(cx, cy); og.scale(rx / ry, 1); const g2 = og.createRadialGradient(0, 0, ry * 0.55, 0, 0, ry); g2.addColorStop(0, 'rgba(0,0,0,1)'); g2.addColorStop(1, 'rgba(0,0,0,0)'); og.fillStyle = g2; og.fillRect(-W * 3, -H, W * 6, H * 2); og.restore(); og.globalCompositeOperation = 'source-over';
  ctx.drawImage(OFFC, 0, 0); if (gr > 0) { ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = gr; ctx.drawImage(gradeC, 0, 0, W, H); ctx.restore(); }
}
function fitSize(text, size, weight, maxw = W - 100) { ctx.font = `${weight} ${size}px Inter`; while (ctx.measureText(text).width + size * 0.9 > maxw && size > 22) { size -= 1; ctx.font = `${weight} ${size}px Inter`; } return size; }
function top(text, y, t0, t, o = {}) { const k = pop(t, t0); if (k <= 0) return; const size = fitSize(text, o.size ?? 40, o.weight ?? 800, o.maxw); label(text, o.x ?? W / 2, y, Object.assign({ size, weight: 800, bg: NAVY, color: '#FFFFFF', scale: 0.7 + 0.3 * k, fit: true }, o)); }
const paper = (o = {}) => Object.assign({ bg: PAPER, color: INK, border: INK, weight: 700 }, o);
const teal = (o = {}) => Object.assign({ bg: TEALC, color: '#FFFFFF', border: '#FFF1D6', weight: 800 }, o);
function leader(x0, y0, p, a = 1) { const q = Array.isArray(p) ? p : project(p, cam); ctx.save(); ctx.globalAlpha = a; ctx.lineCap = 'round'; ctx.setLineDash([10, 9]); ctx.strokeStyle = '#FFF1D6'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(q[0], q[1]); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = '#FFF1D6'; ctx.beginPath(); ctx.arc(q[0], q[1], 9, 0, 7); ctx.fill(); ctx.restore(); }
function ring2d(q, r, a = 1, col = GOLD, t = 0) { ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = col; ctx.lineWidth = 7; ctx.setLineDash([16, 11]); ctx.lineDashOffset = -t * 40; ctx.beginPath(); ctx.arc(q[0], q[1], r, 0, 7); ctx.stroke(); ctx.restore(); }
// a hand seen from above (palm down), wrist at (x, y), fingers toward -y before the rotation; a sleeve and a cuff behind it
function drawHand(x, y, u, rot, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.globalAlpha = o.a ?? 1; ctx.lineJoin = ctx.lineCap = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = Math.max(3, u * 0.075);
  if (o.shadow) { ctx.save(); ctx.translate(u * 0.12 * o.shadow, u * 0.22 * o.shadow); ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.roundRect(-u * 0.55, -u * 1.3, u * 1.1, u * 1.5, u * 0.3); ctx.fill(); ctx.restore(); }
  if (o.sleeve) { ctx.fillStyle = o.sleeve; ctx.beginPath(); ctx.moveTo(-u * 0.6, u * 0.25); ctx.lineTo(u * 0.6, u * 0.25); ctx.lineTo(u * 0.85, u * 4); ctx.lineTo(-u * 0.85, u * 4); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  if (o.cuff) { ctx.fillStyle = o.cuff; ctx.beginPath(); ctx.roundRect(-u * 0.62, u * 0.02, u * 1.24, u * 0.4, u * 0.12); ctx.fill(); ctx.stroke(); }
  ctx.fillStyle = o.skin ?? '#F0D2B4';
  [[-0.34, 0.6], [-0.12, 0.72], [0.1, 0.7], [0.3, 0.56]].forEach(([fx, fl]) => { ctx.beginPath(); ctx.roundRect(u * fx - u * 0.1, -u * 0.5 - u * fl, u * 0.2, u * fl + u * 0.25, u * 0.1); ctx.fill(); ctx.stroke(); });
  ctx.beginPath(); ctx.ellipse(u * (o.thumb ?? 1) * 0.5, -u * 0.2, u * 0.13, u * 0.32, -(o.thumb ?? 1) * 0.7, 0, 7); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.roundRect(-u * 0.46, -u * 0.62, u * 0.92, u * 0.74, u * 0.24); ctx.fill(); ctx.stroke();
  if (o.light) { ctx.globalAlpha = (o.a ?? 1) * o.light; ctx.fillStyle = 'rgba(255,150,80,0.5)'; ctx.beginPath(); ctx.roundRect(-u * 0.46, -u * 0.62, u * 0.5, u * 0.74, u * 0.24); ctx.fill(); }
  ctx.restore();
}
// a bird silhouette with a thin warm rim (dark birds on a dark sky need it)
function bird(x, y, s, flap, a = 1) { ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.lineJoin = ctx.lineCap = 'round'; const wy = -Math.sin(flap) * s * 0.9; ctx.beginPath(); ctx.moveTo(-s * 1.4, wy); ctx.quadraticCurveTo(-s * 0.6, wy * 0.2 - s * 0.2, 0, s * 0.1); ctx.quadraticCurveTo(s * 0.6, wy * 0.2 - s * 0.2, s * 1.4, wy); ctx.strokeStyle = '#C88A5A'; ctx.lineWidth = s * 0.42 + 3; ctx.stroke(); ctx.strokeStyle = '#0E0A08'; ctx.lineWidth = s * 0.42; ctx.stroke(); ctx.fillStyle = '#0E0A08'; ctx.beginPath(); ctx.ellipse(0, s * 0.15, s * 0.42, s * 0.24, 0, 0, 7); ctx.fill(); ctx.restore(); }

// =====================================================================  THE COUNCIL ROOM shots
const FL = S.FLOOR, WIN = 2, WXm = S.WX[WIN];            // the frame-0 window (x = 1.8): on the screen left when looking toward +z
const MANP = V(1.05, FL, 4.95);                          // where he stands at the window
const A0 = { p: V(1.36, 5.62, 2.6), l: V(1.45, 4.95, 5.85) }, A1 = { p: V(1.38, 5.6, 2.92), l: V(1.45, 4.95, 5.85) };
function camA(k, sway = 0) { aim(cam, vlerp(A0.p, A1.p, k).add(V(sway, 0, 0)), vlerp(A0.l, A1.l, k)); }
const MUNT_IN = new THREE.Color('#24180F'), MUNT_OUT = new THREE.Color('#B8A890');
function councilLight(k = 1, chairs = [1, 1, 1, 1, 1, 1]) { hemiT.intensity = 0.5 * k; hemiT.color.set(0xA8784E); sunAt(0.5, 5.2, 3.2, 9, 1.5 * k); SH.chairs.forEach((c, i) => (c.visible = !!chairs[i])); }
// the man at the window as in frame 0; tt is the loop time for the smoke over the sun, step the dim at "black"
function manAtWindow(t, tt, o = {}) {
  const cov = placeSun(SUNT, S.SUN_DIR, tt, { dim: 1 - (1 - (o.step ?? 1)) * 1.8 }); const lk = (1 - 0.3 * cov) * (o.step ?? 1);
  const grip = o.grip ?? 0;
  put(MAN, t, MANP.x, FL, MANP.z, { look: [-0.72, -0.5], mouth: 'worry', brow: 0.75, turn: -0.5, armL: lerp(1.0, 1.18, grip), armLen: 1.05, armR: 0.12, lit: { side: -1, k: 0.85 * lk, shade: 0.9 }, tilt: 0.01 * Math.sin(t * 0.8) }, { tint: new THREE.Color(1.0, 0.86, 0.74).multiplyScalar(0.72 + 0.28 * lk) });
  return lk;
}
function traveler(t, x, z, o = {}) {
  put(TRAV, t, x, S.gy(z), z, { look: o.look ?? [0.3, -0.8], mouth: 'flat', brow: 0.3, armR: o.armR ?? 0.55 }, { tint: o.tint ?? 0xC8A888 });
  // the lantern in his right hand
  const c = TRAV, s = c.state, h = c.h, a = s.armR, L = 108, px = 256 + (86 + Math.sin(a) * L), py = 320 + Math.cos(a) * L, ry = c.mesh.rotation.y, lx = (px - 256) / 512 * 0.8 * h, ly = (640 - py) / 640 * h;
  const l = LAN[0]; l.g.visible = true; l.g.position.set(c.mesh.position.x + lx * Math.cos(ry), c.mesh.position.y + ly - 0.28, c.mesh.position.z - lx * Math.sin(ry) + 0.05); l.L.intensity = o.light ?? 2.2; l.f.material.opacity = 0.95; l.f.scale.setScalar(o.glow ?? 1.1);
}
// ---- A, frame 0 (line 1): the councillor at the window, lit copper; the black-brown sky with the dull red sun; the town below, the traveler with a lantern
function sA(t, o = {}) {
  hideAll(); councilLight(1, [1, 1, 1, 1, 0, 0]); SH.MUNT.color.copy(MUNT_IN); setFov(48);
  const k = o.k ?? ease(seg(t, 0, C.b + 0.4));
  if (o.camK !== undefined) { const back = A0.p.clone().addScaledVector(A1.p.clone().sub(A0.p), -1.4); aim(cam, vlerp(back, A0.p, o.camK), A0.l); } else camA(k * 0.85, 0.02 * Math.sin(t * 0.5) * k);
  const tb = TW(1, 'black'), step = o.step ?? (1 - 0.2 * ease(seg(t, tb - 0.1, tb + 0.4)));
  const grip = o.grip ?? ease(seg(t, TW(1, 'looks') - 0.2, TW(1, 'looks') + 0.5));
  manAtWindow(t, o.tt ?? t, { step, grip });
  LIT(step);
  shoot(SCT, { grade: 0.28 });
  // the sun label with its leader, from "looks"
  const tl = o.noLabel ? 1e9 : TW(1, 'looks') - 0.15;
  if (t > tl && t < C.b + 0.1) { const q = project(SUNT.disc.position, cam), a = clamp((t - tl) / 0.2); leader(LBX, LBY - 30, [q[0], q[1]], a); top('the sun: deep red for days', LBY, tl, t, paper({ size: 40, x: LBX })); }
}
const LBX = 300, LBY = 445;      // the sun label in frame 0
function LIT(k = 1) { S.LITGLOW.forEach((s, i) => { s.material.opacity = 0.5 * k * (0.85 + 0.15 * Math.sin(i * 3.1)); }); }
// ---- B (line 2): closer on his face from outside, through the glass; the red disc reflected in a pane; behind him, soft, three councillors turn to the window
const headPt = (c, base = c.mesh.position.y) => V(c.mesh.position.x, base + 0.664 * c.h, c.mesh.position.z);
const headR = (c) => ppm(headPt(c)) * 0.16 * c.h;
function softAround(c, blurPx, gr = 0.3) { const q = project(headPt(c), cam), r = headR(c); shoot(SCT, { blur: blurPx, grade: 0 }); sharpPatch(q[0], q[1] + r * 0.9, r * 1.9, r * 2.9, gr); }
function sB(t) {
  hideAll(); councilLight(); SH.MUNT.color.copy(MUNT_OUT); setFov(40);
  const k = ease(seg(t, C.b, C.c + 0.2)); aim(cam, V(1.8, 5.5, lerp(7.5, 7.32, k)), V(1.77, 5.14, 4.85));
  const cov = placeSun(SUNT, S.SUN_DIR, t, { vis: false }); const lk = 1 - 0.3 * cov;
  const tj = TW(2, 'judgment'), turn = ease(seg(t, tj - 0.35, tj + 0.35));
  put(MAN, t, 1.77, FL, 4.85, { look: [0.1, -0.55], mouth: 'worry', brow: 0.8, turn: 0.06, armL: 0.25, armR: 0.25, lit: { side: 1, k: 0.55 * lk, shade: 0.35 } }, { tint: new THREE.Color(1.0, 0.86, 0.74).multiplyScalar(0.82 + 0.18 * lk) });
  // three at the table behind him; they turn from the table to the window
  seated(COC[1], t, 0.85, 1.5, { look: [lerp(-0.8, 0.25, turn), lerp(0.3, -0.15, turn)], turn: lerp(-0.5, 0.15, turn), mouth: turn > 0.5 ? 'o' : 'flat', brow: 0.6 * turn }, 0xC09070);
  seated(COC[2], t, 2.75, 1.7, { look: [lerp(0.8, -0.2, turn), lerp(0.3, -0.15, turn)], turn: lerp(0.5, -0.1, turn), mouth: 'flat', brow: 0.5 * turn }, 0xC09070);
  seated(COC[0], t, 0.55, 0.45, { look: [lerp(-0.8, 0.3, turn), lerp(0.3, -0.1, turn)], turn: lerp(-0.4, 0.2, turn), mouth: 'flat', brow: 0.4 * turn }, 0xB08868);
  softAround(MAN, 8, 0.3);
  // the reflection of the red disc in an upper pane, and a copper sheen on the glass
  const rx = 870 - 30 * k, ry = 290; ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g2 = ctx.createRadialGradient(rx, ry, 4, rx, ry, 150); g2.addColorStop(0, `rgba(160,48,28,${0.55 - 0.2 * cov})`); g2.addColorStop(0.4, `rgba(130,38,22,${0.3 - 0.1 * cov})`); g2.addColorStop(1, 'rgba(100,30,16,0)'); ctx.fillStyle = g2; ctx.fillRect(rx - 160, ry - 160, 320, 320); ctx.restore();
  ctx.save(); ctx.globalAlpha = 0.5 * cov; ctx.fillStyle = '#24160E'; ctx.beginPath(); ctx.ellipse(rx - 40 + 120 * ((t * 0.3) % 1), ry + 6, 110, 14, 0, 0, 7); ctx.fill(); ctx.restore();
  ctx.save(); ctx.globalAlpha = 0.1; const sh = ctx.createLinearGradient(0, 0, W, H); sh.addColorStop(0, 'rgba(255,170,120,0)'); sh.addColorStop(0.35, 'rgba(255,170,120,1)'); sh.addColorStop(0.45, 'rgba(255,170,120,0)'); ctx.fillStyle = sh; ctx.fillRect(0, 0, W, H); ctx.restore();
  top('many believe: Judgment Day', 1345, TW(2, 'believe') - 0.1, t, paper({ size: 42 }));
}
// ---- E (line 5): the Council table seen down its length from the head's end; the head gestures to the door; at "opinion" every head turns to the man at the far end; push in
const TBX = 0.3, TBZ = 2.2, ENDX = 3.05;
function seated(c, t, x, z, st, tint = 0xD8B090) { put(c, t, x, FL - 0.3, z, Object.assign({ cutY: 470, mouth: 'flat' }, st), { tint }); }
const SEAT = { head: [-2.45, TBZ], b1: [0.3, 1.15], b2: [1.7, 1.15], w1: [0.3, 3.25], w2: [1.7, 3.25] }, SE = { b1: [1.0, 1.15], b2: [2.0, 1.15], w1: [1.0, 3.25], w2: [2.0, 3.25] };
function sE(t) {
  hideAll(); councilLight(1, [0, 0, 0, 0, 0, 0]); SH.MUNT.color.copy(MUNT_IN); setFov(46); placeSun(SUNT, S.SUN_DIR, t, { vis: false });
  const op = TW(5, 'opinion'), tn = ease(seg(t, op - 0.35, op + 0.3)), push = ease(seg(t, op - 0.25, C.f + 0.3)), k = ease(seg(t, C.e, C.f));
  aim(cam, vlerp(V(-7.2, 5.9, 3.4).add(V(0.4 * k, 0, -0.1 * k)), V(-0.8, 5.75, 2.5), push), vlerp(V(3.4, 4.2, 1.7), V(3.05, 5.0, 2.2), push));
  const gest = ease(seg(t, TW(5, 'debates') - 0.25, TW(5, 'debates') + 0.25)) * (1 - ease(seg(t, op - 0.45, op - 0.05)));
  const lb = [lerp(0.55, 0.15, tn), lerp(0.1, -0.5, tn)], lw = [lerp(-0.55, -0.15, tn), lerp(0.1, -0.5, tn)];
  if (cam.position.x < -4.9) put(COC[0], t, SEAT.head[0], FL, SEAT.head[1], { cutY: 640, armL: lerp(0.25, 1.75, gest), armR: 0.25, look: tn > 0 ? [lerp(-0.8, 0.1, tn), lerp(0, -0.6, tn)] : [-0.8, -0.1], turn: lerp(-0.45, 0.0, tn), brow: 0.4, mouth: gest > 0.3 && Math.sin(t * 18) > 0 ? 'talk' : 'flat' }, { tint: 0xE0B898 });
  seated(COC[1], t, ...SE.b1, { look: lb, turn: lerp(0.5, 0.2, tn), brow: 0.4 + 0.3 * tn }); seated(COC[2], t, ...SE.b2, { look: lb, turn: lerp(0.5, 0.2, tn), brow: 0.3 + 0.3 * tn });
  seated(COC[3], t, ...SE.w1, { look: lw, turn: lerp(-0.5, -0.2, tn), brow: 0.4 + 0.3 * tn }, 0xE8C0A0); seated(COC[4], t, ...SE.w2, { look: lw, turn: lerp(-0.5, -0.2, tn), brow: 0.3 + 0.3 * tn }, 0xE8C0A0);
  seated(MAN, t, ENDX, TBZ, { look: [lerp(-0.4, 0, tn), lerp(0.1, 0.1, tn)], turn: lerp(-0.3, 0, tn), brow: 0.25 + 0.3 * tn, mouth: 'firm', lit: { side: 1, k: 0.6 } }, 0xF8D2B0);
  shoot(SCT, { grade: 0.3 });
}
// ---- F (line 6, his words): close on him at the table's end; he rises
function sF(t) {
  hideAll(); councilLight(1, [1, 0, 1, 1, 1, 1]); SH.MUNT.color.copy(MUNT_IN); setFov(40); placeSun(SUNT, S.SUN_DIR, t, { vis: false });
  const rise = ease(seg(t, C.f, C.f + 0.7)), k = ease(seg(t, C.f, C.g));
  aim(cam, V(lerp(2.05, 2.15, k), lerp(5.5, 5.64, rise), lerp(4.75, 4.55, k)), V(ENDX, lerp(4.95, 5.25, rise), TBZ));
  const L = TM.lines[5], talk = t > L.t0 && t < L.t1 ? (Math.sin(t * 23) > 0 ? 'talk' : 'firm') : 'firm';
  put(MAN, t, ENDX, lerp(FL - 0.3, FL, rise), TBZ, { cutY: lerp(470, 640, rise), look: [-0.35, 0], turn: -0.3, brow: 0.35, mouth: talk, armL: 0.25, armR: 0.3, lit: { side: 1, k: 0.75, shade: 0.7 } }, { tint: 0xF8D2AE });
  seated(COC[2], t, ...SEAT.b2, { look: [0.9, 0], turn: 0.5, brow: 0.5 }, 0xC09A80);
  softAround(MAN, 5, 0.3);
  top('his words, as a friend printed them', 400, LT(6) + 0.05, t, paper({ size: 38 }));
}
// ---- G (line 7): the camera circles behind the table: the others' faces, the black windows; his palm flat on the papers at "duty"
const GK = [[V(6.3, 6.3, 1.2), V(0.6, 4.55, 2.45)], [V(4.6, 6.2, -0.6), V(0.6, 4.8, 3.2)], [V(3.7, 6.3, -0.9), V(0.7, 4.75, 3.4)], [V(2.8, 5.8, -0.9), V(2.78, 5.2, 2.2)]];
const COBK = [mk(Object.assign({}, CO[1], { back: true })), mk(Object.assign({}, CO[2], { back: true }))];
function gKey(t) { const du = TW(7, 'duty'), ks = [C.g, TW(7, 'coming'), TW(7, 'says') + 0.2, TW(7, 'doing') - 0.1]; let i = 0; while (i < 2 && t > ks[i + 1]) i++; const f = ease(seg(t, ks[i], ks[i + 1])); const P0 = GK[i], P1 = GK[i + 1]; const l = vlerp(P0[1], P1[1], f); if (i === 2) l.lerp(V(ENDX, 5.4, TBZ), Math.sin(Math.PI * f) * 0.4); return [vlerp(P0[0], P1[0], f), l]; }
function sG(t) {
  hideAll(); SH.MUNT.color.copy(MUNT_IN); setFov(44); placeSun(SUNT, S.SUN_DIR, t, { vis: false });
  const du = TW(7, 'duty'), [cp, cl] = gKey(t); aim(cam, cp, cl);
  const back = cam.position.z < 1.15, st = { brow: 0.5, mouth: 'flat' };
  councilLight(1, back ? [1, 0, 0, 0, 1, 1] : [1, 0, 1, 1, 1, 1]);
  seated(COC[0], t, ...SEAT.head, Object.assign({ look: [0.8, 0], turn: 0.4 }, st), 0xD8B090);
  if (!back) { seated(COC[1], t, ...SEAT.b1, Object.assign({ look: [0.7, 0], turn: 0.4 }, st)); seated(COC[2], t, ...SEAT.b2, Object.assign({ look: [0.7, 0], turn: 0.4 }, st)); }
  const lw = back ? [0.75, -0.05] : [0.6, 0];
  seated(COC[3], t, ...SEAT.w1, Object.assign({ look: lw, turn: 0.35 }, st), 0xE8C0A0); seated(COC[4], t, ...SEAT.w2, Object.assign({ look: lw, turn: 0.4 }, st), 0xE8C0A0);
  const side = cam.position.x > ENDX ? -1 : 1, down = ease(seg(t, du - 0.5, du));
  const reach = ease(seg(t, du - 0.45, du - 0.05));
  put(MAN, t, ENDX, FL, TBZ, { look: [side * 0.3, lerp(0.1, 0.5, down)], turn: side * 0.25, brow: 0.4, mouth: 'firm', armL: 0.25, armR: lerp(0.3, 1.02, reach), armLen: lerp(1, 1.3, reach), lit: { side: 1, k: 0.6 } }, { tint: 0xF8D2AE });
  shoot(SCT, { grade: 0.3 });
  // his palm comes down flat on the papers at "duty": a flat hand drawn over the end of the card's arm
  if (reach > 0.02 && cam.position.x < ENDX) { const s = MAN.state, h = MAN.h, a = s.armR, L = 108 * s.armLen, px = 256 + 86 + Math.sin(a) * L, py = 320 + Math.cos(a) * L, ry = MAN.mesh.rotation.y, lx = (px - 256) / 512 * 0.8 * h, ly = (640 - py) / 640 * h;
    const hp = V(MAN.mesh.position.x + lx * Math.cos(ry), MAN.mesh.position.y + ly, MAN.mesh.position.z - lx * Math.sin(ry)), q = project(hp, cam), sp = project(V(MAN.mesh.position.x + (86 / 512 * 0.8 * h) * Math.cos(ry), FL + (320 / 640) * h, MAN.mesh.position.z - (86 / 512 * 0.8 * h) * Math.sin(ry)), cam);
    const land = ease(seg(t, du - 0.12, du + 0.05)), u2 = ppm(hp) * 0.095, rot = Math.atan2(q[0] - sp[0], -(q[1] - sp[1]));
    ctx.save(); ctx.translate(q[0], q[1]); ctx.scale(1, lerp(0.85, 0.62, land)); drawHand(0, 0, u2, rot, { a: clamp(reach * 3), thumb: -1, light: 0.5, shadow: 1 - land }); ctx.restore();
    if (land > 0 && land < 1) { ctx.save(); ctx.globalAlpha = 1 - land; ctx.strokeStyle = '#FFF1D6'; ctx.lineWidth = 5; for (let j = 0; j < 3; j++) { const aa = -1.2 + j * 0.6; ctx.beginPath(); ctx.moveTo(q[0] + Math.cos(aa) * u2 * 1.3, q[1] + Math.sin(aa) * u2 * 1.3 - u2 * 0.4); ctx.lineTo(q[0] + Math.cos(aa) * u2 * (1.6 + land), q[1] + Math.sin(aa) * u2 * (1.6 + land) - u2 * 0.4); ctx.stroke(); } ctx.restore(); }
  }
}
// ---- H (line 8, his words): close on him, an unlit candlestick in the foreground, the black window behind; hold on his face
function sH(t) {
  hideAll(); councilLight(1, [1, 0, 1, 1, 1, 1]); SH.MUNT.color.copy(MUNT_IN); setFov(40);
  const k = ease(seg(t, C.h, C.i)); aim(cam, V(lerp(1.75, 1.85, k), 5.6, lerp(0.35, 0.55, k)), V(ENDX, 5.3, TBZ));
  placeSun(SUNT, S.SUN_DIR, t, { vis: false });
  const L = TM.lines[7], talk = t > L.t0 && t < L.t1 ? (Math.sin(t * 21) > 0 ? 'talk' : 'firm') : 'firm';
  { const wp = V(5.5, 6.6, 5.9), d = wp.clone().sub(cam.position).normalize(); ELMGLOW.position.copy(cam.position).addScaledVector(d, 400); ELMGLOW.visible = true; }
  seated(COC[4], t, ...SEAT.w2, { look: [0.8, 0], turn: 0.45, brow: 0.5 }, 0xB89070);
  put(MAN, t, ENDX, FL, TBZ, { look: [-0.45, -0.05], turn: -0.35, brow: 0.3, mouth: talk, armL: 0.2, armR: 0.35, lit: { side: -1, k: 0.75, shade: 0.6 } }, { tint: 0xF8D2AE });
  softAround(MAN, 3, 0.3); ELMGLOW.visible = false;
}
// ---- D (line 4): the House of Representatives: members rise, put on their hats and file out with lanterns; the benches empty
function sD(t) {
  hideAll(); hemiT.intensity = 0.75; sunAt(HRO.x, 2, HRO.z, 9, 0.0); setFov(50);
  const t0 = LT(4) + 0.05, pan = ease(seg(t, t0 + 0.9, C.e + 0.2));
  aim(cam, HRO.clone().add(vlerp(V(0.2, 3.4, 5.4), V(1.8, 3.2, 5.2), pan)), HRO.clone().add(vlerp(V(0.3, 0.35, -1.6), V(4.4, 0.55, -1.2), pan)));
  const seats = [[-1.2, 0.2], [0.6, 0.2], [-0.4, -1.4], [1.4, -1.4], [0.4, -3.0]];
  seats.forEach(([sx, sz], i) => {
    const tr = t0 + [0.1, 0, 0.25, 0.15, 0.35][i], rise = ease(seg(t, tr, tr + 0.4)), go = seg(t, tr + 0.5, tr + 0.5 + 2.6 + i * 0.1);
    const c = HM[i]; c.o.tricorn = t > tr + 0.3 ? (i % 2 ? '#1E1A1A' : '#2A2220') : undefined;
    const ax = 4.4, d1 = Math.abs(ax - sx), d2 = V(ax, 0, sz).distanceTo(V(6.6, 0, -1.4)), u = go * (d1 + d2), inAisle = u > d1;
    const x = inAisle ? lerp(ax, 6.6, (u - d1) / d2) : lerp(sx, ax, u / d1), z = inAisle ? lerp(sz, -1.4, (u - d1) / d2) : sz;
    if (go >= 0.999) return;
    put(c, t, HRO.x + x, lerp(-0.3, 0, rise), HRO.z + z, { cutY: lerp(470, 640, rise), walk: go > 0 ? t * 10 : 0, look: [go > 0 ? 0.7 : 0, 0.05], turn: go > 0 ? 0.45 : 0, brow: 0.6, mouth: 'worry', armR: i === 1 || i === 3 ? 0.55 : 0.2, armL: 0.2 }, { tint: 0xE0BC9C });
    if ((i === 1 || i === 3) && rise > 0.3) { const s = c.state, h = c.h, a = s.armR, L = 108, px = 256 + (86 + Math.sin(a) * L), py = 320 + Math.cos(a) * L, ry = c.mesh.rotation.y, lx = (px - 256) / 512 * 0.8 * h, ly = (640 - py) / 640 * h; const l = LAN[i === 1 ? 1 : 2]; l.g.visible = true; l.g.position.set(c.mesh.position.x + lx * Math.cos(ry), c.mesh.position.y + ly - 0.3, c.mesh.position.z - lx * Math.sin(ry) + 0.05); l.L.intensity = 3.0; l.f.material.opacity = 0.95; }
  });
  shoot(SCT, { grade: 0.3 });
  top('the House: adjourned', 400, TW(4, 'adjourns') - 0.1, t, paper({ size: 42 }));
}
// ---- C (line 3): the first view outside: candle-lit windows; birds drop into a dark elm and go still; hens hop onto their roost, a rooster crows on the fence
const HENS = Array.from({ length: 4 }, (_, i) => S.chicken(T.yard, { body: ['#8A5A34', '#E6DCC8', '#6A4228', '#B88A5A'][i], s: 1.0 }));
const ROO = S.chicken(T.yard, { body: '#9A4A2A', tail: '#1E3A2E', comb: 0.12, s: 1.2 });
const ELMGLOW = glow(0xC8642E, 560, { a: 0.95 }); SCT.add(ELMGLOW); ELMGLOW.visible = false;
const STREETL = [new THREE.PointLight(0xFFA050, 0, 12, 1.5), new THREE.PointLight(0xFFA050, 0, 12, 1.5)]; STREETL[0].position.set(8.2, 2.0, 16); STREETL[1].position.set(8.2, 3.2, 24.5); STREETL.forEach(l => SCT.add(l));
function chickens(t) {
  const hb = T.henHouse.position, bar = V(hb.x - 1.15, hb.y + 0.95, hb.z);
  const t0 = TW(3, 'chickens') - 0.1;
  HENS.forEach((c, i) => { const from = V(hb.x - 2.3 + (i % 2) * 0.6, hb.y, hb.z - 1.1 + i * 0.7), to = V(bar.x, bar.y - 0.03, hb.z - 1.2 + i * 0.75); const th = t0 + i * 0.28, k = ease(seg(t, th, th + 0.45)); const p = vlerp(from, to, k); p.y += Math.sin(Math.PI * k) * 0.55; c.g.position.copy(p); c.g.rotation.y = -Math.PI / 2 + (k < 1 ? 0.5 * Math.sin(i * 2) : 0); c.head.rotation.x = k > 0.99 ? 0.4 : -0.1 * Math.sin(t * 6 + i); });
  const tc = TW(3, 'chickens') + 0.1, crow = ease(seg(t, tc, tc + 0.3)) * (1 - ease(seg(t, tc + 1.3, tc + 1.7)));
  ROO.g.position.set(6.2, S.gy(35.4) + 1.15, 35.4); ROO.g.rotation.y = -Math.PI / 2 - 0.5; ROO.head.rotation.x = -0.8 * crow; ROO.g.rotation.x = -0.15 * crow;
  return crow;
}
const BIRDS = Array.from({ length: 12 }, (_, i) => { const r = rnd(90 + i); return { x0: 9.6 + (r() - 0.5) * 16, y0: 16 + r() * 5, z0: 28 + (r() - 0.5) * 12, x1: 9.6 + (r() - 0.5) * 4, y1: 9.6 + r() * 2.6, z1: 28.2 + (r() - 0.5) * 4, d: r() * 0.5, f: 9 + r() * 5 }; });
function sC(t) {
  hideAll(); hemiT.intensity = 1.15; sunAt(6, 2, 30, 18, 0.6); setFov(46); SH.MUNT.color.copy(MUNT_OUT); domeT.material.color.setScalar(1.6); STREETL.forEach(l => (l.intensity = 2.6));
  const u = seg(t, C.c, C.d), tb = TW(3, 'birds'), tc = TW(3, 'chickens');
  // one move along the street: the lit windows, up to the elm with its birds, down to the yard
  const P = [[0, V(1.2, 1.8, 17.0), V(12, 2.9, 19.6)], [seg(tb - 0.7, C.c, C.d), V(-1.2, 2.4, 19.5), V(10.5, 5.0, 24.6)], [seg(tb + 0.1, C.c, C.d), V(-3.5, 3.2, 22.0), V(9.6, 9.2, 28.6)], [seg(tb + 0.75, C.c, C.d), V(-3.2, 3.2, 24.5), V(9.0, 7.6, 30.0)], [seg(tc - 0.1, C.c, C.d), V(3.4, 2.65, 30.3), V(7.4, 2.25, 35.2)], [1, V(3.7, 2.6, 30.7), V(7.4, 2.2, 35.3)]];
  let i = 0; while (i < P.length - 2 && u > P[i + 1][0]) i++; const f = ease(seg(u, P[i][0], P[i + 1][0]));
  aim(cam, vlerp(P[i][1], P[i + 1][1], f), vlerp(P[i][2], P[i + 1][2], f));
  domeT.position.copy(cam.position); placeSun(SUNT, S.SUN_DIR, t);
  { const cr = V(9.6, 9.4 + S.gy(28), 28.2), d = cr.clone().sub(cam.position).normalize(); ELMGLOW.position.copy(cam.position).addScaledVector(d, 400).add(V(0, -30, 0)); ELMGLOW.visible = true; }
  traveler(t, 9.0, 40.0, { look: [-0.6, -0.2], glow: 1.0, light: 1.8, tint: 0xF0D2B0 });
  if (u > seg(tc - 0.6, C.c, C.d)) { STREETL[1].position.set(7.6, 2.8, 33.6); hemiT.intensity = 1.4; } else STREETL[1].position.set(8.2, 3.2, 24.5);
  const crow = chickens(t); LIT(1);
  shoot(SCT, { grade: 0.28 });
  domeT.material.color.setScalar(1); STREETL.forEach(l => (l.intensity = 0)); ELMGLOW.visible = false;
  // birds drop into the elm and go still
  BIRDS.forEach((b, i) => { const k = ease(seg(t, tb - 0.6 + b.d, tb + 0.7 + b.d)); if (k <= 0 || k >= 1) return; const p = V(lerp(b.x0, b.x1, k), lerp(b.y0, b.y1, k), lerp(b.z0, b.z1, k)), q = project(p, cam); if (q[2] > 1) return; bird(q[0], q[1], ppm(p) * 0.26 + 8, t * b.f, 1 - ein(seg(k, 0.85, 1))); });
  // the rooster's crow: three short arcs from the beak
  if (crow > 0.05) { const q = project(V(6.2, S.gy(35.4) + 1.75, 35.25), cam); if (q[2] < 1) { ctx.save(); ctx.strokeStyle = '#FFF1D6'; ctx.lineCap = 'round'; for (let j = 0; j < 3; j++) { const ph = ((t * 1.6 + j / 3) % 1); ctx.globalAlpha = crow * (1 - ph); ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(q[0], q[1], 30 + ph * 90, -Math.PI * 0.95, -Math.PI * 0.55); ctx.stroke(); } ctx.restore(); } }
  if (t > tc - 0.1) top('roosters crow as if at dawn', 400, tc - 0.1, t, paper({ size: 40 }));
}
// ---- I (line 9): a rain tub at a house corner; dark sooty water with a black scum of fine ash; a hand skims, the scum swirls;
// the camera ends straight above the round tub: its rim and dark water match the round ring, its densest scum the charred wedge (the match cut).
const TUBC = V(RTO.x + 0.75, 0.84, RTO.z + 0.75), MATCH_D = 2.46;      // camera height above the surface for the match (the ring uses the same)
function waterAt(t) {
  const sw = ease(seg(t, TW(9, 'rain') + 0.2, C.j - 0.3)), th = 2.18 - 0.9 * (1 - sw);      // the swirl brings the dense crescent round to the scar angle
  RT.scum.rotation.z = th; RT.film.rotation.z = 0.6 * sw + 0.04 * Math.sin(t * 0.7);
  RT.leaves.forEach((m, i) => { const d = m.userData; m.position.set(d.x + 0.012 * Math.sin(t * 0.6 + d.ph), 0.846, d.z + 0.012 * Math.cos(t * 0.5 + d.ph)); m.rotation.z = d.rz + 0.6 * sw + 0.05 * Math.sin(t * 0.4 + d.ph); });
}
function sI(t) {
  hideAll(); hemiT.intensity = 0.7; sunAt(RTO.x, 1, RTO.z, 6, 0.6); setFov(46);
  const tub = TUBC, tr = TW(9, 'rain'), tbk = TW(9, 'black'), k = ease(seg(t, C.i, tbk)), top_ = ease(seg(t, TW(9, 'burnt') - 0.35, C.j - 0.05));
  const p0 = V(tub.x + lerp(2.3, 0.75, k), lerp(2.3, 1.75, k), tub.z + lerp(3.1, 0.95, k)), l0 = vlerp(V(tub.x - 0.55, 1.0, tub.z - 0.45), tub, k);
  if (top_ > 0) { const p1 = V(tub.x, tub.y + MATCH_D, tub.z); cam.position.copy(vlerp(p0, p1, top_)); cam.up.copy(V(0, 1, 0).lerp(V(0, 0, -1), top_)).normalize(); cam.lookAt(vlerp(l0, V(tub.x, tub.y, tub.z - 0.0001), top_)); }
  else aim(cam, p0, l0);
  waterAt(t);
  // ripples where the hand skims (from "rain" to "collect")
  const sk = seg(t, tr - 0.1, TW(9, 'collect') + 0.3);
  RT.ripples.forEach((m, i) => { const ti = tr + i * 0.22, a = seg(t, ti, ti + 1.4); m.material.opacity = a > 0 && a < 1 ? 0.45 * (1 - a) : 0; const s = 0.04 + a * 0.22; m.scale.setScalar(s); m.position.x = lerp(-0.25, 0.25, clamp((ti - tr + 0.1) / 1.1)); m.position.z = 0.1 - 0.05 * i; });
  shoot(SCT, { grade: 0.26 });
  if (sk > 0 && sk < 1) { const pp = V(tub.x + lerp(-0.42, 0.42, ease(sk)), 0.88, tub.z + 0.12), q = project(pp, cam), u = ppm(pp) * 0.09; ctx.save(); ctx.translate(q[0], q[1]); ctx.scale(1, 0.7); drawHand(0, 0, u, 1.7, { sleeve: '#5A4434', cuff: '#C8BCA4', a: Math.min(1, sk * 6, (1 - sk) * 6), thumb: 1 }); ctx.restore(); }
  if (t > tbk - 0.1) top('black ash of burnt leaves', 400, tbk - 0.1, t, paper({ size: 42, a: 1 - seg(t, C.j - 0.45, C.j - 0.15) }));
}

// =====================================================================  SCENE 2: THE FOREST (Algonquin Highlands, Ontario): the ring, then the same forest burning in 1780
const SCF = new THREE.Scene(); SCF.background = new THREE.Color('#2A3432'); SCF.fog = new THREE.Fog(0x3A4644, 20, 140);
const domeF = skyDome(SCF, [[0, '#4A5A5C'], [0.45, '#7A8A86'], [0.5, '#8A968E'], [0.52, '#3A4640'], [1, '#2A302C']], 900);
const hemiF = new THREE.HemisphereLight(0xC8D8D4, 0x3A3A2A, 1.0); SCF.add(hemiF);
const sunF = new THREE.DirectionalLight(0xF0F0E0, 0.9); sunF.position.set(20, 40, 10); SCF.add(sunF);
const F = S.forest(SCF); const FOG0 = new THREE.Color('#3A4644'), FOG1 = new THREE.Color('#2A170C');
F.smoke.forEach(s => { s.material.fog = false; });
const scarDir = V(Math.cos(S.SCAR.a), 0, Math.sin(S.SCAR.a)), SCARP = V(scarDir.x * 0.39, 0.602, scarDir.z * 0.39);
function forestState(t, y1780) {      // y1780 0 (today: the stump in a quiet forest) .. 1 (1780: the tree whole, the forest on fire)
  const k = y1780; F.trunk.scale.y = lerp(0.03, 1, ease(seg(k, 0.0, 0.55))); F.trunk.position.y = 10 * F.trunk.scale.y; F.crown.forEach((c, i) => { c.visible = k > 0.4 + i * 0.03; c.scale.setScalar(ease(seg(k, 0.4 + i * 0.03, 0.75 + i * 0.03))); });
  F.face.visible = k < 0.2; F.stump.visible = k < 0.25;
  SCF.background.set(k > 0.5 ? '#1A100A' : '#2A3432'); SCF.fog.color.copy(FOG0).lerp(FOG1, k); SCF.fog.near = lerp(20, 8, k); SCF.fog.far = lerp(140, 90, k);
  domeF.material.color.setRGB(lerp(1, 0.55, k), lerp(1, 0.32, k), lerp(1, 0.2, k));
  hemiF.color.setRGB(lerp(0.78, 0.7, k), lerp(0.85, 0.42, k), lerp(0.83, 0.2, k)); hemiF.intensity = lerp(1.0, 0.55, k); sunF.intensity = lerp(0.9, 0.0, k);
  F.fireLights[0].intensity = 14 * k * (0.85 + 0.15 * Math.sin(t * 13)); F.fireLights[1].intensity = 22 * k * (0.85 + 0.15 * Math.sin(t * 9 + 1));
  F.flames.forEach((s, i) => { const d = s.userData, fl = 0.75 + 0.25 * Math.sin(t * 9 + d.ph) + 0.1 * Math.sin(t * 23 + d.ph * 2); s.material.opacity = clamp(k * 1.6 - 0.3) * (0.7 + 0.3 * Math.sin(t * 5 + d.ph)); s.scale.set(d.h * 0.55 * fl, d.h * fl, 1); s.position.y = d.h * fl * 0.45; s.visible = k > 0.15; });
  F.crownFire.forEach((s) => { const d = s.userData, fl = 0.8 + 0.2 * Math.sin(t * 8 + d.ph); s.material.opacity = clamp(k * 1.8 - 0.8) * (0.75 + 0.25 * Math.sin(t * 6 + d.ph)); s.scale.set(d.h * 0.5 * fl, d.h * fl, 1); s.visible = k > 0.45; });
  F.fireGlow.material.opacity = 0.75 * clamp(k * 2 - 0.8); F.fireGlow2.material.opacity = 0.8 * clamp(k * 2 - 0.6);
  F.column.forEach((s) => { const d = s.userData, ph = (d.k + t * 0.035) % 1, hgt = ph * 180, w = 6 + ph * 34; s.position.set(3 + d.sx * w * 0.35, 8 + hgt, -7 + d.sz * w * 0.35); s.scale.setScalar(w * 1.25); s.material.opacity = clamp(k * 1.6 - 0.6) * 0.9 * Math.min(1, ph * 8); s.visible = k > 0.35; });
  F.smoke.forEach((s, i) => { const d = s.userData, ph = ((d.ph + t * 0.06 * d.sp) % 1), hgt = ph * 120; s.position.set(Math.cos(d.a) * d.d * (0.3 + ph * 0.8) + 2, 6 + hgt * 1.2, Math.sin(d.a) * d.d * (0.3 + ph * 0.8) - 6); s.scale.setScalar(d.sz * (0.8 + ph * 2.2)); s.material.opacity = clamp(k * 1.4 - 0.4) * 0.85 * Math.min(1, ph * 6) * (1 - ph * 0.2); s.material.color.set(ph < 0.12 ? 0x7A5236 : 0x3A281C); s.visible = k > 0.25; });
}
const RINGTOP = V(0, 0.602 + MATCH_D, 0);
const H1T = () => [C.j, TW(10, 'scars') + 0.3, HX.fire, TW(11, 'there'), HX.rise + 0.35, HX.map + 0.1];
const H1 = [
  [RINGTOP.clone(), V(0, 0.6, -0.0001)],
  [V(0.12, 1.75, 0.02), V(0.2, 0.6, -0.04)],
  [V(-1.7, 2.6, 2.3), V(0.1, 0.5, -0.1)],
  [V(-6.0, 4.4, 8.4), V(0.0, 3.2, 0.0)],
  [V(-46, 36, 60), V(4, 34, -8)],
  [V(-14, 80, 18), V(3, 160, -7)],
];
const HC1 = { p: new THREE.CatmullRomCurve3(H1.map(k => k[0]), false, 'centripetal'), l: new THREE.CatmullRomCurve3(H1.map(k => k[1]), false, 'centripetal') };
function heroCam1(t) {
  const ks = H1T(); let i = 0; while (i < ks.length - 2 && t > ks[i + 1]) i++; const f = (i === 0 || i === ks.length - 2) ? ease(seg(t, ks[i], ks[i + 1])) : seg(t, ks[i], ks[i + 1]), s = (i + f) / (ks.length - 1);
  const p = HC1.p.getPoint(s), l = HC1.l.getPoint(s), upk = ease(seg(t, ks[1] - 0.6, ks[2]));
  cam.up.copy(V(0, 0, -1).lerp(V(0, 1, 0), upk)).normalize(); cam.position.copy(p); cam.lookAt(l);
}
function sHeroForest(t) {
  setFov(46);
  heroCam1(t);
  forestState(t, ease(seg(t, HX.fire + 0.3, HX.fire + 1.5)));
  domeF.position.copy(cam.position); cam.updateMatrixWorld(); R.render(SCF, cam); ctx.drawImage(GL, 0, 0);
  const warm = ease(seg(t, HX.fire, HX.fire + 1.2)); if (warm > 0) { ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = 0.25 * warm; ctx.drawImage(gradeC, 0, 0, W, H); ctx.restore(); }
  // the scar label at "scars", with a leader to the wedge
  const ts = TW(10, 'scars') - 0.15; if (t > ts && t < HX.fire - 0.1) { const q = project(SCARP, cam), a = clamp((t - ts) / 0.2) * (1 - seg(t, HX.fire - 0.1, HX.fire + 0.2)); if (q[2] < 1) { leader(W / 2, 430, q, a); ring2d(q, 46, a, GOLD, t); } top('fire scar: 1780', 400, ts, t, paper({ size: 46, a })); }
  // the smoke label on the column
  const tk = HX.rise + 0.2; if (t > tk) top('smoke: likely cause', 1345, tk, t, teal({ size: 44 }));
  // into the smoke: the frame fills with brown smoke before the map
  const fill = ease(seg(t, MAPIN - 0.1, MAPIN + 0.2)); if (fill > 0) smokeVeil(t, 0.4 * fill);
}
// rising through the smoke: a brown veil with soft blobs that stream down past the camera
const VEIL = Array.from({ length: 16 }, (_, i) => { const r = rnd(300 + i); return [r() * W, r(), 260 + r() * 420, r() > 0.5 ? '96,70,48' : '52,36,26']; });
function smokeVeil(t, a, dir = 1) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgb(70,50,34)'; ctx.fillRect(0, 0, W, H); VEIL.forEach(([x, ph, r, c]) => { const y = (((ph + t * 0.55 * dir) % 1) + 1) % 1 * (H + 2 * r) - r; const g = ctx.createRadialGradient(x, y, 10, x, y, r); g.addColorStop(0, `rgba(${c},0.85)`); g.addColorStop(1, `rgba(${c},0)`); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); }); ctx.restore(); }
// the match cut: the round tub from straight above dissolves into the round ring from straight above; the black scum becomes the charred wedge
function sMatch(t) {
  const mix = ease(seg(t, HX.match, HX.ring));
  sI(Math.min(t, C.j - 0.05)); if (mix <= 0) return; snapG.drawImage(document.getElementById('out'), 0, 0);
  sHeroForest(Math.max(t, C.j)); if (mix < 1) { ctx.save(); ctx.globalAlpha = 1 - mix; ctx.drawImage(SNAP, 0, 0); ctx.restore(); }
}

// =====================================================================  SCENE 3: THE RELIEF MAP: the smoke river from Ontario over New England (schematic)
const SCM = new THREE.Scene(); SCM.background = new THREE.Color('#120C08');
const MP_ = S.neMap(SCM, NE);
const FP = MP_.fire, HP = MP_.hartford, MAPIN = TW(11, 'eighty') + 0.25;      // the map shows through the smoke from here
// the camera looks steeply down (72 degrees), north up: the fire upper left, Hartford lower right; it glides south-east and comes down over Hartford
const MK = () => [[MAPIN, V(FP.x + 5, 0, FP.z + 8), 80], [TW(12, 'rise'), V(-46, 0, -40), 150], [TW(12, 'drift'), V(-24, 0, -18), 172], [TW(12, 'hundreds') + 0.5, V(8, 0, -2), 170], [TW(12, 'miles') + 0.4, V(34, 0, 10), 140], [HX.mapEnd, V(HP.x, 0, HP.z), 46]];
const MKC = (() => { const k = MK(); return { k, c: new THREE.CatmullRomCurve3(k.map(e => e[1]), false, 'centripetal') }; })();
const PITCH = 72 * Math.PI / 180;
function mapCam(t) {
  const k = MKC.k; let i = 0; while (i < k.length - 2 && t > k[i + 1][0]) i++;
  const f = seg(t, k[i][0], k[i + 1][0]), fe = i === 0 ? eout(f) : i === k.length - 2 ? ease(f) : f, s = (i + fe) / (k.length - 1);
  const T = MKC.c.getPoint(clamp(s)), d = lerp(k[i][2], k[i + 1][2], i === k.length - 2 ? ease(f) : ease(f));
  aim(cam, V(T.x, d * Math.sin(PITCH), T.z + d * Math.cos(PITCH)), T);
}
const MAPN = [['Lake Ontario', -77.75, 43.62, 0], ['Hudson', -73.93, 42.25, 1], ['Connecticut', -72.58, 42.45, 1], ['Hartford', -72.685, 41.764, 2]];
function sHeroMap(t) {
  setFov(50); mapCam(t);
  const grow = ease(seg(t, TW(12, 'rise') - 0.2, TW(12, 'miles') + 0.6));
  MP_.smoke.forEach((m, j) => { m.geometry.setDrawRange(0, 6 * Math.floor(m.userData.N * Math.max(0.02, grow))); m.userData.tex.offset.x = -t * (0.32 + 0.12 * j); });
  MP_.col.forEach((sp) => { const d = sp.userData, ph = (d.k + t * 0.06) % 1; sp.position.set(FP.x + d.sx * (1 + ph * 6) + ph * 10, 1 + ph * 70, FP.z + d.sz * (1 + ph * 6) + ph * 7); sp.scale.setScalar(4 + ph * 26); sp.material.opacity = 0.8 * Math.min(1, ph * 6) * (1 - 0.75 * ph); });
  MP_.puffs.forEach((sp, i) => { const d = sp.userData, u = clamp(d.u + (t * 0.012) % 0.1), p = MP_.curve.getPointAt(Math.min(u, grow)); sp.position.set(p.x, d.y, p.z); sp.scale.setScalar(d.sz); sp.material.opacity = 0.22 * (u <= grow ? 1 : 0); });
  MP_.towns.forEach((sp, i) => { sp.material.opacity = 0.75 + 0.25 * Math.sin(t * 7 + i * 1.3); });
  MP_.fireGlow.material.opacity = 0.8 + 0.2 * Math.sin(t * 11); MP_.hGlow.material.opacity = 0.75 + 0.25 * Math.sin(t * 5);
  cam.updateMatrixWorld(); R.render(SCM, cam); ctx.drawImage(GL, 0, 0);
  { ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = 0.18; ctx.drawImage(gradeC, 0, 0, W, H); ctx.restore(); }
  // names attached to their features with short leaders; kept between 300 and 1450 px and off the caption band
  const a = ease(seg(t, MAPIN + 0.4, MAPIN + 0.7)), hT = TW(12, 'miles') + 0.2;
  MAPN.forEach(([n, lo, la, kind]) => { if (kind === 2 && t < hT) return; const p = S.MP(lo, la), q = project(p, cam); if (q[2] > 1 || q[0] < 60 || q[0] > W - 60 || q[1] < 330 || q[1] > 1440) return;
    let ly = kind === 0 ? q[1] : q[1] - 120; ly = clamp(ly, 440, 1000); const lx = clamp(q[0] + (kind === 1 ? -60 : 0), 230, W - 230);
    const al = a * (kind === 2 ? ease(seg(t, hT, hT + 0.3)) : 1); if (Math.abs(ly - q[1]) > 10) leader(lx, ly + (ly < q[1] ? 34 : -34), q, al);
    label(n, lx, ly, Object.assign(kind === 2 ? paper({ size: 50 }) : { size: 48, bg: 'rgba(16,22,48,0.8)', color: '#FFF1D6', weight: 800 }, { a: al, fit: true })); });
  if (t > MAPIN) top('SCHEMATIC: smoke path not recorded', 330, MAPIN + 0.3, t, { size: 30, bg: 'rgba(16,22,48,0.8)', weight: 700 });
  top('smoke: likely cause', 1345, HX.rise + 0.2, t, teal({ size: 44 }));
}
// the forest column dissolves into the map seen from above the fire, through thin smoke (no blank frame)
function sForestToMap(t) {
  const mix = ease(seg(t, MAPIN - 0.1, MAPIN + 0.3));
  sHeroForest(t); if (mix <= 0) return; snapG.drawImage(document.getElementById('out'), 0, 0);
  sHeroMap(t); ctx.save(); ctx.globalAlpha = 1 - mix; ctx.drawImage(SNAP, 0, 0); ctx.restore();
  smokeVeil(t, 0.45 * Math.sin(Math.PI * mix));
}
// ---- L13 LOOP: down over the dark town to the State House window; through the dark pane into the room, settling on the frame-0 camera
const H3 = [V(10, 46, 70), V(6, 22, 34), V(WXm + 0.5, 8.0, 13.0), V(WXm + 0.05, 5.8, 8.6), V(1.8, 5.5, 7.5)];
const H3L = [V(1, 3, 4), V(WXm, 5.2, 6), V(WXm, 5.8, 6), V(WXm, 5.3, 5.2), V(1.77, 5.14, 4.85)];
const HC3 = { p: new THREE.CatmullRomCurve3(H3, false, 'centripetal'), l: new THREE.CatmullRomCurve3(H3L, false, 'centripetal') };
function sLoopOut(t, tt) {
  hideAll(); councilLight(1); SH.MUNT.color.copy(MUNT_OUT); hemiT.intensity = 0.55;
  const u = eout(seg(t, HX.town - 0.3, HX.win + 0.1)); setFov(lerp(50, 40, ease(seg(u, 0.6, 1)))); aim(cam, HC3.p.getPoint(u), HC3.l.getPoint(u));
  const cov = placeSun(SUNT, S.SUN_DIR, tt, { vis: false }); LIT(1);
  put(MAN, t, 1.77, FL, 4.85, { look: [0.1, -0.55], mouth: 'worry', brow: 0.8, turn: 0.06, armL: 0.25, armR: 0.25, lit: { side: 1, k: 0.55, shade: 0.35 } }, { tint: 0xF0D2B8 });
  shoot(SCT, { grade: 0.28 });
}
function sLoop(t) {
  const tt = t - DUR;      // loop time: at the end the smoke over the sun is where it is on frame 0
  if (t < HX.town + 0.05) { sHeroMap(t); snapG.drawImage(document.getElementById('out'), 0, 0); sLoopOut(t, tt); const a = 1 - ease(seg(t, HX.town - 0.35, HX.town + 0.05)); ctx.save(); ctx.globalAlpha = a; ctx.drawImage(SNAP, 0, 0); ctx.restore(); return; }
  if (t < HX.win) { sLoopOut(t, tt); return; }
  // inside: from a pulled-back point on the frame-0 axis to the frame-0 camera exactly at the end of the film; a short dissolve from his face through the glass
  const k = ease(seg(t, HX.win, DUR));
  const mix = ease(seg(t, HX.win, HX.room + 0.1));
  if (mix < 1) { sLoopOut(t, tt); snapG.drawImage(document.getElementById('out'), 0, 0); }
  sA(t, { k: 0, tt, step: 1, grip: 0, noLabel: true, camK: k });
  if (mix < 1) { ctx.save(); ctx.globalAlpha = 1 - mix; ctx.drawImage(SNAP, 0, 0); ctx.restore(); }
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
  // stamp: a two-storey State House under a black-brown sky with a dull red sun, on yellow
  g.save(); g.translate(cw / 2 - 118, -ch / 2 + 122); g.rotate(0.07); g.fillStyle = '#FFC83D'; g.fillRect(-66, -80, 132, 160);
  g.strokeStyle = '#1b1b2f'; g.lineWidth = 4; g.strokeRect(-54, -68, 108, 136); g.fillStyle = '#2A1A10'; g.fillRect(-52, -66, 104, 132);
  g.fillStyle = '#B0402A'; g.beginPath(); g.arc(22, -34, 14, 0, 7); g.fill();
  g.fillStyle = '#2A7F88'; g.fillRect(-38, 6, 76, 44); g.beginPath(); g.moveTo(-44, 6); g.lineTo(0, -16); g.lineTo(44, 6); g.closePath(); g.fill();
  g.fillStyle = '#FFD23F'; [-26, -8, 10, 28].forEach(x => g.fillRect(x - 4, 14, 8, 11)); g.fillStyle = '#123'; [-26, -8, 10, 28].forEach(x => g.fillRect(x - 4, 32, 8, 11)); g.fillStyle = '#E8EEF6'; g.fillRect(-52, 50, 104, 16);
  g.restore();
  g.save(); g.translate(cw / 2 - 240, -ch / 2 + 200); g.rotate(-0.18); g.strokeStyle = 'rgba(40,60,120,0.6)'; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, 58, 0, 7); g.stroke(); g.beginPath(); g.arc(0, 0, 44, 0, 7); g.stroke();
  g.fillStyle = 'rgba(40,60,120,0.78)'; g.font = '900 17px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('19 MAY', 0, -13); g.font = '900 28px Inter'; g.fillText('1780', 0, 15); g.restore();
  g.textAlign = 'left'; g.textBaseline = 'alphabetic'; const x0 = -cw / 2 + 62, maxw = cw - 62 - 300;
  g.fillStyle = '#E8413A'; g.font = 'italic 700 58px "Crimson Text", Georgia, serif'; g.fillText('Greetings from', x0 + 2, -ch / 2 + 118);
  let fs = 104; g.font = `900 ${fs}px Inter`; while (g.measureText(place).width > maxw - 30 && fs > 52) { fs -= 2; g.font = `900 ${fs}px Inter`; }
  g.fillStyle = '#1b1b2f'; g.fillText(place, x0, -ch / 2 + 140 + fs * 0.86);
  let f2 = 56; g.font = `800 ${f2}px Inter`; while (g.measureText(line2).width > cw - 124 && f2 > 34) { f2 -= 2; g.font = `800 ${f2}px Inter`; }
  g.fillText(line2, x0 + 2, -ch / 2 + 340);
  g.strokeStyle = '#DCC8A5'; g.lineWidth = 4; g.beginPath(); g.moveTo(x0 + 2, ch / 2 - 110); g.lineTo(cw / 2 - 62, ch / 2 - 110); g.stroke();
  g.fillStyle = '#1b1b2f'; g.font = '900 46px Inter'; g.fillText('ODD POSTCARDS', x0 + 2, ch / 2 - 56);
  g.textAlign = 'right'; g.fillStyle = '#7a6a55'; g.font = '700 36px Inter'; g.fillText('@oddpostcards', cw / 2 - 62, ch / 2 - 58);
  g.restore();
}
function postcard(t, t0, place, line2) {
  const k = seg(t, t0, t0 + 0.45); if (k <= 0) return;
  if (pcKey !== place + line2) { drawCard(place, line2); pcKey = place + line2; }
  const e = eback(k); ctx.save(); ctx.translate(340, 390 - (1 - e) * 1080); ctx.rotate(lerp(0.5, -0.045, e)); ctx.scale(0.72, 0.72);
  ctx.globalAlpha = 0.3; ctx.filter = 'blur(8px)'; ctx.fillStyle = '#000'; ctx.fillRect(-396, -240, 820, 520); ctx.filter = 'none'; ctx.globalAlpha = 1;
  ctx.drawImage(PC, -440, -290);
  const s = ease(seg(t, LAST + 0.02, LAST + 0.4)); if (s > 0) { const sub = 'NEXT POSTCARD TOMORROW · SUBSCRIBE'; ctx.globalAlpha = s; ctx.font = '800 36px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const tw = ctx.measureText(sub).width + 76; ctx.fillStyle = '#17525A'; ctx.strokeStyle = '#FFF1D6'; ctx.lineWidth = 5; ctx.beginPath(); ctx.roundRect(-tw / 2, 268, tw, 76, 38); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#FFF1D6'; ctx.fillText(sub, 0, 307); ctx.globalAlpha = 1; }
  ctx.restore();
}

// =====================================================================================  TIMELINE
function chip(t) {
  const HART = 'Hartford, Connecticut · 19 May 1780', ONT = 'Algonquin Highlands, Ontario';
  const era = t < C.i ? HART : t < C.j ? null : t < TW(12, 'miles') + 0.2 ? ONT : t < HX.town ? null : HART;
  if (!era) return; const a = (t >= HX.town ? ease(seg(t, HX.town, HX.town + 0.3)) : t >= C.j ? ease(seg(t, HX.ring, HX.ring + 0.3)) * (1 - seg(t, TW(12, 'miles'), TW(12, 'miles') + 0.2)) : 1) * (1 - seg(t, TPC - 0.35, TPC - 0.15)); if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; let fs = 38; ctx.font = `800 ${fs}px Inter`; while (ctx.measureText(era).width + 122 > W - 80 && fs > 28) { fs--; ctx.font = `800 ${fs}px Inter`; } const w = ctx.measureText(era).width + 122;
  ctx.fillStyle = 'rgba(16,22,48,0.82)'; ctx.beginPath(); ctx.roundRect(48, 128, w, 76, 38); ctx.fill(); ctx.fillStyle = '#E8413A'; ctx.beginPath(); ctx.arc(92, 160, 17, 0, 7); ctx.fill(); ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(92, 177); ctx.lineTo(92, 192); ctx.stroke();
  ctx.fillStyle = '#FFFFFF'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillText(era, 126, 168); ctx.restore();
  label('dramatized', 150, 242, { size: 28, weight: 700, bg: 'rgba(16,22,48,0.7)', a: 0.9 * a });
}
const SHOTS = [[0, sA], [C.b, sB], [C.c, sC], [C.d, sD], [C.e, sE], [C.f, sF], [C.g, sG], [C.h, sH], [C.i, sI], [HX.match, sMatch], [HX.ring, sHeroForest], [MAPIN - 0.1, sForestToMap], [MAPIN + 0.3, sHeroMap], [HX.town - 0.35, sLoop]];
const CUTS = [C.b, C.c, C.d, C.e, C.f, C.g, C.h, C.i];
export function frame(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none'; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  cam.up.set(0, 1, 0);
  let fn = sA; for (const [t0, f] of SHOTS) if (t >= t0) fn = f;
  fn(t);
  chip(t);
  postcard(t, TPC, 'HARTFORD', 'Noon: black as night');
  let fl = 0; for (const c of CUTS) if (t >= c && t < c + 0.08) fl = Math.max(fl, (1 - (t - c) / 0.08) * 0.1);
  finish(t, { flash: fl });
}
window.frame = frame; window.DUR = TM.dur; window.CUT = C; window.HX = HX; window.ready = true;
