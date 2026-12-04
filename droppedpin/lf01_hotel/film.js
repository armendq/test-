// Odd Postcards long-form 1: Hotel Arbez, two countries and a Christmas Eve escape. Timeline and shots, keyed to the voice (timing.json).
// window.frame(t) paints one 1920x1080 frame onto #out. Every shot follows beats.txt; every word on screen is in sources.md.
import { THREE, W, H, ctx, gl, R as REN, clamp, lerp, seg, ease, eout, ein, eback, V, vlerp, rnd, toon, flat, mesh, box, cyl, sph, cone, skyDome, glow, Toon, project, label, finish, paint, camera, aim, canvasTex } from './core.js';
import * as K from './kit.js';
import * as U from './ui.js';
const { PAPER, INK, GOLD, FR, CH, pop, fin, win } = U, PI = Math.PI;
const TM = await (await fetch('./timing.json')).json(), GEO = await (await fetch('./geo.json')).json();
const img = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('image ' + src)); i.src = src; });
const TREATY = await img('./rm_treaty.jpg'), PHOTO = await img('./rm_douane.jpg');
await document.fonts.load('900 40px Inter'); await document.fonts.load('italic 700 40px "Crimson Text"');
const L0 = (n) => TM.lines[n - 1].t0, L1 = (n) => TM.lines[n - 1].t1;
const T = (l, w) => { const v = TM.w[`${l}:${w}`]; if (v === undefined) throw new Error(`no word ${l}:${w}`); return v; };
const cam = camera(34);
const view = (pos, look, fov = 34) => { cam.fov = fov; cam.updateProjectionMatrix(); aim(cam, pos, look); };
const pr = (v) => project(v, cam);
const REC = 'FROM THE YAD VASHEM RECORD', FAM = 'AS THE FAMILY TELLS IT';
const hud = (chipText, acc, a = 1, drama = false) => { U.chip(chipText, a); if (acc) { const w = U.account(acc, a); if (drama) U.small('DRAMATIZED', 60 + w + 14, 132, a * 0.95); } };

