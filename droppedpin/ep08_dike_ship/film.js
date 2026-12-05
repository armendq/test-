// Odd Postcards: the ship in the dike, Nieuwerkerk aan den IJssel, 1 February 1953 (OP-D4).
// Timeline and shots. window.frame(t) paints one frame onto #out.
import { THREE, W, H, ctx, clamp, lerp, seg, ease, eout, ein, eback, V, vlerp, rnd, toon, flat, mesh, box, cyl, sph, cone, lights, skyDome, glow, Toon, project, label, dashed, setCaptions, finish, paint, camera, aim } from './core.js';
import * as S from './sets.js';

const TM = await (await fetch('./timing.json')).json();
setCaptions(await (await fetch('./captions.json')).json());
const T = (l, w) => { const v = TM.w[`${l}:${w}`]; if (v === undefined) throw new Error(`no word ${l}:${w}`); return v; };
const LAST = TM.lines[TM.lines.length - 1].t1;
const LT = (i) => TM.lines[i - 1].t0, LE = (i) => TM.lines[i - 1].t1;
const cam = camera(44); cam.far = 6000; cam.updateProjectionMatrix();
const blink = (t, ph = 0) => (((t * 0.9 + Math.abs(ph) * 0.37 + 0.6) % 2.7) > 2.57 ? 1 : 0);
const pop = (t, t0, d = 0.22) => (t < t0 ? 0 : eback(seg(t, t0, t0 + d)));
const INK = '#101630', GOLD = '#FFD23F', PAPER = '#FFF1D6', TEALC = '#2A7F88', REDC = '#E8413A', NAVY = 'rgba(16,22,48,0.86)';
const C = { open: 0, polder: LT(2) - 0.12, storm: LT(3) - 0.12, bags: LT(4) - 0.12, barges: LT(5) - 0.12, dealer: LT(6) - 0.12, mayor: LT(7) - 0.12, refuse: LT(8) - 0.12, rowb: LT(9) - 0.12, hero: LT(10) - 0.15, mech: LT(13) - 0.12, crane: LT(14) - 0.12, end: LT(15) - 0.12 };
const SWING0 = T(10, 'throttle') + 0.15, SLAM = T(11, 'gate') + 0.2;

// ---------- cast
function mk(scene, o = {}) {
  const c = new Toon(o); scene.add(c.mesh);
  c.sh = mesh(new THREE.CircleGeometry(0.44 * (o.h ?? 2) / 2, 20), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.22, depthWrite: false }), { r: [-Math.PI / 2, 0, 0], to: scene, cast: false, recv: false });
  c.mesh.visible = false; c.sh.visible = false; return c;
}
function put(c, t, x, y, z, st = {}, o = {}) {
  c.mesh.visible = true; c.mesh.position.set(x, y, z);
  c.draw(t, Object.assign({ armL: 0.25, armR: 0.25, look: [0, 0], mouth: 'flat', brow: 0, tilt: 0, walk: 0, cutY: 640, stepL: 0, stepR: 0, blink: blink(t, x + z), kneel: false, hammer: false, bag: false }, st)); c.face(cam);
  c.sh.visible = o.sh !== false; c.sh.position.set(x, y + 0.03, z - 0.03);
}
const hide = (...cs) => cs.forEach(c => { c.mesh.visible = false; c.sh.visible = false; });
const talk = (t, a, b) => (t > a && t < b ? (Math.sin(t * 21) > 0.1 ? 'o' : 'grin') : 'flat');
const WORK = (i) => ({ kind: 'man', coat: ['#6E6A5A', '#4A5A6A', '#7A6040', '#5A6A4A', '#6A5A4A'][i % 5], coatD: '#3A3428', legs: ['#2A2620', '#2E3440', '#3A3028'][i % 3], boots: '#1E1A16', cap: ['#2E3F6A', '#3A2E22', '#3A4A3A', '#2A2A2E', null][i % 5] || undefined, hair: ['#3B2A20', '#6E5A48', '#B98A4A', '#2A2420', '#8A5A32'][i % 5], scarf: i % 3 === 0 ? '#8A3A2E' : undefined, stache: i % 4 === 1, h: 1.76 + (i % 3) * 0.05 });
const SKIP = { kind: 'man', coat: '#2B3A55', coatD: '#1E2A40', legs: '#22262E', boots: '#16181C', cap: '#1A1E26', hair: '#8A6A48', h: 1.86 };
const BIG = { kind: 'man', coat: '#5A4632', coatD: '#3E3022', legs: '#2E2A24', boots: '#1b1b2f', cap: '#2A2E36', hair: '#C9C6BE', stache: true, h: 1.92 };
const DEAL = { kind: 'man', coat: '#7A5A36', coatD: '#5A4228', legs: '#2E2A24', boots: '#1b1b2f', cap: '#3A3026', hair: '#3B2A20', scarf: '#B5372E', h: 1.9 };
const MAYOR = { kind: 'man', coat: '#20242E', coatD: '#14171E', legs: '#22252C', boots: '#121418', fedora: '#2A2A30', hair: '#6E5A48', scarf: '#B9B4A8', h: 1.88 };

