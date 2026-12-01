// Animal Docket, case 001: The people of St. Julien v. the beetles (1545 and 1587). window.frame(t) paints one frame onto #out.
import { THREE, W, H, ctx, clamp, lerp, seg, ease, eout, ein, eback, V, vlerp, rnd, toon, flat, mesh, box, cyl, sph, cone, lights, glow, project, tag, setCaptions, finish, paint, camera, aim, INK, PAPER, PAPER2, RED, RED2, GOLD, CAPY } from './core.js';
import { makeBox, courtWall, alpsBackdrop, puppet, beetle, blinkAt, lectern, book, seal, candle, vineRow, paperTex, scribble, plane, mWood, mWoodD, mWoodL, BX, BZ } from './world.js';

const TM = await (await fetch('./timing.json')).json();
setCaptions(await (await fetch('./captions.json')).json());
const T = (l, w) => { const v = TM.w[`${l}:${w}`]; if (v === undefined) throw new Error(`no word ${l}:${w}`); return v; };
const DUR = TM.dur;
const cam = camera(46);
const pop = (t, t0, d = 0.24) => (t < t0 ? 0 : eback(seg(t, t0, t0 + d)));
const shot = (k, p0, p1, l0, l1) => aim(cam, vlerp(p0, p1, k), vlerp(l0, l1, k));
const say = (t, a, b) => (t > a && t < b ? 0.06 * Math.sin(t * 17) + 0.04 * Math.sin(t * 7.3) : 0);     // a faceless puppet "talks" with its head
const fov = (f) => { if (cam.fov !== f) { cam.fov = f; cam.updateProjectionMatrix(); } };

// ===================================================================================== COURT (inside the docket box)
const C = new THREE.Scene(); C.background = new THREE.Color(0x1A0E08);
lights(C, { pos: [-4, 10, 8], sunI: 2.0, hemi: 1.3, span: 7 });
const CB = makeBox(C, courtWall());
// charge card pinned on the open lid
const chargeTex = paperTex(640, 340, (g, w, h) => {
  g.fillStyle = RED; g.font = '900 64px Inter'; g.fillText('CASE 001', 34, 84); g.fillStyle = INK; g.font = '800 40px Inter'; g.fillText('St. Julien v. the beetles', 34, 160);
  g.font = 'italic 700 40px "Crimson Text", Georgia, serif'; g.fillText('Charge: eating the vineyards', 34, 232); g.strokeStyle = RED; g.lineWidth = 5; g.strokeRect(14, 14, w - 28, h - 28);
});
const card = plane(2.4, 1.28, chargeTex, { p: [-2.15, 4.25, 0.07], r: [0, 0, 0.05], to: CB.lid, basic: false }); sph(0.07, RED2, { p: [-2.15, 4.8, 0.12], to: CB.lid, cast: false }, 10);
// the judge's bench and chair
box(2.7, 1.25, 0.8, mWoodD, { p: [0, 0.625, -1.9], to: C }); box(2.9, 0.08, 0.95, mWood, { p: [0, 1.29, -1.85], to: C });
box(2.1, 0.78, 0.02, toon('#7A2620'), { p: [0, 0.62, -1.49], to: C }); box(1.3, 2.7, 0.16, mWoodD, { p: [0, 1.35, -2.42], to: C });
[[-0.62, 2.72], [0.62, 2.72]].forEach(([x, y]) => sph(0.1, GOLD, { p: [x, y, -2.42], to: C, cast: false }, 12));
box(1.2, 0.45, 0.6, mWoodD, { p: [0, 0.225, -2.1], to: C });
const judge = puppet(C, { robe: '#7E1E1E', hat: 'biretta', trim: GOLD }); judge.g.position.set(0, 0.42, -2.12);
const gavel = new THREE.Group(); C.add(gavel); cyl(0.025, 0.025, 0.4, mWoodL, { p: [0, 0, 0.12], r: [Math.PI / 2, 0, 0], to: gavel }, 8); cyl(0.07, 0.07, 0.24, mWoodD, { p: [0, 0, -0.1], r: [0, 0, Math.PI / 2], to: gavel }, 12);
const block = cyl(0.11, 0.12, 0.05, mWoodD, { p: [0.75, 1.355, -1.62], to: C }, 16);
// the defendants' dock
box(2.3, 0.6, 1.5, mWood, { p: [-2.35, 0.3, 0.35], to: C });
[[-3.45, -0.35], [-1.25, -0.35], [-3.45, 1.05]].forEach(([x, z]) => cyl(0.04, 0.04, 0.7, mWoodD, { p: [x, 0.95, z], to: C }, 8));
box(2.24, 0.06, 0.06, mWoodD, { p: [-2.35, 1.28, -0.35], to: C }); box(0.06, 0.06, 1.42, mWoodD, { p: [-3.45, 1.28, 0.35], to: C });
const dockTex = paperTex(512, 76, (g, w, h) => { g.fillStyle = INK; g.font = '900 52px Inter'; g.textAlign = 'center'; g.fillText('DEFENDANTS', w / 2, 58); });
plane(1.5, 0.22, dockTex, { p: [-2.35, 0.32, 1.105], to: C });
const bH = beetle(C, { s: 1.3 }), bL = beetle(C, { s: 0.92 }), bR = beetle(C, { s: 0.92 });
// the lawyers
const def = puppet(C, { robe: '#17141A', bands: true, hat: 'biretta' }); def.g.position.set(-0.95, 0, 1.1);
const defLec = lectern(C, -0.25, 1.05, { ry: -0.3 });
const genTex = paperTex(256, 340, (g) => { g.fillStyle = RED; g.font = '900 34px Inter'; g.fillText('GENESIS', 28, 52); scribble(g, 28, 96, 200, 8, 28, 3); });
const bookD = book(C, { left: paperTex(256, 340, (g) => scribble(g, 28, 50, 200, 10, 28, 8)), right: genTex, w: 0.3, h: 0.4, cover: '#5A1712' }); bookD.g.position.set(-0.25, 1.03, 1.08); bookD.g.rotation.set(0.32, -0.3, 0, 'YXZ');
const bookGlow = glow(0xFFE6A0, 1.4, { p: [-0.25, 1.15, 1.1], to: C, a: 0 });
const vil = puppet(C, { robe: '#4B3426', bands: true, hat: 'biretta' }); vil.g.position.set(1.75, 0, 0.75);
lectern(C, 2.35, 1.0, { ry: 0.3 });
box(2.0, 0.4, 0.45, mWood, { p: [2.4, 0.2, -0.75], to: C });
const folk = [['#6B5B3A', 'cap', '#3B2A1A'], ['#3E5A6B', 'hood'], ['#7A4A3A', 'cap', '#2E3A2A']].map(([c, h, hc], i) => { const p = puppet(C, { robe: c, hat: h, hatC: hc, s: 0.78 }); p.g.position.set(1.75 + i * 0.65, 0.12, -0.78); return p; });
// petition scroll, deed, seal, record book, adjourned sign
const petTex = paperTex(720, 420, (g, w, h) => { g.fillStyle = INK; g.font = '900 54px Inter'; g.textAlign = 'center'; g.fillText('PETITION', w / 2, 82); g.fillStyle = RED; g.font = '900 64px Inter'; g.fillText('CURSE THE BEETLES', w / 2, 190); g.fillStyle = INK; g.font = 'italic 700 46px "Crimson Text", Georgia, serif'; g.fillText('out of the vines', w / 2, 270); scribble(g, 90, 330, 540, 2, 34, 12); });
const scroll = new THREE.Group(); C.add(scroll); const petP = plane(1.8, 1.05, petTex, { to: scroll }); const rollT = cyl(0.06, 0.06, 1.95, toon('#D9C49A'), { r: [0, 0, Math.PI / 2], to: scroll }, 12), rollB = cyl(0.06, 0.06, 1.95, toon('#D9C49A'), { r: [0, 0, Math.PI / 2], to: scroll }, 12);
scroll.position.set(0, 1.3, -1.36);
const deedTex = paperTex(600, 760, (g, w, h) => {
  g.fillStyle = INK; g.textAlign = 'center'; g.font = '900 50px Inter'; g.fillText('A FIELD FOR', w / 2, 86); g.fillText('THE BEETLES', w / 2, 146);
  g.font = 'italic 700 34px "Crimson Text", Georgia, serif'; g.fillText('St. Julien, 29 June 1587', w / 2, 204); scribble(g, 60, 262, 480, 7, 40, 21);
  g.textAlign = 'left'; g.fillStyle = RED; g.font = '800 30px Inter'; g.fillText('in war, people may hide here', 60, 560); scribble(g, 60, 610, 300, 2, 40, 22);
});
const deed = plane(0.8, 1.01, deedTex, { r: [-Math.PI / 2 + 0.12, 0, 0], p: [0, 1.345, -1.68], to: C }); deed.visible = false;
const stamp = seal(C); stamp.visible = false;
const pages = (n, chewed) => paperTex(320, 430, (g, w, h) => {
  g.fillStyle = INK; g.font = '800 26px Inter'; g.fillText(`folio ${n}`, 26, 40); scribble(g, 26, 84, 268, chewed ? 5 : 11, 30, 30 + n);
  if (chewed) {
    g.globalCompositeOperation = 'destination-out'; const r = rnd(77);
    g.beginPath(); g.moveTo(0, 250); for (let x = 0; x <= w; x += 18) g.lineTo(x, 238 + r() * 46); g.lineTo(w, h); g.lineTo(0, h); g.closePath(); g.fill();
    for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(30 + r() * 260, 80 + r() * 150, 6 + r() * 14, 0, 7); g.fill(); }
    g.globalCompositeOperation = 'source-over';
  }
}, { seed: n });
const recL = pages(41, false), recR = pages(42, false), recLast = pages(43, true);
const rec = book(C, { left: recL, right: recR, w: 0.62, h: 0.82, cover: '#3A2216' }); rec.g.position.set(-0.3, 1.33, -1.72); rec.g.rotation.set(0.1, 0.15, 0, 'YXZ'); rec.g.visible = false;
const crumbs = Array.from({ length: 14 }, (_, i) => box(0.035, 0.008, 0.03, toon('#EFE2C4'), { to: C, cast: false })); const crR = rnd(5); crumbs.forEach(c => { c.userData.p = [(crR() - 0.5) * 0.9, (crR() - 0.5) * 0.7, crR() * 6]; c.visible = false; });
const adjTex = paperTex(620, 240, (g, w, h) => { g.fillStyle = RED; g.font = '900 86px Inter'; g.textAlign = 'center'; g.fillText('PAUSED', w / 2, 112); g.fillStyle = INK; g.font = 'italic 700 40px "Crimson Text", Georgia, serif'; g.fillText('troops on the road', w / 2, 184); });
const adj = new THREE.Group(); C.add(adj); plane(1.6, 0.62, adjTex, { to: adj }); [-0.6, 0.6].forEach(x => cyl(0.006, 0.006, 3, flat('#2A1A12'), { p: [x, 1.8, 0], to: adj, cast: false }, 4)); adj.visible = false;
const grass = cone(0.012, 0.3, toon('#C9A85C'), { to: C }, 5); grass.visible = false;