// =====================================================================================  THE STAIRCASE
const SS = new THREE.Scene(); SS.background = new THREE.Color(0x090d14); const S = K.makeStairs(); SS.add(S.g);
const travS = new Toon({ h: 1.72 }); SS.add(travS.mesh);
const climbers = ['man', 'woman', 'girl', 'man', 'woman', 'boy', 'man', 'woman', 'man', 'girl'].map((k, i) => new K.Sil(k, { man: 1.5, woman: 1.4, girl: 1.25, boy: 0.9 }[k], { to: S.g, col: '#27304e', rim: '#6a78a8' }));
function stairs(mode) {
  const n = mode === 'night'; S.band.visible = n; S.dash.visible = !n; S.dTable.forEach(m => (m.visible = !n)); S.dAll.forEach(m => (m.visible = true));
  S.sol.visible = false; S.hand.visible = false; S.table.visible = true; S.hid.forEach(h => (h.g.visible = false)); travS.mesh.visible = false; climbers.forEach(c => (c.g.visible = false)); S.holes.forEach(h => (h.visible = false)); S.bandGlow.forEach(g => (g.material.opacity = 0.5));
  S.hemi.color.set(n ? 0x6f8fd0 : 0xFFF0DC); S.hemi.groundColor.set(n ? 0x1a2238 : 0x8a7c62); S.hemi.intensity = n ? 1.0 : 1.55; S.cold.color.set(n ? 0x8fb0f0 : 0xFFF4E0); S.cold.intensity = n ? 1.3 : 1.5; S.warm.intensity = n ? 30 : 6; S.lampGlow.material.opacity = n ? 0.85 : 0.25;
  SS.background.set(n ? 0x090d14 : 0x1a2a30);
}
function soldier(back = 0) {             // back 0..1: the boot comes off the step, then both boots step back
  S.sol.visible = true; const k1 = ease(clamp(back * 2)), k2 = ease(clamp(back * 2 - 1));
  S.bootA.position.set(-0.42 - 0.3 * k2, 0.014 + Math.sin(k2 * PI) * 0.05, 0.24); S.bootB.position.set(lerp(0.1, -0.14, k1) - 0.3 * k2, lerp(K.sty(0) + 0.045, 0.014, k1) + Math.sin(k1 * PI) * 0.09, 0.0);
  S.coat.position.set(-0.2 - 0.14 * k1 - 0.3 * k2, 1.72, 0.12);
}
function coldGrade(k = 1) { ctx.save(); ctx.globalCompositeOperation = 'multiply'; const g = ctx.createLinearGradient(0, H, W * 0.7, 0); g.addColorStop(0, `rgba(86,118,190,${k})`); g.addColorStop(0.55, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore(); }

function s01(t, a, b) {                  // lines 1 and 2: boots at the foot of the stairs, the line of light, a hand on the rail above
  stairs('night'); soldier(0); S.hand.visible = true; S.table.visible = false; const k = ease(seg(t, a, b));
  view(vlerp(V(-1.7, 0.4, 2.7), V(-1.48, 0.46, 2.46), k), vlerp(V(0.9, 1.0, 0), V(1.0, 1.1, 0), k), 50);
  const pulse = 0.45 + 0.15 * Math.sin(t * 2.2) + 0.45 * Math.exp(-Math.abs(t - 4.55) * 3); S.bandGlow.forEach(g => (g.material.opacity = pulse));
  paint(SS, cam); coldGrade(0.75); const lp = pr(S.lamp.getWorldPosition(V(0, 0, 0))); U.warmGlow(lp[0], lp[1], 620, 0.4);
  const pf = pr(V(K.stx(2), K.sty(2), K.ST.zw)), ps = pr(V(K.stx(11), K.sty(11) + 0.45, K.ST.zw)), ph = pr(S.hand.getWorldPosition(V(0, 0, 0))), pb = pr(V(K.XB, 0.5, K.ST.zw));
  U.tag('OCCUPIED FRANCE', pf[0] - 150, pf[1] + 70, FR, pop(t, 1.3)); U.tag('SWITZERLAND', ps[0] + 40, ps[1], CH, pop(t, 2.5));
  U.dark('THE BORDER', pb[0] + 150, pb[1] + 30, pop(t, 4.4), { size: 30 }); U.note('SHE BARS HIS WAY', ph[0] + 40, ph[1] - 84, pop(t, T(2, 'woman') - 0.1));
  const ha = 1 - seg(t, L0(2) - 0.6, L0(2) - 0.2); if (ha > 0) { label('A BORDER RUNS ACROSS THIS STAIRCASE', 96, 950, { size: 58, weight: 900, align: 'left', a: ha, bg: 'rgba(16,22,48,0.9)' }); label('A GERMAN SOLDIER STANDS AT THE FOOT', 96, 866, { size: 34, weight: 800, align: 'left', a: ha, bg: GOLD, color: INK }); }
  hud('LA CURE, 1940s', FAM, 1, true);
}
function s02(t, a, b) {                  // line 3: the band of light on the step, her reported words
  stairs('night'); const k = ease(seg(t, a, b)), y = K.sty(K.ST.BI);
  view(vlerp(V(0.28, 1.68, 0.04), V(0.66, 1.52, 0.04), k), V(K.XB + 0.4, y + 0.02, 0), 38);
  S.bandGlow.forEach(g => (g.material.opacity = 0.32 + 0.1 * Math.sin(t * 2.2))); paint(SS, cam); coldGrade(0.5);
  const pf = pr(V(K.stx(4), K.sty(4) + 0.03, 0)), ps = pr(V(K.stx(9), K.sty(9) + 0.03, 0));
  U.tag('FRANCE', 420, clamp(pf[1] + 150, 560, 740), FR, pop(t, a + 0.25), { size: 40 }); U.tag('SWITZERLAND', 420, clamp(ps[1] - 20, 250, 420), CH, pop(t, a + 0.7), { size: 40 });
  const q = pop(t, T(3, 'higher') - 0.15, 0.3); if (q > 0) U.paper(W / 2, 900, 1100, 190, -0.012, Math.min(1, q), () => { U.text('“HIGHER UP, IT IS SWITZERLAND”', 0, -26, { size: 56, weight: 900, color: INK }); U.text('HER WORDS, AS THE FAMILY STILL REPEATS THEM', 0, 46, { size: 26, weight: 800, color: CH }); });
  hud('LA CURE, 1940s', FAM, 1, true);
}
function s03a(t, a, b) {                 // line 4: Switzerland is neutral. The boots step back.
  stairs('night'); S.table.visible = false; soldier(seg(t, T(4, 'soldiers') - 0.1, T(4, 'downstairs') + 0.7)); const k = ease(seg(t, a, b));
  view(vlerp(V(-1.5, 0.42, 2.45), V(-1.35, 0.46, 2.3), k), V(0.85, 0.72, 0), 40); paint(SS, cam); coldGrade(0.7);
  const pb = pr(V(K.XB, K.sty(K.ST.BI) + 0.3, K.ST.zw));
  U.tag('SWITZERLAND', pb[0] + 170, pb[1] - 150, CH, 1); U.note('NEUTRAL', pb[0] + 170, pb[1] - 84, pop(t, T(4, 'neutral') - 0.1));
  U.note('THE SOLDIERS STAYED DOWNSTAIRS', 520, 900, pop(t, T(4, 'stayed') - 0.1), { size: 34 });
  hud('LA CURE, 1940s', FAM, 1, true);
}
function s03b(t, a, b) {                 // line 4, end: up the stairwell, shapes of people sitting close together
  stairs('night'); const k = ease(seg(t, a, b + 0.4));
  view(vlerp(V(0.2, 1.5, 0.05), V(1.3, 2.0, 0.05), k), vlerp(V(2.6, 1.9, 0), V(K.TOPX + 1.7, K.TOPY + 0.5, 0), k), 46);
  S.hid.forEach(h => { h.g.visible = true; h.face(cam); }); S.warm.intensity = 16; S.lampGlow.material.opacity = 0.45; S.bandGlow.forEach(g => (g.material.opacity = 0.25)); paint(SS, cam); U.grade('dim', 0.12); U.spot(W / 2, H * 0.45, 1150, 0.55);
  const p = pr(V(K.TOPX + 1.6, K.TOPY + 1.3, 0)); U.note('HIDDEN ABOVE THEM', p[0], Math.max(250, p[1] - 110), pop(t, T(4, 'hidden') - 0.1), { size: 34 });
  hud('LA CURE, 1940s', FAM, 1, true);
}
function s04(t, a, b) {                  // line 5: the stairwell held, pulling back until it is a model
  stairs('night'); S.bandGlow.forEach(g => (g.material.opacity = 0.22)); const k = ease(seg(t, a, b + 0.3)); view(vlerp(V(1.2, 1.9, 6.8), V(2.3, 3.9, 14.5), k), V(2.4, 1.45, 0), 34); paint(SS, cam); coldGrade(0.45); U.spot(W / 2, H / 2, 1250 - 250 * k, 0.75);
  U.stamp(['THE STORY THE HOTEL TELLS'], W / 2, 900, pop(t, T(5, 'story') - 0.15, 0.3), { size: 44, color: INK });
  hud('LA CURE, 1940s', FAM);
}

// =====================================================================================  THE RELIEF MAP TABLE
const MS = new THREE.Scene(); MS.background = new THREE.Color(0x0a1018); const M = K.makeMap(GEO); MS.add(M.g);
const PL = { bes: [6.022, 47.243], barb: [6.718, 47.121], pont: [6.356, 46.907], morez: [6.023, 46.523], cure: [6.074, 46.466], lam: [5.9675, 46.396], sc: [5.864, 46.388], cross: [6.0, 46.472], gen: [6.14, 46.21] };
const XZ = (k) => [K.mx(PL[k][0]), K.mz(PL[k][1])], MP = (k, dy = 0) => M.at(...XZ(k), dy), off = (k, dx, dz, dy = 0) => { const [x, z] = XZ(k); return M.at(x + dx, z + dz, dy); };
const S2 = K.makeStairs(); [S2.hemi, S2.cold, S2.cold.target, S2.warm].forEach(o => S2.g.remove(o)); S2.g.scale.setScalar(0.1); S2.g.position.copy(off('cure', -0.25, -0.05, 0.04)); MS.add(S2.g);
S2.dash.visible = false; S2.holes.forEach(h => (h.visible = false)); S2.sol.visible = false; S2.hand.visible = false; S2.hid.forEach(h => (h.g.visible = false)); S2.table.visible = false;
const miniGlow = glow(0xFFC878, 2.6, { a: 0.8 }); miniGlow.position.copy(off('cure', -0.05, 0.02, 0.35)); MS.add(miniGlow);
const miniLight = new THREE.PointLight(0xFFB868, 5, 3.2, 1.4); miniLight.position.copy(off('cure', -0.05, 0.3, 0.7)); MS.add(miniLight);
function town(key, n, seed, o = {}) { const g = new THREE.Group(), r = rnd(seed), [x0, z0] = XZ(key); for (let i = 0; i < n; i++) { const an = r() * 6.28, d = 0.12 + Math.sqrt(i) * (o.spread ?? 0.17), x = x0 + Math.cos(an) * d + (o.dx ?? 0), z = z0 + Math.sin(an) * d * 0.8 + (o.dz ?? 0), h = K.toyHouse({ w: 0.22 + r() * 0.12, d: 0.2, h: 0.15 + r() * 0.07, roof: [0x7A4A32, 0x8a5a3c, 0x6a4030][i % 3], wall: [0xEAD7AE, 0xF2E4C2, 0xE0CCA0][i % 3] }); h.position.copy(M.at(x, z, -0.01)); h.rotation.y = (r() - 0.5) * 1.2; g.add(h); } MS.add(g); return g; }
const towns = { bes: town('bes', 12, 3, { spread: 0.2 }), pont: town('pont', 7, 5), morez: town('morez', 6, 7, { dz: -0.35 }), lam: town('lam', 5, 9, { dz: 0.3, dx: -0.15 }), sc: town('sc', 8, 11, { dx: -0.3 }), barb: town('barb', 5, 13, { dz: -0.75, spread: 0.24 }) };
const hotelB = K.toyHouse({ w: 0.5, d: 0.3, h: 0.32, wall: 0xF2E4C2, roof: 0x5a4a44, win: 3 }); hotelB.position.copy(off('bes', 0.05, 0.42, -0.01)); MS.add(hotelB); K.plane(0.3, 0.085, K.tex(K.signTex('HÔTEL')), { p: [0, 0.37, 0.16], to: hotelB });
// the two houses of Le Barboux: one lit window each, two shapes in each
const heroH = [[-0.8, 0.5, ['bustscarf', 'bust'], [0.3, 0.25]], [0.75, 0.62, ['busthat', 'bustsmall'], [0.3, 0.3]]].map(([dx, dz, kinds, hs], i) => {
  const g = K.toyHouse({ w: 1.05, d: 0.7, h: 0.62, win: 0, door: false, wall: i ? 0xE6D6B0 : 0xEFE0BC, roof: i ? 0x6a4030 : 0x7A4A32 }); g.position.copy(off('barb', dx, dz, -0.02)); g.rotation.y = i ? -0.12 : 0.1; MS.add(g);
  const wm = new THREE.MeshBasicMaterial({ color: 0xFFD27A }); K.plane(0.44, 0.32, wm, { p: [-0.12, 0.34, 0.352], to: g }); for (const [w, h, x, y] of [[0.5, 0.03, 0, 0.16], [0.5, 0.03, 0, -0.16], [0.03, 0.34, -0.235, 0], [0.03, 0.34, 0.235, 0], [0.02, 0.32, 0, 0]]) box(w, h, 0.02, toon(0x5a3b22), { p: [-0.12 + x, 0.34 + y, 0.36], to: g, cast: false });
  const sil = kinds.map((k, j) => new K.Sil(k, hs[j], { to: g, col: '#1a1420', rim: '#5a4030', fog: false }).at(-0.22 + j * 0.2, 0.185, 0.356));
  const dm = new THREE.MeshBasicMaterial({ color: 0x4a3320 }); K.plane(0.2, 0.42, dm, { p: [0.33, 0.21, 0.352], to: g });
  const gl2 = glow(0xFFC070, 1.5, { p: [-0.12, 0.34, 0.5], to: g, a: 0 }); return { g, wm, dm, sil, glow: gl2 };
});
const piece = (kind, h, o = {}) => { const s = new K.Sil(kind, h, Object.assign({ base: true, to: MS, fog: false }, o)); s.g.visible = false; return s; };
const fam = [piece('man', 0.34), piece('woman', 0.32), piece('girl', 0.28), piece('boy', 0.2)], arbez = piece('guide', 0.34, { col: '#1d2b3a', rim: '#6a8aa0', baseC: 0xFFD23F }), chav = piece('man', 0.34, { col: '#2a2433', rim: '#7a6a8a', baseC: 0x9ed0c8 }), luci = piece('woman', 0.42, { col: '#2a2433', rim: '#7a6a8a' }), arbezD = piece('guide', 0.47, { col: '#1d2b3a', rim: '#6a8aa0' });
const pol = Array.from({ length: 12 }, () => piece('plain', 0.3, { col: '#090b12', rim: '#262b3c', baseC: 0x2a2f3c }));
const car = K.toyCar(0.3), car5 = K.toyCar(0.3), bus = K.toyBus(0.3), train = K.toyTrain(0.42); [car, car5, bus, train].forEach(o => MS.add(o));
car.children.filter(c => c.material && c.material.map).forEach(c => { c.material = new THREE.MeshBasicMaterial({ color: 0x8fa3ad }); });
const DOUBS = (GEO.jura.rivers.Doubs || []).flat().map(([a, b]) => [K.mx(a), K.mz(b)]);
const RV = (() => { const [bx, bz] = XZ('barb'); let best = DOUBS[0], d = 1e9; for (const p of DOUBS) { const q = Math.hypot(p[0] - bx, p[1] - bz); if (q < d) { d = q; best = p; } } return best; })();   // the Doubs nearest to Le Barboux
const RVN = (() => { const i = DOUBS.indexOf(RV), p = DOUBS[Math.max(0, i - 1)], q = DOUBS[Math.min(DOUBS.length - 1, i + 1)], dx = q[0] - p[0], dz = q[1] - p[1], l = Math.hypot(dx, dz) || 1; let n = [-dz / l, dx / l]; const [bx, bz] = XZ('barb'); if ((bx - RV[0]) * n[0] + (bz - RV[1]) * n[1] > 0) n = [-n[0], -n[1]]; return n; })();   // unit vector across the river, toward the Swiss bank
const bank = (d, s = 0) => [RV[0] + RVN[0] * d - RVN[1] * s, RV[1] + RVN[1] * d + RVN[0] * s];
const woods = new THREE.Group(); MS.add(woods); { const r = rnd(31); for (let i = 0; i < 36; i++) { let d, sd; if (i < 26) { d = 1.35 + r() * 1.3; sd = (r() - 0.5) * 4.6; if (Math.abs(sd) < 0.6) sd += sd < 0 ? -0.65 : 0.65; } else { d = 0.6 + r() * 0.6; sd = (r() < 0.5 ? -1 : 1) * (1.1 + r() * 1.2); } const [x, z] = bank(d, sd), tr = K.toyTree(i % 3 === 0, 0.8 + r() * 0.45); tr.position.copy(M.at(x, z)); woods.add(tr); } }
const dBB = K.dotted(M, K.arc(XZ('bes'), XZ('barb'), 0.06), { color: 0xFFFFFF }), dBP = K.dotted(M, K.arc(XZ('barb'), XZ('pont'), -0.08), { color: 0xFFFFFF }), dMX = K.dotted(M, K.arc(XZ('morez'), XZ('cross'), 0.18, 10), { color: 0xFFFFFF, step: 0.13, r: 0.035 }), dXL = K.dotted(M, K.arc(XZ('cross'), XZ('lam'), -0.1, 10), { color: 0xFFFFFF, step: 0.13, r: 0.035 }), dLS = K.dotted(M, K.arc(XZ('lam'), XZ('sc'), 0.1, 10), { color: 0xFFD23F, step: 0.13, r: 0.035 });
const dots = [dBB, dBP, dMX, dXL, dLS], reveal = (g, k) => { g.visible = k > 0; K.show(g.userData.dots, k); };
const wall = new THREE.Group(); { const [x, z] = XZ('cross'); wall.position.copy(M.at(x - 0.5, z + 0.85)); for (let i = 0; i < 7; i++) box(0.13, 0.11 + (i % 2) * 0.03, 0.09, toon([0x9a968a, 0xb0aa9a, 0x8a867c][i % 3]), { p: [-0.42 + i * 0.14, 0.06, 0], to: wall }); wall.rotation.y = 0.5; MS.add(wall); }
const station = new THREE.Group(); { const [x, z] = XZ('morez'); station.position.copy(M.at(x + 0.25, z + 0.3, 0.0)); box(1.0, 0.05, 0.26, toon(0x8f8a7c), { p: [0.1, 0.025, 0.02], to: station }); const h = K.toyHouse({ w: 0.6, d: 0.24, h: 0.2, roof: 0x5a4a44 }); h.position.set(-0.15, 0.07, -0.05); station.add(h); for (const sx of [0.32, 0.6]) box(0.03, 0.2, 0.03, toon(0x3a3a3a), { p: [sx, 0.17, 0.12], to: station }); box(0.34, 0.03, 0.03, toon(0xE9E4D4), { p: [0.46, 0.25, 0.12], to: station }); MS.add(station); }
const track = new THREE.Group(); MS.add(track); const TRK = { a: [K.mx(6.2), K.mz(46.63)], b: [K.mx(6.05), K.mz(46.545)] };
{ const [ax, az] = TRK.a, [bx, bz] = TRK.b, n = 30; let ymax = 0; for (let i = 0; i <= n; i++) ymax = Math.max(ymax, M.hy(lerp(ax, bx, i / n), lerp(az, bz, i / n))); TRK.y = ymax + 0.03; const len = Math.hypot(bx - ax, bz - az), an = Math.atan2(-(bz - az), bx - ax);
  track.position.set((ax + bx) / 2, TRK.y, (az + bz) / 2); track.rotation.y = an; box(len + 1.2, 0.5, 0.34, toon(0x9a8f78), { p: [0, -0.27, 0], to: track }); for (const z of [-0.07, 0.07]) box(len + 1.2, 0.012, 0.014, flat(0x2a2a30), { p: [0, 0.004, z], to: track, cast: false }); for (let i = 0; i < 40; i++) box(0.035, 0.008, 0.2, flat(0x4a3a2c), { p: [-(len + 1.2) / 2 + i * (len + 1.2) / 39, 0, 0], to: track, cast: false }); TRK.len = len; TRK.an = an; }
const puffs = Array.from({ length: 9 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow(0xffffff, 1).material.map, color: 0xd8dce4, transparent: true, depthWrite: false, opacity: 0 })); MS.add(s); return s; });
const NIGHTC = [new THREE.Color(0x9fb4e8), new THREE.Color(0x8094d0)]; let CLR = 2.4; const mpaint = () => { M.clearNear(cam.position.x, cam.position.z, CLR); paint(MS, cam); };
const mini = (k) => { S2.g.visible = k > 0; miniGlow.visible = k > 0; miniGlow.material.opacity = 0.7 * k; miniLight.intensity = 5 * k; };   // shown only where beats.txt puts the staircase on the table
function mapSet(mode = 'table', k = 1) {      // light of the table: 'table' is the neutral map light, 'night' a blue low light
  [...fam, arbez, chav, luci, arbezD, ...pol].forEach(p => { p.g.visible = false; p.g.scale.setScalar(1); p.card.scale.x = 1; }); CLR = 2.4; [car, car5, bus, train, wall, station, track, woods].forEach(o => (o.visible = false)); puffs.forEach(p => (p.material.opacity = 0)); dots.forEach(d => (d.visible = false));
  heroH.forEach(h => { h.g.visible = false; h.wm.color.set(0x23323c); h.dm.color.set(0x4a3320); h.glow.material.opacity = 0; h.sil.forEach(s => (s.g.visible = false)); });
  towns.barb.visible = true; M.zoneM.opacity = 0; M.dl.visible = true; mini(0); M.forest.visible = true; car.scale.setScalar(0.3);
  const n = mode === 'night' ? k : 0; M.sun.intensity = lerp(2.1, 0.42, n); M.sun.color.set(0xFFEBC8).lerp(NIGHTC[0], n); M.hemi.intensity = lerp(1.25, 0.5, n); M.hemi.color.set(0xFFF2D8).lerp(NIGHTC[1], n);
  for (const tw of Object.values(towns)) tw.children.forEach(h => h.userData.winM.color.set(0x23323c)); hotelB.userData.winM.color.set(0x23323c);
}
const setP = (p, x, z, dy = 0.0) => p.at(x, M.hy(x, z) + 0.02 + dy, z).face(cam);
const along = (pts, k) => { const n = pts.length - 1, f = clamp(k) * n, i = Math.min(n - 1, Math.floor(f)), u = f - i; return [lerp(pts[i][0], pts[i + 1][0], u), lerp(pts[i][1], pts[i + 1][1], u)]; };
function mlab(text, v, o = {}) {                // a place name over a point of the map
  const p = pr(v); if (p[2] > 1 || (o.a ?? 1) <= 0) return p; ctx.save(); ctx.globalAlpha = o.a ?? 1; ctx.fillStyle = o.dot ?? '#FFFFFF'; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(p[0], p[1], 8, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore();
  label(text, p[0] + (o.dx ?? 0), p[1] - (o.dy ?? 46), { size: o.size ?? 28, weight: 800, a: o.a ?? 1, bg: o.bg ?? 'rgba(16,22,48,0.88)', color: o.color ?? '#FFFFFF', fit: true }); return p;
}
const schem = (a = 1, y = H - 40) => U.small('RELIEF AND LINE: SCHEMATIC  ·  OUTLINES: NATURAL EARTH  ·  DOTTED PATHS: ROUTE NOT RECORDED', W - 60, y, a * 0.9, { align: 'right', size: 20 });

function s05(t, a, b) {                  // lines 6 and 7: the staircase is a miniature on a dark table. The record card slides in.
  mapSet('night', 1); mini(1); M.dl.visible = false; const c = MP('cure'), k = ease(seg(t, a, b)); view(vlerp(c.clone().add(V(-0.2, 0.75, 2.5)), c.clone().add(V(0.5, 1.05, 3.1)), k), c.clone().add(V(0.35, 0.22, 0)), 30);
  mpaint(); const p = pr(c.clone().add(V(-0.05, 0.2, 0))); U.grade('dim', 0.35); U.spot(p[0], p[1], 760, 0.85); U.warmGlow(p[0], p[1], 300, 0.35);
  const q = eout(seg(t, T(6, 'official') - 0.5, T(6, 'official') + 0.1)); if (q > 0) U.paper(lerp(W + 500, 1330, q), 520, 860, 560, 0.018, 1, () => {
    U.text('THE RIGHTEOUS AMONG THE NATIONS DATABASE', 0, -210, { size: 28, weight: 800, color: '#7a6a55' }); U.text('YAD VASHEM', 0, -140, { size: 84, weight: 900, color: INK }); U.text('FILE M.31.2/12306/4', 0, -58, { size: 40, weight: 800, color: INK });
    ctx.fillStyle = '#DCC8A5'; ctx.fillRect(-350, -14, 700, 4); U.text('ARBEZ, MAX', 0, 40, { size: 58, weight: 900, color: INK });
    U.text('NAMES', -150, 126, { size: 36, weight: 900, color: '#1F6F78', a: fin(t, T(6, 'names') - 0.1) }); U.text('DATES', 150, 126, { size: 36, weight: 900, color: '#1F6F78', a: fin(t, T(6, 'dates') - 0.1) });
    const st = pop(t, T(7, 'mention') - 0.1, 0.25); if (st > 0) { ctx.save(); ctx.translate(0, 206); ctx.rotate(-0.04); ctx.scale(lerp(1.5, 1, Math.min(1, st)), lerp(1.5, 1, Math.min(1, st))); ctx.strokeStyle = CH; ctx.lineWidth = 6; ctx.strokeRect(-330, -38, 660, 76); U.text('THE STAIRCASE: NOT MENTIONED', 0, 2, { size: 36, weight: 900, color: CH }); ctx.restore(); } });
  hud('LA CURE', null);
}
function s06(t, a, b) {                  // line 8 and the title: the table is a relief map. Four small figures at its edge start to walk.
  const up = ease(seg(t, a, a + 2.2)); mapSet('night', 1 - up); mini(1); M.dl.visible = false; const k = ease(seg(t, a, b)); M.focus(RV[0], RV[1], 7);
  view(V(RV[0] + 3.5 - 0.3 * k, M.hy(RV[0] + 3.5, RV[1] - 3.4) + 1.45 + 0.25 * k, RV[1] - 3.4 - 0.3 * k), M.at(RV[0] - 1.6, RV[1] + 1.9, 0.1), 32);
  const w = seg(t, L0(8) + 0.4, b), A = bank(1.3, -0.5), Bq = bank(-1.2, 0.5);
  fam.forEach((f, i) => { const kk = clamp(w * 0.8 - i * 0.03), x = lerp(A[0], Bq[0], kk) + i * 0.2 * RVN[0] + (i % 2) * 0.12 * RVN[1], z = lerp(A[1], Bq[1], kk) + i * 0.2 * RVN[1] - (i % 2) * 0.12 * RVN[0]; f.g.scale.setScalar(1.5); setP(f, x, z, Math.abs(Math.sin(t * 5.2 + i * 1.3)) * 0.02); f.g.visible = t > L0(8) + 0.15 + i * 0.12; });
  mpaint(); U.grade('dim', 0.3 * (1 - up)); U.grade('record', 0.25);
  const tk = win(t, L1(8) + 0.25, b + 0.05, 0.5); if (tk > 0) { ctx.fillStyle = `rgba(8,12,28,${0.78 * tk})`; ctx.fillRect(0, 290, W, 500); U.text('HOTEL ARBEZ', W / 2, 452, { size: 150, weight: 900, a: tk, ls: 6 }); ctx.fillStyle = `rgba(255,210,63,${tk})`; ctx.fillRect(W / 2 - 430, 548, 860, 6); U.text('TWO COUNTRIES AND A CHRISTMAS EVE ESCAPE', W / 2, 616, { size: 50, weight: 900, color: GOLD, a: tk }); U.text('AN ODD POSTCARDS FILM', W / 2, 702, { size: 28, weight: 800, a: tk * 0.9, ls: 5 }); }
  else { const s1 = pr(M.at(...bank(2.0, -1.6), 0.3)), f1 = pr(M.at(...bank(-2.0, 1.4), 0.3)); U.tag('SWITZERLAND', s1[0], s1[1] - 60, CH, pop(t, L0(8) + 1.0)); U.tag('FRANCE', f1[0], f1[1] - 40, FR, pop(t, L0(8) + 1.4)); const cp = pr(MP('cure', 0.6)); if (cp[2] < 1) U.dark('THE STAIRCASE', cp[0], cp[1] - 50, pop(t, L0(8) + 2.0), { size: 22 }); }
  hud('THE JURA, DECEMBER 1941', REC, fin(t, L0(8) + 0.3), true);
}

// =====================================================================================  FLAT MAPS (Natural Earth outlines, present-day borders)
const EU = { S: 300, lon0: -6, lat1: 54.5, kx: Math.cos(47.5 * PI / 180) }, ex = (lon) => (lon - EU.lon0) * EU.kx * EU.S, ey = (lat) => (EU.lat1 - lat) * EU.S, EW = Math.ceil(ex(12)), EH = Math.ceil(ey(41));
// the demarcation line across France: SCHEMATIC, through the places the armistice convention of 22 June 1940 lists (Geneva, Dole, Paray-le-Monial, Bourges, 20 km east of Tours, 20 km east of the Tours-Angouleme-Libourne railway, Mont-de-Marsan, Orthez)
const NL = [[6.10, 46.262], [6.06, 46.33], [6.03, 46.365], [6.04, 46.40], [6.074, 46.466], [5.97, 46.475], [5.88, 46.58], [5.72, 46.80], [5.49, 47.07], [4.12, 46.45], [2.40, 47.08], [0.965, 47.38], [0.60, 46.58], [0.42, 45.65], [0.01, 44.92], [-0.50, 43.89], [-0.77, 43.49], [-1.0, 43.0]];
const mk2 = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const ringPath = (g, r) => { r.forEach(([x, y], i) => (i ? g.lineTo(ex(x), ey(y)) : g.moveTo(ex(x), ey(y)))); g.closePath(); };
const euBase = mk2(EW, EH), euOcc = mk2(EW, EH);
{ const g = euBase.getContext('2d'); g.fillStyle = '#14353d'; g.fillRect(0, 0, EW, EH); g.lineJoin = 'round';
  for (const [n, rs] of Object.entries(GEO.eu)) { g.beginPath(); rs.forEach(r => ringPath(g, r)); g.fillStyle = n === 'France' ? '#E9DDB9' : (n === 'Switzerland' ? '#FFF6E0' : '#BFB28C'); g.fill(); g.strokeStyle = '#6f6248'; g.lineWidth = 3; g.stroke(); }
  const o = euOcc.getContext('2d'); o.save(); o.beginPath(); GEO.eu.France.forEach(r => ringPath(o, r)); o.clip(); o.beginPath(); [...NL, [-1.0, 41.2], [-8, 41.2], [-8, 56], [14, 56], [14, 47.6], [8.5, 47.6], [7.2, 46.9], [6.4, 46.45]].forEach(([x, y], i) => (i ? o.lineTo(ex(x), ey(y)) : o.moveTo(ex(x), ey(y)))); o.closePath(); o.fillStyle = 'rgba(58,76,112,0.74)'; o.fill(); o.restore(); }
let EV = { lon: 2, lat: 47, z: 0.3 };
const e2s = (lon, lat) => [W / 2 + (ex(lon) - ex(EV.lon)) * EV.z, H / 2 + (ey(lat) - ey(EV.lat)) * EV.z];
function euView(lon, lat, z, o = {}) {
  EV = { lon, lat, z }; ctx.fillStyle = '#14353d'; ctx.fillRect(0, 0, W, H); const sx = ex(lon) - W / 2 / z, sy = ey(lat) - H / 2 / z, x0 = Math.max(0, sx), y0 = Math.max(0, sy), x1 = Math.min(EW, sx + W / z), y1 = Math.min(EH, sy + H / z);
  const blit = (c) => ctx.drawImage(c, x0, y0, x1 - x0, y1 - y0, (x0 - sx) * z, (y0 - sy) * z, (x1 - x0) * z, (y1 - y0) * z);
  blit(euBase); if ((o.occ ?? 0) > 0) { ctx.globalAlpha = o.occ; blit(euOcc); ctx.globalAlpha = 1; }
  if ((o.line ?? 0) > 0) { ctx.save(); ctx.globalAlpha = o.line; ctx.lineJoin = ctx.lineCap = 'round'; const path = () => { ctx.beginPath(); NL.forEach(([x, y], i) => { const p = e2s(x, y); i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); }); };
    path(); ctx.strokeStyle = 'rgba(255,246,220,0.75)'; ctx.lineWidth = Math.max(9, 26 * z); ctx.stroke(); path(); ctx.setLineDash([Math.max(12, 34 * z), Math.max(8, 22 * z)]); ctx.lineCap = 'butt'; ctx.strokeStyle = '#1b2038'; ctx.lineWidth = Math.max(5, 13 * z); ctx.stroke(); ctx.restore(); }
  if (o.dim) { ctx.fillStyle = `rgba(6,10,24,${o.dim})`; ctx.fillRect(0, 0, W, H); }
}
const elab = (text, lon, lat, o = {}) => { const p = e2s(lon, lat); label(text, p[0] + (o.dx ?? 0), p[1] + (o.dy ?? 0), Object.assign({ size: 34, weight: 900, bg: null, color: '#3b3424', stroke: 'rgba(255,246,224,0.9)', fit: true }, o)); return p; };
const edot = (lon, lat, r = 10, col = CH, a = 1) => { const p = e2s(lon, lat); ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = col; ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore(); return p; };
function epath(pts, k, o = {}) {            // a dotted or ghost course between lon/lat points, drawn to fraction k, with an optional arrow head
  if (k <= 0) return; const P = pts.map(([x, y]) => e2s(x, y)), seg2 = []; let tot = 0; for (let i = 0; i < P.length - 1; i++) { const l = Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]); seg2.push(l); tot += l; }
  let left = tot * clamp(k), end = P[0], dir = [1, 0]; ctx.save(); ctx.globalAlpha = o.a ?? 1; ctx.strokeStyle = o.color ?? '#FFFFFF'; ctx.lineWidth = o.w ?? 9; ctx.lineCap = 'round'; ctx.setLineDash(o.dash ?? [2, 20]); ctx.beginPath(); ctx.moveTo(P[0][0], P[0][1]);
  for (let i = 0; i < seg2.length && left > 0; i++) { const u = Math.min(1, left / seg2[i]); end = [lerp(P[i][0], P[i + 1][0], u), lerp(P[i][1], P[i + 1][1], u)]; dir = [P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]]; ctx.lineTo(end[0], end[1]); left -= seg2[i]; }
  ctx.stroke(); if (o.head) { const an = Math.atan2(dir[1], dir[0]); ctx.setLineDash([]); ctx.fillStyle = o.color ?? '#FFFFFF'; ctx.translate(end[0], end[1]); ctx.rotate(an); ctx.beginPath(); ctx.moveTo(26, 0); ctx.lineTo(-10, -17); ctx.lineTo(-10, 17); ctx.closePath(); ctx.fill(); } ctx.restore(); return end;
}
const curve = (a, b, bend, n = 16) => Array.from({ length: n + 1 }, (_, i) => { const k = i / n, s = Math.sin(k * PI) * bend; return [lerp(a[0], b[0], k) - (b[1] - a[1]) * s, lerp(a[1], b[1], k) + (b[0] - a[0]) * s * 0.7]; });
const mapCredit0 = (a = 1) => U.small('OUTLINES: NATURAL EARTH, PRESENT-DAY BORDERS', W - 60, H - 40, a * 0.9, { align: 'right', size: 20 });
const mapCredit = (a = 1) => U.small('OUTLINES: NATURAL EARTH, PRESENT-DAY BORDERS  ·  DEMARCATION LINE: SCHEMATIC, AFTER THE ARMISTICE TEXT OF JUNE 1940', W - 60, H - 40, a * 0.9, { align: 'right', size: 20 });