const WD = new THREE.Scene(); WD.fog = new THREE.Fog(0x5A6068, 40, 260);
const MODE = {
  dawn: { stops: [[0, '#2A3448'], [0.38, '#566278'], [0.48, '#A8AAA6'], [0.5, '#D6CCB4'], [0.52, '#7A8086'], [1, '#3A3E40']], hemi: [0xC4CCD8, 0x4A4A40, 1.55], sun: [0xE8E2D0, 1.2, [-60, 30, 70]], fog: [0x7E848C, 60, 360], river: [0x585646, 0x8E8C7A, 0x34342A], lights: 1 },
  night: { stops: [[0, '#070A14'], [0.42, '#18223A'], [0.495, '#3A4660'], [0.52, '#161C28'], [1, '#0C0F14']], hemi: [0x9AAAD0, 0x2A2A30, 1.45], sun: [0xB8C8F0, 1.0, [-50, 40, -60]], fog: [0x222C40, 40, 230], river: [0x2E3330, 0x5E6660, 0x181C1A], lights: 1 },
  day: { stops: [[0, '#6E8CA8'], [0.42, '#B8C6CE'], [0.5, '#E2DCCA'], [0.52, '#A8AE9E'], [1, '#8A9080']], hemi: [0xE8ECF0, 0x5A5A48, 1.3], sun: [0xFFF2DC, 1.9, [-60, 50, 80]], fog: [0xB8BEC0, 80, 520], river: [0x6E7060, 0xB8B8A6, 0x4A4C40], lights: 0 }
};
const DOME = {}; Object.keys(MODE).forEach((k, i) => { DOME[k] = skyDome(WD, MODE[k].stops, 3000 + i * 4); });
const WL = lights(WD, { span: 40 }); let RC = MODE.dawn.river, LIT = 1;
function mode(name, cx = 0, cz = 0) {
  const m = MODE[name]; Object.entries(DOME).forEach(([k, d]) => { d.visible = k === name; });
  WL.hemi.color.set(m.hemi[0]); WL.hemi.groundColor.set(m.hemi[1]); WL.hemi.intensity = m.hemi[2]; WL.sun.color.set(m.sun[0]); WL.sun.intensity = m.sun[1];
  WL.sun.target.position.set(cx, 0, cz); WL.sun.position.set(cx + m.sun[2][0], m.sun[2][1], cz + m.sun[2][2]);
  WD.fog.color.set(m.fog[0]); WD.fog.near = m.fog[1]; WD.fog.far = m.fog[2]; RC = m.river; LIT = m.lights;
}
const land = S.makeLand(WD), river = S.makeRiver(WD), tor = S.makeTorrent(WD); S.heaps(WD);
const pump = S.pumpHouse(WD, -13, -25);
const FARMS = [[-42, -58, 0.3, 1], [34, -70, -0.4, 1.1], [78, -112, 0.2, 1], [-96, -128, 1.1, 1.2], [8, -150, 0.5, 1], [-60, -190, 0, 1.1], [120, -170, 0.7, 1], [-150, -95, 0.4, 1]].map(([x, z, r, s]) => S.farm(WD, x, z, r, s));
const CH = S.church(WD, -22, -230, 1.2);
for (let i = 0; i < 40; i++) { const r = rnd(i * 7 + 2); S.tree(WD, (r() - 0.5) * 340, -40 - r() * 260, 0.9 + r() * 0.6); }
// far lights: farms and towns across the polder, a city glow on the horizon
const FAR = []; { const r = rnd(99); for (let i = 0; i < 160; i++) { const x = (r() - 0.5) * 3400, z = -300 - r() * 2400; FAR.push(glow(i % 3 ? 0xFFC070 : 0xFFE0A0, 6 + r() * 10, { p: [x, S.POLDER_Y + 3, z], to: WD, a: 0.8 })); } }
const CITY = [glow(0xFF9A50, 900, { p: [-600, 40, -2600], to: WD, a: 0.35 }), glow(0xFFB070, 700, { p: [700, 30, -2400], to: WD, a: 0.25 })];
function lightsOn(k) { FAR.forEach(f => { f.visible = k > 0.01; f.material.opacity = 0.85 * k; }); CITY.forEach((c, i) => { c.visible = k > 0.01; c.material.opacity = (i ? 0.22 : 0.32) * k; }); FARMS.forEach(f => f.win.forEach(w => { w.visible = k > 0.01; })); CH.win.visible = k > 0.01; pump.win.visible = k > 0.01; }
// boats
const tg = S.barge(18, { name: 'TWEE GEBROEDERS' }), big1 = S.barge(28, { house: 0x4A5A6A, rim: 0x2A5A3A }), big2 = S.barge(25, { house: 0x7A6A4A, rim: 0x2A3A6A }); WD.add(tg, big1, big2);
const row = S.rowboat(4.2); WD.add(row); const tow = S.ropeMesh(0xC9B26A, 0.04); WD.add(tow); const bowLine = S.ropeMesh(0xC9B26A, 0.06); WD.add(bowLine);
const cr = S.crane(); WD.add(cr); const cab = S.ropeMesh(0x2A2A2A, 0.08), sl1 = S.ropeMesh(0x2A2A2A, 0.05), sl2 = S.ropeMesh(0x2A2A2A, 0.05); WD.add(cab, sl1, sl2);
const BAGS = Array.from({ length: 14 }, () => S.sandbag(WD));
const PATCH = Array.from({ length: 40 }, () => S.sandbag(WD));
const spray = Array.from({ length: 16 }, () => S.puff(0xF2F0E8, 1, { to: WD, a: 0 }));
const lant = Array.from({ length: 8 }, () => glow(0xFFC870, 1.2, { to: WD })), lantH = lant.map(() => glow(0xFFB050, 5, { to: WD, a: 0.3 }));
// people
const men = Array.from({ length: 12 }, (_, i) => mk(WD, WORK(i)));
const skip = mk(WD, SKIP), bigS = mk(WD, BIG), othS = mk(WD, WORK(3)), deal = mk(WD, DEAL), mayor = mk(WD, MAYOR), trav = mk(WD, { h: 1.95 });
const ALL = [...men, skip, bigS, othS, deal, mayor, trav];
const TG0 = { x: 17, z: 31, yaw: 0.35 }, B1 = { x: -10, z: 33.5, yaw: 0.2 }, B2 = { x: 3, z: 38, yaw: 0.15 };
const P = V(11, 0, 5.4);                       // where the bow goes into the dike, east of the gap
const RT = S.HEAP_TOP;

function begin(t) {
  hide(...ALL); tg.visible = big1.visible = big2.visible = true; row.visible = tow.visible = bowLine.visible = false; cr.visible = cab.visible = sl1.visible = sl2.visible = false;
  BAGS.forEach(b => { b.visible = false; }); PATCH.forEach(b => { b.visible = false; }); spray.forEach(s => { s.visible = false; }); lant.forEach(l => { l.visible = false; }); lantH.forEach(l => { l.visible = false; });
  S.RIVER.amp = 1; S.RIVER.flow = 0; cam.fov = 44; cam.updateProjectionMatrix(); tg.lamp.visible = tg.lampHalo.visible = tg.house.visible = true; [big1, big2].forEach(b => { b.lamp.visible = b.lampHalo.visible = b.house.visible = true; });
}
function anchored(t) { S.floatOn(tg, TG0.x, TG0.z, t, TG0.yaw, 0); S.floatOn(big1, B1.x, B1.z, t, B1.yaw, 0); S.floatOn(big2, B2.x, B2.z, t, B2.yaw, 0); }
const spot = (b, side = 1, fwd = 0) => onBoat(b, -0.28 * b.L + 0.6 + fwd, side * b.B * 0.4);
const onBoat = (b, lx, lz = 0) => { b.updateMatrixWorld(); return new THREE.Vector3(lx, b.deckY, lz).applyMatrix4(b.matrixWorld); };
function lanterns(t, pts) { pts.forEach((p, i) => { if (i >= lant.length) return; const f = 0.85 + 0.15 * Math.sin(t * 11 + i * 2.3); lant[i].visible = lantH[i].visible = true; lant[i].position.set(...p); lantH[i].position.set(...p); lant[i].material.opacity = f; lantH[i].material.opacity = 0.3 * f; }); }
function gapSpray(t, k, x0 = 0, z0 = 2.5, sc = 1) {   // white water where the river pours into the gap
  spray.forEach((s, i) => { const r = rnd(i * 13 + 1); const a = r(), b = r(); const ph = (t * (0.8 + b) + i * 0.29) % 1; s.visible = k > 0.02; s.position.set(x0 + (a - 0.5) * 7, S.RIVER.y - 0.6 + 2.2 * Math.sin(Math.PI * ph) * sc, z0 - ph * 3); s.scale.set((2.2 + 2.5 * ph) * sc, (1.4 + 1.6 * Math.sin(Math.PI * ph)) * sc, 1); s.material.opacity = 0.75 * k * Math.sin(Math.PI * ph); });
}
function crewOnCrest(t, o = {}) {           // men on the crest with sandbags and lanterns, near the gap
  const spots = o.spots ?? [[6.2, 0.6], [7.6, -0.4], [9.0, 0.8], [-6.0, 0.2], [-7.8, -0.6], [-9.6, 0.5], [13.4, 0.2], [-13, -0.2]];
  spots.forEach(([x, z], i) => { if (i >= (o.n ?? spots.length)) return; const y = S.groundH(x, z); put(men[i], t, x, y, z, { bag: o.bags !== false && i % 2 === 0, walk: o.walk ? t * 9 + i : 0, armR: o.bags !== false && i % 2 === 0 ? 2.3 : 0.4 + 0.3 * Math.sin(t * 2 + i), armL: 0.5, look: o.look ?? [i < 3 ? -0.6 : 0.6, 0.2], mouth: o.mouth ?? 'worry', brow: 0.7 }, { sh: false }); });
  lanterns(t, spots.slice(0, 6).map(([x, z], i) => [x + 0.5, S.groundH(x, z) + 1.4, z + 0.3]));
}
function sleet(t, k = 1) {
  if (k <= 0) return; const r = rnd(Math.floor(t * 30) * 13 + 5); ctx.save(); ctx.globalAlpha = k; ctx.strokeStyle = 'rgba(225,235,245,0.5)'; ctx.lineWidth = 3; ctx.beginPath();
  for (let i = 0; i < 100; i++) { const x = r() * (W + 400) - 50, y = r() * H; ctx.moveTo(x, y); ctx.lineTo(x - 70, y + 60); } ctx.stroke(); ctx.fillStyle = 'rgba(240,244,250,0.7)'; for (let i = 0; i < 70; i++) { ctx.beginPath(); ctx.arc(r() * W, r() * H, 2 + r() * 3, 0, 7); ctx.fill(); } ctx.restore();
}
function grade(k, top, bot) { if (k <= 0) return; ctx.save(); ctx.globalCompositeOperation = 'multiply'; const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, top); g.addColorStop(0.5, '#FFFFFF'); g.addColorStop(1, bot); ctx.globalAlpha = k; ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore(); }
const dawnGrade = (k = 1) => grade(k, 'rgb(215,222,238)', 'rgb(175,182,196)'), nightGrade = (k = 1) => grade(k, 'rgb(170,182,220)', 'rgb(120,130,160)');
function ring(x, y, r, t, col = '#FFFFFF') { ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 8; ctx.setLineDash([16, 11]); ctx.lineDashOffset = -t * 40; ctx.globalAlpha = 0.65 + 0.35 * Math.sin(t * 6); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke(); ctx.restore(); }
function paperCard(cx, cy, w, h, rot, sc, fn, a = 1) {
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot); ctx.scale(sc, sc); ctx.globalAlpha = 0.28 * a; ctx.fillStyle = '#000'; ctx.filter = 'blur(8px)'; ctx.fillRect(-w / 2 + 10, -h / 2 + 16, w, h); ctx.filter = 'none'; ctx.globalAlpha = a;
  ctx.fillStyle = PAPER; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.strokeStyle = '#DCC8A5'; ctx.lineWidth = 5; ctx.strokeRect(-w / 2 + 16, -h / 2 + 16, w - 32, h - 32); fn(ctx); ctx.restore();
}
function shoot() { const p = cam.position; Object.values(DOME).forEach(d => d.position.set(p.x, 0, p.z)); paint(WD, cam); }
const riverSet = (t, cx = 0, size = 220) => river.set(t, cx, size, RC);
function world(t, name, o = {}) { mode(name); land.riverFlat.material.color.set(RC[0]); lightsOn(LIT * (o.lights ?? 1)); land.setGap(o.bre ?? 1); S.RIVER.flow = o.flow ?? (o.bre ?? 1); tor.set(t, o.tor ?? (o.bre ?? 1), o.flood ?? 34); riverSet(t, o.cx ?? 0, o.size ?? 240); }

