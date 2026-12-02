// FOOLED, episode 2: the Cardiff Giant, 1869 (Talewend, card FD-CG). window.frame(t) paints one frame onto #out.
// Unnamed dramatized cutouts only. Real people (Barnum, the judge, Marsh, Hull) appear as faceless backs or silhouettes, or not at all.
import { THREE, W, H, ctx, clamp, lerp, seg, ease, eout, ein, eback, V, vlerp, rnd, toon, flat, mesh, box, cyl, sph, cone, lights, glow, canvasTex, project, tag, setCaptions, finish, paint, camera, aim, INK, PAPER, PAPER2, RED, RED2, GOLD } from './core.js';
import { SERIF, SERIFC, paper, columns, newsprint, cut, readerTex, silhouetteTex, stand, flatPlane } from './fworld.js';

const TM = await (await fetch('./timing.json')).json();
setCaptions(await (await fetch('./captions.json')).json());
const T = (l, w) => { const v = TM.w[`${l}:${w}`]; if (v === undefined) throw new Error(`no word ${l}:${w}`); return v; };
const DUR = TM.dur;
const cam = camera(46);
const pop = (t, t0, d = 0.24) => (t < t0 ? 0 : eback(seg(t, t0, t0 + d)));
const shot = (k, p0, p1, l0, l1) => aim(cam, vlerp(p0, p1, k), vlerp(l0, l1, k));
const fov = (f) => { if (cam.fov !== f) { cam.fov = f; cam.updateProjectionMatrix(); } };
const tag3 = (t, v, txt, t0, o = {}) => { const s = pop(t, t0); if (s <= 0) return; const [x, y] = project(v, cam); tag(txt, x + (o.dx ?? 0), y + (o.dy ?? 0), Object.assign({ scale: s }, o)); };
const faceCam = (g) => { const p = g.getWorldPosition(new THREE.Vector3()); g.rotation.y = Math.atan2(cam.position.x - p.x, cam.position.z - p.z); };