// =====================================================================================  CHAPTER 1, THE LINE
function s07(t, a, b) {                  // lines 9 and 10: the treaty page (real document), the date marked
  const g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#3a2a1c'); g.addColorStop(1, '#1d140d'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const k = ease(seg(t, a, b)), s = lerp(0.6, 0.98, k), fx = lerp(0.5, 0.36, k), fy = lerp(0.2, 0.158, k), iw = TREATY.width, ih = TREATY.height;
  ctx.save(); ctx.translate(W / 2, H / 2 - 20); ctx.rotate(lerp(-0.035, -0.012, k)); ctx.scale(s, s); ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(-fx * iw + 24, -fy * ih + 30, iw, ih); ctx.drawImage(TREATY, -fx * iw, -fy * ih);
  const hk = eout(seg(t, T(10, 'december') - 0.2, T(10, '1862') + 0.3)); if (hk > 0) { ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = 'rgba(255,205,40,0.72)'; ctx.fillRect(-fx * iw + 0.184 * iw, -fy * ih + 0.1808 * ih, 0.226 * iw * hk, 0.0135 * ih); }
  ctx.restore(); U.spot(W / 2, H / 2, 1350, 0.55);
  U.note('8 DECEMBER 1862', 1500, 250, pop(t, T(10, '1862') - 0.1), { size: 46 }); U.dark('FRANCE AND SWITZERLAND MOVE THEIR FRONTIER', 1500, 330, pop(t, T(10, 'agreed')), { size: 26 });
  U.credit('REAL DOCUMENT  ·  Treaty of 8 December 1862 concerning the Dappes valley  ·  Swiss federal law collection (Fedlex), SR 0.132.349.24', fin(t, a + 0.5)); hud('BERN, 1862', null);
}
const HS = new THREE.Scene(); HS.fog = new THREE.Fog(0xD8E2DC, 60, 260); skyDome(HS, [[0, '#7f9aa8'], [0.42, '#c9d6d2'], [0.497, '#eee7cf'], [0.503, '#CFC59C'], [1, '#CFC59C']], 300); const HO = K.makeHouse(); HS.add(HO.g);
function s08(t, a, b) {                  // line 11: a house rises astride the new line. BAR in France, MAGASIN in Switzerland.
  const k = ease(seg(t, a, b)); view(vlerp(V(-2.6, 3.6, 22), V(0.4, 3.2, 19.2), k), V(0, 1.35, 0), 34);
  const ln = eout(seg(t, a + 0.2, T(11, 'built'))), hk = seg(t, T(11, 'built'), T(11, 'before') + 0.2), fl = [seg(hk, 0, 0.42), seg(hk, 0.42, 0.8)], rf = seg(hk, 0.8, 1);
  K.show(HO.lFar, clamp(ln * 2)); K.show(HO.lUnder, clamp(ln * 2 - 0.9)); K.show(HO.lNear, clamp(ln * 2 - 1)); if (hk > 0.02) HO.lUnder.forEach(m => (m.visible = false)); K.show(HO.lFront, rf >= 1 ? eout(seg(t, T(11, 'before') + 0.2, T(11, 'before') + 0.9)) : 0);
  HO.house.visible = hk > 0; HO.floors.forEach((f, i) => { f.visible = fl[i] > 0; f.scale.set(1, Math.max(0.001, eback(fl[i])), 1); }); HO.roof.visible = rf > 0; HO.roof.position.y = 2 * HO.FH + (1 - eout(rf)) * 6;
  const bar = pop(t, T(11, 'bar') - 0.1), shop = pop(t, T(11, 'shop') - 0.1); HO.signBar.visible = bar > 0; HO.signBar.scale.setScalar(Math.max(0.01, bar)); HO.signShop.visible = shop > 0; HO.signShop.scale.setScalar(Math.max(0.01, shop)); HO.signHotel.visible = false;
  paint(HS, cam); const pb = pr(V(-3.4, 0, 6)), ps = pr(V(3.4, 0, 6)); U.tag('FRANCE', pb[0], 940, FR, pop(t, a + 0.5), { size: 40 }); U.tag('SWITZERLAND', ps[0], 940, CH, pop(t, a + 0.8), { size: 40 });
  const p0 = pr(V(0, 0.1, 9)); U.dark('THE NEW LINE', p0[0] + 150, p0[1] - 10, win(t, a + 1.0, T(11, 'bar'), 0.3));
  hud('LA CURE, WINTER 1862 TO 1863', "BY THE HOTEL'S HISTORY");
}
function s09(t, a, b) {                  // line 12: the painted board HOTEL FRANCO-SUISSE, 1921
  const k = ease(seg(t, a, b)); view(vlerp(V(1.4, 2.9, 17), V(0.5, 2.7, 14.2), k), V(0, 1.95, 0), 34); [HO.lFar, HO.lNear, HO.lFront].forEach(l => K.show(l, 1)); HO.lUnder.forEach(m => (m.visible = false));
  HO.house.visible = true; HO.floors.forEach(f => { f.visible = true; f.scale.set(1, 1, 1); }); HO.roof.visible = true; HO.roof.position.y = 2 * HO.FH; HO.signBar.visible = HO.signShop.visible = false;
  const h = pop(t, T(12, 'named') - 0.1, 0.3); HO.signHotel.visible = h > 0; HO.signHotel.scale.setScalar(Math.max(0.01, h)); paint(HS, cam);
  const pb = pr(V(-3.4, 0, 6)), ps = pr(V(3.4, 0, 6)); U.tag('FRANCE', pb[0], 960, FR, 1, { size: 40 }); U.tag('SWITZERLAND', ps[0], 960, CH, 1, { size: 40 }); U.note('THE ARBEZ FAMILY TAKES IT OVER', W / 2, 250, pop(t, T(12, 'arbez') - 0.1), { size: 34 });
  hud('LA CURE, 1921', "BY THE HOTEL'S HISTORY");
}
function s10(t, a, b) {                  // line 13: the line across the dining table and up the staircase
  stairs('day'); const k = ease(seg(t, a, b)); view(vlerp(V(K.XB - 1.4, 3.7, 9.6), V(K.XB + 0.5, 3.2, 8.4), k), V(K.XB + 0.2, 1.15, 0.6), 36);
  const g1 = eout(seg(t, a + 0.1, T(13, 'dining') + 0.4)), g2 = eout(seg(t, T(13, 'crossed') + 0.9, T(13, 'staircase') + 0.5)), n = S.dAll.length; S.dAll.forEach((m, i) => (m.visible = i < 21 ? i / 21 < g1 : (i - 21) / (n - 21) < g2)); K.show(S.dTable, clamp(g1 * 1.6 - 0.5));
  paint(SS, cam); const pt = pr(V(K.XB, 0.9, K.ST.zw + 2.4)); U.tag('FRANCE', pt[0] - 420, 300, FR, 1, { size: 40 }); U.tag('SWITZERLAND', pt[0] + 430, 300, CH, 1, { size: 40 });
  U.note('THE DINING ROOM', pt[0] - 330, pt[1] + 150, pop(t, T(13, 'dining') - 0.1)); const pz = pr(V(K.stx(9), K.sty(9) + 1.5, 0)); U.note('THE STAIRCASE', pz[0] + 120, pz[1] - 60, pop(t, T(13, 'staircase') - 0.1));
  hud('LA CURE, 1921', null);
}
function s11(t, a, b) {                  // lines 14 and 15: occupied France, the unoccupied zone, Switzerland, and the hotel where they meet
  const k = ease(seg(t, L0(15) + 0.3, T(15, 'door') + 0.2)), occ = seg(t, T(14, 'occupied') - 0.2, T(14, 'occupied') + 0.9), ln = fin(t, T(15, 'line') - 0.3, 0.6);
  euView(lerp(2.4, 5.2, k), lerp(46.7, 46.6, k), lerp(0.36, 1.05, k), { occ, line: ln });
  elab('OCCUPIED FRANCE', lerp(1.0, 4.9, k), lerp(48.6, 47.35, k), { size: lerp(54, 46, k), color: '#FFFFFF', stroke: '#22304e', a: occ });
  elab('UNOCCUPIED ZONE', lerp(2.2, 4.3, k), lerp(45.0, 45.7, k), { size: lerp(50, 44, k), color: '#5a4a16', a: fin(t, T(15, 'unoccupied') - 0.2) });
  { const sp = e2s(lerp(8.15, 7.3, k), lerp(46.85, 46.98, k)); U.tag('SWITZERLAND', sp[0], sp[1], CH, fin(t, T(15, 'switzerland') - 0.3), { size: 36 }); }
  elab('GERMANY', 9.6, 49.6, { size: 34, a: (1 - k) * 0.9 }); elab('SPAIN', -3.2, 42.2, { size: 30, a: (1 - k) * 0.9 }); elab('ITALY', 9.3, 44.9, { size: 30, a: (1 - k) * 0.9 });
  const hp = edot(PL.cure[0], PL.cure[1], 11 + 3 * Math.sin(t * 5), CH, fin(t, L0(15) - 0.2)); if (t > L0(15) - 0.2) { ctx.save(); ctx.strokeStyle = `rgba(232,65,58,${0.8 * (1 - ((t * 0.8) % 1))})`; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(hp[0], hp[1], 14 + ((t * 0.8) % 1) * 46, 0, 7); ctx.stroke(); ctx.restore(); }
  U.nameCard('THE HOTEL', hp[0] + 170, hp[1] - 4, pop(t, L0(15) + 0.1), { size: 30 }); U.note("THE LINE PAST ITS DOOR: BY THE HOTEL'S OWN HISTORY", hp[0] - 300, hp[1] + 118, pop(t, T(15, 'ran') - 0.1), { size: 28 });
  U.dark('DEMARCATION LINE (SCHEMATIC)', lerp(e2s(1.6, 47.3)[0], e2s(4.3, 46.75)[0], k), lerp(e2s(1.6, 47.3)[1], e2s(4.3, 46.75)[1], k) + 70, fin(t, T(15, 'line') + 0.2), { size: 24 });
  mapCredit(fin(t, a + 0.4)); hud(t < L0(15) - 0.3 ? '1940' : 'THE ZONES AS IN DECEMBER 1941', null);
}