// ---------------------------------------------------------------------  line 1, frame 0: the order, across the river at dawn
const OP = { cam: V(24.5, 5.4, 59), look: V(4, -1.4, 8) };
function sOpen(t) {
  begin(t); world(t, 'dawn', { cx: 10 }); anchored(t);
  const k = ease(seg(t, 0, C.polder)); cam.fov = 48; cam.updateProjectionMatrix();
  aim(cam, vlerp(OP.cam, V(24.3, 5.25, 57.6), k), vlerp(OP.look, V(4.4, -1.3, 8.6), k), 0.006 * Math.sin(t * 1.1));
  gapSpray(t, 1, 0, 3.0, 1.9); crewOnCrest(t, { n: 8 });
  put(mayor, t, 18.5, 3.0, 49, { armR: 2.05 + 0.12 * Math.sin(t * 7), armL: 0.3, look: [-0.9, 0.0], mouth: talk(t, 0.0, 3.6), brow: 0.95, _x: 0 }); if (0) put(mayor, t, 23.4, 3.0, 47.8, { armL: 0.3, armR: 2.05 + 0.12 * Math.sin(t * 7), look: [-0.9, 0.0], mouth: talk(t, 0.0, 3.6), brow: 0.95 });
  const d = spot(tg, 1); put(skip, t, d.x, d.y, d.z, { armL: 0.3, armR: 0.5, look: [-0.8, -0.1], mouth: 'flat', brow: 0.85 }, { sh: false });
  put(trav, t, -14.5, S.groundH(-14.5, 0.2), 0.2, { look: [0.8, 0.1], mouth: 'o', brow: 0.6 }, { sh: false });
  shoot(); dawnGrade(0.5); sleet(t, 0.6);
  const gp = project(V(0, 0.6, 2.5), cam); const l = pop(t, 0.9); if (l > 0) { ring(gp[0], gp[1], 95 * l, t, '#FFFFFF'); label('the gap', gp[0], gp[1] - 135, { size: 44, scale: l, bg: REDC }); }
  const mp = project(V(18.5, 5.2, 49), cam); const l2 = pop(t, 2.0); if (l2 > 0) label('the mayor', clamp(mp[0], 200, W - 200), mp[1] - 70, { size: 38, scale: l2, bg: NAVY });
  const sp = project(d.clone().add(V(0, 1.0, 0)), cam); const l3 = pop(t, 2.8); if (l3 > 0) label('the skipper', clamp(sp[0] + 190, 200, W - 200), sp[1], { size: 38, scale: l3, bg: TEALC });
  label('THE DIKE BROKE. HIS BOAT IS THE PLUG.', W / 2, 1345, { size: 46, bg: GOLD, color: INK, fit: true });
  label('dramatized', W - 132, 250, { size: 30, weight: 700, bg: 'rgba(16,22,48,0.7)', a: 0.9 });
}
// ---------------------------------------------------------------------  line 2: up over the crest: the land behind lies far below the river
function sPolder(t) {
  begin(t); world(t, 'dawn', { cx: 0 }); anchored(t); gapSpray(t, 1, 0, 3.2, 1.2); crewOnCrest(t, { n: 6 });
  const k = ease(seg(t, C.polder, C.storm)); cam.fov = 50; cam.updateProjectionMatrix();
  const pc = new THREE.CatmullRomCurve3([V(20, 1.2, 22), V(22, 6, 9), V(20, 10, 0), V(16, 12, -6)], false, 'centripetal');
  const lc = new THREE.CatmullRomCurve3([V(6, -0.2, 2), V(4, -2, -8), V(-2, -8, -60), V(-4, -9, -120)], false, 'centripetal');
  aim(cam, pc.getPoint(k), lc.getPoint(k));
  put(trav, t, 16.5, 0, 0.6, { look: [-0.6, 0.6], mouth: 'o', brow: 0.6 }, { sh: false });
  shoot(); dawnGrade(0.7); sleet(t, 0.55);
  // the river level carried out over the polder: a dashed line at the river's height
  const a = seg(t, C.polder + 1.4, C.polder + 2.6);
  if (a > 0) { const p0 = project(V(-6, S.RIVER.y, 2.5), cam), p1 = project(V(-6, S.RIVER.y, -160), cam); dashed(p0[0], p0[1], p1[0], p1[1], a, { color: '#9FD3DA', w: 9 }); const pm = project(V(-6, S.RIVER.y, -40), cam); label('the river\'s level', pm[0], pm[1] - 50, { size: 34, bg: TEALC, a, fit: true }); }
  const l = pop(t, C.polder + 0.5); if (l > 0) label('behind the dike', W / 2, 330, { size: 48, scale: l, bg: TEALC });
  const l2 = pop(t, T(2, 'area') - 0.1); if (l2 > 0) label('Prins Alexander polder: 6.8 m below sea level', W / 2, 420, { size: 36, scale: l2, bg: NAVY, fit: true });
  const l3 = pop(t, T(2, 'three') - 0.1); if (l3 > 0) label('about 3 million people behind this dike', W / 2, 1262, { size: 38, scale: l3, bg: REDC, fit: true });
}
// ---------------------------------------------------------------------  line 3: the night before: the storm, and at "breaks" the dike gives way
function sStorm(t) {
  begin(t); const brk = T(3, 'breaks') - 0.15, b = ease(seg(t, brk, brk + 1.1)); world(t, 'night', { bre: 0.55 * b, flow: b, tor: b, flood: 18 * b, cx: -10 }); S.RIVER.amp = 1.6;
  const k = seg(t, C.storm, C.bags); cam.fov = 46; cam.updateProjectionMatrix();
  if (t < brk) aim(cam, vlerp(V(-24, 5.0, 9.5), V(-21, 4.6, 8.5), ease(k)), vlerp(V(-3, -1.6, -3), V(-1, -2.4, -4), k), 0.01 * Math.sin(t * 1.7));
  else { const q = ease(seg(t, brk, C.bags)); aim(cam, vlerp(V(-10, 1.0, -19), V(-9, 0.6, -17.5), q), V(0, -2.0, -1), 0.01 * Math.sin(t * 1.7)); }
  big1.visible = big2.visible = tg.visible = false;
  spray.forEach((s, i) => { const ph = (t * 0.9 + i * 0.173) % 1; const x = -20 + i * 2.6; s.visible = true; s.position.set(x, 0.4 + 1.8 * Math.sin(Math.PI * ph), 2.8 - ph * 3.5); s.scale.set(2.6 + 2 * ph, 1.3 + 1.5 * Math.sin(Math.PI * ph), 1); s.material.opacity = 0.75 * Math.sin(Math.PI * ph); });
  const sp = [[-12, 0.4], [-10, -0.6], [-8.2, 0.6], [-6.4, -0.2], [5.6, 0.6], [7.4, -0.6], [9.2, 0.4]];
  sp.forEach(([x, z], i) => { const run = b > 0.3 ? 1 : 0; const xx = x + (x < 0 ? -2.5 : 2.5) * run * seg(t, brk + 0.2, brk + 1.4); put(men[i], t, xx, S.groundH(xx, z), z, { bag: b < 0.3 && i % 2 === 0, walk: t * (b < 0.3 ? 8 : 14) + i, armR: b < 0.3 ? (i % 2 === 0 ? 2.3 : 0.6) : 1.7, armL: b > 0.3 ? 1.7 : 0.5, look: [x < 0 ? 0.9 : -0.9, 0.3], mouth: b > 0.3 ? 'o' : 'worry', brow: 0.85 }, { sh: false }); });
  lanterns(t, sp.slice(0, 7).map(([x, z]) => [x + 0.5, S.groundH(x, z) + 1.4, z + 0.3]));
  if (b > 0 && b < 1) { const bl = PATCH[0]; bl.visible = true; bl.scale.set(9, 5, 5); bl.material.color.set(0x5A4430); bl.position.set(0, -0.8 - 4 * b, -2 - 8 * b); bl.rotation.set(-0.7 * b, 0, 0.1); }
  shoot(); nightGrade(0.45); sleet(t, 0.85);
  const l = pop(t, C.storm + 0.4); if (l > 0) label('all night: a northwest gale', W / 2, 330, { size: 44, scale: l, bg: TEALC, fit: true });
  const l2 = pop(t, brk + 0.3); if (l2 > 0) label('5:30 a.m.: the dike gives way', W / 2, 420, { size: 42, scale: l2, bg: REDC, fit: true });
}
// ---------------------------------------------------------------------  line 4: sandbags thrown into the gap wash away
function sBags(t) {
  begin(t); const b = 0.55 + 0.45 * ease(seg(t, C.bags, C.barges)); world(t, 'night', { bre: b, flow: 1, flood: 18 + 10 * seg(t, C.bags, C.barges), cx: 0 }); S.RIVER.amp = 1.4;
  big1.visible = big2.visible = tg.visible = false;
  const k = seg(t, C.bags, C.barges); cam.fov = 46; cam.updateProjectionMatrix();
  aim(cam, vlerp(V(-9, 0.6, -17.5), V(-7.5, 0.2, -16), ease(k)), V(0, -2.2, -1), 0.01 * Math.sin(t * 1.5));
  const sp = [[5.0, 0.6], [5.4, -1.4], [6.4, 1.6], [4.8, -3.2], [-5.0, 0.4], [-5.4, -1.6], [-6.0, 1.8]];
  sp.forEach(([x, z], i) => { const throwK = (t * 1.3 + i * 0.4) % 1; put(men[i], t, x, S.groundH(x, z), z, { bag: throwK < 0.4, armR: throwK < 0.4 ? 2.3 : lerp(2.6, 0.5, (throwK - 0.4) / 0.6), armL: 1.2, look: [x > 0 ? -0.8 : 0.8, 0.5], mouth: 'o', brow: 0.9 }, { sh: false }); });
  lanterns(t, sp.map(([x, z]) => [x + (x > 0 ? 0.6 : -0.6), S.groundH(x, z) + 1.4, z + 0.3]));
  BAGS.forEach((bg, i) => { const r = rnd(i * 31 + 7); const t0 = C.bags - 0.6 + r() * 2.6, u = (t - t0) / 1.8; if (u < 0 || u > 1) return; bg.visible = true; bg.scale.setScalar(1.5); bg.material.color.set(0xE0C080); const sx = i % 2 ? 4.8 : -4.8, x0 = lerp(sx, 0, 0.6), z0 = 0.5 + r() * 1.5;
    let x, y, z; if (u < 0.25) { const v = u / 0.25; x = lerp(sx, x0, v); z = z0; y = 1.2 + 1.4 * Math.sin(Math.PI * v) - 3.5 * v * v; } else { const v = (u - 0.25) / 0.75; x = x0 * (1 - v) + (r() - 0.5) * 2; z = lerp(z0, -19, ein(v)); y = S.groundH(x, z) + 1.0; }
    bg.position.set(x, y, z); bg.rotation.set(t * 5 + i, t * 3 + i, t * 4); });
  shoot(); nightGrade(0.4); sleet(t, 0.7);
  const l = pop(t, C.bags + 0.3); if (l > 0) label('the current takes every bag', W / 2, 330, { size: 44, scale: l, bg: REDC, fit: true });
}
// ---------------------------------------------------------------------  line 5: the boats shelter across the river; the sand dealer finds them
function sBarges(t) {
  begin(t); world(t, 'dawn', { cx: 0 }); anchored(t); const k = seg(t, C.barges, C.dealer); cam.fov = 46; cam.updateProjectionMatrix();
  aim(cam, vlerp(V(11.5, 3.8, 58), V(10.5, 3.5, 56), ease(k)), vlerp(V(4, -0.6, 28), V(5, -0.5, 28), ease(k)));
  const dw = ease(seg(t, C.barges + 0.1, C.dealer - 0.4)), dx = lerp(17, 10, dw);
  put(deal, t, dx, 0.35, 45.6, { walk: dw < 1 ? t * 10 : 0, armR: lerp(0.4, 1.9, seg(t, C.dealer - 0.8, C.dealer)), look: [-0.6, 0.1], mouth: 'flat', brow: 0.7 });
  [[tg, skip, -6.8, 1.2], [big1, bigS, -10.6, 1.6], [big2, othS, -9.4, 1.5]].forEach(([b, c, lx, lz]) => { const d = onBoat(b, lx, lz); put(c, t, d.x, d.y, d.z, { look: [0.3, 0.1], brow: 0.5 }, { sh: false }); });
  shoot(); dawnGrade(0.75); sleet(t, 0.6);
  const l = pop(t, C.barges + 0.3); if (l > 0) label('the boats: sheltering across the river', W / 2, 330, { size: 40, scale: l, bg: TEALC, fit: true });
  const dp = project(V(dx, 2.6, 45.6), cam); const l2 = pop(t, T(5, 'dealer') - 0.1); if (l2 > 0) label('the sand dealer: he once owned the smallest boat', clamp(dp[0], 300, W - 300), Math.max(420, dp[1] - 70), { size: 32, scale: l2, bg: NAVY, fit: true });
}
// ---------------------------------------------------------------------  line 6: "Boys, the dike has broken. You have to put your boat in it."
function sDealer(t) {
  begin(t); world(t, 'dawn', { cx: 10 }); anchored(t); const k = seg(t, C.dealer, C.mayor); cam.fov = 40; cam.updateProjectionMatrix();
  aim(cam, vlerp(V(14.5, 2.8, 38.2), V(14.8, 2.7, 39.4), ease(k)), V(16.2, 1.5, 47));
  put(deal, t, 16, 0.4, 47, { armR: 1.9 + 0.15 * Math.sin(t * 6), armL: 0.6, look: [-0.2, 0.25], mouth: talk(t, LT(6), LE(6) + 0.05), brow: 0.95, blink: 0 });
  const d = onBoat(tg, -6.8, 1.2); put(skip, t, d.x, d.y, d.z, { look: [0.4, -0.4], brow: 0.7 }, { sh: false });
  put(trav, t, 11.5, 0.4, 48.2, { look: [0.6, 0.1], mouth: 'o', brow: 0.6 }, { sh: false });
  shoot(); dawnGrade(0.7); sleet(t, 0.5);
  label('his words, in the skipper\'s account (our translation)', W / 2, 1345, { size: 32, weight: 700, bg: 'rgba(16,22,48,0.75)', fit: true });
}
// ---------------------------------------------------------------------  line 7: the mayor commandeers a boat, in the name of the Queen
function sMayor(t) {
  begin(t); world(t, 'dawn', { cx: 10 }); anchored(t); const k = seg(t, C.mayor, C.refuse); cam.fov = 44; cam.updateProjectionMatrix();
  aim(cam, vlerp(V(15, 1.6, 36), V(16, 1.8, 37.5), ease(k)), V(22.5, 3.6, 47.5));
  put(mayor, t, 24, 3.0, 47.5, { armL: 0.4, armR: 2.0 + 0.12 * Math.sin(t * 7), look: [-0.7, 0.2], mouth: talk(t, C.mayor + 0.1, LE(7)), brow: 0.95 });
  put(deal, t, 20.5, 0.4, 46.8, { armR: 0.4, look: [0.4, -0.2], brow: 0.6 });
  const d = onBoat(tg, -6.8, 1.2); put(skip, t, d.x, d.y, d.z, { look: [0.5, -0.5], brow: 0.8 }, { sh: false });
  shoot(); dawnGrade(0.7); sleet(t, 0.5);
  const s = seg(t, T(7, 'name') - 0.2, T(7, 'name') + 0.1); if (s > 0) paperCard(W / 2, 470, 900, 300, -0.04, lerp(1.6, 1, eout(s)), (g) => {
    g.strokeStyle = REDC; g.lineWidth = 10; g.strokeRect(-410, -110, 820, 220); g.fillStyle = REDC; g.font = '900 60px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('COMMANDEERED', 0, -36); g.font = '800 38px Inter'; g.fillStyle = INK; g.fillText('IN THE NAME OF THE QUEEN', 0, 36);
  }, Math.min(1, s * 3));
  const l = pop(t, C.mayor + 0.3); if (l > 0 && s <= 0) label('the mayor', W / 2, 330, { size: 46, scale: l, bg: NAVY });
}
// ---------------------------------------------------------------------  line 8: the biggest boat's skipper refuses; the order falls on a smaller one
function sRefuse(t) {
  begin(t); world(t, 'dawn', { cx: 0 }); anchored(t); const sw = ease(seg(t, T(8, 'so') - 0.2, T(8, 'so') + 0.9)); cam.fov = 42; cam.updateProjectionMatrix();
  const b1 = spot(big1, -1), b2 = spot(tg, -1);
  aim(cam, vlerp(V(b1.x + 1.5, b1.y + 2.6, b1.z - 9), V(b2.x + 0.3, b2.y + 2.4, b2.z - 8.5), sw), vlerp(b1.clone().add(V(0.8, 0.9, 0)), b2.clone().add(V(0.3, -0.7, 0)), sw));
  put(bigS, t, b1.x, b1.y, b1.z, { armL: 0.15, armR: 0.15, look: [0.55 * Math.sin(t * 7.5), 0.1], mouth: 'flat', brow: -0.5 }, { sh: false });
  put(skip, t, b2.x, b2.y, b2.z, { look: [-0.5, -0.1], brow: 0.8 }, { sh: false });
  const d2 = spot(big2, -1); put(othS, t, d2.x, d2.y, d2.z, { look: [0.5, 0], brow: 0.5 }, { sh: false });
  shoot(); dawnGrade(0.5); sleet(t, 0.45);
  if (sw < 0.5) { const l = pop(t, C.refuse + 0.3); if (l > 0) { label('the biggest boat\'s skipper refuses', W / 2, 330, { size: 40, scale: l, bg: REDC, fit: true }); label('the 1993 account of that night', W / 2, 420, { size: 32, scale: l, bg: NAVY }); } }
  else { const l = pop(t, T(8, 'smaller') - 0.1); if (l > 0) { label('the Twee Gebroeders · 18 m', W / 2, 330, { size: 44, scale: l, bg: TEALC }); label('a smaller boat', W / 2, 420, { size: 34, scale: l, bg: NAVY }); } }
}
// ---------------------------------------------------------------------  line 9: he brings a rowing boat, in case the current pulls her through the gap
function sRow(t) {
  begin(t); world(t, 'dawn', { cx: 10 }); anchored(t); const k = ease(seg(t, C.rowb, C.hero)); const yaw = 1.35; S.floatOn(tg, lerp(13.6, 13.0, k), lerp(21.5, 19.5, k), t, yaw, 0);
  const st = onBoat(tg, -9.4, 0), dir = V(Math.cos(yaw), 0, -Math.sin(yaw)); const rb = st.clone().addScaledVector(dir, -4.4); row.visible = tow.visible = true; S.floatOn(row, rb.x, rb.z, t, yaw, 0.08);
  S.setRope(tow, st.clone().add(V(0, 0.15, 0)), rb.clone().addScaledVector(dir, 1.9).add(V(0, 0.35, 0)), 0.35);
  const sk = onBoat(tg, -8.7, 1.6); put(skip, t, sk.x, sk.y, sk.z, { armR: 1.15, armL: 0.4, look: [-0.7, -0.1], brow: 0.9 }, { sh: false });
  cam.fov = 46; cam.updateProjectionMatrix(); tg.updateMatrixWorld(); big1.visible = big2.visible = false; aim(cam, vlerp(tg.localToWorld(V(-16, 6.6, 13.5)), tg.localToWorld(V(-14.6, 6.2, 12.5)), k), tg.localToWorld(V(-11.2, -0.8, 0.8)));
  shoot(); dawnGrade(0.5); sleet(t, 0.45);
  const rp = project(rb.clone().add(V(0, 0.9, 0)), cam); const l = pop(t, C.rowb + 0.6); if (l > 0) { label('his rowing boat: his own account', W / 2, 330, { size: 40, scale: l, bg: TEALC, fit: true }); }
  const l2 = pop(t, T(9, 'current') - 0.1); if (l2 > 0) label('if she is swept through, he gets off', W / 2, 420, { size: 36, scale: l2, bg: NAVY, fit: true });
}
// ---------------------------------------------------------------------  lines 10, 11, 12: HERO IMAGE, the swing like a lock gate, one continuous move up over the crest and down to the polder
function tgYaw(t) { return lerp(Math.PI / 2, 0, ease(seg(t, SWING0, SLAM))); }
function placeTG(t) {
  const th = tgYaw(t), dir = V(Math.cos(th), 0, -Math.sin(th)); const app = ease(seg(t, C.hero - 0.3, C.hero + 1.6));
  const c = P.clone().addScaledVector(dir, -9); const c0 = V(14, 0, 22); const x = lerp(c0.x, c.x, app), z = lerp(c0.z, c.z, app);
  const slamJ = t > SLAM ? 0.25 * Math.exp(-(t - SLAM) * 6) * Math.sin((t - SLAM) * 40) : 0;
  S.floatOn(tg, x, z, t, th + slamJ * 0.05, 0); tg.position.y = Math.max(tg.position.y, S.RIVER.y - 0.25); return { th, dir, stern: P.clone().addScaledVector(dir, -18) };
}
function sHero(t) {
  begin(t); const plug = ease(seg(t, SLAM - 0.3, SLAM + 0.4)); world(t, 'dawn', { cx: 0, flow: 1 - 0.85 * plug, tor: 1 - plug, flood: 0 }); S.RIVER.amp = 1.1;
  big1.visible = big2.visible = false; const { th, dir, stern } = placeTG(t);
  row.visible = tow.visible = true; const rb = stern.clone().addScaledVector(dir, -4.5); S.floatOn(row, rb.x, rb.z, t, th, 0.05); S.setRope(tow, V(stern.x, S.RIVER.y + 1.2, stern.z), V(rb.x, S.RIVER.y + 0.6, rb.z), 0.4);
  // the line from the bow to the men on the crest; the crew on the crest, then the men at the gap once she is across
  const bow = V(P.x, S.RIVER.y + 1.4, P.z); bowLine.visible = true; S.setRope(bowLine, bow, V(12.6, 1.3, 0.6), 0.5);
  crewOnCrest(t, { spots: [[12.6, 0.6], [13.8, -0.2], [15.0, 0.6], [5.4, 0.2], [-5.6, 0.6], [-7.6, -0.4], [7.2, -0.8], [-9.6, 0.4]], bags: false, look: [-0.7, 0.2], mouth: plug > 0.5 ? 'o' : 'worry' });
  const sk = onBoat(tg, -6.8, 1.2); put(skip, t, sk.x, sk.y, sk.z, { armR: 1.2, armL: 0.6, look: [0.6, -0.2], brow: 0.9 }, { sh: false });
  // the propeller wash and the spray of the slam
  const wash = seg(t, SWING0 - 0.4, SLAM + 0.6); spray.forEach((s, i) => { const r = rnd(i * 5 + 1); const ph = (t * 1.4 + i * 0.21) % 1;
    if (i < 8) { s.visible = wash > 0 && wash < 1; s.position.copy(stern).addScaledVector(dir, -1.5 - 4 * ph).add(V((r() - 0.5) * 2, S.RIVER.y + 0.4 + 0.8 * Math.sin(Math.PI * ph), (r() - 0.5) * 2)); s.scale.set(2 + 2 * ph, 1 + Math.sin(Math.PI * ph), 1); s.material.opacity = 0.6 * Math.sin(Math.PI * ph); }
    else { const bu = seg(t, SLAM - 0.05, SLAM + 0.9); s.visible = bu > 0 && bu < 1; const x = -6 + (i - 8) * 2.2; s.position.set(x, S.RIVER.y + 0.8 + 4.5 * Math.sin(Math.PI * bu) * (0.6 + 0.4 * r()), 3.6 - 1.5 * bu); s.scale.set(3 + 3 * bu, 2 + 3 * Math.sin(Math.PI * bu), 1); s.material.opacity = 0.85 * Math.sin(Math.PI * bu); } });
  // the camera: from the river behind her, riding the stern through the swing, then up over the crest and down to the polder
  const sw = seg(t, SWING0, SLAM), up = ease(seg(t, SLAM + 0.15, C.mech));
  const ride = (tt) => { const th2 = tgYaw(tt), d2 = V(Math.cos(th2), 0, -Math.sin(th2)), n2 = V(Math.sin(th2), 0, Math.cos(th2)), st2 = P.clone().addScaledVector(d2, -18); return { pos: st2.clone().addScaledVector(d2, -6).addScaledVector(n2, 13).add(V(0, 9.5, 0)), look: P.clone().lerp(V(0, -1.6, 2.5), 0.45 + 0.4 * ease(seg(tt, SWING0, SLAM))) }; };
  let pos, look;
  if (t < SWING0) { const a = ease(seg(t, C.hero, SWING0)), r0 = ride(SWING0); pos = vlerp(V(24, 3.2, 34), r0.pos, a); look = vlerp(V(9, -0.2, 6), r0.look, a); }
  else { const r1 = ride(Math.min(t, SLAM)); pos = r1.pos; look = r1.look; }
  if (up > 0) { const rs = ride(SLAM); const pc = new THREE.CatmullRomCurve3([rs.pos, V(-4, 15, 22), V(-1, 22, 19), V(0, 27, 13)], false, 'centripetal'); const lc = new THREE.CatmullRomCurve3([rs.look, V(1, -1, -2), V(0, -3, -40), V(0, -4, -170)], false, 'centripetal'); pos = pc.getPoint(up); look = lc.getPoint(up); }
  cam.fov = lerp(46, 52, up); cam.updateProjectionMatrix(); aim(cam, pos, look, 0.02 * Math.sin(Math.PI * sw));
  shoot(); dawnGrade(0.7); sleet(t, 0.55 * (1 - up * 0.5));
  const l = pop(t, C.hero + 0.3); if (l > 0 && t < SWING0) label('a line to the men on the dike', W / 2, 330, { size: 40, scale: l, bg: TEALC, fit: true });
  const l2 = pop(t, T(11, 'like') - 0.1); if (l2 > 0 && t < SLAM + 0.9) label('"like a lock gate": his words', W / 2, 330, { size: 42, scale: l2, bg: TEALC, fit: true });
  const l3 = pop(t, T(12, 'thud') - 0.1); if (l3 > 0) label('the thud: heard on the far bank', W / 2, 330, { size: 40, scale: l3, bg: NAVY, fit: true });
  const l4 = pop(t, T(12, 'river') + 0.1); if (l4 > 0) label('behind her: the polder', W / 2, 420, { size: 38, scale: l4, bg: TEALC });
}
// ---------------------------------------------------------------------  line 13: MECHANISM, the cut-away; the same bags that washed away now stay (ChatGPT's never-seen shot)
function sMech(t) {
  begin(t); world(t, 'dawn', { cx: 0, flow: 0.12, tor: 0.12, flood: 34 }); big1.visible = big2.visible = false; placeTG(SLAM + 3);
  aim(cam, V(-14, 4.5, 16), V(2, -0.5, 3)); cam.fov = 46; cam.updateProjectionMatrix(); shoot(); dawnGrade(0.6);
  ctx.save(); ctx.fillStyle = 'rgba(16,22,48,0.45)'; ctx.fillRect(0, 0, W, H); ctx.restore();
  const a = seg(t, C.mech, C.mech + 0.3), hullIn = ease(seg(t, C.mech + 1.0, C.mech + 1.7)), stack = seg(t, T(13, 'now') - 0.2, C.crane - 0.3);
  paperCard(W / 2, 800, 1000, 780, -0.01, 0.92 + 0.08 * eout(a), (g) => {
    const X = (z) => lerp(-450, 450, (10 - z) / 28), Y = (y) => -40 - y * 40;          // river on the left (+z), polder on the right
    g.beginPath(); g.moveTo(X(10), Y(-11)); for (let z = 10; z >= -18; z -= 0.25) g.lineTo(X(z), Y(Math.max(S.baseH(0, z) - S.notch(0, z), -10))); g.lineTo(X(-18), Y(-11)); g.closePath(); g.fillStyle = '#9A7A4E'; g.fill(); g.strokeStyle = INK; g.lineWidth = 6; g.stroke();
    g.save(); g.setLineDash([14, 10]); g.strokeStyle = 'rgba(16,22,48,0.55)'; g.lineWidth = 5; g.beginPath(); for (let z = 10; z >= -18; z -= 0.25) { const p = [X(z), Y(S.baseH(0, z))]; z === 10 ? g.moveTo(...p) : g.lineTo(...p); } g.stroke(); g.restore();
    g.fillStyle = 'rgba(42,127,136,0.8)'; g.beginPath(); g.moveTo(X(10), Y(S.RIVER.y)); g.lineTo(X(3.2), Y(S.RIVER.y - 0.8 * (1 - hullIn))); g.lineTo(X(2.6), Y(S.baseH(0, 2.6) - S.notch(0, 2.6))); for (let z = 2.6; z <= 10; z += 0.5) g.lineTo(X(z), Y(Math.max(S.baseH(0, z) - S.notch(0, z), -10))); g.closePath(); g.fill();
    if (hullIn > 0) { const hx = X(5.4), hy = Y(-0.5); g.save(); g.translate(hx - (1 - hullIn) * 260, hy); g.fillStyle = '#1E2226'; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.moveTo(-74, -44); g.lineTo(74, -44); g.lineTo(66, 30); g.quadraticCurveTo(0, 56, -66, 30); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#8A2A22'; g.fillRect(-76, -54, 152, 12); g.restore(); }
    const fat = 1 - hullIn; g.save(); g.strokeStyle = REDC; g.fillStyle = REDC; g.lineCap = 'round'; g.globalAlpha = 0.85;
    const a0 = [X(8), Y(-1.4 - 0.6 * hullIn)], a1 = [X(0), Y(-2.7)], a2 = [X(-11), Y(-8.2)];
    g.lineWidth = lerp(7, 46, fat); g.beginPath(); g.moveTo(...a0); g.quadraticCurveTo(...a1, ...a2); g.stroke();
    const ah = lerp(22, 64, fat); g.beginPath(); g.moveTo(a2[0] + ah, a2[1] + ah * 0.55); g.lineTo(a2[0] - ah * 0.6, a2[1] - ah * 0.7); g.lineTo(a2[0] - ah * 0.3, a2[1] + ah * 0.75); g.closePath(); g.fill(); g.restore();
    for (let i = 0; i < 12; i++) { let bx, by, rot = 0; if (hullIn < 0.5) { const u = ((t * 0.8 + i / 12) % 1); bx = lerp(X(1), X(-14), u); by = lerp(Y(-3.2), Y(-9.2), u) - 14; rot = u * 6 + i; }
      else { const r_ = Math.floor(i / 4), c_ = i % 4; if (i >= Math.floor(stack * 12.99)) continue; bx = X(2.4) + 24 + c_ * 46; by = Y(-3.5) - 14 - r_ * 30; }
      g.save(); g.translate(bx, by); g.rotate(rot); g.fillStyle = '#E0C080'; g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.roundRect(-22, -13, 44, 26, 10); g.fill(); g.stroke(); g.restore(); }
    if (stack > 0.75) { g.strokeStyle = '#3A5A6A'; g.lineWidth = 9; g.beginPath(); g.moveTo(X(2.4) + 10, Y(-0.1)); g.lineTo(X(2.4) + 4, Y(-3.4)); g.stroke(); }
    g.textAlign = 'center'; g.fillStyle = INK; g.font = '900 46px Inter'; g.fillText(hullIn < 0.5 ? 'BEFORE: THE RIVER TAKES EVERY BAG' : 'WHY THE BOAT WORKS', 0, -318);
    g.font = '700 22px Inter'; g.fillStyle = '#7a6a55'; g.fillText('schematic cross-section through the gap', 0, -282);
    g.font = '800 32px Inter'; g.fillStyle = '#FFFFFF'; g.fillText('river', X(8.2), Y(-3.5)); g.fillStyle = '#4A5A2A'; g.fillText('polder', X(-14.5), Y(-7.2)); g.fillStyle = INK; g.fillText('dike', X(-1), Y(1.0));
    if (hullIn > 0.5) { g.fillStyle = INK; g.font = '800 32px Inter'; g.fillText('the hull takes the force', -60, -228); g.fillStyle = REDC; g.font = '700 28px Inter'; g.fillText('a trickle under her: too weak to move the sand', -10, -190); }
    if (stack > 0.3) { g.fillStyle = INK; g.font = '700 28px Inter'; g.fillText('now the sandbags stay, with tarpaulins', 0, -152); }
  });
  const l = pop(t, T(13, 'stay') + 0.1); if (l > 0) label('a hole burned in her hull, so the tide can\'t lift her: his account', W / 2, 1345, { size: 30, weight: 700, scale: l, bg: 'rgba(16,22,48,0.85)', fit: true });
}
// ---------------------------------------------------------------------  line 14: weeks later, a floating crane lifts her back into the river
function sCrane(t) {
  begin(t); world(t, 'day', { bre: 0, flow: 0, tor: 0, flood: 0, cx: 0 }); S.RIVER.amp = 0.45; big1.visible = big2.visible = false; tg.lamp.visible = tg.lampHalo.visible = tg.house.visible = false;
  const k = seg(t, C.crane, C.end), lift = ease(seg(t, C.crane + 0.5, C.end - 0.3));
  // the repaired gap: rows of sandbags on the crest
  PATCH.forEach((b, i) => { b.visible = true; b.material.color.set(0xB89A62); b.scale.set(1, 1, 1); const r = Math.floor(i / 10), c = i % 10; b.position.set(-4.5 + c * 1.0, 0.18 + r * 0.32, -1.2 + (r % 2) * 0.4); b.rotation.set(0, (c % 2) * 0.1, 0); });
  cr.visible = cab.visible = sl1.visible = sl2.visible = true; S.floatOn(cr, 2, 26, t, Math.PI / 2, 0.6); cr.updateMatrixWorld(); const tip = cr.localToWorld(cr.tip.clone());
  const x = 2, z = lerp(5.4, 14, lift), y = lerp(S.RIVER.y + 0.3, S.RIVER.y + 2.6, Math.sin(Math.PI * Math.min(1, lift * 1.2)) * 0.9 + 0.1 * lift);
  tg.position.set(x, y, z); tg.rotation.set(0, 0, 0.03 * Math.sin(t * 2)); const top = V(x, y + 6, z);
  S.setRope(cab, tip, top, 0); S.setRope(sl1, top, onBoat(tg, -6, 0).add(V(0, 0.3, 0)), 0); S.setRope(sl2, top, onBoat(tg, 6, 0).add(V(0, 0.3, 0)), 0);
  crewOnCrest(t, { spots: [[-7, 0.4], [-8.4, -0.4], [7, 0.4], [8.6, -0.6]], bags: false, look: [0.4, -0.2], mouth: 'smile' }); lant.forEach(l => { l.visible = false; }); lantH.forEach(l => { l.visible = false; });
  put(trav, t, 10.5, 0, 0.6, { look: [-0.6, 0], mouth: 'smile', brow: 0.2 }, { sh: false });
  cam.fov = 46; cam.updateProjectionMatrix(); aim(cam, vlerp(V(30, 7, 32), V(27, 7.5, 30), ease(k)), V(3, 3, 8));
  shoot();
  const l = pop(t, C.crane + 0.3); if (l > 0) label('weeks later: a floating crane', W / 2, 330, { size: 44, scale: l, bg: TEALC, fit: true });
}
// ---------------------------------------------------------------------  line 15: the frame-0 camera; the boat afloat again in front of the closed dike (the loop)
function sEnd(t) {
  begin(t); world(t, 'day', { bre: 0, flow: 0, tor: 0, flood: 0, cx: 20 }); S.RIVER.amp = 0.5; tg.lamp.visible = tg.lampHalo.visible = tg.house.visible = false; [big1, big2].forEach(b => { b.lamp.visible = b.lampHalo.visible = b.house.visible = false; });
  anchored(t); big1.visible = big2.visible = false;
  PATCH.forEach((b, i) => { b.visible = true; b.material.color.set(0xB89A62); b.scale.set(1, 1, 1); b.rotation.set(0, 0, 0); const r = Math.floor(i / 10), c = i % 10; b.position.set(-4.5 + c * 1.0, 0.18 + r * 0.32, -1.2 + (r % 2) * 0.4); });
  const k = ease(seg(t, C.end, TM.dur)); cam.fov = 46; cam.updateProjectionMatrix(); aim(cam, vlerp(V(33, 3.6, 51), OP.cam, k), vlerp(V(6, -0.2, 6), OP.look, k));
  const d = onBoat(tg, -18 * 0.38 + 1.6, 1.2); put(skip, t, d.x, d.y, d.z, { armR: 0.4, look: [-0.5, 0], mouth: 'smile', brow: 0.1 }, { sh: false });
  put(trav, t, 18.5, 3.0, 49, { look: [-0.8, 0.1], mouth: 'smile', brow: 0.2 });
  shoot();
  postcard(t, T(15, 'boat') - 0.45, 'NIEUWERKERK', 'Spare part for a dike: one boat');
  const pl = pop(t, C.end + 0.2); if (pl > 0 && t < T(15, 'boat') - 0.5) label('the Twee Gebroeders, back in the water', W / 2, 330, { size: 40, scale: pl, bg: TEALC, fit: true });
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
  // stamp: a dike with a gap and a black boat across it
  g.save(); g.translate(cw / 2 - 118, -ch / 2 + 122); g.rotate(0.07); g.fillStyle = '#FFC83D'; g.fillRect(-66, -80, 132, 160);
  g.strokeStyle = '#1b1b2f'; g.lineWidth = 4; g.strokeRect(-54, -68, 108, 136); g.fillStyle = '#9AA8B0'; g.fillRect(-52, -66, 104, 132); g.fillStyle = '#2A7F88'; g.fillRect(-52, 0, 104, 66);
  g.fillStyle = '#5E6A3A'; g.beginPath(); g.moveTo(-52, 10); g.lineTo(-30, -12); g.lineTo(-10, -12); g.lineTo(-10, 10); g.closePath(); g.fill(); g.beginPath(); g.moveTo(52, 10); g.lineTo(30, -12); g.lineTo(10, -12); g.lineTo(10, 10); g.closePath(); g.fill();
  g.fillStyle = '#1E2226'; g.fillRect(-40, -2, 80, 16); g.fillStyle = '#8A2A22'; g.fillRect(-40, -4, 80, 4); g.fillStyle = '#6E4A2E'; g.fillRect(-34, -14, 14, 10); g.restore();
  g.save(); g.translate(cw / 2 - 240, -ch / 2 + 200); g.rotate(-0.18); g.strokeStyle = 'rgba(40,60,120,0.6)'; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, 58, 0, 7); g.stroke(); g.beginPath(); g.arc(0, 0, 44, 0, 7); g.stroke();
  g.fillStyle = 'rgba(40,60,120,0.78)'; g.font = '900 15px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('NIEUWERKERK', 0, -11); g.font = '900 28px Inter'; g.fillText('1953', 0, 15); g.restore();
  g.textAlign = 'left'; g.textBaseline = 'alphabetic'; const x0 = -cw / 2 + 62, maxw = cw - 62 - 300;
  g.fillStyle = '#E8413A'; g.font = 'italic 700 58px "Crimson Text", Georgia, serif'; g.fillText('Greetings from', x0 + 2, -ch / 2 + 118);
  let fs = 104; g.font = `900 ${fs}px Inter`; while (g.measureText(place).width > maxw + 40 && fs > 52) { fs -= 2; g.font = `900 ${fs}px Inter`; }
  g.fillStyle = '#1b1b2f'; g.fillText(place, x0, -ch / 2 + 140 + fs * 0.86);
  let f2 = 60; g.font = `800 ${f2}px Inter`; while (g.measureText(line2).width > cw - 124 && f2 > 38) { f2 -= 2; g.font = `800 ${f2}px Inter`; }
  g.fillText(line2, x0 + 2, -ch / 2 + 330);
  g.fillStyle = '#2A7F88'; g.font = '800 34px Inter'; g.fillText('Holland, 1953', x0 + 2, -ch / 2 + 386);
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
  const s = ease(seg(t, LAST + 0.02, LAST + 0.4)); if (s > 0) { ctx.globalAlpha = s; ctx.fillStyle = '#2A7F88'; ctx.beginPath(); ctx.roundRect(-360, 268, 720, 72, 36); ctx.fill(); ctx.fillStyle = '#FFF1D6'; ctx.font = '800 36px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('NEXT POSTCARD TOMORROW · SUBSCRIBE', 0, 305); ctx.globalAlpha = 1; }
  ctx.restore();
}

// =====================================================================================  TIMELINE
function chip(t) {
  const era = t < C.storm ? 'Nieuwerkerk, Netherlands · 1 Feb 1953' : t < C.barges ? 'Nieuwerkerk · the night of 31 Jan 1953' : t < C.crane ? 'Nieuwerkerk · 1 Feb 1953' : t < C.end ? 'Nieuwerkerk · weeks later' : 'Nieuwerkerk · 1953';
  const a = 1 - seg(t, T(15, 'boat') - 0.5, T(15, 'boat') - 0.3); if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; ctx.font = '800 38px Inter'; const w = ctx.measureText(era).width + 122;
  ctx.fillStyle = 'rgba(16,22,48,0.82)'; ctx.beginPath(); ctx.roundRect(48, 128, w, 76, 38); ctx.fill(); ctx.fillStyle = '#E8413A'; ctx.beginPath(); ctx.arc(92, 160, 17, 0, 7); ctx.fill(); ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(92, 177); ctx.lineTo(92, 192); ctx.stroke();
  ctx.fillStyle = '#FFFFFF'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillText(era, 126, 168); ctx.restore();
}
const CUTS = [C.polder, C.storm, C.bags, C.barges, C.dealer, C.mayor, C.refuse, C.rowb, C.hero, C.mech, C.crane, C.end];
export function frame(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  if (t < C.polder) sOpen(t);
  else if (t < C.storm) sPolder(t);
  else if (t < C.bags) sStorm(t);
  else if (t < C.barges) sBags(t);
  else if (t < C.dealer) sBarges(t);
  else if (t < C.mayor) sDealer(t);
  else if (t < C.refuse) sMayor(t);
  else if (t < C.rowb) sRefuse(t);
  else if (t < C.hero) sRow(t);
  else if (t < C.mech) sHero(t);
  else if (t < C.crane) sMech(t);
  else if (t < C.end) sCrane(t);
  else sEnd(t);
  chip(t);
  let fl = 0; for (const c of CUTS) if (t >= c && t < c + 0.1) fl = Math.max(fl, (1 - (t - c) / 0.1) * 0.25);
  finish(t, { flash: fl });
}
window.frame = frame; window.DUR = TM.dur; window.ready = true;