function court(t) {
  [bH, bL, bR].forEach((b, i) => b.g.visible = true);
  bH.g.position.set(-2.05, 0.6, 0.72); bH.g.rotation.set(0, 0.12, 0); bL.g.position.set(-2.75, 0.6, 0.05); bL.g.rotation.set(0, 0.35, 0); bR.g.position.set(-1.55, 0.6, 0.02); bR.g.rotation.set(0, -0.05, 0);
  const lk = [0, 0.3];
  bH.set(t, { look: lk, blink: blinkAt(t, 0), bob: 0.01 * Math.sin(t * 3) }); bL.set(t, { look: [0.4, 0.3], blink: blinkAt(t, 1), bob: 0.01 * Math.sin(t * 3 + 1) }); bR.set(t, { look: [-0.3, 0.3], blink: blinkAt(t, 2), bob: 0.01 * Math.sin(t * 3 + 2) });
  judge.g.visible = true; judge.set({ armL: [0.5, 0.25], armR: [0.5, 0.25], bob: 0.008 * Math.sin(t * 2) }); def.set({ turn: -0.25, bob: 0.008 * Math.sin(t * 2.2 + 1) }); vil.set({ turn: -0.35, bob: 0.008 * Math.sin(t * 2.1) });
  folk.forEach((f, i) => f.set({ turn: -0.5, bob: 0.006 * Math.sin(t * 2 + i), armL: [0.9, 0.1], armR: [0.9, 0.1] }));
  gavel.position.set(0.75, 1.42, -1.62); gavel.rotation.set(0, 0.4, 0); scroll.visible = false; deed.visible = false; stamp.visible = false; rec.g.visible = false; adj.visible = false; grass.visible = false;
  crumbs.forEach(c => c.visible = false); rec.br.visible = true; bookGlow.material.opacity = 0; rec.flip.visible = false; rec.pr.material.map = recR;
  fov(46);
}