// =====================================================================================  CHAPTER 2, FOUR PEOPLE FROM HOLLAND
const RS = new THREE.Scene(); RS.background = new THREE.Color(0x10141c); const RM = K.makeRoom(); RS.add(RM.g);
function s12(t, a, b) {                  // lines 16 and 17: a plain room, four coats on hooks, four names
  RM.coats.forEach(c => (c.visible = true)); RM.door.rotation.y = 0; RM.things.visible = false; const k = ease(seg(t, a, b));
  view(vlerp(V(0.5, 1.95, 6.4), V(-1.0, 1.85, 4.2), k), V(-1.45, 1.6, -2), 36); paint(RS, cam); U.grade('record', 0.8); U.spot(W / 2, H / 2, 1350, 0.45);
  [['LEO', -3.0, T(16, 'leo')], ['BEILA', -2.0, T(16, 'beila')], ['NINA', -1.0, T(16, 'nina'), 'BORN 1927'], ['ALEXANDER', 0.0, T(17, 'alexander'), 'BORN 1936']].forEach(([n, x, t0, sub]) => { const p = pr(V(x, 2.62, -1.9)); U.nameCard(n, p[0], p[1] - 34 - (sub ? 18 : 0), pop(t, t0 - 0.1), { size: 34, sub, rot: -0.02 + x * 0.008 }); });
  U.note('GERMANY TO HOLLAND, 1933', 1470, 880, win(t, T(16, 'germany') - 0.1, L0(17), 0.3), { size: 32 });
  hud('HOLLAND, FROM 1933', REC);
}
function s13a(t, a, b) {                 // line 18: the hooks empty, the door open
  RM.coats.forEach(c => (c.visible = false)); RM.things.visible = false; RM.door.rotation.y = -1.85 * ease(seg(t, a - 0.5, a + 1.2)); const k = ease(seg(t, a, b));
  view(vlerp(V(0.3, 1.9, 7.0), V(1.0, 1.8, 6.2), k), V(1.1, 1.45, -2), 36); paint(RS, cam); U.grade('record', 0.85); const d = pr(V(5.4, 1.3, -1.95)); U.warmGlow(d[0], d[1], 420, 0.5, '170,200,240'); U.spot(W / 2, H / 2, 1350, 0.45);
  U.note('THE LANDES WERE JEWISH', 560, 890, pop(t, T(18, 'jewish') - 0.25), { size: 34 }); U.dark('HOLLAND: OCCUPIED BY GERMANY SINCE MAY 1940', 560, 962, pop(t, T(18, 'german-occupied') - 0.1), { size: 26 });
  hud('HOLLAND, NOVEMBER 1941', REC);
}
function s13b(t, a, b) {                 // line 19: some money and their jewellery on the table
  RM.coats.forEach(c => (c.visible = false)); RM.things.visible = true; RM.door.rotation.y = -1.85; const k = ease(seg(t, a, b));
  view(vlerp(V(3.5, 1.95, 2.1), V(3.1, 1.8, 1.75), k), V(2.75, 0.97, -0.22), 30); paint(RS, cam); U.grade('record', 0.6); U.spot(W / 2, H / 2 + 40, 1150, 0.6);
  U.note('SOME MONEY', 430, 300, pop(t, T(19, 'money') - 0.1), { size: 34 }); U.note('THEIR JEWELLERY', 1480, 330, pop(t, T(19, 'jewellery') - 0.15), { size: 34 });
  hud('HOLLAND, NOVEMBER 1941', REC);
}
function s14(t, a, b) {                  // lines 20 and 21: Holland, Belgium, France. The plan: Switzerland, then the United States.
  const k = ease(seg(t, a, b)); euView(lerp(4.3, 4.7, k), lerp(49.75, 49.4, k), lerp(0.49, 0.52, k), { occ: 0, line: 0 });
  elab('HOLLAND', 5.6, 52.35, { size: 44 }); elab('BELGIUM', 4.6, 50.62, { size: 40, a: fin(t, T(20, 'belgium') - 0.2) }); elab('FRANCE', 3.3, 48.7, { size: 50, a: fin(t, T(20, 'france') - 0.2) }); elab('GERMANY', 9.3, 50.9, { size: 36 }); elab('SWITZERLAND', 8.1, 46.75, { size: 34, color: CH, stroke: '#FFFFFF' });
  const route = [...curve([5.3, 52.0], [4.55, 50.75], 0.1, 8), ...curve([4.55, 50.75], [6.022, 47.243], -0.08, 12)]; epath(route, seg(t, a + 0.3, T(20, 'france') + 0.6), { color: '#FFFFFF', w: 16, dash: [2, 26] }); epath(route, seg(t, a + 0.3, T(20, 'france') + 0.6), { color: INK, w: 8, dash: [2, 26] });
  edot(6.022, 47.243, 9, '#FFFFFF', fin(t, T(20, 'france') + 0.5));
  const g1 = seg(t, T(21, 'switzerland') - 0.5, T(21, 'switzerland') + 0.4), g2 = seg(t, T(21, 'united') - 0.7, T(21, 'states') + 0.3);
  epath(curve([6.022, 47.243], [7.6, 46.95], -0.25, 8), g1, { color: GOLD, w: 8, dash: [16, 14], head: g1 > 0.3, a: 0.95 }); epath(curve([7.6, 46.95], [-3.4, 51.2], 0.16, 20), g2, { color: GOLD, w: 8, dash: [16, 14], head: g2 > 0.2, a: 0.8 });
  const p1 = e2s(8.3, 47.75); U.note('THE PLAN', p1[0], p1[1], pop(t, T(21, 'plan') - 0.1), { size: 32 }); const p2 = e2s(-0.6, 50.9); U.note('THE PLAN: ON TO THE UNITED STATES', Math.max(420, p2[0]), p2[1] - 60, pop(t, T(21, 'united') - 0.1), { size: 30 });
  U.dark('WITH SMUGGLERS  ·  PATH NOT RECORDED, COUNTRIES ONLY', 560, 250, win(t, a + 0.5, L0(21), 0.3), { size: 24 });
  mapCredit0(1); hud('NOVEMBER 1941', REC);
}
function s15(t, a, b) {                  // lines 22 to 24: Besancon, then a village near the Doubs
  mapSet(); towns.bes.children.forEach((h, i) => { if (i % 3 === 0) h.userData.winM.color.set(0x6f7f86); }); const k = ease(seg(t, T(23, 'village') - 1.0, L0(24) + 0.6)), B = MP('bes'), R2 = MP('barb');
  view(vlerp(B.clone().add(V(1.1, 1.9, 4.0)), V(4.4, 3.4, -2.6), k), vlerp(B.clone().add(V(0, 0.2, 0.1)), M.at(6.6, -8.3, 0.1), k), 32); M.focus(lerp(B.x, R2.x, k), lerp(B.z, R2.z, k), 8);
  reveal(dBB, seg(t, T(23, 'village') - 0.6, L0(24) + 0.4)); mpaint(); U.grade('record', 0.6);
  mlab('BESANÇON', B.clone().add(V(0, 0.45, 0)), { size: 32 }); const hp = pr(hotelB.position.clone().add(V(0, 0.55, 0))); U.note('THEIR HOTEL', hp[0] + 150, hp[1] - 6, win(t, T(22, 'owner') - 0.1, T(23, 'village'), 0.3));
  if (k > 0.25) { mlab('LE BARBOUX', R2.clone().add(V(0, 0.3, -0.7)), { a: fin(t, T(23, 'village')) }); const d = pr(M.at(RV[0], RV[1], 0.05)); U.dark('THE DOUBS', d[0] + 40, d[1] + 46, fin(t, T(23, 'doubs') - 0.1), { size: 24, bg: 'rgba(31,111,120,0.92)' }); const sw = pr(M.at(...bank(2.3, 0), 0.3)); U.tag('SWITZERLAND', sw[0], sw[1] - 40, CH, pop(t, T(23, 'switzerland') - 0.1), { size: 30 }); }
  schem(1); hud(t < L0(24) - 0.2 ? 'BESANÇON, LATE 1941' : 'LE BARBOUX, MID-DECEMBER 1941', REC);
}
function houses(t, lit = 1) { heroH.forEach((h, i) => { h.g.visible = true; h.wm.color.set(0xFFD27A).multiplyScalar(0.25 + 0.75 * lit); h.glow.material.opacity = 0.55 * lit; h.sil.forEach(s => (s.g.visible = true)); }); towns.barb.visible = true; }
function s16(t, a, b) {                  // line 25: two lit windows in two houses, at night
  mapSet('night', 1); houses(t); const c = MP('barb'), k = ease(seg(t, a, b)); M.focus(c.x, c.z, 5);
  view(vlerp(c.clone().add(V(-0.3, 0.75, 4.3)), c.clone().add(V(0.25, 0.68, 3.6)), k), c.clone().add(V(0, 0.36, 0.5)), 30); mpaint(); U.grade('night', 0.55);
  heroH.forEach((h, i) => { const p = pr(h.g.localToWorld(V(-0.12, 0.34, 0.36))); U.warmGlow(p[0], p[1], 190, 0.5); const names = i ? 'LEO  ·  ALEXANDER' : 'BEILA  ·  NINA'; U.nameCard(names, p[0], p[1] + 200, pop(t, i ? T(25, 'leo') - 0.1 : T(25, 'beila') - 0.1), { size: 28 }); });
  U.note('SPLIT BETWEEN TWO HOUSES', W / 2, 250, win(t, T(25, 'split') - 0.1, T(25, 'beila'), 0.3), { size: 32 });
  hud('LE BARBOUX, 17 DECEMBER 1941', REC, 1, true);
}
function s17(t, a, b) {                  // line 26: a car at the top of the bank, the river, Switzerland beyond. The crossing itself is not shown.
  mapSet(); woods.visible = true; M.forest.visible = false; M.focus(RV[0], RV[1], 5); const k = ease(seg(t, a, b));
  towns.barb.visible = false; car.scale.setScalar(0.45); const from = bank(-1.5, 1.0), to = bank(-0.55, 0.22), kk = eout(seg(t, a - 0.3, T(26, 'river') + 0.3)), pos = [lerp(from[0], to[0], kk), lerp(from[1], to[1], kk)];
  car.visible = true; car.position.copy(M.at(pos[0], pos[1], 0.0)); car.rotation.y = Math.atan2(-(to[1] - from[1]), to[0] - from[0]);
  const eye = bank(-2.2, -0.75), tgt = bank(0.5, 0.2); view(V(eye[0], M.hy(...eye) + lerp(0.8, 0.68, k), eye[1]), V(tgt[0], M.hy(...tgt) + 0.12, tgt[1]), 32); mpaint(); U.grade('record', 0.35);
  const sw = pr(M.at(...bank(1.7, 0.2), 0.7)); U.tag('SWITZERLAND', Math.max(820, sw[0]), Math.max(170, sw[1] - 40), CH, pop(t, a + 0.6), { size: 34 }); const fr = pr(M.at(...bank(-1.3, -0.9), 0.1)); U.tag('FRANCE', fr[0], fr[1] + 70, FR, 1, { size: 30 }); const d = pr(M.at(RV[0] - RVN[1] * 0.9, RV[1] + RVN[0] * 0.9, 0.04)); U.dark('THE DOUBS', d[0], d[1] + 34, 1, { size: 24, bg: 'rgba(31,111,120,0.92)' });
  U.dark('THE CROSSING ITSELF: NOT DESCRIBED IN THE RECORD', W / 2, 950, pop(t, T(26, 'helped') - 0.1), { size: 26 });
  hud('THE DOUBS, 18 DECEMBER 1941', REC, 1, true);
}
function farBank(t, o = {}) {            // the Swiss bank among the trees, seen across the river
  mapSet(); woods.visible = true; M.forest.visible = false; towns.barb.visible = false; M.focus(RV[0], RV[1], 5); const wob = o.wob ?? 0, back = o.back ?? 0;
  const eye = bank(o.ed ?? -1.0, o.es ?? -0.95), tgt = bank(1.0, 0.0); view(V(eye[0], M.hy(...eye) + (o.ey ?? 0.72), eye[1]), V(tgt[0], M.hy(...tgt) + 0.22, tgt[1]), o.fov ?? 30);
  fam.forEach((f, i) => { const ph = Math.sin(t * 0.9 + i * 0.7), p = bank(lerp(0.95 + (i % 2) * 0.14 + wob * 0.14 * ph, 0.32 + (i % 2) * 0.1, back), -0.36 + i * 0.24 + wob * 0.1 * Math.cos(t * 0.7 + i)); f.g.scale.setScalar(1.35); setP(f, p[0], p[1]); f.card.scale.x = wob && Math.sin(t * 0.8 + i * 0.5) < 0 ? -1 : 1; });
}
function s18(t, a, b) {                  // line 27: four shapes among the trees, turning one way, then the other
  farBank(t, { wob: 1 }); mpaint(); U.grade('record', 0.4); U.tag('SWITZERLAND', 1560, 170, CH, 1, { size: 32 }); U.note('THE FAMILY LOST ITS WAY', W / 2, 940, pop(t, T(27, 'lost') - 0.1), { size: 34 });
  hud('THE SWISS SIDE, DECEMBER 1941', REC, 1, true);
}
function s19(t, a, b) {                  // line 28: distant dark figures between the trunks. Sent back to France.
  const back = ease(seg(t, T(28, 'sent') - 0.2, b + 0.3)); farBank(t, { wob: 0, back, es: 0.85, ey: 0.8 }); const ap = eout(seg(t, a - 0.1, T(28, 'caught') + 0.5));
  pol.slice(0, 4).forEach((p, i) => { const q = bank(lerp(2.4 + i * 0.2, 1.5 + (i % 2) * 0.12, ap) - back * 0.7, -0.52 + i * 0.34); p.g.scale.setScalar(1.35); setP(p, q[0], q[1]); });
  mpaint(); U.grade('record', 0.45); const pp = pr(pol[2].g.position.clone().add(V(0, 0.5, 0))); U.dark('SWISS POLICE', pp[0], pp[1] - 34, pop(t, a + 0.25), { size: 30 });
  U.stamp(['SENT BACK TO FRANCE'], W / 2, 930, pop(t, T(28, 'sent') - 0.1, 0.3), { size: 46 }); hud('THE SWISS SIDE, 20 DECEMBER 1941', REC, 1, true);
}
function s20(t, a, b) {                  // line 29: two shapes side by side at child height, the river beyond them
  mapSet(); woods.visible = true; M.forest.visible = false; towns.barb.visible = false; M.focus(RV[0], RV[1], 5); const k = ease(seg(t, a, b)), e = bank(lerp(1.62, 1.48, k), 0.04), p1 = bank(0.5, -0.17), p2 = bank(0.5, 0.17), gy = M.hy(...bank(0.5, 0));
  view(V(e[0], gy + 0.36, e[1]), V(bank(0.5, 0)[0], gy + 0.17, bank(0.5, 0)[1]), 30); [fam[2], fam[3]].forEach(f => f.g.scale.setScalar(1.35)); setP(fam[2], p1[0], p1[1]); setP(fam[3], p2[0], p2[1]);
  mpaint(); U.grade('record', 0.45); const a1 = pr(fam[2].g.position.clone().add(V(0, 0.42, 0))), a2 = pr(fam[3].g.position.clone().add(V(0, 0.3, 0))), sgn = a1[0] < a2[0] ? -1 : 1;
  U.nameCard('NINA', a1[0] + sgn * 230, a1[1] + 170, pop(t, T(29, 'nina') - 0.1), { size: 40, sub: 'BORN 1927' }); U.nameCard('ALEXANDER', a2[0] - sgn * 290, a2[1] + 150, pop(t, T(29, 'alexander') - 0.1), { size: 40, sub: 'BORN 1936' });
  const fr = pr(M.at(...bank(-1.6, 0), 0.5)); U.tag('FRANCE', fr[0], fr[1] - 30, FR, 1, { size: 28 }); hud('THE DOUBS, 20 DECEMBER 1941', REC, 1, true);
}
function doorShot(t, who, close) {       // the two houses again, a figure at the lit door of one
  mapSet('night', 1); houses(t); const h = heroH[0], c = MP('barb'); M.focus(c.x, c.z, 5); h.dm.color.set(0xFFC878);
  const dp = h.g.localToWorld(V(0.33, 0, 0.62)); who.at(dp.x, dp.y + 0.02, dp.z);
  if (close) view(dp.clone().add(V(0.35, 0.5, 2.3)), dp.clone().add(V(-0.05, 0.3, 0)), 28); else view(c.clone().add(V(0.5, 0.7, 3.9)), c.clone().add(V(-0.1, 0.36, 0.5)), 30);
  who.face(cam); mpaint(); U.grade('night', 0.55); const d = pr(h.g.localToWorld(V(0.33, 0.22, 0.36))); U.warmGlow(d[0], d[1], 170, 0.6); heroH.forEach(hh => { const p = pr(hh.g.localToWorld(V(-0.12, 0.34, 0.36))); U.warmGlow(p[0], p[1], 170, 0.4); });
  return pr(who.g.position.clone().add(V(0, who.h + 0.1, 0)));
}
function s21(t, a, b) {                  // lines 30 and 31: back in the village. Lucienne Devaux at one door.
  luci.g.visible = true; const p = doorShot(t, luci, false); U.nameCard('LUCIENNE DEVAUX', p[0] + 40, p[1] - 70, pop(t, T(31, 'lucienne') - 0.1), { size: 38 });
  U.note('BACK TO THE PEOPLE WHO HAD SHELTERED THEM', W / 2, 250, win(t, T(30, 'people') - 0.1, L0(31) + 0.5, 0.3), { size: 30 });
  hud('LE BARBOUX, DECEMBER 1941', REC, 1, true);
}