// ===================================================================================== ink cutouts for this episode
function hatch(g, x0, y0, x1, y1, step = 9, a = 0.18) { g.save(); g.beginPath(); g.rect(x0, y0, x1 - x0, y1 - y0); g.clip(); g.strokeStyle = `rgba(255,248,235,${a})`; g.lineWidth = 2; for (let x = x0 - (y1 - y0); x < x1; x += step) { g.beginPath(); g.moveTo(x, y1); g.lineTo(x + (y1 - y0), y0); g.stroke(); } g.restore(); }
const face = (g, cx, cy, o = {}) => {      // simple ink face (unnamed figures only)
  g.fillStyle = '#F3E3CC'; g.beginPath(); g.ellipse(cx, cy, 58, 66, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = INK; g.beginPath(); g.arc(cx - 20, cy - 4, 7, 0, 7); g.fill(); g.beginPath(); g.arc(cx + 20, cy - 4, 7, 0, 7); g.fill();
  g.lineWidth = 5; if (o.mus) { g.fillStyle = '#5A4632'; g.beginPath(); g.ellipse(cx, cy + 28, 30, 9, 0, 0, 7); g.fill(); } else { g.beginPath(); g.arc(cx, cy + 22, 13, 0.2, Math.PI - 0.2); g.stroke(); } g.lineWidth = 8;
};
function farmhandTex(hold) {
  return cut(512, 1024, (g) => {
    g.strokeStyle = INK; g.lineWidth = 8;
    g.fillStyle = '#3A2A1E'; for (const x of [208, 314]) { g.beginPath(); g.ellipse(x, 972, 48, 22, 0, 0, 7); g.fill(); g.stroke(); }
    g.fillStyle = '#6A5038'; g.beginPath(); g.moveTo(192, 620); g.lineTo(178, 958); g.lineTo(240, 958); g.lineTo(258, 700); g.lineTo(276, 958); g.lineTo(338, 958); g.lineTo(324, 620); g.closePath(); g.fill(); g.stroke(); hatch(g, 180, 620, 340, 958, 10, 0.16);
    g.fillStyle = '#EDE2CC'; g.beginPath(); g.moveTo(176, 390); g.quadraticCurveTo(256, 360, 340, 390); g.lineTo(334, 640); g.lineTo(182, 640); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = RED; g.lineWidth = 14; g.beginPath(); g.moveTo(216, 392); g.lineTo(220, 640); g.moveTo(298, 392); g.lineTo(294, 640); g.stroke(); g.strokeStyle = INK; g.lineWidth = 8;
    g.fillStyle = '#EDE2CC';
    if (hold) { g.beginPath(); g.moveTo(330, 410); g.lineTo(420, 560); g.lineTo(396, 580); g.lineTo(316, 450); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.moveTo(186, 410); g.lineTo(330, 520); g.lineTo(316, 546); g.lineTo(180, 452); g.closePath(); g.fill(); g.stroke(); }
    else { g.beginPath(); g.moveTo(336, 410); g.lineTo(372, 640); g.lineTo(342, 646); g.lineTo(314, 450); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.moveTo(180, 410); g.lineTo(146, 640); g.lineTo(176, 646); g.lineTo(204, 450); g.closePath(); g.fill(); g.stroke(); }
    face(g, 256, 300, { mus: !hold });
    g.fillStyle = '#D9B66A'; g.beginPath(); g.ellipse(256, 246, 120, 26, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.moveTo(196, 244); g.quadraticCurveTo(204, 170, 256, 168); g.quadraticCurveTo(308, 170, 316, 244); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = RED; g.fillRect(200, 222, 112, 14);
  });
}
function womanTex() {
  return cut(512, 1024, (g) => {
    g.strokeStyle = INK; g.lineWidth = 8;
    g.fillStyle = '#5A2E3A'; g.beginPath(); g.moveTo(200, 400); g.quadraticCurveTo(256, 370, 312, 400); g.lineTo(380, 960); g.quadraticCurveTo(256, 990, 132, 960); g.closePath(); g.fill(); g.stroke(); hatch(g, 140, 420, 380, 960, 10, 0.14);
    g.fillStyle = PAPER; g.beginPath(); g.moveTo(226, 396); g.lineTo(256, 450); g.lineTo(286, 396); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#5A2E3A'; g.beginPath(); g.moveTo(300, 420); g.lineTo(330, 620); g.lineTo(302, 628); g.lineTo(282, 450); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.moveTo(212, 420); g.lineTo(182, 620); g.lineTo(210, 628); g.lineTo(230, 450); g.closePath(); g.fill(); g.stroke();
    face(g, 256, 310);
    g.fillStyle = '#E6D3A8'; g.beginPath(); g.arc(256, 300, 92, Math.PI * 0.92, Math.PI * 2.08); g.lineTo(330, 330); g.quadraticCurveTo(256, 230, 182, 330); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = RED; g.lineWidth = 10; g.beginPath(); g.moveTo(190, 340); g.lineTo(220, 380); g.moveTo(322, 340); g.lineTo(292, 380); g.stroke();
  });
}
function backTex(kind) {          // seen from behind, no face: 'hat' showman, 'judge' robe
  return cut(512, 1024, (g) => {
    g.strokeStyle = INK; g.lineWidth = 8; const coat = kind === 'judge' ? '#161214' : '#2B2430';
    g.fillStyle = '#3A3238'; for (const [a, b] of [[200, 250], [272, 322]]) { g.beginPath(); g.moveTo(a, 760); g.lineTo(a - 6, 960); g.lineTo(b, 960); g.lineTo(b - 6, 760); g.closePath(); g.fill(); g.stroke(); }
    g.fillStyle = coat; g.beginPath(); g.moveTo(176, 380); g.quadraticCurveTo(256, 350, 336, 380); g.lineTo(kind === 'judge' ? 380 : 362, kind === 'judge' ? 930 : 780); g.lineTo(kind === 'judge' ? 132 : 150, kind === 'judge' ? 930 : 780); g.closePath(); g.fill(); g.stroke(); hatch(g, 140, 400, 380, 930, 11, 0.1);
    if (kind === 'hat') { g.beginPath(); g.moveTo(330, 400); g.lineTo(400, 560); g.lineTo(374, 572); g.lineTo(312, 440); g.closePath(); g.fill(); g.stroke(); }
    g.fillStyle = kind === 'judge' ? '#B8B0A4' : '#5A4632'; g.beginPath(); g.ellipse(256, 300, 64, 72, 0, 0, 7); g.fill(); g.stroke();
    g.save(); g.beginPath(); g.ellipse(256, 300, 60, 68, 0, 0, 7); g.clip(); g.strokeStyle = kind === 'judge' ? 'rgba(90,84,78,0.8)' : 'rgba(30,22,16,0.8)'; g.lineWidth = 4;
    for (let x = 196; x <= 316; x += 12) { g.beginPath(); g.moveTo(x, 232); g.quadraticCurveTo(x + 8, 300, x - 4, 372); g.stroke(); } g.restore(); g.strokeStyle = INK; g.lineWidth = 8;
    g.fillStyle = '#E8D6BE'; g.beginPath(); g.ellipse(190, 304, 12, 22, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.ellipse(322, 304, 12, 22, 0, 0, 7); g.fill(); g.stroke();
    if (kind === 'hat') { g.fillStyle = INK; g.fillRect(196, 120, 120, 140); g.beginPath(); g.ellipse(256, 258, 92, 18, 0, 0, 7); g.fill(); g.fillStyle = RED; g.fillRect(196, 226, 120, 18); }
    else { g.fillStyle = PAPER; g.fillRect(232, 368, 48, 26); }
  });
}
function carverTex() {
  return cut(512, 1024, (g) => {
    g.strokeStyle = INK; g.lineWidth = 8;
    g.fillStyle = '#3A3238'; for (const [a, b] of [[200, 250], [272, 322]]) { g.beginPath(); g.moveTo(a, 700); g.lineTo(a - 6, 960); g.lineTo(b, 960); g.lineTo(b - 6, 700); g.closePath(); g.fill(); g.stroke(); }
    g.fillStyle = '#7A6A58'; g.beginPath(); g.moveTo(180, 390); g.quadraticCurveTo(256, 360, 332, 390); g.lineTo(340, 720); g.lineTo(172, 720); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = PAPER; g.fillRect(206, 470, 100, 280); g.strokeRect(206, 470, 100, 280);
    g.fillStyle = '#7A6A58'; g.beginPath(); g.moveTo(330, 400); g.lineTo(430, 250); g.lineTo(456, 268); g.lineTo(352, 440); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#8A6A44'; g.save(); g.translate(442, 250); g.rotate(-0.4); g.fillRect(-12, -110, 24, 120); g.strokeRect(-12, -110, 24, 120); g.fillRect(-46, -150, 92, 50); g.strokeRect(-46, -150, 92, 50); g.restore();
    g.fillStyle = '#7A6A58'; g.beginPath(); g.moveTo(186, 410); g.lineTo(120, 600); g.lineTo(148, 610); g.lineTo(208, 450); g.closePath(); g.fill(); g.stroke();
    face(g, 256, 300, { mus: true });
    g.fillStyle = '#4A3A30'; g.beginPath(); g.ellipse(256, 246, 76, 30, 0, Math.PI, 2 * Math.PI); g.fill(); g.stroke(); g.fillRect(250, 244, 70, 12);
  });
}

// ===================================================================================== the giant
function stoneDraw(g, w, h, pores = 0, ink = 0, seed = 3) {
  g.fillStyle = '#ABA294'; g.fillRect(0, 0, w, h); const r = rnd(seed);
  for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(${90 + r() * 40},${84 + r() * 34},${74 + r() * 30},${0.12 + r() * 0.18})`; g.beginPath(); g.arc(r() * w, r() * h, 6 + r() * 34, 0, 7); g.fill(); }
  g.strokeStyle = 'rgba(70,60,50,0.35)'; g.lineWidth = 2; for (let i = 0; i < 14; i++) { g.beginPath(); let x = r() * w, y = r() * h; g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (r() - 0.5) * 60; y += r() * 30; g.lineTo(x, y); } g.stroke(); }
  const pr = rnd(91); const n = Math.floor(pores * 900);
  for (let i = 0; i < n; i++) { const x = pr() * w, y = pr() * h, s = 1.5 + pr() * 3.5; g.fillStyle = 'rgba(40,32,26,0.75)'; g.beginPath(); g.arc(x, y, s, 0, 7); g.fill(); g.fillStyle = 'rgba(255,250,240,0.35)'; g.beginPath(); g.arc(x - 1, y - 1, s * 0.5, 0, 7); g.fill(); }
  if (ink > 0) { g.fillStyle = `rgba(62,50,38,${0.55 * ink})`; g.fillRect(0, 0, w, h); }
}
const stoneTex = canvasTex(512, 512, (g, w, h) => stoneDraw(g, w, h, 1, 1));
const stoneMat = toon('#FFFFFF', { map: stoneTex });
const plasterMat = toon('#F4F0E8');
const greyMat = new THREE.MeshLambertMaterial({ color: 0x8C8A86 });
const shopTex = canvasTex(512, 512, (g, w, h) => stoneDraw(g, w, h, 0, 0)); const shopMat = toon('#FFFFFF', { map: shopTex }); let shopKey = '';
function shopStone(pores, ink) { const k = `${Math.round(pores * 20)}_${Math.round(ink * 20)}`; if (k === shopKey) return; shopKey = k; stoneDraw(shopTex.userData.canvas.getContext('2d'), 512, 512, Math.round(pores * 20) / 20, Math.round(ink * 20) / 20); shopTex.needsUpdate = true; }
const SOLE = {};
function soleGeo(sg) {
  if (SOLE[sg]) return SOLE[sg]; const P = (x, y) => [-sg * x, y]; const sh = new THREE.Shape(); sh.moveTo(...P(0, 0));
  sh.bezierCurveTo(...P(0.12, 0), ...P(0.13, 0.12), ...P(0.12, 0.22)); sh.bezierCurveTo(...P(0.11, 0.34), ...P(0.19, 0.44), ...P(0.17, 0.58));
  sh.lineTo(...P(-0.16, 0.6)); sh.bezierCurveTo(...P(-0.18, 0.44), ...P(-0.12, 0.32), ...P(-0.12, 0.2)); sh.bezierCurveTo(...P(-0.12, 0.08), ...P(-0.1, 0), ...P(0, 0));
  return (SOLE[sg] = new THREE.ExtrudeGeometry(sh, { depth: 0.2, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.03, bevelSegments: 3, curveSegments: 14 }));
}
function makeGiant(mat, scene) {       // lying on its back along z: head toward -z, feet up toward +z; y = 0 is the surface it lies on
  const g = new THREE.Group(); if (scene) scene.add(g);
  const capz = (r, len, p, rx = Math.PI / 2, rz = 0) => mesh(new THREE.CapsuleGeometry(r, len, 6, 16), mat, { p, r: [rx, 0, rz], to: g });
  capz(0.46, 1.05, [0, 0.44, -0.45]);                               // torso
  sph(0.35, mat, { p: [0, 0.42, -1.55], to: g }); box(0.3, 0.16, 0.22, mat, { p: [0, 0.74, -1.62], to: g });   // head, brow
  capz(0.2, 1.3, [-0.21, 0.24, 0.85]); capz(0.2, 1.3, [0.21, 0.24, 0.85]);   // legs
  for (const sg of [-1, 1]) {        // feet, upright, the sole toward +z: a footprint outline, toes on top (big toe on the inner side)
    const f = new THREE.Group(); f.position.set(sg * 0.22, 0.06, 1.62); f.rotation.z = -sg * 0.08; g.add(f);
    mesh(soleGeo(sg), mat, { to: f });
    [[-0.11, 0.075], [-0.035, 0.058], [0.03, 0.052], [0.085, 0.047], [0.13, 0.042]].forEach(([x, r], i) => sph(r, mat, { p: [-sg * x, 0.6 + r * 0.7 - i * 0.012, 0.16], to: f }, 12));
  }
  capz(0.14, 1.0, [-0.62, 0.26, -0.35]);                             // left arm at the side
  capz(0.14, 0.62, [0.5, 0.3, -0.55]); capz(0.13, 0.55, [0.18, 0.86, -0.18], 0, Math.PI / 2 - 0.2);   // right arm, hand on the belly
  return g;
}
const unfold = (g, k) => { g.visible = k > 0.01; g.rotation.x = -(1 - clamp(k)) * Math.PI / 2; };

// ===================================================================================== FARM (printed paper, daylight; also used at night)
const FARM = new THREE.Scene(); FARM.background = new THREE.Color(0xE9DCC0); FARM.fog = new THREE.Fog(0xE9DCC0, 18, 60);
const FL = lights(FARM, { sky: 0xFFF4DC, ground: 0x5A4030, hemi: 1.2, sun: 0xFFE6BE, sunI: 2.1, pos: [-6, 12, 9], span: 10 });
const dirtTex = paper(512, 512, (g, w, h) => { const r = rnd(5); for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${60 + r() * 40},${42 + r() * 20},${24 + r() * 14},${0.25 + r() * 0.3})`; g.fillRect(r() * w, r() * h, 2 + r() * 6, 2 + r() * 4); } }, { bg: '#8A6A4A', seed: 5 });
dirtTex.wrapS = dirtTex.wrapT = THREE.RepeatWrapping; dirtTex.repeat.set(2, 2);
const fieldTex = paper(512, 512, (g, w, h) => { columns(g, 10, 10, w - 20, h - 20, 4, 17, { lh: 9 }); g.fillStyle = 'rgba(120,130,70,0.28)'; g.fillRect(0, 0, w, h); }, { bg: '#DCCFA8', seed: 17, vignette: false });
fieldTex.wrapS = fieldTex.wrapT = THREE.RepeatWrapping; fieldTex.repeat.set(6, 6);
const dirtM = toon('#FFFFFF', { map: dirtTex }), fieldM = toon('#FFFFFF', { map: fieldTex });
const PIT = { x: 1.1, z0: -2.7, z1: 4.6, d: 1.3 };
box(20, PIT.d, 40, dirtM, { p: [-PIT.x - 10, -PIT.d / 2, 0], to: FARM }); box(20, PIT.d, 40, dirtM, { p: [PIT.x + 10, -PIT.d / 2, 0], to: FARM });
box(2 * PIT.x, PIT.d, 14, dirtM, { p: [0, -PIT.d / 2, PIT.z0 - 7], to: FARM }); box(2 * PIT.x, PIT.d, 14, dirtM, { p: [0, -PIT.d / 2, PIT.z1 + 7], to: FARM });
box(2 * PIT.x, 0.2, PIT.z1 - PIT.z0, dirtM, { p: [0, -PIT.d - 0.1, (PIT.z0 + PIT.z1) / 2], to: FARM });
const fp = (w, d, x, z) => mesh(new THREE.PlaneGeometry(w, d), fieldM, { r: [-Math.PI / 2, 0, 0], p: [x, 0.006, z], to: FARM, cast: false });
fp(30, 60, -PIT.x - 15, 0); fp(30, 60, PIT.x + 15, 0); fp(2 * PIT.x, 30, 0, PIT.z0 - 15); fp(2 * PIT.x, 30, 0, PIT.z1 + 15);
// background: a barn of red paper, paper hills, a fence
const barn = new THREE.Group(); FARM.add(barn); barn.position.set(-4.5, 0, -11);
box(4, 2.6, 3, toon(RED2, { map: newsprint(41) }), { p: [0, 1.3, 0], to: barn }); const roof = cone(3.0, 1.4, toon('#4A3030'), { p: [0, 3.3, 0], r: [0, Math.PI / 4, 0], to: barn }, 4); roof.scale.set(1, 1, 0.78);
box(1.0, 1.5, 0.1, toon('#3A2020'), { p: [0, 0.75, 1.52], to: barn });
const hillTex = cut(1024, 256, (g, w, h) => { g.fillStyle = '#C9BC94'; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.moveTo(0, h); g.quadraticCurveTo(200, 40, 420, 150); g.quadraticCurveTo(640, 10, 1024, 120); g.lineTo(1024, h); g.closePath(); g.fill(); g.stroke(); });
flatPlane(FARM, hillTex, 60, 15, { p: [0, 4.5, -26], alpha: true }); flatPlane(FARM, hillTex, 50, 10, { p: [12, 2.6, -18], r: [0, -0.3, 0], alpha: true });
for (let i = 0; i < 9; i++) { box(0.1, 0.9, 0.1, toon('#5A4632'), { p: [3 + i * 1.2, 0.45, -5], to: FARM }); } box(10, 0.08, 0.06, toon('#5A4632'), { p: [7.8, 0.75, -5], to: FARM }); box(10, 0.08, 0.06, toon('#5A4632'), { p: [7.8, 0.4, -5], to: FARM });
const giantF = makeGiant(stoneMat, FARM); giantF.position.set(0, -PIT.d, 0);
const dirtCover = box(2.15, 0.78, 3.7, dirtM, { p: [0, -PIT.d + 0.38, -0.45], to: FARM });
const heap = mesh(new THREE.SphereGeometry(1, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), dirtM, { s: [1.6, 0.8, 1.2], p: [2.6, 0, 1.2], to: FARM });
const fh1 = stand(FARM, farmhandTex(true), 1.05, 2.1), fh2 = stand(FARM, farmhandTex(false), 1.05, 2.1);
const shovel = new THREE.Group(); FARM.add(shovel); cyl(0.035, 0.035, 1.5, toon('#8A6A44'), { p: [0, 0.75, 0], to: shovel }, 8); box(0.3, 0.36, 0.04, toon('#6E737A'), { p: [0, -0.12, 0], to: shovel });
const spark = glow(0xFFE2A0, 0.9, { to: FARM, a: 0 });
const dR = rnd(31); const clods = Array.from({ length: 22 }, () => { const m = box(0.06, 0.06, 0.06, toon('#6A5038'), { to: FARM, cast: false }); m.userData = [dR() - 0.5, dR(), dR() - 0.5]; m.visible = false; return m; });
const docs = [stand(FARM, readerTex(false), 1.05, 2.1), stand(FARM, readerTex(false), 1.05, 2.1)];
// the tent over the pit, with a sign and a queue
const tentTex = canvasTex(1024, 256, (g, w, h) => { for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#F2EADB' : '#8A2432'; g.fillRect(i * 64, 0, 64, h); } g.fillStyle = 'rgba(60,40,30,0.12)'; g.fillRect(0, 0, w, h); });
const tent = new THREE.Group(); FARM.add(tent);
mesh(new THREE.CylinderGeometry(3.3, 3.3, 2.0, 16, 1, true), toon('#FFFFFF', { map: tentTex, side: THREE.DoubleSide }), { p: [0, 1.0, 0.6], to: tent });
mesh(new THREE.ConeGeometry(3.5, 2.0, 16, 1, true), toon('#FFFFFF', { map: tentTex, side: THREE.DoubleSide }), { p: [0, 3.0, 0.6], to: tent });
box(1.1, 1.7, 0.05, toon('#2A1C16'), { p: [0, 0.85, 3.88], to: tent }); sph(0.12, toon(GOLD), { p: [0, 4.05, 0.6], to: tent });
const signTex = paper(640, 400, (g, w, h) => { g.strokeStyle = INK; g.lineWidth = 8; g.strokeRect(14, 14, w - 28, h - 28); g.fillStyle = INK; g.textAlign = 'center'; g.font = `bold 60px ${SERIFC}`; g.fillText('SEE THE GIANT', w / 2, 120); g.fillStyle = RED; g.font = `bold 120px ${SERIF}`; g.fillText('50 CENTS', w / 2, 255); g.fillStyle = INK; g.font = `italic 50px ${SERIF}`; g.fillText('a look', w / 2, 335); });
const sign = new THREE.Group(); tent.add(sign); sign.position.set(1.15, 0, 4.0); cyl(0.05, 0.05, 3.0, toon('#5A4632'), { p: [0, 1.5, 0], to: sign }, 8); flatPlane(FARM, signTex, 1.5, 0.94, { to: sign, p: [0, 2.6, 0.04] });
const qTex = [readerTex(false), womanTex(), farmhandTex(false), womanTex()];
const queue = [0, 1, 2, 3, 4, 5].map(i => { const s = stand(FARM, qTex[i % 4], 1.0, 2.0); s.position.set(0.35 + (i % 2) * 0.35, 0, 4.5 + i * 1.05); s.userData.i = i; tent.add(s); return s; });
// night burial props
const wagon = new THREE.Group(); FARM.add(wagon); box(2.0, 0.2, 4.2, toon('#6A4A30'), { p: [0, 0.75, 0], to: wagon }); for (const x of [-1.05, 1.05]) for (const z of [-1.4, 1.4]) cyl(0.48, 0.48, 0.12, toon('#4A3424'), { p: [x, 0.48, z], r: [0, 0, Math.PI / 2], to: wagon }, 16);
const lantern = glow(0xFFC46A, 2.2, { to: FARM, a: 0 }); const helpers = [stand(FARM, silhouetteTex(), 0.95, 1.9), stand(FARM, silhouetteTex(), 0.95, 1.9)];
const ropes = [0, 1].map(() => cyl(0.015, 0.015, 1, toon('#C9B48A'), { to: FARM, cast: false }, 6));
function farm(t, night = false) {
  FARM.background.set(night ? 0x141A2A : 0xE9DCC0); FARM.fog.color.set(night ? 0x141A2A : 0xE9DCC0);
  FL.hemi.intensity = night ? 0.45 : 1.2; FL.sun.intensity = night ? 0.6 : 2.1; FL.sun.color.set(night ? 0xA8B8E8 : 0xFFE6BE);
  dirtCover.visible = false; heap.visible = true; tent.visible = false; wagon.visible = false; lantern.material.opacity = 0; helpers.forEach(h => h.visible = false); ropes.forEach(r => r.visible = false);
  docs.forEach(d => d.visible = false); shovel.visible = false; spark.material.opacity = 0; clods.forEach(c => c.visible = false); fh1.visible = fh2.visible = false; giantF.position.set(0, -PIT.d, 0); fov(46);
}

// ===================================================================================== DESK (pop-up pages and the evidence)
const DESK = new THREE.Scene(); DESK.background = new THREE.Color(0x1A1214);
lights(DESK, { sky: 0xFFF1D8, ground: 0x3A2420, hemi: 1.15, sun: 0xFFE3B8, sunI: 2.1, pos: [-6, 14, 8], span: 18 });
const wood = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#3A2420'; g.fillRect(0, 0, w, h); const r = rnd(5); for (let i = 0; i < 50; i++) { g.strokeStyle = `rgba(20,10,8,${0.2 + r() * 0.3})`; g.lineWidth = 1 + r() * 3; g.beginPath(); const y = r() * h; g.moveTo(0, y); for (let x = 0; x <= w; x += 32) g.lineTo(x, y + Math.sin(x * 0.02 + i) * 5); g.stroke(); } }); wood.wrapS = wood.wrapT = THREE.RepeatWrapping; wood.repeat.set(5, 4);
box(48, 0.6, 40, toon('#FFFFFF', { map: wood }), { p: [0, -0.3, 0], to: DESK });
const NP = [newsprint(1), newsprint(2), newsprint(3), newsprint(4)];
const sheet = (x, z, w = 6, d = 8, rz = 0, seed = 1) => flatPlane(DESK, newsprint(seed, 512, 700), w, d, { r: [-Math.PI / 2, 0, rz], p: [x, 0.02, z] });
const popG = (x, z) => { const g = new THREE.Group(); g.position.set(x, 0.03, z); DESK.add(g); g.visible = false; return g; };
// A (0,0): the deal: money, the giant in miniature, the showman from behind
sheet(0, 0, 6, 8, 0.03, 11);
const giantA = makeGiant(stoneMat, DESK); giantA.scale.setScalar(0.62); giantA.position.set(-0.9, 0.12, -0.6); giantA.rotation.y = 0.25;
box(1.2, 0.12, 2.8, toon('#D8CBB0', { map: NP[1] }), { p: [-0.9, 0.06, -0.6], r: [0, 0.25, 0], to: DESK });
const noteTex = paper(256, 128, (g, w, h) => { g.fillStyle = '#B9C7A8'; g.fillRect(0, 0, w, h); g.strokeStyle = '#3E5236'; g.lineWidth = 5; g.strokeRect(8, 8, w - 16, h - 16); g.beginPath(); g.ellipse(w / 2, h / 2, 34, 30, 0, 0, 7); g.stroke(); g.fillStyle = '#3E5236'; g.font = `bold 22px ${SERIF}`; g.textAlign = 'center'; g.fillText('DOLLARS', w / 2, h - 18); }, { vignette: false });
const stacks = Array.from({ length: 6 }, (_, i) => { const r = rnd(60 + i); const h = 0.25 + r() * 0.35; const g = new THREE.Group(); DESK.add(g); box(1.0, h, 0.5, toon('#FFFFFF', { map: noteTex }), { p: [0, h / 2, 0], to: g }); g.userData = { x: 0.9 + (i % 2) * 1.05, z: -1.6 + Math.floor(i / 2) * 0.62, h }; return g; });
const showman = stand(DESK, backTex('hat'), 1.3, 2.6); showman.position.set(0.5, 0, 3.0);
// B (-9,0): New York, the plaster copy in front of a hall
sheet(-9, 0, 6, 8, -0.04, 12);
const nyPop = popG(-9, -2.2);
{ const r = rnd(22); for (let i = 0; i < 7; i++) { const w = 0.7 + r() * 0.5, h = 1.6 + r() * 2.2; const tex = NP[i % 4].clone(); tex.needsUpdate = true; tex.repeat.set(w / 2, h / 2); box(w, h, 0.5, toon(r() < 0.5 ? '#E9DEC6' : '#D8CBB0', { map: tex }), { p: [-2.6 + i * 0.85, h / 2, -0.3 - r() * 0.5], to: nyPop }); } }
const hallTex = paper(800, 700, (g, w, h) => { g.fillStyle = '#E9DEC6'; g.fillRect(0, 0, w, h); g.fillStyle = RED; g.fillRect(40, 60, w - 80, 170); g.fillStyle = PAPER; g.textAlign = 'center'; g.font = `bold 74px ${SERIFC}`; g.fillText('THE STONE GIANT', w / 2, 172); g.fillStyle = '#2A1C16'; g.fillRect(w / 2 - 110, 360, 220, 340); g.strokeStyle = INK; g.lineWidth = 8; g.strokeRect(40, 60, w - 80, 170); for (const x of [90, w - 130]) { g.fillStyle = '#CFC2A6'; g.fillRect(x, 270, 40, 430); g.strokeRect(x, 270, 40, 430); } });
flatPlane(DESK, hallTex, 2.6, 2.28, { to: nyPop, p: [0, 1.16, 0.2] });
const copyGiant = makeGiant(plasterMat, DESK); copyGiant.scale.setScalar(0.72); copyGiant.rotation.y = Math.PI / 2;
const copyBase = box(2.9, 0.14, 0.95, toon('#4A3030'), { to: DESK });
const mould = new THREE.Group(); DESK.add(mould); box(2.4, 0.5, 0.9, toon('#BFB6A6'), { p: [0, 0.25, 0], to: mould }); box(2.2, 0.1, 0.7, toon('#E8E2D6'), { p: [0, 0.5, 0], to: mould });
const bucket = cyl(0.22, 0.18, 0.4, toon('#8A8F96'), { to: DESK }, 16); const pour = cyl(0.04, 0.04, 1, flat(0xF4F0E8), { to: DESK, cast: false }, 8);
// C (9,0): the court
sheet(9, 0, 6, 8, 0.05, 13);
const court = popG(9, 0);
const wallTex = paper(1024, 768, (g, w, h) => { g.fillStyle = '#E4D8C0'; g.fillRect(0, 0, w, h); g.strokeStyle = INK; g.lineWidth = 6; for (const x of [120, 400, 680, 900]) { g.fillStyle = '#D2C3A4'; g.fillRect(x, 120, 60, 620); g.strokeRect(x, 120, 60, 620); } g.fillStyle = RED; g.fillRect(0, 0, w, 90); g.fillStyle = PAPER; g.textAlign = 'center'; g.font = `bold 56px ${SERIFC}`; g.fillText('COURT', w / 2, 64); });
flatPlane(DESK, wallTex, 5.2, 3.9, { to: court, p: [0, 1.95, 3.2], r: [0, Math.PI, 0] });
box(2.6, 1.25, 0.6, toon(RED, { map: NP[2] }), { p: [0, 0.62, -0.6], to: court }); box(2.8, 0.1, 0.8, toon('#4A3030'), { p: [0, 1.28, -0.6], to: court });
const judge = stand(DESK, backTex('judge'), 1.15, 2.3); court.add(judge); judge.position.set(0.1, 0, -1.35);
const owners = [stand(DESK, readerTex(false), 1.0, 2.0), stand(DESK, readerTex(false), 1.0, 2.0)]; owners.forEach((o, i) => { court.add(o); o.position.set(-0.55 + i * 1.0, 0, 1.2 + i * 0.25); });
const stopTex = paper(512, 384, (g, w, h) => { g.fillStyle = INK; g.textAlign = 'center'; g.font = `bold 56px ${SERIFC}`; g.fillText('STOP', w / 2, 130); g.fillText('THE FAKE', w / 2, 200); g.font = `italic 30px ${SERIF}`; g.fillText('motion for an injunction', w / 2, 270); columns(g, 40, 300, w - 80, 60, 2, 8, { lh: 8 }); });
const stopPaper = flatPlane(DESK, stopTex, 0.95, 0.71, { to: court, p: [0, 1.6, 0.9], r: [0, Math.PI, 0] });
const gavel = new THREE.Group(); court.add(gavel); cyl(0.05, 0.05, 0.6, toon('#5A3A20'), { r: [0, 0, Math.PI / 2], to: gavel }, 8); cyl(0.12, 0.12, 0.28, toon('#5A3A20'), { p: [-0.3, 0, 0], to: gavel }, 12); gavel.position.set(0.6, 1.45, -0.7);
// D (0,-10): the exhibit under the lens
sheet(0, -10, 6, 8, -0.02, 14);
box(1.4, 0.16, 3.2, toon('#D8CBB0', { map: NP[3] }), { p: [0, 0.08, -10], to: DESK });
const giantD = makeGiant(stoneMat, DESK); giantD.scale.setScalar(0.7); giantD.position.set(0, 0.16, -10);
const mag = new THREE.Group(); DESK.add(mag); mesh(new THREE.TorusGeometry(0.9, 0.08, 12, 40), toon('#C9A14A'), { to: mag }); mesh(new THREE.CircleGeometry(0.86, 40), new THREE.MeshBasicMaterial({ color: 0xDDEFFF, transparent: true, opacity: 0.22, side: THREE.DoubleSide }), { to: mag, cast: false }); cyl(0.08, 0.1, 1.4, toon('#3A2420'), { p: [0, -1.6, 0], to: mag }, 10); mag.rotation.x = -Math.PI / 2;
// E (9,-10): the confession on the front page
const confTex = paper(1024, 1400, (g, w, h) => {
  g.fillStyle = INK; g.textAlign = 'center'; g.font = `bold 120px ${SERIF}`; g.fillText('EVENING EXTRA', w / 2, 160); g.fillRect(40, 190, w - 80, 4);
  g.font = `26px ${SERIF}`; g.fillText('DECEMBER 1869', w / 2, 226); g.fillRect(40, 240, w - 80, 2);
  g.fillStyle = RED; g.font = `bold 96px ${SERIFC}`; g.fillText('THE MAKER', w / 2, 360); g.fillText('CONFESSES', w / 2, 460);
  g.fillStyle = INK; g.font = `italic 40px ${SERIF}`; g.fillText('The giant was carved, not born', w / 2, 530); g.fillRect(40, 560, w - 80, 2);
  columns(g, 40, 590, w - 80, h - 640, 5, 23, { lh: 13 });
}, { seed: 19 });
flatPlane(DESK, confTex, 6, 8.2, { r: [-Math.PI / 2, 0, 0.02], p: [9, 0.025, -10] });
const confPop = popG(10.1, -8.1); { const s = stand(DESK, silhouetteTex(), 1.2, 2.4); confPop.add(s); }
// F (-9,-10): the Chicago barn: gypsum block, carving, the model, acid and ink
const barnPop = popG(-9, -10);
const plankTex = paper(1024, 512, (g, w, h) => { for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#8A6A48' : '#7A5C3E'; g.fillRect(i * 64, 0, 64, h); g.strokeStyle = INK; g.lineWidth = 3; g.strokeRect(i * 64, 0, 64, h); } }, { bg: '#7A5C3E', seed: 23 });
flatPlane(DESK, plankTex, 7, 3.4, { to: barnPop, p: [0, 1.7, -2.6] }); flatPlane(DESK, plankTex, 5, 3.4, { to: barnPop, p: [-3.5, 1.7, -0.1], r: [0, Math.PI / 2, 0] });
for (const x of [-0.25, 0.25]) box(0.06, 0.06, 7, toon('#4A4A50'), { p: [x, 0.03, 0.5], r: [0, Math.PI / 2, 0], to: barnPop });
const cart = new THREE.Group(); barnPop.add(cart); box(1.9, 0.18, 0.8, toon('#5A4632'), { p: [0, 0.3, 0], to: cart }); for (const x of [-0.7, 0.7]) for (const z of [-0.3, 0.3]) cyl(0.16, 0.16, 0.08, toon('#2A2A2E'), { p: [x, 0.16, z], r: [Math.PI / 2, 0, 0], to: cart }, 14);
const block = box(1.8, 0.62, 0.66, toon('#E6E0D2', { map: newsprint(77) }), { p: [0, 0.7, 0], to: cart });
const shopGiant = makeGiant(shopMat); barnPop.add(shopGiant); shopGiant.rotation.y = Math.PI / 2; shopGiant.position.set(0, 0.4, 0);
const carver = stand(DESK, carverTex(), 1.1, 2.2); barnPop.add(carver); carver.position.set(-0.6, 0, 0.95);
const model = stand(DESK, silhouetteTex(), 1.0, 2.0); barnPop.add(model); model.position.set(0.8, 0, -0.95);
const jug = new THREE.Group(); barnPop.add(jug); jug.scale.setScalar(0.55); cyl(0.26, 0.3, 0.6, toon('#6B7A4A'), { to: jug }, 16); cyl(0.08, 0.12, 0.3, toon('#6B7A4A'), { p: [0.28, 0.2, 0], r: [0, 0, -1.0], to: jug }, 10);
const stream = cyl(0.03, 0.05, 1, new THREE.MeshBasicMaterial({ color: 0xD8E080, transparent: true, opacity: 0.7 }), { to: barnPop, cast: false }, 8);
const fizz = Array.from({ length: 8 }, (_, i) => glow(0xF0F4C0, 0.18, { to: barnPop, a: 0 }));
const brush = new THREE.Group(); barnPop.add(brush); cyl(0.03, 0.03, 0.8, toon('#8A6A44'), { p: [0, 0.4, 0], to: brush }, 8); cone(0.09, 0.22, toon('#1E1A17'), { p: [0, -0.1, 0], r: [Math.PI, 0, 0], to: brush }, 10);
// G (0,9): the cash box
sheet(0, 9, 6, 8, 0.02, 15);
const cash = new THREE.Group(); DESK.add(cash); cash.position.set(0.7, 0, 9.4);
box(1.5, 0.5, 1.0, toon('#4A3030'), { p: [0, 0.25, 0], to: cash }); box(1.38, 0.08, 0.88, toon('#2A1C16'), { p: [0, 0.47, 0], to: cash });
const lid = new THREE.Group(); cash.add(lid); lid.position.set(0, 0.5, -0.5); box(1.5, 0.08, 1.0, toon('#5A3A3A'), { p: [0, 0, 0.5], to: lid }); lid.rotation.x = -1.9;
const cr = rnd(200); const coins = Array.from({ length: 48 }, (_, i) => { const r = cr; return cyl(0.1, 0.1, 0.03, toon('#E2B04A'), { p: [(r() - 0.5) * 1.25, 0.5 + r() * 0.1, (r() - 0.5) * 0.8], r: [r() * 0.5 - 0.25, 0, r() * 0.5 - 0.25], to: cash }, 16); });
const coinGlow = Array.from({ length: 6 }, (_, i) => glow(0xFFD86A, 0.7, { to: cash, p: [-0.5 + i * 0.2, 0.62, (i % 2 - 0.5) * 0.3], a: 0 }));
const giantG = makeGiant(stoneMat, DESK); giantG.scale.setScalar(0.55); giantG.position.set(-1.1, 0.02, 8.9); giantG.rotation.y = -0.15;
const giantGgrey = makeGiant(greyMat, DESK); giantGgrey.scale.setScalar(0.55); giantGgrey.position.copy(giantG.position); giantGgrey.rotation.y = -0.15; giantGgrey.visible = false;
function desk(t) {
  [nyPop, court, confPop, barnPop].forEach(g => g.visible = false); copyBase.visible = false; copyGiant.visible = mould.visible = bucket.visible = pour.visible = false; showman.visible = false; mag.visible = false;
  stacks.forEach(s => s.visible = false); stream.visible = false; fizz.forEach(f => f.material.opacity = 0); coinGlow.forEach(c => c.material.opacity = 0); giantG.visible = true; giantGgrey.visible = false; fov(46);
}

// ===================================================================================== OVERLAYS
function masthead(t) {
  const a = 1 - seg(t, 58.8, 59.05); if (a <= 0 || t < 3.0) return;
  ctx.save(); ctx.globalAlpha = a * clamp((t - 3.0) / 0.25); ctx.translate(46, 120);
  ctx.fillStyle = 'rgba(10,6,6,0.4)'; ctx.fillRect(7, 9, 262, 92); ctx.fillStyle = RED; ctx.fillRect(0, 0, 262, 92); ctx.fillStyle = PAPER; ctx.fillRect(6, 6, 250, 3); ctx.fillRect(6, 83, 250, 3);
  ctx.fillStyle = PAPER; ctx.font = `bold 50px ${SERIF}`; ctx.textBaseline = 'middle'; ctx.fillText('FOOLED', 22, 48);
  ctx.restore(); ctx.save(); ctx.globalAlpha = a * clamp((t - 3.0) / 0.25); tag('No. 2', 372, 166, { size: 30, rot: 0.03 }); ctx.restore();
}
function headline(t) {                     // frame 0 hook card
  const k = seg(t, 2.9, 3.2); if (k >= 1) return; const y = -ein(k) * 420;
  ctx.save(); ctx.translate(W / 2, 290 + y); ctx.rotate(-0.02);
  ctx.fillStyle = 'rgba(10,6,6,0.45)'; ctx.fillRect(-470 + 10, -150 + 12, 940, 300); ctx.fillStyle = PAPER; ctx.fillRect(-470, -150, 940, 300);
  ctx.fillStyle = INK; ctx.fillRect(-440, -126, 880, 5); ctx.fillRect(-440, 120, 880, 5);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = RED; ctx.font = '900 34px Inter'; ctx.fillText('CARDIFF, NEW YORK', 0, -92);
  ctx.fillStyle = INK; ctx.font = `bold 96px ${SERIFC}`; ctx.fillText('A GIANT IN', 0, -14); ctx.fillText('THE WELL', 0, 78); ctx.restore();
  ctx.save(); ctx.globalAlpha = 1 - k; tag('dramatized', 170, 1440, { size: 34, rot: 0.02 }); ctx.restore();
}
function stamp(t, t0, text, x, y, o = {}) {
  const k = seg(t, t0, t0 + 0.16); if (k <= 0) return; const s = lerp(o.from ?? 2.3, 1, eout(k));
  ctx.save(); ctx.globalAlpha = (o.a ?? 1) * clamp(k * 3); ctx.translate(x + (o.dx ?? 0), y + (o.dy ?? 0)); ctx.rotate(o.rot ?? -0.14); ctx.scale(s * (o.scale ?? 1), s * (o.scale ?? 1));
  ctx.font = `900 ${o.size ?? 96}px Inter`; const w = ctx.measureText(text).width + 80, h = (o.size ?? 96) * 1.6;
  ctx.strokeStyle = o.color ?? RED2; ctx.lineWidth = 12; ctx.fillStyle = 'rgba(242,234,219,0.55)'; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 16); ctx.fill(); ctx.stroke();
  ctx.lineWidth = 4; ctx.beginPath(); ctx.roundRect(-w / 2 + 18, -h / 2 + 18, w - 36, h - 36, 10); ctx.stroke();
  ctx.fillStyle = o.color ?? RED2; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 6);
  if (o.sub) { ctx.font = `800 ${(o.size ?? 96) * 0.36}px Inter`; ctx.fillText(o.sub, 0, h / 2 + 34); }
  ctx.globalCompositeOperation = 'destination-out'; const r = rnd(text.length * 7); for (let i = 0; i < 50; i++) { ctx.fillStyle = `rgba(0,0,0,${0.3 + r() * 0.5})`; ctx.fillRect(-w / 2 + r() * w, -h / 2 + r() * h, 4 + r() * 10, 3 + r() * 6); }
  ctx.restore();
}
function card(t, t0, x, y, head, lines, o = {}) {   // a paper card with a small red header and serif lines
  const k = eback(seg(t, t0, t0 + 0.3)); if (k <= 0) return; const w = o.w ?? 820, h = o.h ?? 300;
  ctx.save(); ctx.translate(x, y + (1 - k) * 300); ctx.rotate(o.rot ?? -0.02); ctx.globalAlpha = clamp(k * 2);
  ctx.fillStyle = 'rgba(10,6,6,0.45)'; ctx.fillRect(-w / 2 + 10, -h / 2 + 12, w, h); ctx.fillStyle = PAPER; ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.fillStyle = RED; ctx.fillRect(-w / 2, -h / 2, w, 62); ctx.fillStyle = PAPER; ctx.font = '900 36px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(head, 0, -h / 2 + 33);
  ctx.fillStyle = INK; lines.forEach(([txt, font], i) => { ctx.font = font; ctx.fillText(txt, 0, -h / 2 + 62 + (h - 62) * (i + 0.5) / lines.length); });
  ctx.restore();
}
function ruler(t, a, b, k) {                    // height ruler along the giant, burgundy with ticks
  if (k <= 0) return; const [x0, y0] = project(a, cam), [x1, y1] = project(b, cam); const xe = lerp(x0, x1, k), ye = lerp(y0, y1, k);
  ctx.save(); ctx.strokeStyle = RED2; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(xe, ye); ctx.stroke();
  const n = 10, dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;
  for (let i = 0; i <= n; i++) { if (i / n > k) break; const u = i / n, px = x0 + dx * u, py = y0 + dy * u, s = i % 5 === 0 ? 30 : 16; ctx.beginPath(); ctx.moveTo(px - nx * s, py - ny * s); ctx.lineTo(px + nx * s, py + ny * s); ctx.stroke(); }
  ctx.restore();
}
function counter(t, t0, t1, n, x, y) {          // a ticket counter rolling up to n
  if (t < t0) return; const v = Math.round(n * eout(seg(t, t0, t1))); tag(v.toLocaleString('en-US') + ' TICKETS', x, y, { size: 64, scale: pop(t, t0), rot: -0.03 });
}
function clock(t, t0, x, y) {
  const k = pop(t, t0); if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  ctx.fillStyle = 'rgba(10,6,6,0.4)'; ctx.beginPath(); ctx.arc(8, 10, 92, 0, 7); ctx.fill(); ctx.fillStyle = PAPER; ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(0, 0, 92, 0, 7); ctx.fill(); ctx.stroke();
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; ctx.lineWidth = i % 3 ? 3 : 6; ctx.beginPath(); ctx.moveTo(Math.sin(a) * 70, -Math.cos(a) * 70); ctx.lineTo(Math.sin(a) * 82, -Math.cos(a) * 82); ctx.stroke(); }
  ctx.strokeStyle = RED; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -62); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(44, 0); ctx.stroke(); ctx.restore();
}
function pie(t, t0, x, y) {                     // three quarters of the giant
  const k = eout(seg(t, t0, t0 + 0.7)); if (k <= 0) return; const r = 130;
  ctx.save(); ctx.translate(x, y); ctx.fillStyle = 'rgba(10,6,6,0.4)'; ctx.beginPath(); ctx.arc(8, 10, r, 0, 7); ctx.fill();
  ctx.fillStyle = PAPER; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); ctx.fillStyle = RED2; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 1.5 * k); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.stroke();
  ctx.fillStyle = PAPER; ctx.font = `bold 62px ${SERIF}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('3/4', -24, 26); ctx.restore();
}
function toolMarks(t, cx, cy, rad, k) {         // fresh chisel marks glowing inside the lens
  if (k <= 0) return; const r = rnd(17); ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, rad, 0, 7); ctx.clip();
  ctx.strokeStyle = `rgba(242,193,78,${0.95 * k})`; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.shadowColor = GOLD; ctx.shadowBlur = 18;
  for (let i = 0; i < 12; i++) { const x = cx + (r() - 0.5) * rad * 1.4, y = cy + (r() - 0.5) * rad * 1.4, a = -0.6 + r() * 0.5, L = 30 + r() * 50; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * L * clamp(k * 1.5), y + Math.sin(a) * L * clamp(k * 1.5)); ctx.stroke(); }
  ctx.restore();
}
function endCard(t) {
  const t0 = 59.05; if (t < t0) return;
  stamp(t, t0, 'EXPOSED', W / 2, 640, { size: 150, rot: -0.12 });
  const b = eback(seg(t, t0 + 0.45, t0 + 0.75)); if (b > 0) {
    ctx.save(); ctx.translate(W / 2, 290 - (1 - b) * 400); ctx.fillStyle = 'rgba(10,6,6,0.45)'; ctx.fillRect(-330 + 8, -70 + 10, 660, 140); ctx.fillStyle = PAPER; ctx.fillRect(-330, -70, 660, 140);
    ctx.fillStyle = INK; ctx.fillRect(-310, -52, 620, 4); ctx.fillRect(-310, 48, 620, 4); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = `bold 52px ${SERIF}`; ctx.fillStyle = INK; ctx.fillText('HOAXES EXPOSED: ', -40, 4);
    const f = eback(seg(t, t0 + 0.9, t0 + 1.15)); ctx.save(); ctx.translate(268, 4); ctx.scale(1, t > t0 + 0.9 ? f : 0.01); ctx.fillStyle = RED; ctx.font = `bold 72px ${SERIF}`; ctx.fillText('2', 0, 0); ctx.restore(); ctx.restore();
  }
  const n = eout(seg(t, t0 + 0.95, t0 + 1.35)); if (n > 0) {
    ctx.save(); ctx.translate(W / 2, 1300 + (1 - n) * 700); ctx.rotate(0.015);
    ctx.fillStyle = 'rgba(10,6,6,0.5)'; ctx.fillRect(-470 + 12, -200 + 14, 940, 400); ctx.fillStyle = PAPER; ctx.fillRect(-470, -200, 940, 400); ctx.fillStyle = RED; ctx.fillRect(-470, -200, 940, 66);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = PAPER; ctx.font = '900 40px Inter'; ctx.fillText('NEXT EDITION', 0, -166);
    ctx.fillStyle = INK; ctx.font = `bold 56px ${SERIFC}`; ctx.fillText('A SHOEMAKER IN A BOUGHT', 0, -82); ctx.fillText('UNIFORM TAKES OVER', 0, -14); ctx.fillText('A TOWN HALL', 0, 54);
    ctx.font = `italic 42px ${SERIF}`; ctx.fillText('Koepenick, near Berlin, 1906', 0, 132); ctx.restore();
  }
}

// ===================================================================================== SHOTS
function s01(t) {        // L1: the shovel strikes a giant stone foot beside a farmhand's boot
  farm(t); dirtCover.visible = true; fh1.visible = fh2.visible = true; shovel.visible = true;
  fh1.position.set(0.66, -PIT.d, 1.5); fh2.position.set(-0.62, -PIT.d, 1.25); faceCam(fh1); faceCam(fh2);
  const ts = T(1, 'strike'), up = 1 - eout(seg(t, ts - 0.35, ts)) + 0.18 * ein(seg(t, ts + 0.05, ts + 0.5)) * (1 - seg(t, ts + 0.5, ts + 1.4));
  shovel.position.set(0.3, -0.27 + up * 0.55, 1.82 + up * 0.12); shovel.rotation.set(0.3, 0, 0.2);
  const hit = seg(t, ts, ts + 0.5); spark.position.set(0.24, -0.56, 1.84); spark.material.opacity = (t > ts ? 1 - hit : 0) * 0.9; spark.scale.setScalar(0.5 + hit * 0.9);
  clods.forEach(c => { const [x, u, z] = c.userData; c.visible = t > ts && hit < 1; c.position.set(0.24 + x * 1.2 * hit, -0.56 + (u * 1.4 - 1.2 * hit) * hit, 1.84 + z * 0.8 * hit); c.rotation.set(hit * 9 * u, hit * 5, 0); });
  const k = ease(seg(t, 0, 3.2)), sh = t > ts && t < ts + 0.25 ? Math.sin(t * 90) * 0.02 * (1 - (t - ts) / 0.25) : 0;
  shot(k, V(0.5 + sh, 0.38, 4.15), V(0.42, 0.3, 3.9), V(0.24, -1.02, 1.6), V(0.22, -1.0, 1.6)); fov(46);
  paint(FARM, cam);
  tag('A STONE FOOT', 300, 600, { size: 44, rot: -0.04 });
}
function s02(t) {        // L2: the camera rises: a ten-foot petrified man in the pit
  farm(t); fh1.visible = fh2.visible = true; fh1.position.set(1.55, 0, 1.4); fh2.position.set(-1.6, 0, 0.2); faceCam(fh1); faceCam(fh2);
  const k = ease(seg(t, 3.2, 9.2));
  shot(k, V(0.6, 1.8, 6.4), V(0.25, 8.2, 3.2), V(0.1, -1.1, 0.6), V(0, -1.2, -0.15)); fov(46);
  paint(FARM, cam);
  ruler(t, V(1.0, -0.9, -1.92), V(1.0, -0.9, 1.88), seg(t, T(2, 'ten-foot') - 0.3, T(2, 'ten-foot') + 0.6));
  if (t > T(2, 'ten-foot')) { const [x, y] = project(V(1.0, -0.9, 0), cam); tag('10 FT', x + 90, y, { size: 54, scale: pop(t, T(2, 'ten-foot') + 0.3) }); }
  if (t > 3.7) tag('OCTOBER 1869', W / 2, 1480, { size: 50, scale: pop(t, 3.7) });
  if (t > T(2, 'petrified')) tag('"PETRIFIED"?', W / 2, 1610, { size: 44, scale: pop(t, T(2, 'petrified')), rot: 0.03 });
}
function s03(t) {        // L3: some doctors at the pit declare he once lived
  farm(t); docs.forEach((d, i) => { d.visible = true; d.position.set(-0.45 + i * 0.95, 0, PIT.z0 - 0.45 - i * 0.2); faceCam(d); });
  const k = ease(seg(t, 9.2, 12.05));
  shot(k, V(0.35, -0.15, 3.6), V(0.25, -0.25, 3.1), V(0.1, -0.2, -2.4), V(0.1, 0.0, -2.6)); fov(46);
  paint(FARM, cam);
  if (t > T(3, 'declare')) { const [x, y] = project(V(0.3, 2.3, PIT.z0 - 0.5), cam); card(t, T(3, 'declare'), W / 2, 500, 'SOME DOCTORS AT THE PIT', [['HE ONCE LIVED', `bold 64px ${SERIFC}`]], { w: 760, h: 200 }); }
}
function s04(t) {        // L4: a tent over the pit, fifty cents a look, 2,300 tickets by three o'clock
  farm(t); heap.visible = false; tent.visible = true;
  queue.forEach(q => { const i = q.userData.i; q.position.z = 4.5 + i * 1.05 - 0.35 * seg(t, 12.2, 17.1); q.position.y = 0.04 * Math.abs(Math.sin(t * 6 + i)); faceCam(q); });
  const k = ease(seg(t, 12.05, 17.15));
  shot(k, V(3.4, 1.9, 12.6), V(2.6, 2.2, 11.2), V(0.4, 1.7, 3.2), V(0.6, 1.9, 3.6)); fov(44);
  paint(FARM, cam);
  if (t > T(4, 'one')) tag('ONE SUNDAY', W / 2, 1450, { size: 50, scale: pop(t, T(4, 'one')) });
  counter(t, T(4, 'twenty-three') - 0.15, T(4, 'tickets') + 0.2, 2300, W / 2, 1580);
  clock(t, T(4, 'three') - 0.1, 880, 470);
}
function s05(t) {        // L5: businessmen buy three quarters for $30,000
  desk(t); const k = ease(seg(t, 17.15, 20.95));
  shot(k, V(0.6, 6.2, 4.6), V(0.3, 5.6, 3.8), V(0.2, 0, -0.9), V(0.2, 0, -0.9)); fov(46);
  stacks.forEach((s, i) => { const f = eout(seg(t, 17.5 + i * 0.12, 17.95 + i * 0.12)); s.visible = f > 0; s.position.set(s.userData.x + (1 - f) * 3.2, 0.02, s.userData.z); });
  paint(DESK, cam);
  pie(t, T(5, 'three') - 0.1, W / 2 + 230, 470);
  if (t > T(5, 'thirty')) tag('$30,000 FOR THREE QUARTERS', W / 2, 1460, { size: 52, scale: pop(t, T(5, 'thirty')) });
}
function s06(t) {        // L6: the showman (seen from behind) offers $50,000 for a quarter share. Refused.
  desk(t); stacks.forEach(s => { s.visible = true; s.position.set(s.userData.x, 0.02, s.userData.z); }); showman.visible = true; faceCam(showman);
  const k = ease(seg(t, 20.95, 25.15));
  shot(k, V(1.3, 2.9, 6.2), V(0.9, 2.7, 5.4), V(-0.2, 1.0, -0.4), V(-0.3, 0.9, -0.6)); fov(46);
  paint(DESK, cam);
  if (t > T(6, 'barnum')) tag('P.T. BARNUM, SHOWMAN', W / 2 - 150, 1450, { size: 42, scale: pop(t, T(6, 'barnum')) });
  if (t > T(6, 'fifty')) tag('$50,000 FOR A QUARTER', W / 2, 420, { size: 58, scale: pop(t, T(6, 'fifty')) });
  stamp(t, T(6, 'refused') - 0.05, 'REFUSED', W / 2, 640, { size: 110 });
}
function s07(t) {        // L7: a plaster copy is cast and goes on show in New York
  desk(t); nyPop.visible = true; unfold(nyPop, eback(seg(t, 25.2, 25.85)));
  const move = ease(seg(t, T(7, 'show') - 0.3, T(7, 'york') + 0.4)), gx = -9.0, gz = lerp(1.3, 0.2, move);
  mould.visible = move < 0.5; mould.position.set(gx, 0.03, 1.3 + move * 1.2); copyBase.visible = true; copyBase.position.set(gx, 0.1, gz);
  const cast = seg(t, T(7, 'plaster') - 0.2, T(7, 'copy') + 0.5); copyGiant.visible = true; copyGiant.position.set(gx, 0.17 + (1 - move) * 0.38, gz); copyGiant.scale.set(0.72, 0.72 * Math.max(0.02, cast), 0.72);
  bucket.visible = t < T(7, 'copy') + 0.6; bucket.position.set(gx + 0.5, 1.25, 1.4); bucket.rotation.z = 1.2 * seg(t, T(7, 'plaster') - 0.3, T(7, 'plaster'));
  pour.visible = t > T(7, 'plaster') - 0.1 && t < T(7, 'copy') + 0.5; pour.position.set(gx + 0.25, 0.95, 1.4); pour.scale.set(1, 0.5, 1);
  const k = ease(seg(t, 25.15, 28.85));
  shot(k, V(-8.5, 3.4, 7.2), V(-8.9, 2.9, 6.2), V(-9.05, 0.75, -0.2), V(-9.0, 0.75, -0.4)); fov(46);
  paint(DESK, cam);
  if (t > T(7, 'copy')) tag('PLASTER COPY, DECEMBER 1869', W / 2, 1470, { size: 46, scale: pop(t, T(7, 'copy')) });
  if (t > T(7, 'new')) tag('NEW YORK', 300, 420, { size: 54, scale: pop(t, T(7, 'new')), rot: -0.05 });
}
function s08(t) {        // L8-9: the owners go to court; the judge (from behind): "an audacious fraud"
  desk(t); court.visible = true; unfold(court, eback(seg(t, 28.9, 29.5))); faceCam(judge); owners.forEach(o => faceCam(o));
  stopPaper.position.y = 1.6 + 0.04 * Math.sin(t * 5);
  const gv = T(9, 'whole') - 0.25; gavel.rotation.z = t > gv && t < gv + 0.3 ? -0.9 * Math.sin((t - gv) / 0.3 * Math.PI) : 0;
  const k = ease(seg(t, 28.85, 34.3));
  shot(k, V(9.5, 3.4, -5.4), V(9.35, 3.1, -4.8), V(8.95, 1.1, 1.3), V(8.95, 1.15, 1.2)); fov(46);
  paint(DESK, cam);
  if (t > T(8, 'owners')) tag('THE OWNERS', W / 2 + 230, 540, { size: 44, scale: pop(t, T(8, 'owners')) });
  card(t, T(9, 'audacious') - 0.3, W / 2, 380, 'AS REPORTED, 1869', [['JUDGE:', '900 44px Inter'], ['"AN AUDACIOUS FRAUD"', `bold 60px ${SERIFC}`]], { w: 880, h: 250 });
  const [px, py] = project(V(9, 1.6, 0.9), cam); stamp(t, T(9, 'fraud') + 0.15, 'DENIED', px, py + 40, { size: 84, rot: -0.1 });
}
function s09(t) {        // L10: but look at the proof
  desk(t); mag.visible = true; const m = eout(seg(t, 34.3, 35.1)); mag.position.set(lerp(3.4, 0.05, m), 1.0, lerp(-8.4, -10.4, m));
  const k = ease(seg(t, 34.3, 35.72));
  shot(k, V(0.4, 6.0, -6.4), V(0.2, 5.4, -7.0), V(0, 0, -10.2), V(0, 0, -10.3)); fov(46);
  paint(DESK, cam);
}
function s10(t) {        // L11: fresh tool marks under the lens; Yale, Nov 1869: a most decided humbug
  desk(t); mag.visible = true; mag.position.set(0.05, 1.0, -10.4 + 0.1 * Math.sin(t * 1.5));
  const k = ease(seg(t, 35.72, 40.78));
  shot(k, V(0.2, 5.3, -7.3), V(0.1, 4.7, -7.8), V(0, 0.2, -10.4), V(0, 0.2, -10.4)); fov(46);
  paint(DESK, cam);
  const [cx, cy] = project(V(0.05, 1.0, -10.4), cam), [ex] = project(V(0.95, 1.0, -10.4), cam);
  toolMarks(t, cx, cy, Math.abs(ex - cx) * 0.95, seg(t, T(11, 'fresh') - 0.2, T(11, 'marks') + 0.3));
  if (t > T(11, 'tool')) tag('FRESH TOOL MARKS', W / 2, 1450, { size: 52, scale: pop(t, T(11, 'tool')) });
  card(t, T(11, 'yale') - 0.05, W / 2, 330, 'YALE, NOV 1869', [['A MOST DECIDED', `bold 60px ${SERIFC}`], ['HUMBUG', `bold 78px ${SERIFC}`]], { w: 760, h: 270, rot: 0.02 });
  if (t > T(11, 'already')) tag('BEFORE THE COPY', W / 2, 545, { size: 36, scale: pop(t, T(11, 'already')), rot: -0.05 });
}
function s11(t) {        // L12: the maker confesses (faceless)
  desk(t); confPop.visible = true; unfold(confPop, eback(seg(t, T(12, 'maker') - 0.2, T(12, 'maker') + 0.4)));
  const k = ease(seg(t, 40.78, 44.85));
  shot(k, V(9.0, 10.2, -3.9), V(9.0, 9.4, -4.6), V(9, 0, -10.4), V(9.1, 0.4, -10.0)); fov(46);
  confPop.children[0].lookAt(cam.position.x, cam.position.y * 0.55, cam.position.z);
  paint(DESK, cam);
  if (t > T(12, 'cigar')) tag('A CIGAR MAKER', W / 2 + 150, 1470, { size: 50, scale: pop(t, T(12, 'cigar')) });
}
function s12(t) {        // L13: gypsum carved in a Chicago barn, the maker himself as the model
  desk(t); barnPop.visible = true; unfold(barnPop, eback(seg(t, 44.85, 45.4))); faceCam(carver); faceCam(model);
  const arr = eout(seg(t, T(13, 'gypsum') - 0.6, T(13, 'gypsum') + 0.5)); cart.position.set(lerp(-3.2, 0, arr), 0, 0.3);
  const morph = ease(seg(t, T(13, 'carved') + 0.1, T(13, 'chicago') + 0.4)); block.visible = morph < 0.98; block.scale.set(1, Math.max(0.05, 1 - morph), 1);
  shopGiant.visible = morph > 0.02; shopGiant.scale.set(0.5, 0.5 * Math.max(0.05, morph), 0.5); shopGiant.position.set(cart.position.x, 0.39, 0.3); shopStone(0, 0);
  carver.visible = t > T(13, 'carved') - 0.3; carver.position.y = Math.abs(Math.sin(t * 9)) * 0.04;
  model.visible = t > T(13, 'posing') - 0.2; model.userData.m.rotation.z = 0.05 * Math.sin(t * 2);
  const k = ease(seg(t, 44.85, 48.5));
  shot(k, V(-8.6, 3.0, -4.6), V(-8.8, 2.6, -5.2), V(-9.1, 0.8, -9.8), V(-9.0, 0.8, -9.9)); fov(46);
  paint(DESK, cam);
  if (t > T(13, 'gypsum')) tag('GYPSUM', 250, 1440, { size: 50, scale: pop(t, T(13, 'gypsum')) });
  if (t > T(13, 'chicago')) tag('CHICAGO, 1868', W - 260, 430, { size: 48, scale: pop(t, T(13, 'chicago')) });
  if (t > T(13, 'model') - 0.2) tag('THE MODEL: THE MAKER HIMSELF', W / 2, 1580, { size: 40, scale: pop(t, T(13, 'model') - 0.2) });
}
function s13(t) {        // L14: acid eats pores into the stone, ink ages it
  desk(t); barnPop.visible = true; barnPop.rotation.x = 0; cart.position.set(0, 0, 0.3); block.visible = false; shopGiant.visible = true; shopGiant.scale.setScalar(0.5); shopGiant.position.set(0, 0.39, 0.3);
  carver.visible = false; model.visible = false;
  const pores = seg(t, T(14, 'acid') - 0.1, T(14, 'pores') + 0.5), ink = seg(t, 50.9, 51.9); shopStone(pores, ink);
  jug.visible = t < 50.8; jug.position.set(-0.62, 1.12, 0.3); jug.rotation.z = -1.6 * ease(seg(t, 48.6, 49.0));
  stream.visible = t > 48.95 && t < 50.6; stream.position.set(-0.48, 0.9, 0.3); stream.scale.set(1, 0.32, 1);
  fizz.forEach((f, i) => { const u = (t * 1.3 + i * 0.37) % 1; f.material.opacity = (t > 49.1 && t < 50.9 ? 1 : 0) * (1 - u) * 0.8; f.position.set(-0.75 + i * 0.1, 0.72 + u * 0.3, 0.3 + Math.sin(i) * 0.15); });
  brush.visible = t > 50.6; const bu = seg(t, 50.8, 52.1); brush.position.set(lerp(-0.85, 0.15, bu), 0.98 + 0.03 * Math.sin(t * 18), 0.3 + 0.1 * Math.sin(bu * 9)); brush.rotation.z = 0.5;
  const k = ease(seg(t, 48.5, 52.33));
  shot(k, V(-9.15, 2.9, -7.3), V(-9.25, 2.6, -7.7), V(-9.35, 0.55, -9.7), V(-9.35, 0.55, -9.7)); fov(46);
  paint(DESK, cam);
  if (t > T(14, 'acid')) tag('ACID + INK (1870 ACCOUNTS)', W / 2, 400, { size: 46, scale: pop(t, T(14, 'acid')) });
}
function s14(t) {        // L15: night: buried on a relative's farm, about a year before the dig
  farm(t, true); heap.visible = true; wagon.visible = true; wagon.position.set(2.3, 0, 0.4);
  const low = ease(seg(t, 52.7, 54.5)); giantF.position.set(lerp(1.4, 0, ease(seg(t, 52.5, 53.2))), lerp(0.9, -PIT.d, low), 0);
  helpers.forEach((h, i) => { h.visible = true; h.position.set(i ? 1.55 : -1.5, 0, i ? -1.6 : 1.4); faceCam(h); });
  ropes.forEach((r, i) => { r.visible = low < 0.98; const y0 = giantF.position.y + 0.5, top = 1.7; r.position.set(i ? 1.4 : -1.4, (y0 + top) / 2, i ? -1.5 : 1.3); r.scale.set(1, Math.max(0.05, top - y0), 1); });
  lantern.material.opacity = 0.85 + 0.1 * Math.sin(t * 13); lantern.position.set(-1.6, 1.3, 1.9);
  const k = ease(seg(t, 52.33, 55.95));
  shot(k, V(-1.2, 4.2, 6.6), V(-0.6, 5.2, 6.0), V(0.3, -0.4, -0.1), V(0.1, -0.8, -0.2)); fov(46);
  paint(FARM, cam);
  if (t > T(15, 'farm')) tag("A RELATIVE'S FARM", W / 2, 1460, { size: 46, scale: pop(t, T(15, 'farm')) });
  if (t > T(15, 'year')) tag('ABOUT A YEAR BEFORE THE DIG', W / 2, 1590, { size: 44, scale: pop(t, T(15, 'year')) });
}
function s15(t) {        // L16: the giant was fake (it goes flat grey), the fifty cents were real (gold)
  desk(t); const fake = t > T(16, 'fake') - 0.05; giantG.visible = !fake; giantGgrey.visible = fake;
  const g = seg(t, T(16, 'fifty') - 0.1, T(16, 'fifty') + 0.4); coinGlow.forEach((c, i) => { c.material.opacity = g * (0.55 + 0.25 * Math.sin(t * 6 + i)); });
  const k = ease(seg(t, 55.95, 59.05));
  shot(k, V(-0.15, 5.6, 14.6), V(-0.2, 5.0, 14.0), V(-0.2, 0.2, 9.15), V(-0.15, 0.2, 9.2)); fov(46);
  paint(DESK, cam);
  if (fake) stamp(t, T(16, 'fake') - 0.05, 'FAKE', 300, 560, { size: 90, rot: -0.12, a: 0.95 });
  if (t > T(16, 'fifty')) tag('50 CENTS A LOOK', W - 300, 1460, { size: 48, scale: pop(t, T(16, 'fifty')), bg: GOLD });
}
function s16(t) {        // end: EXPOSED, the counter, the next edition
  desk(t); giantG.visible = false; giantGgrey.visible = true; coinGlow.forEach(c => c.material.opacity = 0.5);
  const k = ease(seg(t, 59.05, DUR));
  shot(k, V(0, 9.4, 10.6), V(0, 9.0, 10.4), V(0, 0, 9.0), V(0, 0, 9.0)); fov(46);
  paint(DESK, cam, 1, 'brightness(0.75)');
}

// ===================================================================================== TIMELINE
const SHOTS = [[0, s01], [3.2, s02], [9.2, s03], [12.05, s04], [17.15, s05], [20.95, s06], [25.15, s07], [28.85, s08], [34.3, s09], [35.72, s10], [40.78, s11], [44.85, s12], [48.5, s13], [52.33, s14], [55.95, s15], [59.05, s16]];
export function frame(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  let i = 0; while (i + 1 < SHOTS.length && t >= SHOTS[i + 1][0]) i++;
  barnPop.rotation.x = 0; SHOTS[i][1](t);
  let fl = 0; for (const [c] of SHOTS) if (c > 0 && t >= c && t < c + 0.08) fl = Math.max(fl, (1 - (t - c) / 0.08) * 0.18);
  finish(t, { flash: fl, overlay: () => { if (t < 3.2) headline(t); masthead(t); endCard(t); } });
}
window.frame = frame; window.DUR = DUR; window.ready = true;