// ===================================================================================== VALLEY (the same box, set for St. Julien)
const VS = new THREE.Scene(); VS.background = new THREE.Color(0x1A0E08);
lights(VS, { pos: [-5, 12, 7], sunI: 2.3, hemi: 1.35, span: 7, sky: 0xFFF0D6 });
const alps = alpsBackdrop(), alpsOld = alpsBackdrop({ sepia: true });
const VB = makeBox(VS, alps);
box(BX * 2, 0.04, BZ * 2, toon('#86A85C'), { p: [0, 0.03, 0], to: VS });
const ter = [[0.3, -2.6, -0.8], [0.6, -2.6, -1.4], [0.9, -2.6, -2.0]];
ter.forEach(([h, z0, z1]) => { box(BX * 2, h, z1 - z0, toon('#7A5A36'), { p: [0, h / 2, (z0 + z1) / 2], to: VS }); box(BX * 2, 0.03, z1 - z0, toon('#79A050'), { p: [0, h + 0.015, (z0 + z1) / 2], to: VS }); });
const leaves = [];
vineRow(VS, -3.3, 1.2, 0.3, -1.1, 1, leaves); vineRow(VS, -3.3, 1.2, 0.6, -1.7, 2, leaves); vineRow(VS, -3.3, 3.3, 0.9, -2.3, 3, leaves);
vineRow(VS, -3.3, -0.1, 0.0, -0.1, 4, leaves); vineRow(VS, -3.3, -0.1, 0.0, 0.6, 5, leaves);
// the church on the first terrace
const ch = new THREE.Group(); ch.position.set(2.55, 0.3, -1.15); VS.add(ch);
box(0.75, 0.6, 0.9, toon('#EFE6D2'), { p: [0, 0.3, 0], to: ch }); const roof = cone(0.62, 0.42, toon('#8E3A2A'), { p: [0, 0.81, 0], r: [0, Math.PI / 4, 0], s: [1, 1, 1.25], to: ch }, 4);
box(0.32, 1.25, 0.32, toon('#EFE6D2'), { p: [0, 0.62, 0.55], to: ch }); cone(0.26, 0.55, toon('#8E3A2A'), { p: [0, 1.52, 0.55], r: [0, Math.PI / 4, 0], to: ch }, 4); box(0.12, 0.2, 0.02, toon('#3A2A1A'), { p: [0, 0.95, 0.72], to: ch });
// the field offered to the beetles (front right): dry ground, stones, a few shrubs
const FX = 1.9, FZ = 0.95;
box(2.6, 0.03, 1.9, toon('#BFA16A'), { p: [FX, 0.06, FZ], to: VS });
const fr = rnd(9); for (let i = 0; i < 9; i++) sph(0.06 + fr() * 0.05, toon('#9A9A8E'), { p: [FX + (fr() - 0.5) * 2.3, 0.08, FZ + (fr() - 0.5) * 1.6], s: [1.3, 0.6, 1], to: VS }, 8);
for (let i = 0; i < 4; i++) sph(0.12, toon('#7C8A4A'), { p: [FX + (fr() - 0.5) * 2.2, 0.14, FZ + (fr() - 0.5) * 1.5], s: [1, 0.8, 1], to: VS }, 10);
const posts = [[FX - 1.3, FZ - 0.95], [FX + 1.3, FZ - 0.95], [FX + 1.3, FZ + 0.95], [FX - 1.3, FZ + 0.95]];
const postM = posts.map(([x, z]) => cyl(0.035, 0.035, 0.4, toon('#6B4A2A'), { p: [x, 0.2, z], to: VS }, 8));
const rope = posts.map((p, i) => { const q = posts[(i + 1) % 4]; const len = Math.hypot(q[0] - p[0], q[1] - p[1]); const m = cyl(0.018, 0.018, 1, toon(RED2), { to: VS, cast: false }, 6); m.userData = { p, q, len }; return m; });
// the crowd of beetles on the vines (mini), and the people of the valley
const crowd = Array.from({ length: 18 }, (_, i) => { const b = beetle(VS, { mini: true, s: 0.42 }); const lf = leaves[(i * 7 + 3) % leaves.length]; b.home = lf; b.ph = i * 0.73; return b; });
const proc = Array.from({ length: 5 }, (_, i) => { const p = puppet(VS, { robe: ['#5A4A3A', '#3E4E5E', '#6E5A3A', '#4A3A4A', '#5E5A42'][i], hat: i % 2 ? 'hood' : 'cap', hatC: '#3A2A1A', s: 0.55 }); p.c = candle(p.R.hand, 0, -0.05, 0.05); p.c.g.scale.setScalar(1.6); return p; });
const cross = new THREE.Group(); proc[0].R.hand.add(cross); cyl(0.02, 0.02, 0.9, toon(GOLD), { p: [0, 0.3, 0], to: cross }, 6); box(0.36, 0.04, 0.04, toon(GOLD), { p: [0, 0.6, 0], to: cross });
const sold = Array.from({ length: 7 }, (_, i) => { const p = puppet(VS, { robe: i % 2 ? '#2E4A7A' : '#8E2A26', hat: 'helmet', belt: '#2A1A12', s: 0.6 }); const pk = cyl(0.012, 0.012, 1.6, toon('#5A3A22'), { p: [0, 0.35, 0], to: p.R.hand }, 5); cone(0.035, 0.12, toon('#B8BEC4'), { p: [0, 1.2, 0], to: p.R.hand }, 6); return p; });
const drum = cyl(0.12, 0.12, 0.14, toon(RED2), { to: VS }, 14);
const exps = [0, 1].map(i => { const p = puppet(VS, { robe: '#5E5E66', hat: 'biretta', bands: true, s: 0.62 }); const mg = new THREE.Group(); p.R.hand.add(mg); mg.position.set(0, -0.12, 0.05);
  cyl(0.015, 0.015, 0.16, toon('#3A2A1A'), { p: [0, 0, 0], to: mg }, 6); mesh(new THREE.TorusGeometry(0.1, 0.018, 8, 20), toon(GOLD), { p: [0, -0.18, 0], to: mg }); mesh(new THREE.CircleGeometry(0.095, 20), new THREE.MeshBasicMaterial({ color: 0xDDF2FF, transparent: true, opacity: 0.4, side: THREE.DoubleSide }), { p: [0, -0.18, 0], to: mg, cast: false }); return p; });
const hide = Array.from({ length: 3 }, (_, i) => puppet(VS, { robe: ['#6B5B3A', '#3E5A6B', '#7A4A3A'][i], hat: i === 1 ? 'hood' : 'cap', hatC: '#3A2A1A', s: 0.5 }));