// =====================================================================================  CHAPTER 3, LUCIENNE'S BROTHER
function s22(t, a, b) {                  // line 32: a figure in a coat and hat, seen from behind at the door
  const p = doorShot(t, arbezD, true); U.nameCard('MAX ARBEZ', p[0] + 330, p[1] + 150, pop(t, T(32, 'max') - 0.1, 0.3), { size: 64 });
  hud('LE BARBOUX, DECEMBER 1941', REC, 1, true);
}
function s23(t, a, b) {                  // lines 33 and 34: the plan turns south, across the demarcation line
  const k = ease(seg(t, a, b)); euView(lerp(5.5, 5.2, k), lerp(46.75, 46.4, k), lerp(1.0, 1.12, k), { occ: 0.9, line: 1 });
  elab('OCCUPIED FRANCE', 4.6, 47.55, { size: 44, color: '#FFFFFF', stroke: '#22304e' }); elab('SWITZERLAND', 7.25, 46.85, { size: 44, color: CH, stroke: '#FFFFFF' }); elab('UNOCCUPIED ZONE', 4.75, 45.75, { size: 46, color: '#5a4a16', a: fin(t, T(33, 'part') - 0.2) });
  const gh = 1 - 0.75 * seg(t, T(33, 'other') - 0.3, T(33, 'other') + 0.4); epath(curve([6.718, 47.121], [7.35, 47.02], -0.2, 6), 1, { color: GOLD, w: 8, dash: [16, 14], head: true, a: gh * 0.9 });
  if (gh < 0.5) { const x = e2s(7.05, 47.1); ctx.save(); ctx.strokeStyle = CH; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x[0] - 26, x[1] - 26); ctx.lineTo(x[0] + 26, x[1] + 26); ctx.moveTo(x[0] + 26, x[1] - 26); ctx.lineTo(x[0] - 26, x[1] + 26); ctx.stroke(); ctx.restore(); }
  const so = seg(t, T(33, 'south') - 0.2, T(33, 'occupy') + 0.2); epath(curve([6.718, 47.121], [5.75, 46.05], 0.12, 14), so, { color: INK, w: 20, dash: [22, 14], head: so > 0.1 }); epath(curve([6.718, 47.121], [5.75, 46.05], 0.12, 14), so, { color: GOLD, w: 10, dash: [22, 14], head: so > 0.1 });
  edot(6.718, 47.121, 10, '#FFFFFF'); elab('LE BARBOUX', 6.718, 47.121, { size: 26, dy: -34, dx: 20 }); U.note('SOUTH', e2s(6.5, 46.6)[0] + 110, e2s(6.5, 46.6)[1], pop(t, T(33, 'south') - 0.1), { size: 36 });
  const lp = e2s(4.5, 46.63); U.stamp(['THE DEMARCATION LINE'], lp[0] - 120, lp[1] + 60, pop(t, T(34, 'demarcation') - 0.15, 0.3), { size: 40, color: INK, sub: 'GUARDED  ·  DRAWN HERE AS A SCHEMATIC' });
  mapCredit(1); hud('DECEMBER 1941', REC);
}
function s24(t, a, b) {                  // line 35: 22 December, the dark car to Pontarlier
  mapSet(); const pts = K.arc(XZ('barb'), XZ('pont'), -0.08, 14), k = ease(seg(t, a + 0.2, b + 0.2)), [x, z] = along(pts, 0.04 + k * 0.9), [x2, z2] = along(pts, 0.04 + k * 0.9 + 0.02); reveal(dBP, 1); M.focus(x, z, 6);
  car5.visible = true; car5.position.copy(M.at(x, z, 0.02)); car5.rotation.y = Math.atan2(-(z2 - z), x2 - x); view(V(x + 2.4, M.hy(x, z) + 1.7, z + 3.4), V(x - 0.3, M.hy(x, z) + 0.15, z + 0.1), 30); mpaint(); U.grade('record', 0.8);
  mlab('PONTARLIER', MP('pont', 0.4), { size: 30 }); mlab('LE BARBOUX', MP('barb', 0.3), { size: 26 }); const cp = pr(car5.position.clone().add(V(0, 0.5, 0))); U.note('ARBEZ AND THE FOUR', cp[0], cp[1] - 50, pop(t, T(35, 'collected') - 0.1), { size: 28 });
  schem(1); hud('22 DECEMBER 1941', REC, 1, true);
}
const CS = new THREE.Scene(); CS.background = new THREE.Color(0x0c0e16); const CO = K.makeCorridor(); CS.add(CO.g);
function s25(t, a, b) {                  // line 36: a hotel corridor at night, four pairs of shoes outside two doors
  const k = ease(seg(t, a, b + 0.5)); view(vlerp(V(0.7, 0.95, 3.0), V(0.2, 0.7, 2.2), k), V(0, 0.22, -1.25), 38); paint(CS, cam); U.grade('night', 0.3); const lp = pr(V(0, 2.4, -1.6)); U.warmGlow(lp[0], lp[1], 420, 0.35); U.spot(W / 2, H * 0.6, 1300, 0.55);
  hud('PONTARLIER, THE NIGHT OF 22 DECEMBER', REC, 1, true);
}
const KS = new THREE.Scene(); KS.background = new THREE.Color(0x0b0e16); const KO = K.makeCompartment(); KS.add(KO.g);
function s26a(t, a, b) {                 // line 37: 23 December, a steam train in a mountain valley
  mapSet(); track.visible = true; train.visible = true; const k = seg(t, a - 0.3, b + 0.3), [ax, az] = TRK.a, [bx, bz] = TRK.b, u = lerp(0.1, 0.8, k), x = lerp(ax, bx, u), z = lerp(az, bz, u); M.focus(x, z, 6);
  train.position.set(x, TRK.y, z); train.rotation.y = TRK.an; const head = V(x + Math.cos(TRK.an) * 0.2, TRK.y + 0.26, z - Math.sin(TRK.an) * 0.2);
  puffs.forEach((p, i) => { const age = ((t * 0.9 + i / 9) % 1); p.position.set(head.x - Math.cos(TRK.an) * age * 1.3, head.y + 0.1 + age * 0.75, head.z + Math.sin(TRK.an) * age * 1.3); p.scale.setScalar(0.18 + age * 0.6); p.material.opacity = 0.55 * (1 - age); });
  view(V(x - 2.2, TRK.y + 1.25, z + 3.4), V(x - 0.25, TRK.y + 0.2, z), 30); mpaint(); U.grade('record', 0.75); mlab('MOREZ', MP('morez', 0.4), { size: 30 }); const jp = pr(M.at(K.mx(6.2), K.mz(46.5), 1.2)); U.dark('THE JURA MOUNTAINS', jp[0], Math.max(240, jp[1]), pop(t, T(37, 'jura') - 0.1), { size: 28 });
  schem(1); hud('23 DECEMBER 1941', REC, 1, true);
}
function s26b(t, a, b) {                 // line 37, end: inside, five shapes seated, still
  KO.sil.forEach(s => (s.g.visible = true)); KO.glows.forEach(g => (g.material.opacity = 0)); KO.seats.forEach(m => m.color.set(0x4d5e58)); if (KO.map) KO.map.visible = false; KO.wallG.visible = true; if (KO.dots) KO.dots.forEach(d => (d.visible = false));
  const k = ease(seg(t, a, b)), sw = 0.012 * Math.sin(t * 9.5) + 0.008 * Math.sin(t * 5.3); view(V(0.3 - k * 0.3, 1.45 + sw, 5.7 - k * 0.4), V(0, 1.22, 0), 34); KO.sil.forEach(s => s.face(cam)); paint(KS, cam); U.grade('record', 0.35); U.spot(W / 2, H / 2, 1350, 0.4);
  hud('THE TRAIN TO MOREZ, 23 DECEMBER 1941', REC, 1, true);
}
function morezView(t, a, b, dark = 0) {
  mapSet(); station.visible = true; const c = MP('morez'), k = ease(seg(t, a, b)); M.focus(c.x, c.z, 7); const an = lerp(-0.25, 0.1, k);
  view(V(c.x + Math.sin(an) * 6.4, c.y + 4.2, c.z + Math.cos(an) * 6.4), V(c.x, c.y, c.z - 0.2), 32);
  const r = rnd(41), n = pol.length; pol.forEach((p, i) => { const t0 = L0(38) + 1.4 + i * 0.36; if (t < t0) return; let x, z; if (i < 2) { x = station.position.x + 0.4 + i * 0.14; z = station.position.z + 0.28; } else { const an2 = r() * 6.28, d = 0.9 + r() * 2.0; x = c.x + Math.cos(an2) * d; z = c.z + Math.sin(an2) * d * 0.8 + 0.3; } setP(p, x, z); p.g.scale.setScalar(Math.min(1, eback(seg(t, t0, t0 + 0.25)))); });
  mpaint(); pol.forEach(p => p.g.scale.setScalar(1)); U.grade('record', 0.85); U.grade('dim', dark); mlab('MOREZ', c.clone().add(V(-0.3, 0.3, -0.5)), { size: 32 });
}
function s27(t, a, b) {                  // line 38: Morez, and the country around it
  morezView(t, a, L1(39) + 1.2); U.stamp(['FULL OF POLICEMEN', 'LOOKING FOR REFUGEES'], 1420, 800, pop(t, T(38, 'full') - 0.1, 0.3), { size: 42, sub: 'FROM THE YAD VASHEM RECORD' }); schem(1); hud('MOREZ, 23 DECEMBER 1941', REC, 1, true);
}
function s28(t, a, b) {                  // line 39: the next day was Christmas Eve
  const d = ease(seg(t, a, a + 1.6)); morezView(t, L0(38) - 0.3, L1(39) + 1.2, 0.72 * d); const k = pop(t, T(39, 'christmas') - 0.2, 0.35);
  if (k > 0) { U.text('24 DECEMBER 1941', W / 2, 500, { size: 120, weight: 900, a: Math.min(1, k), ls: 4 }); U.text('CHRISTMAS EVE', W / 2, 610, { size: 48, weight: 900, color: GOLD, a: fin(t, T(39, 'eve') - 0.1), ls: 8 }); }
  hud('MOREZ', REC);
}

// =====================================================================================  CHAPTER 4, CHRISTMAS EVE (on the map table: no night, no weather, no walking)
const PATH = K.arc(XZ('morez'), XZ('cross'), 0.18, 12), PATH2 = K.arc(XZ('cross'), XZ('lam'), -0.1, 12), FIVE = () => [arbez, ...fam];
const NM = ['MAX ARBEZ', 'LEO', 'BEILA', 'NINA', 'ALEXANDER'];
const SLOT = [[0.2, 0], [0.0, -0.11], [0.0, 0.11], [-0.2, 0.1], [-0.2, -0.09]];   // along the path and across it: Arbez ahead, the four behind him
function slot(pts, k, i) { const [x, z] = along(pts, k), [x2, z2] = along(pts, Math.min(1, k + 0.03)), [x1, z1] = along(pts, Math.max(0, k - 0.03)); let dx = x2 - x1, dz = z2 - z1; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l; return [x + dx * SLOT[i][0] - dz * SLOT[i][1], z + dz * SLOT[i][0] + dx * SLOT[i][1]]; }
function five(k, cross = null, adv = 0) {     // the five pieces before the strip (k along the dotted arc) or each on its way over it (cross per piece)
  FIVE().forEach((p, i) => { let q; if (!cross) q = slot(PATH, 0.1 + clamp(k) * 0.68, i); else { const a = slot(PATH, 0.78, i), b = slot(PATH2, 0.26 + adv, i), c = ease(clamp(cross[i])); q = [lerp(a[0], b[0], c), lerp(a[1], b[1], c)]; } setP(p, q[0], q[1]); });
}
function names5(t, t0s, y = 930) { const xs = [W / 2 - 520, W / 2 - 230, W / 2 - 40, W / 2 + 150, W / 2 + 420]; NM.forEach((n, i) => { const k = pop(t, t0s[i] - 0.1); if (k > 0) label(n, xs[i], y, { size: 30, weight: 900, scale: Math.min(1.05, k), a: Math.min(1, k), bg: i ? PAPER : GOLD, color: INK, padx: 16 }); }); }
function s29(t, a, b) {                  // line 40: five pieces at Morez, the mountains, the line. A dotted arc: route not recorded.
  mapSet(); const k = ease(seg(t, a, b)), mv = ease(seg(t, T(40, 'led') - 0.2, L1(41) + 0.2)) * 0.8; M.focus(-3.7, 6.0, 7); reveal(dMX, seg(t, T(40, 'led') - 0.6, T(40, 'mountains') + 0.3));
  view(vlerp(V(-9.0, 3.5, 5.3), V(-7.7, 2.85, 5.8), k), M.at(-3.7, 5.7, 0.1), 30); five(mv); mpaint(); U.grade('record', 0.3);
  mlab('MOREZ', MP('morez', 0.2).add(V(0, 0, -0.45)), { size: 28 }); mlab('LAMOURA', MP('lam', 0.3).add(V(-0.15, 0, 0.3)), { size: 24, a: 0.9 });
  names5(t, [T(40, 'max'), T(40, 'leo'), T(40, 'beila'), T(40, 'nina'), T(40, 'alexander')]);
  const ap = pr(M.at(...along(PATH, 0.5), 0.1)); U.dark('ROUTE NOT RECORDED', ap[0] + 30, ap[1] + 90, pop(t, T(40, 'across') - 0.1), { size: 24 });
  const lp = pr(M.at(K.mx(5.9), K.mz(46.555), 0.1)); U.dark('DEMARCATION LINE (SCHEMATIC)', lp[0] - 40, lp[1] + 70, fin(t, a + 0.8), { size: 22 });
  schem(1); hud('24 DECEMBER 1941', REC, 1, true);
}
function s30(t, a, b) {                  // line 41: closer. One stretch of the line is drawn thinner.
  mapSet(); const k = ease(seg(t, a, b + 0.3)), mv = ease(seg(t, T(40, 'led') - 0.2, L1(41) + 0.2)) * 0.8 + 0.2 * ease(seg(t, a, b)); M.focus(-3.7, 6.0, 6); reveal(dMX, 1);
  view(vlerp(V(-6.9, 2.15, 5.2), V(-6.4, 1.95, 5.6), k), M.at(-3.8, 6.0, 0.12), 28); five(mv); mpaint(); U.grade('record', 0.3);
  const tp = pr(M.at(...XZ('cross'), 0.08)); U.note('WHERE HE KNEW THE WATCH WAS THIN', tp[0] + 40, tp[1] + 150, pop(t, T(41, 'watch') - 0.5), { size: 32 });
  ctx.save(); const ka = fin(t, T(41, 'watch') - 0.5); ctx.globalAlpha = ka; ctx.strokeStyle = GOLD; ctx.lineWidth = 5; ctx.setLineDash([10, 8]); ctx.beginPath(); ctx.ellipse(tp[0], tp[1], 190, 52, -0.05, 0, 7); ctx.stroke(); ctx.restore();
  hud('24 DECEMBER 1941', REC, 1, true);
}
function s31(t, a, b) {                  // line 42: a black frame. What the record gives, and four things it does not.
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); const k = fin(t, a + 0.15, 0.6);
  U.text('FROM THE YAD VASHEM RECORD  ·  FILE M.31.2/12306/4  ·  ITS ONE SENTENCE ON THE CROSSING, SUMMARISED', W / 2, 180, { size: 24, weight: 800, color: '#9aa3b8', a: k, ls: 2 });
  U.text('On Christmas Eve 1941 he led the four across the mountains,', W / 2, 290, { size: 54, weight: 700, style: 'italic', font: '"Crimson Text", Georgia, serif', a: k });
  U.text('to a point where he knew control was lax, and over the demarcation line.', W / 2, 362, { size: 54, weight: 700, style: 'italic', font: '"Crimson Text", Georgia, serif', a: k });
  [['THE HOUR', T(42, 'hour')], ['THE WEATHER', T(42, 'weather')], ['HOW THEY TRAVELLED', T(42, 'travelled')], ['WHAT WAS SAID', T(42, 'said')]].forEach(([s, t0], i) => { const q = fin(t, t0 - 0.15, 0.4); if (q <= 0) return; const y = 560 + i * 104;
    const X = W / 2 + 60; U.text(s, X - 60, y, { size: 44, weight: 900, align: 'right', a: q, ls: 2 }); ctx.save(); ctx.globalAlpha = q; ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(X + 10, y - 32); ctx.lineTo(X - 8, y - 32); ctx.lineTo(X - 8, y + 30); ctx.lineTo(X + 10, y + 30); ctx.moveTo(X + 470, y - 32); ctx.lineTo(X + 488, y - 32); ctx.lineTo(X + 488, y + 30); ctx.lineTo(X + 470, y + 30); ctx.stroke(); ctx.restore(); });
}
function crossCam(t, a, b, close = 0) { const k = ease(seg(t, a, b)); view(vlerp(V(-7.1, 2.25, 6.9), V(-6.8, 2.1, 6.7), k).lerp(V(-6.2, 1.55, 7.7), close), vlerp(M.at(-3.85, 6.3, 0.1), M.at(-4.0, 6.85, 0.12), close), 28); }
function s32(t, a, b) {                  // line 43: the five pieces cross the strip, one after another. No gesture.
  mapSet(); M.focus(-3.8, 6.4, 6); reveal(dMX, 1); reveal(dXL, 0.35); crossCam(t, a, b); const t0 = T(43, 'got') - 0.5; five(1, FIVE().map((_, i) => seg(t, t0 + i * 0.62, t0 + i * 0.62 + 0.75))); M.zoneM.opacity = 0.75;
  mpaint(); U.grade('record', 0.3); const n = pr(M.at(K.mx(5.99), K.mz(46.53), 0.3)), s = pr(M.at(K.mx(5.95), K.mz(46.42), 0.2)); U.dark('OCCUPIED FRANCE', n[0] - 60, n[1] - 150, 1, { size: 26, bg: 'rgba(52,70,104,0.95)' }); U.note('UNOCCUPIED ZONE', s[0] + 150, s[1] + 130, 1, { size: 28 });
  hud('24 DECEMBER 1941', REC, 1, true);
}
function s33(t, a, b) {                  // line 44: beyond the strip, one figure waits by a wall
  mapSet(); M.focus(-3.9, 6.6, 6); reveal(dMX, 1); reveal(dXL, 0.45); wall.visible = true; crossCam(t, a, b, ease(seg(t, a - 0.6, a + 1.4))); five(1, FIVE().map(() => 1), 0.1 * ease(seg(t, a, b))); M.zoneM.opacity = 0.75;
  const wp = wall.position; setP(chav, wp.x + 0.16, wp.z + 0.14); mpaint(); U.grade('record', 0.3); const q = pr(chav.g.position.clone().add(V(0, 0.42, 0))); U.nameCard('CLAUDIUS CHAVASSUS', q[0] + 40, q[1] - 70, pop(t, T(44, 'claudius') - 0.1), { size: 36, sub: 'A FRIEND OF MAX ARBEZ' });
  hud('24 DECEMBER 1941', REC, 1, true);
}
function s34(t, a, b) {                  // line 45: Lamoura, then a bus down to Saint-Claude. Neutral light: no hour is recorded.
  mapSet(); M.zoneM.opacity = 0.6; reveal(dXL, 1); const go = ease(seg(t, T(45, 'bus') - 0.6, b + 0.8)); reveal(dLS, seg(t, T(45, 'from') - 0.2, T(45, 'saint-claude')));
  const k = ease(seg(t, a, b)); M.focus(-4.9, 7.9, 6); view(vlerp(V(-6.6, 2.3, 11.0), V(-7.4, 2.2, 10.7), k), vlerp(M.at(-4.5, 7.7, 0.1), M.at(-5.1, 7.9, 0.1), k), 30);
  const arr = ease(seg(t, a - 0.4, T(45, 'lamoura') + 0.2)), LP = K.arc(XZ('lam'), XZ('sc'), 0.1, 12); [chav, ...fam].forEach((p, i) => { const q = slot(PATH2, lerp(0.4, 0.86, arr), i); if (go < 0.06 || i === 0) setP(p, q[0], q[1]); });
  const [bx, bz] = along(LP, 0.08 + go * 0.82), [cx, cz] = along(LP, 0.08 + go * 0.82 + 0.02); bus.visible = t > T(45, 'from') - 0.3; bus.position.copy(M.at(bx, bz, 0.02)); bus.rotation.y = Math.atan2(-(cz - bz), cx - bx);
  mpaint(); U.grade('record', 0.3); mlab('LAMOURA', MP('lam', 0.35).add(V(0.1, 0, 0.55)), { size: 30 }); mlab('SAINT-CLAUDE', MP('sc', 0.4).add(V(-0.4, 0, 0)), { size: 30, a: fin(t, T(45, 'saint-claude') - 0.3) });
  const bp = pr(bus.position.clone().add(V(0, 0.36, 0))); if (bus.visible) U.note('BY BUS', bp[0], bp[1] - 44, pop(t, T(45, 'bus') - 0.1), { size: 26 });
  hud('24 DECEMBER 1941', REC, 1, true);
}
function s35(t, a, b) {                  // line 46: south of the line. Unoccupied France.
  mapSet(); M.zoneM.opacity = 1; reveal(dMX, 1); reveal(dXL, 1); reveal(dLS, 1); const k = ease(seg(t, a, b + 0.6)); M.focus(-4.5, 6.8, 9); view(vlerp(V(-8.6, 6.4, 14.2), V(-8.2, 7.2, 14.8), k), M.at(-4.4, 6.3, 0), 32);
  const [sx, sz] = XZ('sc'); fam.forEach((p, i) => setP(p, sx + 0.25 + i * 0.2, sz + 0.5)); mpaint(); U.grade('record', 0.3);
  const n = pr(M.at(K.mx(5.82), K.mz(46.72), 0.3)), s = pr(M.at(K.mx(5.62), K.mz(46.36), 0.3)); U.dark('OCCUPIED FRANCE', n[0], n[1], 1, { size: 34, bg: 'rgba(52,70,104,0.95)' }); U.note('UNOCCUPIED FRANCE', s[0] - 60, s[1] + 60, pop(t, T(46, 'unoccupied') - 0.15), { size: 40 });
  mlab('SAINT-CLAUDE', MP('sc', 0.3).add(V(-0.5, 0, -0.2)), { size: 26 }); mlab('MOREZ', MP('morez', 0.2), { size: 24 }); mlab('LAMOURA', MP('lam', 0.2), { size: 24 }); const fp = pr(fam[1].g.position.clone().add(V(0.1, 0.6, 0))); U.nameCard('LEO  ·  BEILA  ·  NINA  ·  ALEXANDER', fp[0] + 150, fp[1] + 150, pop(t, a + 0.5), { size: 26 });
  schem(1); hud('24 DECEMBER 1941', REC, 1, true);
}
// the wall map behind the compartment: the zones between the Jura and Lyon
const WM = { lon0: 3.9, lon1: 7.3, lat0: 45.35, lat1: 47.25, w: 2048, h: 1500 }, wx = (lon) => (lon - WM.lon0) / (WM.lon1 - WM.lon0), wy = (lat) => (WM.lat1 - lat) / (WM.lat1 - WM.lat0);
{ const tx = canvasTex(WM.w, WM.h, (g, w, h) => { const sx = ex(WM.lon0), sy = ey(WM.lat1), sw = ex(WM.lon1) - sx, sh = ey(WM.lat0) - sy; g.drawImage(euBase, sx, sy, sw, sh, 0, 0, w, h); g.drawImage(euOcc, sx, sy, sw, sh, 0, 0, w, h);
    const path = () => { g.beginPath(); NL.forEach(([x, y], i) => (i ? g.lineTo(wx(x) * w, wy(y) * h) : g.moveTo(wx(x) * w, wy(y) * h))); }; g.lineJoin = 'round'; path(); g.strokeStyle = 'rgba(255,246,220,0.75)'; g.lineWidth = 20; g.stroke(); path(); g.setLineDash([26, 17]); g.strokeStyle = '#1b2038'; g.lineWidth = 10; g.stroke(); g.setLineDash([]);
    const lb = (s, lon, lat, size, col, st) => { g.font = `900 ${size}px Inter`; g.textAlign = 'center'; g.lineJoin = 'round'; g.strokeStyle = st; g.lineWidth = size * 0.2; g.strokeText(s, wx(lon) * w, wy(lat) * h); g.fillStyle = col; g.fillText(s, wx(lon) * w, wy(lat) * h); };
    lb('OCCUPIED FRANCE', 4.9, 47.05, 54, '#FFFFFF', '#22304e'); lb('UNOCCUPIED ZONE', 4.85, 46.05, 56, '#5a4a16', 'rgba(255,246,224,0.9)'); lb('SWITZERLAND', 6.75, 46.72, 46, CH, '#FFFFFF');
    for (const [s, lon, lat] of [['LYON', 4.832, 45.758], ['SAINT-CLAUDE', 5.864, 46.388]]) { g.fillStyle = CH; g.strokeStyle = '#FFFFFF'; g.lineWidth = 6; g.beginPath(); g.arc(wx(lon) * w, wy(lat) * h, 15, 0, 7); g.fill(); g.stroke(); lb(s, lon + (s === 'LYON' ? -0.16 : 0.32), lat + (s === 'LYON' ? 0.11 : -0.07), 44, '#1b1b2f', 'rgba(255,246,224,0.95)'); } });
  KO.mapM = new THREE.MeshBasicMaterial({ map: tx }); KO.map = K.plane(15.6, 11.42, KO.mapM, { p: [0, 6.3, -2.4], to: KO.g }); KO.wallG = new THREE.Group(); KO.g.add(KO.wallG); const kids = KO.g.children.slice(0, 15); kids.slice(0, 8).forEach(c => KO.wallG.add(c));
  const mpos = (lon, lat) => V((wx(lon) - 0.5) * 15.6, 6.3 + (0.5 - wy(lat)) * 11.42, -2.38); KO.dots = Array.from({ length: 26 }, (_, i) => { const k = i / 25, d = mesh(new THREE.CircleGeometry(0.07, 12), flat(0xFFFFFF), { to: KO.g, cast: false, recv: false }); d.position.copy(mpos(lerp(5.864, 4.832, k), lerp(46.388, 45.758, k) + Math.sin(k * PI) * 0.06)); return d; }); KO.lyon = mpos(4.832, 45.758); }