function valley(t, o = {}) {
  const want = o.old ? alpsOld : alps; if (VB.bd.material.map !== want) VB.bd.material.map = want;
  leaves.forEach(l => { l.scale.copy(l.userData.base); l.visible = true; });
  crowd.forEach(b => b.g.visible = false); proc.forEach(p => p.g.visible = false); sold.forEach(p => p.g.visible = false); exps.forEach(p => p.g.visible = false); hide.forEach(p => p.g.visible = false);
  drum.visible = false; postM.forEach(p => p.visible = false); rope.forEach(r => r.visible = false); fov(46);
}
function onLeaf(b, t, k = 1) {      // a mini beetle sitting on its leaf clump, nibbling
  const h = b.home; b.g.visible = true; b.g.position.set(h.position.x + 0.05, h.position.y + 0.14 * h.scale.y / h.userData.base.y, h.position.z + 0.12); b.g.rotation.set(0, Math.sin(b.ph) * 0.8, 0);
  b.set(t, { chew: k * (0.5 + 0.5 * Math.sin(t * 14 + b.ph)), blink: blinkAt(t, b.ph), look: [0, 0.3] });
}
function fence(k) { postM.forEach((p, i) => p.visible = k > i * 0.12); rope.forEach((r, i) => { const kk = seg(k, 0.3 + i * 0.15, 0.45 + i * 0.15); r.visible = kk > 0; if (!kk) return; const { p, q, len } = r.userData; const L = len * kk; r.scale.set(1, L, 1); r.position.set(p[0] + (q[0] - p[0]) * kk / 2, 0.34, p[1] + (q[1] - p[1]) * kk / 2); r.rotation.set(0, 0, 0); const dx = q[0] - p[0], dz = q[1] - p[1]; if (Math.abs(dx) > Math.abs(dz)) r.rotation.z = Math.PI / 2; else r.rotation.x = Math.PI / 2; }); }

// ===================================================================================== OVERLAYS
function caseTag(t, place) {
  const a = 1 - seg(t, 58.9, 59.15); if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(48, 128); ctx.rotate(-0.02);
  ctx.font = '900 40px Inter'; const w1 = ctx.measureText('CASE 001').width; ctx.font = '700 34px Inter'; const w2 = ctx.measureText(place).width; const w = Math.max(w1, w2) + 92;
  ctx.fillStyle = 'rgba(20,10,5,0.35)'; ctx.fillRect(8, 10, w, 118); ctx.fillStyle = PAPER; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(w, 0); ctx.lineTo(w, 118); ctx.lineTo(0, 118); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#1A0E08'; ctx.beginPath(); ctx.arc(30, 59, 10, 0, 7); ctx.fill(); ctx.strokeStyle = RED; ctx.lineWidth = 3; ctx.strokeRect(8, 8, w - 16, 102);
  ctx.textBaseline = 'middle'; ctx.fillStyle = RED; ctx.font = '900 40px Inter'; ctx.fillText('CASE 001', 58, 38); ctx.fillStyle = INK; ctx.font = '700 34px Inter'; ctx.fillText(place, 58, 84); ctx.restore();
}
function title(t) {                    // frame 0: the hook card
  const k = seg(t, 4.75, 5.15); if (k >= 1) return; const y = -ein(k) * 520;
  ctx.save(); ctx.translate(W / 2, 330 + y); ctx.rotate(-0.025);
  ctx.fillStyle = 'rgba(20,10,5,0.4)'; ctx.fillRect(-470 + 12, -190 + 14, 940, 380); ctx.fillStyle = PAPER; ctx.fillRect(-470, -190, 940, 380);
  ctx.strokeStyle = RED; ctx.lineWidth = 6; ctx.strokeRect(-452, -172, 904, 344);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = RED; ctx.font = '900 46px Inter'; ctx.fillText('CASE 001  ·  1587', 0, -118);
  ctx.fillStyle = INK; ctx.font = '900 150px Inter'; ctx.fillText('BEETLES', 0, -16); ctx.fillStyle = RED; ctx.font = '900 104px Inter'; ctx.fillText('ON TRIAL', 0, 112);
  ctx.restore();
}
function tag3(t, v, txt, t0, o = {}) { const s = pop(t, t0); if (s <= 0) return; const [x, y] = project(v, cam); tag(txt, x + (o.dx ?? 0), y + (o.dy ?? 0), Object.assign({ scale: s }, o)); }
function howTo(t) {                    // line 12: how to sue insects
  const a = seg(t, 45.15, 45.45) * (1 - seg(t, 50.6, 50.85)); if (a <= 0) return;
  const k = eback(seg(t, 45.15, 45.5)); ctx.save(); ctx.globalAlpha = a; ctx.translate(W / 2, 740); ctx.rotate(0.012); ctx.scale(0.9 + 0.1 * k, 0.9 + 0.1 * k);
  ctx.fillStyle = 'rgba(20,10,5,0.45)'; ctx.fillRect(-440 + 12, -400 + 14, 880, 760); ctx.fillStyle = PAPER; ctx.fillRect(-440, -400, 880, 760); ctx.strokeStyle = RED; ctx.lineWidth = 6; ctx.strokeRect(-420, -380, 840, 720);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = RED; ctx.font = '900 40px Inter'; ctx.fillText('THE CHURCH COURT WAY', 0, -320);
  ctx.fillStyle = INK; ctx.font = '900 78px Inter'; ctx.fillText('HOW TO SUE', 0, -232); ctx.fillText('INSECTS', 0, -148); ctx.font = 'italic 700 46px "Crimson Text", Georgia, serif'; ctx.fillStyle = RED; if (t < T(12, 'summons') - 0.1) ctx.fillText('like any other lawsuit', 0, -70);
  const steps = [['a summons', T(12, 'summons') - 0.08, 'scroll'], ['a lawyer', T(12, 'lawyer') - 0.08, 'robe'], ['a curse', T(12, 'curse') - 0.05, 'bell']];
  steps.forEach(([s, t0, icon], i) => {
    const p = pop(t, t0, 0.22); if (p <= 0) return; const y = -40 + i * 130;
    ctx.save(); ctx.translate(-250, y); ctx.scale(p, p); ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(0, 0, 50, 0, 7); ctx.fill(); ctx.fillStyle = PAPER; ctx.strokeStyle = PAPER; ctx.lineWidth = 6;
    if (icon === 'scroll') { ctx.fillRect(-22, -26, 44, 52); ctx.fillStyle = RED; for (let r = 0; r < 3; r++) ctx.fillRect(-14, -14 + r * 13, 28, 4); }
    else if (icon === 'robe') { ctx.beginPath(); ctx.arc(0, -18, 12, 0, 7); ctx.fill(); ctx.beginPath(); ctx.moveTo(-10, -4); ctx.lineTo(10, -4); ctx.lineTo(22, 30); ctx.lineTo(-22, 30); ctx.closePath(); ctx.fill(); }
    else { ctx.beginPath(); ctx.moveTo(-24, 20); ctx.quadraticCurveTo(-22, -28, 0, -28); ctx.quadraticCurveTo(22, -28, 24, 20); ctx.closePath(); ctx.fill(); ctx.beginPath(); ctx.arc(0, 26, 7, 0, 7); ctx.fill(); }
    ctx.restore();
    ctx.save(); ctx.globalAlpha = a * clamp(p); ctx.textAlign = 'left'; ctx.fillStyle = INK; ctx.font = '900 68px Inter'; ctx.fillText(`${i + 1}. ${s}`, -170, y + 4); ctx.restore();
  });
  ctx.restore();
}
function endCard(t) {
  const t0 = 59.12; if (t < t0) return;
  // the verdict stamp
  const k = seg(t, t0, t0 + 0.2), s = lerp(2.4, 1, eout(k)); if (k > 0) {
    ctx.save(); ctx.globalAlpha = clamp(k * 3); ctx.translate(W / 2, 615); ctx.rotate(-0.12); ctx.scale(s * 0.92, s * 0.92);
    ctx.strokeStyle = RED2; ctx.fillStyle = 'rgba(243,230,200,0.18)'; ctx.lineWidth = 14; ctx.beginPath(); ctx.roundRect(-430, -110, 860, 220, 18); ctx.fill(); ctx.stroke(); ctx.lineWidth = 5; ctx.beginPath(); ctx.roundRect(-404, -86, 808, 172, 12); ctx.stroke();
    ctx.fillStyle = RED2; ctx.font = '900 128px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('UNRESOLVED', 0, 6);
    ctx.globalCompositeOperation = 'destination-out'; const r = rnd(3); for (let i = 0; i < 70; i++) { ctx.fillStyle = `rgba(0,0,0,${0.3 + r() * 0.5})`; ctx.fillRect(-430 + r() * 860, -110 + r() * 220, 4 + r() * 10, 3 + r() * 6); }
    ctx.restore();
  }
  // the running tally
  const b = eback(seg(t, t0 + 0.45, t0 + 0.75)); if (b > 0) {
    ctx.save(); ctx.translate(W / 2, 300 - (1 - b) * 400); const cols = [['ANIMALS', '0'], ['HUMANS', '0'], ['UNRESOLVED', t > t0 + 1.0 ? '1' : '0']];
    ctx.fillStyle = 'rgba(20,10,5,0.4)'; ctx.fillRect(-470 + 10, -130 + 12, 940, 260); ctx.fillStyle = PAPER; ctx.fillRect(-470, -130, 940, 260); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.strokeRect(-452, -112, 904, 224);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = INK; ctx.font = '900 34px Inter'; ctx.fillText('THE DOCKET SO FAR', 0, -78);
    cols.forEach(([n, v], i) => { const x = (i - 1) * 300; ctx.fillStyle = i === 2 ? RED : INK; ctx.font = '800 32px Inter'; ctx.fillText(n, x, -20); const f = i === 2 ? eback(seg(t, t0 + 1.0, t0 + 1.25)) : 1; ctx.save(); ctx.translate(x, 54); ctx.scale(1, i === 2 && t > t0 + 1.0 ? f : 1); ctx.font = '900 96px Inter'; ctx.fillText(v, 0, 0); ctx.restore(); if (i) { ctx.fillStyle = INK; ctx.fillRect(x - 150 - 2, -40, 4, 130); } });
    ctx.restore();
  }
  // next case
  const n = eout(seg(t, t0 + 0.95, t0 + 1.35)); if (n > 0) {
    ctx.save(); ctx.translate(W / 2, 1290 + (1 - n) * 700); ctx.rotate(0.02);
    ctx.fillStyle = 'rgba(20,10,5,0.45)'; ctx.fillRect(-460 + 12, -150 + 14, 920, 300); ctx.fillStyle = PAPER; ctx.fillRect(-460, -150, 920, 300); ctx.fillStyle = RED; ctx.fillRect(-460, -150, 920, 64);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = PAPER; ctx.font = '900 40px Inter'; ctx.fillText('NEXT ON THE DOCKET', 0, -117);
    ctx.fillStyle = INK; ctx.font = '900 76px Inter'; ctx.fillText('CASE 002', 0, -14); ctx.font = 'italic 700 56px "Crimson Text", Georgia, serif'; ctx.fillText('The field mice of Stelvio, 1519', 0, 76); ctx.restore();
  }
}