function s36(t, a, b) {                  // lines 47 and 48: five lit seats, the map of the zones around them. The line runs to Lyon, four seats stay lit.
  KO.sil.forEach(s => (s.g.visible = false)); KO.map.visible = true; KO.wallG.visible = false; const run = seg(t, T(48, 'rode') - 0.2, T(48, 'lyon') + 0.4), dk = ease(seg(t, T(48, 'lyon') + 0.1, b + 0.2));
  KO.dots.forEach((d, i) => (d.visible = i / 25 <= run)); KO.mapM.color.setScalar(lerp(1, 0.2, dk)); KO.glows.forEach((g, i) => { g.material.opacity = (i === 0 ? 0.5 * (1 - dk) : 0.5) * fin(t, a + 0.2 + i * 0.12, 0.4); }); KO.seats.forEach((m, i) => m.color.set(0x4d5e58).lerp(new THREE.Color(0xC9A66B), (i === 0 ? 1 - dk : 1) * 0.55));
  const k = ease(seg(t, a, b)); view(V(lerp(-0.6, 0.3, k), 3.5, lerp(11.6, 10.9, k)), V(0, 3.7, 0), 40); paint(KS, cam); U.spot(W / 2, H * 0.55, 1600, 0.45);
  const ap = pr(V(-2.3, 2.5, 0)); U.nameCard('MAX ARBEZ', ap[0], ap[1] - 20, win(t, T(47, 'arbez') - 0.1, T(48, 'lyon') + 0.6, 0.3), { size: 26 }); const fp = pr(V(0.6, 2.5, 0)); U.nameCard('LEO  ·  ALEXANDER  ·  BEILA  ·  NINA', fp[0], fp[1] - 20, pop(t, T(48, 'them') - 0.1), { size: 26 });
  U.small('DOTTED: THE TRAIN TO LYON, ROUTE NOT RECORDED  ·  OUTLINES: NATURAL EARTH  ·  DEMARCATION LINE: SCHEMATIC', W - 60, H - 40, 0.9, { align: 'right', size: 20 }); hud('27 DECEMBER 1941', REC);
}
function s37(t, a, b) {                  // line 49: four names on black, and the record's last line
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); ['LEO', 'BEILA', 'NINA', 'ALEXANDER'].forEach((n, i) => U.text(n, 330 + i * 420, 400, { size: 70, weight: 900, a: fin(t, a + 0.5 + i * 0.5, 0.6), ls: 4 }));
  const k = fin(t, T(49, 'all') - 0.2, 0.7); ctx.save(); ctx.globalAlpha = k; ctx.strokeStyle = GOLD; ctx.lineWidth = 5; ctx.strokeRect(W / 2 - 720, 560, 1440, 150); ctx.restore(); U.text('ALL FOUR MEMBERS OF THE LANDE FAMILY SURVIVED THE WAR', W / 2, 636, { size: 44, weight: 900, color: GOLD, a: k, ls: 1 });
  U.text('FROM THE YAD VASHEM RECORD  ·  FILE M.31.2/12306/4', W / 2, 770, { size: 24, weight: 800, color: '#9aa3b8', a: k, ls: 2 });
}