// ===================================================================================== SHOTS
const def2 = (t, a, b) => ({ turn: -0.15, nod: say(t, a, b), bob: 0.008 * Math.sin(t * 2.2) });
function s01(t) {        // line 1: the defense speaks for the beetles. Frame 0 is close on the defendants.
  court(t); const k = ease(seg(t, 0, 5.05));
  shot(k, V(-1.85, 1.45, 4.3), V(-0.8, 2.4, 7.0), V(-1.72, 0.92, 0.8), V(-1.0, 1.1, -0.2)); fov(lerp(50, 46, k));
  const lift = seg(t, T(1, 'every') - 0.1, T(1, 'every') + 0.3) * (1 - seg(t, 4.6, 5.0));
  def.set({ turn: -0.55, nod: say(t, 0.07, 4.85), armR: [0.5 + 0.9 * lift, 0.25], armL: [0.35 + 0.2 * Math.sin(t * 3), 0.2], bob: 0.01 * Math.sin(t * 6) * (t < 4.9) });
  bH.set(t, { look: [0.55, 0.35], blink: blinkAt(t, 0), nod: seg(t, T(1, 'herb'), T(1, 'herb') + 0.25) * 0.25 * (1 - seg(t, 3.9, 4.2)), bob: 0.012 * Math.sin(t * 3) });
  bL.set(t, { look: [0.7, 0.2], blink: blinkAt(t, 1) }); bR.set(t, { look: [0.6, 0.25], blink: blinkAt(t, 2), nod: 0.2 * seg(t, T(1, 'given'), T(1, 'given') + 0.2) });
  paint(C, cam);
}
function s02(t) {        // line 2: a village sued a swarm of beetles. The beetles got a lawyer.
  court(t); const k = ease(seg(t, 5.05, 9.3));
  shot(k, V(0.6, 3.2, 8.4), V(0.2, 2.6, 7.4), V(0, 1.2, -0.3), V(-0.4, 1.0, 0)); fov(48);
  const pt = seg(t, T(2, 'sued') - 0.2, T(2, 'sued') + 0.1) * (1 - seg(t, 7.5, 7.8));
  vil.set({ turn: -0.6, armR: [1.3 * pt, 0.2 + 0.9 * pt], nod: say(t, 5.3, 6.9) * 0.6, lean: 0.06 * pt });
  folk.forEach((f, i) => f.set({ turn: -0.5, bob: 0.03 * Math.abs(Math.sin(t * 8 + i)) * pt, armL: [0.9, 0.1], armR: [0.9 + 0.6 * pt * (i === 1), 0.1] }));
  const bw = seg(t, T(2, 'got') - 0.1, T(2, 'got') + 0.35); def.set({ turn: -0.2, lean: 0.35 * Math.sin(Math.PI * bw), armR: [0.9 * Math.sin(Math.PI * bw), 0.2], armL: [0.2, 0.15] });
  bH.set(t, { look: [0.5 + 0.5 * (t > 7.7), 0.25], blink: blinkAt(t, 0), wide: t > T(2, 'sued') && t < 7.6 });
  paint(C, cam);
  tag3(t, V(1.75, 2.0, 0.75), 'the village', T(2, 'village') + 0.05, { size: 48 });
  tag3(t, V(-0.85, 2.05, 0.8), 'THEIR LAWYER', T(2, 'lawyer') - 0.1, { size: 50, color: RED });
}
function s03(t) {        // line 3: their lawyer quotes Genesis
  court(t); const k = ease(seg(t, 9.3, 11.4));
  shot(k, V(0.35, 1.75, 2.35), V(0.15, 1.65, 2.05), V(-0.45, 1.05, 0.95), V(-0.4, 1.05, 0.95)); fov(46);
  bookGlow.material.opacity = 0.75 * seg(t, T(3, 'genesis') - 0.2, T(3, 'genesis') + 0.2);
  def.set({ turn: 0.35, nod: 0.25 + say(t, 9.4, 11.2) * 0.5, armL: [0.8, 0.05], armR: [1.15 + 0.1 * Math.sin(t * 4), 0.1] });
  paint(C, cam);
  { const s = pop(t, T(3, 'genesis') + 0.05); if (s > 0) tag('Genesis 1:30', W * 0.56, 600, { size: 60, color: RED, scale: s }); }
}
function s04(t) {        // line 4: St. Julien, in the Alps, 1587. The beetles are eating the vineyards.
  valley(t); const k = ease(seg(t, 11.4, 16.75));
  shot(k, V(0.4, 4.6, 9.2), V(-1.2, 1.6, 2.6), V(0.1, 1.6, -1.0), V(-1.7, 0.55, -0.6)); fov(46);
  const eat = seg(t, T(4, 'eating') - 0.2, 16.7);
  leaves.forEach((l, i) => { const bite = (i % 3 === 0 ? 0.55 : 0.3) * eat; l.scale.set(l.userData.base.x * (1 - bite), l.userData.base.y * (1 - bite * 0.8), l.userData.base.z * (1 - bite)); });
  crowd.forEach(b => onLeaf(b, t, t > T(4, 'beetles') ? 1 : 0.2));
  paint(VS, cam);
  if (t > T(4, 'alps')) tag3(t, V(0.6, 4.6, -2.8), 'the Alps', T(4, 'alps') - 0.05, { size: 46 });
  tag3(t, V(2.55, 1.8, -1.1), 'St. Julien', T(4, 'st'), { size: 50 });
}
function s05(t) {        // line 5: the village asks the church court to curse them out of the vines
  court(t); const k = ease(seg(t, 16.75, 20.45));
  shot(k, V(1.2, 1.75, 4.6), V(0.6, 1.6, 3.7), V(0, 1.2, -1.4), V(0, 1.15, -1.4)); fov(46);
  const u = eout(seg(t, T(5, 'curse') - 0.35, T(5, 'curse') + 0.25)); scroll.visible = t > T(5, 'curse') - 0.6; scroll.position.set(0, 1.42, -1.31); scroll.rotation.set(0, 0, 0);
  petP.scale.set(1, Math.max(0.02, u), 1); petP.position.set(0, -0.525 * u, 0); rollT.position.set(0, 0, 0.03); rollB.position.set(0, -1.05 * u, 0.03);
  judge.set({ nod: -0.08 + 0.12 * seg(t, 19.0, 19.4), armL: [0.6, 0.25], armR: [0.6 + 0.6 * seg(t, 19.2, 19.6), 0.3] });
  vil.set({ turn: -0.9, armR: [1.2, 0.35], nod: say(t, 16.8, 18.3) * 0.5 });
  paint(C, cam);
  tag3(t, V(0, 2.55, -2.1), 'the church court', T(5, 'church') - 0.05, { size: 48 });
}
function s06(t) {        // line 6: 1545, prayers, and the beetles left
  valley(t, { old: true }); const k = ease(seg(t, 20.45, 25.45));
  shot(k, V(-0.2, 2.3, 6.9), V(0.3, 2.6, 7.2), V(-0.4, 0.55, 0.3), V(-0.1, 0.9, -0.2)); fov(46);
  proc.forEach((p, i) => { p.g.visible = true; const x = lerp(-1.6, 3.6, seg(t, 20.45, 25.6)) - i * 0.62; p.g.position.set(x, 0.05, 1.6); p.set({ turn: Math.PI / 2 * 0.85, bob: 0.025 * Math.abs(Math.sin(t * 6 + i)), armR: [1.1, 0.1], armL: [0.6, 0.1], nod: 0.25 }); p.c.g.rotation.set(1.1, 0, 0); p.c.g.visible = i > 0; p.c.f.scale.setScalar(0.45 + 0.05 * Math.sin(t * 13 + i)); }); cross.rotation.set(1.1, 0, 0);
  const off = T(6, 'beetles') - 0.25;
  crowd.forEach((b, i) => { onLeaf(b, t, 1); if (t > off + i * 0.04) { const f = seg(t, off + i * 0.04, off + i * 0.04 + 1.4); const h = b.home.position; b.g.position.set(h.x + f * (1.5 + (i % 4)) * (i % 2 ? 1 : -0.6), h.y + 0.14 + ein(f) * 4.2 + f * 0.6, h.z + f * 1.2); b.set(t, { fly: 1, flap: t * 45 + i, look: [0, 0.6], wide: true }); } });
  paint(VS, cam, 1, 'sepia(0.55) saturate(0.8) brightness(1.03)');
  tag3(t, V(-1.6, 1.6, 1.6), 'prayers', T(6, 'prayers') - 0.05, { size: 54 });
}
function s07(t) {        // line 7: they're back. The village offers them a field of their own.
  valley(t); const k = ease(seg(t, 25.45, 28.85));
  shot(k, V(-1.0, 3.4, 6.2), V(1.6, 3.6, 5.6), V(-1.0, 0.7, -0.6), V(1.8, 0.2, 0.9)); fov(46);
  crowd.forEach((b, i) => { onLeaf(b, t, 1); const f = 1 - seg(t, 25.45 + i * 0.05, 26.4 + i * 0.05); if (f > 0) { const h = b.home.position; b.g.position.set(h.x - f * 1.5, h.y + 0.14 + ein(f) * 3.5, h.z + f * 1.0); b.set(t, { fly: f > 0.02 ? 1 : 0, flap: t * 45 + i, wide: true }); } });
  fence(seg(t, T(7, 'offers') - 0.1, 28.75));
  paint(VS, cam);
  tag3(t, V(-1.4, 1.5, 0.3), "they're back", T(7, 'back') - 0.12, { size: 52, color: RED });
  tag3(t, V(FX, 0.9, FZ), 'a field for the beetles', T(7, 'field') - 0.05, { size: 48 });
}
function s08(t) {        // line 8a: in writing, with a seal
  court(t); deed.visible = true; judge.g.visible = false; const k = ease(seg(t, 28.85, 31.05));
  shot(k, V(0.12, 3.45, -0.75), V(0.04, 3.25, -0.95), V(0, 1.34, -1.7), V(0, 1.34, -1.7)); fov(46);
  const st = T(8, 'seal'), d = seg(t, st - 0.35, st);
  stamp.visible = t > st - 0.6; stamp.position.set(0.16, 1.36 + 0.9 * (1 - ein(d)), -1.5); stamp.scale.set(1 + 0.25 * seg(t, st, st + 0.06) * (1 - seg(t, st + 0.06, st + 0.2)), 1 - 0.3 * seg(t, st, st + 0.05) * (1 - seg(t, st + 0.05, st + 0.2)), 1 + 0.25 * seg(t, st, st + 0.06) * (1 - seg(t, st + 0.06, st + 0.2)));
  paint(C, cam);
  { const s = pop(t, st + 0.08); if (s > 0) tag('signed and sealed', W * 0.38, 1090, { size: 56, scale: s, rot: -0.04 }); }
}
function s09(t) {        // line 8b: among the conditions, in a war, people can hide there too
  valley(t); fence(1); const k = ease(seg(t, 31.05, 34.9));
  shot(k, V(2.6, 2.1, 4.6), V(2.2, 1.6, 3.9), V(1.7, 0.4, 0.7), V(1.8, 0.35, 0.8)); fov(46);
  crowd.slice(0, 6).forEach((b, i) => { b.g.visible = true; b.g.position.set(FX - 0.9 + (i % 3) * 0.75, 0.07, FZ - 0.5 + Math.floor(i / 3) * 0.7); b.g.rotation.set(0, -0.3 + i * 0.2, 0); b.set(t, { look: [0.7, 0.4], blink: blinkAt(t, i), wide: t > T(8, 'hide') }); });
  const hk = seg(t, T(8, 'people') - 0.4, T(8, 'hide') + 0.15);
  hide.forEach((p, i) => { p.g.visible = true; const x = lerp(4.0, FX + 0.1 - i * 0.55, eout(hk)), z = FZ + 0.25 + (i % 2) * 0.35; p.g.position.set(x, 0.06 - 0.12 * seg(t, T(8, 'hide'), T(8, 'hide') + 0.3), z); p.set({ turn: -0.9 + 0.9 * seg(t, T(8, 'hide') - 0.2, T(8, 'hide') + 0.2), bob: hk < 1 ? 0.04 * Math.abs(Math.sin(t * 12 + i)) : 0, armL: [1.6, 0.4], armR: [1.6, 0.4], nod: 0.35 * seg(t, T(8, 'hide'), T(8, 'hide') + 0.3) }); });
  paint(VS, cam);
  tag3(t, V(FX, 1.3, FZ), 'refuge in time of war', T(8, 'war') - 0.1, { size: 46 });
}
function s10(t) {        // line 9a: the Duke of Savoy's troops cross the mountains
  valley(t); const k = ease(seg(t, 34.9, 37.8));
  shot(k, V(-0.7, 1.35, 5.5), V(0.5, 1.45, 5.3), V(-0.7, 0.62, 1.4), V(0.5, 0.62, 1.4)); fov(46);
  sold.forEach((p, i) => { p.g.visible = true; const x = lerp(-1.9, 4.4, seg(t, 34.9, 38.0)) - i * 0.55; p.g.position.set(x, 0.05 + 0.03 * Math.abs(Math.sin(t * 9 + i * 1.5)), 1.75); p.set({ turn: Math.PI / 2, armR: [0.15, 0.08], armL: [0.6 * Math.sin(t * 9 + i * 1.5), 0.1], nod: 0 }); });
  drum.visible = true; const d0 = sold[0].g.position; drum.position.set(d0.x - 0.05, 0.42, 1.95); drum.rotation.set(Math.PI / 2, 0, 0);
  crowd.forEach(b => { onLeaf(b, t, 0); b.set(t, { look: [0, 0.5], wide: true, blink: blinkAt(t, b.ph) }); });
  paint(VS, cam);
  tag3(t, V(0.0, 1.55, 1.75), "the Duke of Savoy's troops", T(9, 'troops') - 0.15, { size: 46 });
}
function s11(t) {        // line 9b: the trial pauses
  court(t); const k = ease(seg(t, 37.8, 39.2));
  shot(k, V(0.3, 2.4, 5.4), V(0.2, 2.2, 5.0), V(0, 1.5, -1.0), V(0, 1.45, -1.0)); fov(46);
  const d = eout(seg(t, T(9, 'trial') - 0.15, T(9, 'pauses') + 0.15)); adj.visible = true; adj.position.set(0, 3.8 - 1.65 * d, -1.25); adj.rotation.set(0, 0, 0.06 * Math.sin(t * 5) * (1 - seg(t, 38.6, 39.2)));
  judge.set({ armL: [0.5, 0.25], armR: [0.2, 0.15], nod: 0.15 });
  paint(C, cam);
}
function s12(t) {        // line 10: the defense refuses. Nothing grows there.
  court(t); const k = ease(seg(t, 39.2, 42.2));
  shot(k, V(-1.7, 1.6, 4.7), V(-1.8, 1.5, 4.3), V(-1.72, 1.05, 0.9), V(-1.75, 1.02, 0.9)); fov(52);
  const no = seg(t, T(10, 'refuse') - 0.15, T(10, 'refuse') + 0.1);
  def.set({ turn: -0.25, nod: say(t, 39.28, 42.0), armR: [1.5 * no, 0.25 + 0.2 * no], armL: [0.3, 0.15], lean: -0.05 * no });
  const g0 = T(10, 'nothing') - 0.3; grass.visible = t > g0; grass.position.set(-2.05 + 0.02, 1.0, 1.38); grass.rotation.set(1.2, 0, 0.3);
  const spit = seg(t, T(10, 'grows'), T(10, 'there') + 0.2);
  bH.set(t, { look: [0.6, 0.2], blink: blinkAt(t, 0), chew: t > g0 && t < T(10, 'grows') ? 0.5 + 0.5 * Math.sin(t * 18) : 0, turnH: 0.4 * Math.sin(spit * Math.PI * 4) * (1 - spit), wide: spit > 0.2 });
  if (spit > 0) { grass.position.set(-2.05 + spit * 0.4, 1.0 + 0.3 * Math.sin(spit * Math.PI), 1.38 + spit * 0.4); grass.rotation.z = 0.3 + spit * 6; }
  paint(C, cam);
  { const s = pop(t, T(10, 'nothing') + 0.05); if (s > 0) tag('sterile: nothing grows', W / 2, 470, { size: 54, scale: s, color: RED }); }
}
function s13(t) {        // line 11: the judge sends experts to inspect the field
  valley(t); fence(1); const k = ease(seg(t, 42.2, 45.05));
  shot(k, V(3.2, 2.6, 5.2), V(2.6, 2.2, 4.6), V(1.6, 0.4, 0.8), V(1.8, 0.4, 0.9)); fov(46);
  exps.forEach((p, i) => { p.g.visible = true; const w = seg(t, 42.3, 44.9); p.g.position.set(FX - 1.0 + w * 1.6 + i * 0.5, 0.07, FZ - 0.3 + i * 0.6); p.set({ turn: Math.PI / 2 * 0.6 - 0.3 * Math.sin(t * 2 + i), lean: 0.35 + 0.1 * Math.sin(t * 3 + i), armR: [1.0 + 0.2 * Math.sin(t * 4 + i), 0.15], armL: [0.3, 0.2], bob: 0.02 * Math.abs(Math.sin(t * 7 + i)) }); });
  crowd.slice(0, 4).forEach((b, i) => { b.g.visible = true; b.g.position.set(FX + 0.9 - i * 0.3, 0.07, FZ + 0.7 - (i % 2) * 0.3); b.g.rotation.set(0, -0.6, 0); b.set(t, { look: [-0.8, 0.3], blink: blinkAt(t, i) }); });
  paint(VS, cam);
  tag3(t, V(FX - 0.3, 1.25, FZ), "the judge's experts", T(11, 'experts') - 0.1, { size: 46 });
}
function s14(t) {        // line 12: how church courts handled insect plagues
  court(t); const k = ease(seg(t, 45.05, 50.85));
  shot(k, V(-2.4, 3.4, 7.4), V(2.4, 3.6, 7.4), V(0, 1.0, -0.4), V(0, 1.0, -0.4)); fov(48);
  judge.set({ nod: 0.05 * Math.sin(t * 2), armL: [0.5, 0.25], armR: [0.5, 0.25] });
  paint(C, cam, 1, 'brightness(0.62) saturate(0.85)');
}
function s15(t) {        // line 13: the verdict is unknown. The last page was destroyed.
  court(t); rec.g.visible = true; judge.g.visible = false; const k = ease(seg(t, 50.85, 56.15));
  shot(k, V(-0.2, 2.75, 0.2), V(-0.28, 2.35, -0.6), V(-0.3, 1.32, -1.7), V(-0.3, 1.33, -1.72)); fov(46);
  const f0 = T(13, 'last') - 0.1, fk = seg(t, f0, f0 + 0.55);
  if (t > f0) { rec.br.visible = fk < 0.5; rec.flip.visible = fk < 1; rec.flip.rotation.z = Math.PI * eout(fk); rec.pf.material.map = recR; rec.pr.material.map = recLast; rec.pl.material.map = fk > 0.5 ? recR : recL; }
  else { rec.pr.material.map = recR; rec.pl.material.map = recL; }
  paint(C, cam);
  if (t < f0) { const s = pop(t, T(13, 'unknown') - 0.1); if (s > 0) { const [x, y] = project(V(-0.3, 1.36, -1.72), cam); ctx.save(); ctx.translate(x, y); ctx.rotate(-0.15); ctx.scale(s, s); ctx.strokeStyle = RED2; ctx.lineWidth = 10; ctx.beginPath(); ctx.roundRect(-250, -80, 500, 160, 14); ctx.stroke(); ctx.fillStyle = RED2; ctx.font = '900 84px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('VERDICT ?', 0, 6); ctx.restore(); } }
  tag3(t, V(0.0, 1.36, -1.95), 'last page: destroyed', T(13, 'destroyed') + 0.05, { size: 48, color: RED });
}
function s16(t) {        // line 14: the defendants may have eaten their own verdict
  court(t); rec.g.visible = true; judge.g.visible = false; rec.br.visible = false; rec.pr.material.map = recLast; rec.pl.material.map = recR; const k = ease(seg(t, 56.15, 59.1));
  shot(k, V(0.2, 2.05, 0.15), V(0.15, 1.9, -0.25), V(0.0, 1.45, -1.7), V(0.0, 1.45, -1.7)); fov(46);
  bH.g.position.set(0.02, 1.36, -1.78); bH.g.rotation.set(0, 0.1, 0); bH.g.scale.setScalar(0.62);
  const ch = T(14, 'eaten');
  bH.set(t, { look: [0.1, 0.5], blink: blinkAt(t, 0), chew: t > ch - 0.2 && t < ch + 0.9 ? 0.5 + 0.5 * Math.sin(t * 20) : 0, nod: t > 58.3 ? -0.1 : 0, bob: 0.01 * Math.sin(t * 4), wide: t > 58.2 });
  crumbs.forEach(c => { c.visible = true; const [dx, dz, r] = c.userData.p; c.position.set(0.02 + dx * 0.6, 1.39, -1.72 + dz * 0.5); c.rotation.set(0, r, 0); });
  paint(C, cam);
}
function s17(t) {        // the verdict stamp, the tally, the next case
  court(t); const k = ease(seg(t, 59.1, DUR));
  shot(k, V(-0.9, 2.3, 6.2), V(-0.9, 2.2, 5.8), V(-1.3, 1.0, 0.2), V(-1.3, 1.0, 0.2)); fov(46);
  bH.set(t, { look: [0.2, 0.4], blink: blinkAt(t, 0), wide: t > 59.6 && t < 60.4, nod: 0.08 * Math.sin(t * 3) }); bL.set(t, { look: [0.6, 0.4], blink: blinkAt(t, 1) }); bR.set(t, { look: [0.1, 0.4], blink: blinkAt(t, 2) });
  def.set({ turn: -0.3, armL: [0.2, 0.3], armR: [0.2, 0.3] });
  paint(C, cam, 1, 'brightness(0.7)');
}

// ===================================================================================== TIMELINE
const SHOTS = [[0, s01, 'St. Julien, 1587'], [5.05, s02, 'St. Julien, 1587'], [9.3, s03, 'St. Julien, 1587'], [11.4, s04, 'St. Julien, 1587'], [16.75, s05, 'St. Julien, 1587'], [20.45, s06, 'St. Julien, 1545'], [25.45, s07, 'St. Julien, 1587'],
  [28.85, s08, '29 June 1587'], [31.05, s09, 'St. Julien, 1587'], [34.9, s10, 'St. Julien, 1587'], [37.8, s11, 'St. Julien, 1587'], [39.2, s12, '3 September 1587'], [42.2, s13, 'St. Julien, 1587'], [45.05, s14, 'St. Julien, 1587'], [50.85, s15, 'The record'], [56.15, s16, 'The record'], [59.1, s17, '']];
export function frame(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  let i = 0; while (i + 1 < SHOTS.length && t >= SHOTS[i + 1][0]) i++;
  // reset shared objects some shots move
  bH.g.scale.setScalar(1.3); SHOTS[i][1](t);
  let fl = 0; for (const [c] of SHOTS) if (c > 0 && t >= c && t < c + 0.08) fl = Math.max(fl, (1 - (t - c) / 0.08) * 0.22);
  finish(t, { flash: fl, overlay: () => { if (t < 5.15) title(t); if (t >= 5.1) caseTag(t, SHOTS[i][2]); howTo(t); endCard(t); } });
}
window.frame = frame; window.DUR = DUR; window.ready = true;