// =====================================================================================  CHAPTER 5, THE RECORD AND THE STAIRS
function s38(t, a, b) {                  // line 50: counters of people pass up the stairs
  stairs('day'); const k = ease(seg(t, a, b)); view(vlerp(V(6.6, 3.0, 9.2), V(5.6, 3.3, 8.6), k), V(2.3, 1.45, 0), 36);
  climbers.forEach((c, i) => { const u = ((t - a) * 0.085 + i * 0.1) % 1, s = u * (K.ST.n + 5) - 2.5, j = Math.floor(s), f = s - j, x = lerp(K.stx(j), K.stx(j + 1), f), y = j < 0 ? 0 : (j >= K.ST.n - 1 ? K.TOPY : lerp(K.sty(j), K.sty(j + 1), ease(f))) + 0.03; c.at(Math.min(x, K.TOPX + 2.2), y, 0.25 - (i % 3) * 0.22).face(cam); c.card.material.opacity = 1; });
  paint(SS, cam); U.stamp(['SEVERAL HUNDRED PEOPLE'], 520, 880, pop(t, T(50, 'several') - 0.1, 0.3), { size: 46, color: INK, sub: "THE HOTEL'S OWN HISTORY" });
  hud('LA CURE, DURING THE WAR', 'AS THE HOTEL AND THE FAMILY TELL IT', 1, true);
}
function s39(t, a, b) {                  // line 51: holes in the wall of the French half. Nobody firing.
  stairs('day'); S.holes.forEach(h => (h.visible = true)); const k = ease(seg(t, a, b)); view(vlerp(V(0.8, 1.9, 7.4), V(-0.4, 2.0, 5.6), k), vlerp(V(0.4, 1.7, -0.6), V(-1.6, 2.15, -0.6), k), 36); paint(SS, cam);
  const p = pr(V(-1.7, 2.3, -0.62)); U.note("SHOTS FIRED: IN THE FAMILY'S TELLING", p[0], p[1] - 220, pop(t, T(51, 'shots') - 0.1), { size: 32 }); U.tag('THE FRENCH HALF', p[0], p[1] + 260, FR, pop(t, T(51, 'dining') - 0.1), { size: 30 });
  hud('LA CURE, DURING THE WAR', 'AS THE HOTEL AND THE FAMILY TELL IT');
}
function s40(t, a, b) {                  // line 52: the staircase and the route of December 1941, on one table
  mapSet(); mini(1); reveal(dMX, 1); reveal(dXL, 1); reveal(dLS, 1); const k = ease(seg(t, a, b)); M.focus(-3.4, 6.4, 7); view(vlerp(V(1.6, 2.5, 8.4), V(1.1, 2.8, 8.9), k), M.at(-3.4, 6.3, 0.1), 32); mpaint();
  const m = pr(MP('cure', 0.75)); U.note("THE FAMILY'S TESTIMONY", m[0] + 40, m[1] - 60, pop(t, T(52, 'testimony') - 0.3), { size: 30 }); const r2 = pr(M.at(...along(PATH, 0.5), 0.4)); U.stamp(['THE DOCUMENTED RESCUE'], r2[0] - 200, r2[1] + 150, pop(t, T(52, 'documented') - 0.1, 0.3), { size: 32 });
  mlab('MOREZ', MP('morez', 0.2), { size: 22 }); mlab('LAMOURA', MP('lam', 0.2), { size: 22 }); schem(1); hud('THE JURA', null);
}
const deskBG = (() => { const c = mk2(W, H), g = c.getContext('2d'); g.fillStyle = '#6a4a30'; g.fillRect(0, 0, W, H); const r = rnd(8); for (let i = 0; i < 7; i++) { g.fillStyle = `rgba(40,24,12,${0.08 + r() * 0.14})`; g.fillRect(0, i * 160, W, 160); g.fillStyle = 'rgba(30,18,8,0.5)'; g.fillRect(0, i * 160, W, 4); } for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(30,18,8,${0.04 + r() * 0.06})`; g.fillRect(r() * W, r() * H, 60 + r() * 260, 2); } return c; })();
function desk(k = 0) { ctx.drawImage(deskBG, 0, 0); }
function leaf(x, y, k) { U.paper(x, y, 420, 500, -0.05, k, () => { ctx.fillStyle = CH; ctx.fillRect(-210, -250, 420, 96); U.text('YEAR', 0, -202, { size: 40, weight: 900 }); U.text('1992', 0, 40, { size: 170, weight: 900, color: INK }); }, { frame: false }); }
function s41(t, a, b) {                  // lines 53 and 54: a calendar leaf, an envelope
  desk(); leaf(lerp(W / 2, 560, ease(seg(t, L0(54) - 0.4, L0(54) + 0.5))), 520, eout(seg(t, a, a + 0.4)));
  const q = eout(seg(t, T(54, 'asked') - 0.9, T(54, 'asked') - 0.2)); if (q > 0) U.paper(lerp(W + 500, 1270, q), 560, 820, 480, 0.03, 1, () => { ctx.strokeStyle = '#b9a98a'; ctx.lineWidth = 4; ctx.strokeRect(250, -200, 120, 140); ctx.beginPath(); ctx.moveTo(-410, -240); ctx.lineTo(0, 30); ctx.lineTo(410, -240); ctx.strokeStyle = 'rgba(160,140,110,0.35)'; ctx.stroke(); U.text('YAD VASHEM', -30, 40, { size: 70, weight: 800, color: INK, style: 'italic', font: '"Crimson Text", Georgia, serif' }); U.text('JERUSALEM', -30, 130, { size: 60, weight: 700, color: INK, style: 'italic', font: '"Crimson Text", Georgia, serif' }); }, { frame: false });
  U.spot(W / 2, H / 2, 1300, 0.5); U.note('MAX ARBEZ DIES', 560, 850, win(t, T(53, 'died') - 0.1, L0(54) - 0.2, 0.3), { size: 34 }); U.note('THE BOY HE LED ACROSS ASKS YAD VASHEM TO HONOUR HIM', 1180, 900, pop(t, T(54, 'asked') - 0.1), { size: 30 });
  hud(t < L0(54) - 0.3 ? '1992' : 'SOME YEARS LATER', t < L0(54) - 0.3 ? null : "BY THE HOTEL'S ACCOUNT");
}
function s42(t, a, b) {                  // line 55: the recognition, 22 April 2012
  desk(); U.spot(W / 2, H / 2, 1300, 0.5); U.paper(W / 2, 520, 1240, 520, -0.012, eout(seg(t, a, a + 0.4)), () => { U.text('YAD VASHEM', 0, -180, { size: 40, weight: 800, color: '#7a6a55', ls: 6 }); U.text('MAX ARBEZ', 0, -90, { size: 96, weight: 900, color: INK }); });
  U.stamp(['RIGHTEOUS AMONG THE NATIONS', '22 APRIL 2012'], W / 2, 640, pop(t, T(55, 'righteous') - 0.15, 0.3), { size: 54, rot: -0.03, sub: 'YAD VASHEM, FILE M.31.2/12306/4' }); hud('YAD VASHEM, 2012', null);
}
function s43(t, a, b) {                  // line 56: the record card. Profession, place, and a blank line where a hotel would be.
  desk(); U.spot(W / 2, H / 2, 1300, 0.5); const k = ease(seg(t, a, b)); U.paper(W / 2, 540, 1180, 640, 0.008, 1, () => {
    U.text('THE RIGHTEOUS AMONG THE NATIONS DATABASE  ·  FILE M.31.2/12306/4', 0, -260, { size: 24, weight: 800, color: '#7a6a55' }); ctx.fillStyle = '#DCC8A5'; ctx.fillRect(-520, -226, 1040, 4);
    const row = (lab, val, y, q, col = INK) => { U.text(lab, -500, y, { size: 34, weight: 800, color: '#7a6a55', align: 'left' }); if (q > 0) U.text(val, -150, y, { size: 46, weight: 900, color: col, align: 'left', a: q }); };
    row('NAME', 'ARBEZ, MAX', -150, 1); row('PROFESSION', 'INSURANCE AGENT', -40, fin(t, T(56, 'insurance') - 0.15)); row('PLACE', 'MOREZ, JURA', 70, fin(t, T(56, 'morez') - 0.15));
    U.text('HOTEL', -500, 190, { size: 34, weight: 800, color: '#7a6a55', align: 'left' }); ctx.fillStyle = INK; ctx.fillRect(-150, 212, 600, 4); const q = pop(t, T(56, 'mention') - 0.1, 0.3); if (q > 0) U.text('NOT MENTIONED', 150, 176, { size: 40, weight: 900, color: CH, a: Math.min(1, q) }); });
  U.small('TYPED HERE IN OUR OWN LETTERING: THE FIELDS AS THE DATABASE GIVES THEM, AND ONE LINE IT DOES NOT HAVE', W / 2, H - 50, 0.9, { align: 'center', size: 20 }); hud('THE RECORD', null);
}
function s44(t, a, b) {                  // line 57: split screen. A family's account, and the record.
  stairs('night'); S.table.visible = false; soldier(0); S.hand.visible = true; view(V(-1.55, 0.44, 2.5), V(0.95, 1.06, 0), 50); REN.render(SS, cam); const tc = SPLIT.getContext('2d'); tc.drawImage(gl, W * 0.2, 0, W / 2, H, 0, 0, W / 2, H);
  mapSet(); M.focus(-3.8, 6.4, 6); reveal(dMX, 1); reveal(dXL, 1); M.zoneM.opacity = 0.75; view(V(-6.9, 2.15, 6.8), M.at(-3.85, 6.4, 0.1), 28); five(1, FIVE().map(() => 1)); M.clearNear(cam.position.x, cam.position.z, CLR); REN.render(MS, cam); ctx.drawImage(gl, W * 0.28, 0, W / 2, H, W / 2, 0, W / 2, H); ctx.drawImage(SPLIT, 0, 0);
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W / 2, H); ctx.clip(); coldGrade(0.7); ctx.restore(); ctx.fillStyle = '#FFFFFF'; ctx.fillRect(W / 2 - 4, 0, 8, H);
  U.stamp(["A FAMILY'S ACCOUNT"], W / 4, 900, pop(t, T(57, 'one') - 0.1, 0.3), { size: 46, color: INK, sub: 'A STAIRCASE' }); U.stamp(['THE RECORD'], W * 0.75, 900, pop(t, T(57, 'other') - 0.1, 0.3), { size: 46, sub: 'A MOUNTAIN CROSSING WITH TWO CHILDREN' });
}
const SPLIT = mk2(W / 2, H);

// =====================================================================================  CHAPTER 6, THE LINE TODAY
const trav2 = new Toon({});
function s45(t, a, b) {                  // line 58: the French customs office at La Cure today (real photo). The traveler walks in.
  const k = ease(seg(t, a, b + 1.0)), s = lerp(0.8, 0.86, k), iw = PHOTO.width, ih = PHOTO.height; ctx.fillStyle = '#0b1220'; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.translate(W / 2 - 40 * k, H / 2 - 60); ctx.scale(s, s); ctx.drawImage(PHOTO, -iw / 2, -ih * 0.56); ctx.restore();
  const wk = eout(seg(t, a + 0.3, a + 2.0)), x = lerp(W + 200, 1480, wk); trav2.draw(t, { walk: wk < 1 ? t * 9 : 0, armL: wk < 1 ? 0.4 + 0.3 * Math.sin(t * 9) : 0.3, armR: wk < 1 ? 0.4 - 0.3 * Math.sin(t * 9) : 2.2, look: [-0.8, 0.3], mouth: wk < 1 ? 'smile' : 'o', brow: 0.4, blink: ((t * 0.9) % 2.7) > 2.57 ? 1 : 0 });
  ctx.save(); ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.beginPath(); ctx.ellipse(x, 1004, 120, 20, 0, 0, 7); ctx.fill(); ctx.drawImage(trav2.c, x - 200, 1010 - 500 - Math.abs(Math.sin(t * 9)) * 10 * (wk < 1 ? 1 : 0), 400, 500); ctx.restore();
  U.note('THE FRENCH CUSTOMS OFFICE AT LA CURE', 600, 250, pop(t, a + 0.7), { size: 32 }); U.dark('THE HOTEL STANDS ON THE SAME BORDER', 600, 322, pop(t, T(58, 'still') - 0.1), { size: 26 });
  U.credit('REAL PHOTO  ·  “La Cure. Bureau de douane française”, Arkelin, CC BY 4.0, via Wikimedia Commons', fin(t, a + 0.4)); hud('LA CURE, TODAY', null);
}
function s46a(t, a, b) {                 // line 59: the line through the dining room and up the stairs, today
  stairs('day'); const k = ease(seg(t, a, b)); view(vlerp(V(6.0, 2.5, 8.6), V(5.2, 2.3, 8.0), k), V(K.XB + 0.3, 1.2, 0.9), 36);
  travS.mesh.visible = true; travS.mesh.position.set(3.9, 0, 3.4); travS.draw(t, { armL: 2.3 + 0.1 * Math.sin(t * 5), armR: 0.3, look: [-0.8, 0.2], mouth: 'smile', brow: 0.4, blink: ((t * 0.9) % 2.7) > 2.57 ? 1 : 0 }); travS.face(cam);
  paint(SS, cam); U.grade('warm', 0.6); const pt = pr(V(K.XB, 0.9, K.ST.zw + 2.4)); U.tag('FRANCE', pt[0] - 330, 280, FR, 1, { size: 38 }); U.tag('SWITZERLAND', pt[0] + 330, 280, CH, 1, { size: 38 }); hud('LA CURE, TODAY', null);
}
const DS = new THREE.Scene(); DS.fog = new THREE.Fog(0xDCEAE2, 50, 200); skyDome(DS, [[0, '#2A7F88'], [0.4, '#8fcfc8'], [0.497, '#F6E7C3'], [0.503, '#D9CC9A'], [1, '#D9CC9A']], 260); const DO = K.makeDoll(); DS.add(DO.g); const travD = new Toon({ h: 1.8 }); DS.add(travD.mesh);
function s46b(t, a, b) {                 // line 60: the miniature of the hotel today, the line across a bed
  const k = ease(seg(t, a, b)); view(vlerp(V(4.6, DO.FH + 2.4, 11.5), V(2.6, DO.FH + 1.9, 8.2), k), vlerp(V(0.6, DO.FH + 0.3, 0), V(1.0, DO.FH + 0.8, 0), k), 34);
  travD.mesh.visible = false; K.show(DO.lAll, 1);
  paint(DS, cam); const p = pr(DO.bed); U.note('THE BORDER, ACROSS A BED', p[0] + 60, p[1] - 190, pop(t, T(60, 'across') - 0.3), { size: 38 }); const fl = pr(V(-1.6, DO.FH + 0.3, 1.4)), sw = pr(V(2.9, DO.FH + 0.3, 1.4)); U.tag('FRANCE', fl[0], fl[1] + 90, FR, 1, { size: 30 }); U.tag('SWITZERLAND', sw[0], sw[1] + 90, CH, 1, { size: 30 });
  U.small('A MINIATURE, NOT A PLAN OF THE HOTEL: ROOM LAYOUT INVENTED', W - 60, H - 40, 0.9, { align: 'right', size: 20 }); hud('LA CURE, TODAY', null);
}
function s47(t, a, b) {                  // lines 61 and 62: the relief map by day, the staircase on one side, the strip on the other, the route between the names. Then the postcard.
  mapSet(); mini(1); reveal(dMX, 1); reveal(dXL, 1); reveal(dLS, 1); const k = ease(seg(t, a, L1(62))); M.focus(-4.0, 6.4, 9); M.sun.intensity = 2.5; M.hemi.intensity = 1.45; view(vlerp(V(-11.6, 4.3, 5.0), V(-12.4, 5.5, 6.6), k), M.at(-3.9, 6.3, 0), 32);
  const [sx, sz] = XZ('sc'); fam.forEach((p, i) => setP(p, sx + 0.3 + i * 0.2, sz + 0.45)); setP(arbez, ...along(PATH2, 0.5)); mini(0.65); mpaint(); U.grade('warm', 0.5);
  mlab('MOREZ', MP('morez', 0.2).add(V(0, 0, -0.4)), { size: 26 }); mlab('LAMOURA', MP('lam', 0.2).add(V(0, 0, 0.35)), { size: 26 }); mlab('SAINT-CLAUDE', MP('sc', 0.3).add(V(-0.4, 0, 0)), { size: 26 }); const hp = pr(MP('cure', 0.75)); U.dark('THE STAIRCASE', hp[0], hp[1] - 40, 1, { size: 24 });
  const fp = pr(fam[1].g.position.clone().add(V(0, 0.4, 0))); U.note('FOUR PEOPLE', fp[0] - 190, fp[1] + 20, win(t, T(61, 'four') - 0.1, L0(62) + 2.5, 0.3), { size: 30 }); const lp = pr(M.at(K.mx(5.9), K.mz(46.555), 0.3)); U.note('A MOUNTAIN LINE', lp[0] - 40, lp[1] - 70, win(t, T(61, 'mountain') - 0.1, L0(62) + 2.5, 0.3), { size: 30 });
  const ap = pr(arbez.g.position.clone().add(V(0, 0.4, 0))); U.note('A MAN WHO CAME BACK FOR THEM', ap[0] + 330, ap[1] - 30, win(t, T(61, 'man') - 0.1, L0(62) + 2.5, 0.3), { size: 30 });
  schem(1 - seg(t, T(62, 'refused'), T(62, 'refused') + 0.4)); hud('THE JURA', null, 1 - seg(t, T(62, 'refused'), T(62, 'refused') + 0.4)); U.postcard(t, T(62, 'refused') - 0.1, L1(62) + 0.25);
}

// =====================================================================================  TIMELINE
const CH_T = [[1, 'THE LINE', L0(9) - 0.95], [2, 'FOUR PEOPLE FROM HOLLAND', L0(16) - 1.75], [3, "LUCIENNE'S BROTHER", L0(32) - 1.5], [4, 'CHRISTMAS EVE', L0(40) - 1.9], [5, 'THE RECORD AND THE STAIRS', L0(50) - 1.3], [6, 'THE LINE TODAY', L0(58) - 1.9]];
const SH = [
  [0, s01], [L0(3) - 0.3, s02], [L0(4) - 0.35, s03a], [T(4, 'people') - 0.75, s03b], [L0(5) - 0.45, s04], [L0(6) - 0.4, s05], [L0(8) - 0.5, s06],
  [CH_T[0][2], s07], [L0(11) - 0.35, s08], [L0(12) - 0.3, s09], [L0(13) - 0.3, s10], [L0(14) - 0.4, s11],
  [CH_T[1][2], s12], [L0(18) - 0.35, s13a], [L0(19) - 0.3, s13b], [L0(20) - 0.4, s14], [L0(22) - 0.45, s15], [L0(25) - 0.4, s16], [L0(26) - 0.4, s17], [L0(27) - 0.35, s18], [L0(28) - 0.3, s19], [L0(29) - 0.5, s20], [L0(30) - 0.55, s21],
  [CH_T[2][2], s22], [L0(33) - 0.45, s23], [L0(35) - 0.45, s24], [L0(36) - 0.3, s25], [L0(37) - 0.4, s26a], [T(37, 'morez') - 0.2, s26b], [L0(38) - 0.3, s27], [L0(39) - 0.5, s28],
  [CH_T[3][2], s29], [L0(41) - 0.3, s30], [L0(42) - 0.4, s31], [L0(43) - 0.8, s32], [L0(44) - 0.7, s33], [L0(45) - 0.35, s34], [L0(46) - 0.4, s35], [L0(47) - 0.5, s36], [L0(49) - 0.4, s37],
  [CH_T[4][2], s38], [L0(51) - 0.3, s39], [L0(52) - 0.35, s40], [L0(53) - 0.5, s41], [L0(55) - 0.4, s42], [L0(56) - 0.4, s43], [L0(57) - 0.45, s44],
  [CH_T[5][2], s45], [L0(59) - 0.3, s46a], [L0(60) - 0.3, s46b], [L0(61) - 0.45, s47],
].map(([t0, fn]) => ({ t0, fn })); SH.forEach((s, i) => { s.t1 = i + 1 < SH.length ? SH[i + 1].t0 : TM.dur; if (s.t1 <= s.t0) throw new Error('shot order ' + s.fn.name); });
const NOVIG = new Set([s31, s37]), DIPS = new Set([s07, s12, s22, s29, s38, s45, s31, s37]);
export function frame(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none'; ctx.setLineDash([]); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  let s = SH[0]; for (const x of SH) if (t >= x.t0) s = x; s.fn(t, s.t0, s.t1); if (!NOVIG.has(s.fn)) finish(t);
  for (const [n, title, t0] of CH_T) U.chapter(n, title, t, t0 + 0.15, 3.0);
  if (DIPS.has(s.fn) && t < s.t0 + 0.4) { ctx.fillStyle = `rgba(0,0,0,${1 - seg(t, s.t0, s.t0 + 0.4)})`; ctx.fillRect(0, 0, W, H); }
  if (t > TM.dur - 0.5) { ctx.fillStyle = `rgba(0,0,0,${seg(t, TM.dur - 0.5, TM.dur)})`; ctx.fillRect(0, 0, W, H); }
}
window.thumb = () => {                  // 1280x720 thumbnail source: the staircase split by a bright line, boots below in cold blue, a hand on the rail above in warm light
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none'; ctx.setLineDash([]); stairs('night'); soldier(0); S.hand.visible = true; S.table.visible = false;
  view(V(-1.42, 0.42, 3.02), V(2.5, 1.2, 0), 50); S.bandGlow.forEach(g => (g.material.opacity = 0.95)); S.warm.intensity = 40; paint(SS, cam); coldGrade(0.95); const lp = pr(S.lamp.getWorldPosition(V(0, 0, 0))); U.warmGlow(lp[0], lp[1], 700, 0.55);
  const g = ctx.createLinearGradient(W * 0.52, 0, W * 0.7, 0); g.addColorStop(0, 'rgba(6,8,22,0)'); g.addColorStop(1, 'rgba(6,8,22,0.93)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'right'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; [['SWITZERLAND', 112, GOLD, 350], ['SENT THEM', 142, '#FFFFFF', 520], ['BACK', 142, '#FFFFFF', 690]].forEach(([s2, size, col, y]) => { ctx.font = `900 ${size}px Inter`; ctx.strokeStyle = '#0b1024'; ctx.lineWidth = 30; ctx.strokeText(s2, W - 76, y); ctx.fillStyle = col; ctx.fillText(s2, W - 76, y); });
};
window.frame = frame; window.DUR = TM.dur; window.SHOTS = SH.map(s => [s.fn.name, +s.t0.toFixed(2), +s.t1.toFixed(2)]); window.ready = true;
