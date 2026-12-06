// Odd Postcards: the window on Bernauer Strasse, Berlin, 24 September 1961 (OP-E3).
// Timeline and shots. window.frame(t) paints one frame onto #out.
import { THREE, W, H, ctx, R, clamp, lerp, seg, ease, eout, ein, eback, V, vlerp, rnd, toon, mesh, box, cyl, sph, lights, skyDome, Toon, project, label, dashed, setCaptions, finish, paint, camera, aim } from './core.js';
import * as S from './sets.js';
R.localClippingEnabled = true;

const TM = await (await fetch('./timing.json')).json();
setCaptions(await (await fetch('./captions.json')).json());
const T = (l, w) => { const v = TM.w[`${l}:${w}`]; if (v === undefined) throw new Error(`no word ${l}:${w}`); return v; };
const LAST = TM.lines[TM.lines.length - 1].t1;
const LT = (i) => TM.lines[i - 1].t0, LE = (i) => TM.lines[i - 1].t1;
const cam = camera(40); cam.near = 0.05; cam.far = 900; cam.updateProjectionMatrix();
const blink = (t, ph = 0) => (((t * 0.9 + Math.abs(ph) * 0.37 + 0.6) % 2.7) > 2.57 ? 1 : 0);
const pop = (t, t0, d = 0.22) => (t < t0 ? 0 : eback(seg(t, t0, t0 + d)));
const INK = '#101630', GOLD = '#FFD23F', PAPER = '#FFF1D6', TEALC = '#2A7F88', REDC = '#C8372F', NAVY = 'rgba(16,22,48,0.86)';
const C = { door: LT(3) - 0.12, brick: LT(4) - 0.12, neigh: LT(5) - 0.12, sunday: LT(6) - 0.12, net: LT(7) - 0.12, cat: LT(8) - 0.12, sill: LT(9) - 0.12, hero: LT(10) - 0.12, next: LT(14) - 0.12, mech: LT(15) - 0.12, end: LT(16) - 0.12 };
const D = S.D;

// ---------- world
const WD = new THREE.Scene(); WD.fog = new THREE.Fog(0xC6CED2, 70, 420);
const DOME = skyDome(WD, [[0, '#6F9DC0'], [0.42, '#BFD6E2'], [0.5, '#EFE7D4'], [0.515, '#B4AFA2'], [1, '#8E8A80']], 800);
const WL = lights(WD, { span: 26, pos: [10, 20, 16], sunI: 2.1, hemi: 1.3, sky: 0xDDE8F0, ground: 0x6A6658 });
const main = S.house(WD, 0, { hole: true, panels: true, tone: '#B7AF9C', base: '#8F887A', trim: '#DAD4C4', seed: 1 });
const L1 = S.house(WD, -12, { panels: true, gBrick: true, door: false, tone: '#C4B69A', base: '#9B8F7A', trim: '#E0D8C4', seed: 2 });
const L2 = S.house(WD, -24, { gBrick: true, door: false, tone: '#AEB0A4', base: '#868A80', trim: '#D6D8CC', seed: 3 });
const R1 = S.house(WD, 12, { panels: true, gBrick: true, door: false, tone: '#BFA98E', base: '#96846E', trim: '#DCD0BC', seed: 4 });
const R2 = S.house(WD, 24, { gBrick: true, door: false, tone: '#B2B4AA', base: '#8A8C84', trim: '#D8DAD0', seed: 5 });
const OURS = [main, L1, L2, R1, R2];
[[-18, '#C9BCA4', 6], [-6, '#B4B8AE', 7], [6, '#CDB89A', 8], [18, '#BDB6A6', 9]].forEach(([x, tone, seed]) => { const h = S.house(WD, x, { tone, base: '#948C7C', trim: '#E0DACA', seed, door: false }); h.G.rotation.y = Math.PI; h.G.position.z = 20; });
const room = S.room(WD), card = S.sectionCard(WD), st = S.street(WD), net = S.net(); WD.add(net);
const cat = S.cat(); WD.add(cat); const engine = S.fireEngine(WD, 9.5, 9.2);
for (let i = 0; i < 8; i++) { const r = rnd(i * 5 + 1); box(13, 8 + r() * 6, 8, [0x9A968C, 0x8E8A82, 0xA39E92][i % 3], { p: [-70 + i * 16, 5, -52 - r() * 8], to: WD }); } S.lamp(WD, -7, 3.0); S.lamp(WD, 17, 3.0);
const boards = [[0.75, 0.1], [1.4, -0.12], [2.0, 0.07]].map(([y, rz]) => box(1.95, 0.2, 0.06, 0xB98A5A, { p: [-2.4, y, 0.07], r: [0, 0, rz], to: WD }));
const crate = box(0.8, 0.4, 0.6, 0x8A6844, { p: [1.3, 0.32, 0.6], to: WD });
const smoke = Array.from({ length: 14 }, (_, i) => S.puff(i % 3 ? 0xA6A6A0 : 0xE4E4DC, 1, { to: WD, a: 0, cloud: true })), dust = Array.from({ length: 18 }, () => S.puff(0xCDBFA4, 1, { to: WD, a: 0 }));
const can = cyl(0.07, 0.07, 0.22, 0x3A4032, { to: WD }), bundle = sph(0.13, 0x9A7A52, { to: WD });

// ---------- cast
function mk(o = {}) {
  const c = new Toon(o); WD.add(c.mesh); c.mesh.visible = false;
  c.sh = mesh(new THREE.CircleGeometry(0.44 * (o.h ?? 2) / 2, 20), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.2, depthWrite: false }), { cast: false, recv: false, r: [-Math.PI / 2, 0, 0], to: WD }); c.sh.visible = false; return c;
}
function put(c, t, x, y, z, st = {}, o = {}) {
  c.mesh.visible = true; c.mesh.position.set(x, y, z); if (o.flat) c.mesh.rotation.y = 0; else c.face(cam);
  c.draw(t, Object.assign({ armL: 0.25, armR: 0.25, armLen: 1, look: [0, 0], mouth: 'flat', brow: 0, tilt: 0, walk: 0, cutY: 640, stepL: 0, stepR: 0, blink: blink(t, x + z), kneel: false, hammer: false, bag: false }, st));
  c.mesh.material.color.setScalar(Math.pow(o.tint ?? 1, 2.2)); c.sh.visible = y < 0.3 && o.sh !== false; c.sh.position.set(x, y + 0.02, z - 0.03);
}
const HER = { kind: 'woman', coat: '#4A5568', coatD: '#374151', apron: '#5B6679', hair: '#DCD8CF', face: '#FFE6D0', legs: '#6B6470', boots: '#2A2A30', h: 1.85 };
const POL = (i) => ({ kind: 'police', coat: '#6F7B5B', coatD: '#59644A', belt: '#3A2E22', cap: '#5E6A4E', band: '#2E3A2A', hair: ['#5A4632', '#2A2420', '#8A6A48'][i % 3], face: '#FFE0C4', legs: '#3A4032', boots: '#1b1b2f', stache: i % 2 === 1, h: 2.0 });
const TEEN = (i) => ({ kind: 'man', coat: ['#2A7F88', '#C2562E'][i], coatD: ['#1E5E66', '#8E3C1E'][i], hair: ['#6B4226', '#2A2420'][i], face: '#FFE4CC', legs: '#3A4660', boots: '#EDE6D4', h: 1.8 });
const FIRE = (i) => ({ kind: 'man', coat: '#27324A', coatD: '#1A2236', cap: '#1C1E24', hair: ['#6B4226', '#3B2A20', '#8A6A48'][i % 3], face: '#FFE0C4', legs: '#1E2636', boots: '#121418', stache: i % 3 === 0, h: 1.9 });
const CROWD = (i) => (i % 2 ? { kind: 'woman', coat: ['#8E4A5A', '#4A7A5E', '#A0703A'][i % 3], coatD: '#3A2E2A', apron: ['#A65E6E', '#5E9072', '#B88648'][i % 3], hair: ['#6B4226', '#C9A86A', '#2A2420'][i % 3], legs: '#5A5560', boots: '#2A2A30', h: 1.8 } : { kind: 'man', coat: ['#5A6A7A', '#7A6A52', '#4A5A4A'][i % 3], coatD: '#2E3438', hair: ['#3B2A20', '#8A6A48', '#5A4632'][i % 3], cap: i % 4 === 0 ? '#3A3A40' : undefined, legs: '#2E3440', boots: '#1b1b2f', h: 1.9 });
const her = mk(HER), pol = [0, 1].map(i => mk(POL(i))), polW = [2, 3, 4, 5, 6].map(i => mk(POL(i))), teens = [0, 1].map(i => mk(TEEN(i))), fire = [0, 1, 2, 3, 4, 5].map(i => mk(FIRE(i))), crowd = [0, 1, 2, 3, 4, 5].map(i => mk(CROWD(i)));
const worker = mk({ kind: 'man', coat: '#7A6040', coatD: '#5A4428', cap: '#5A4A36', hair: '#3B2A20', legs: '#3A3428', boots: '#1b1b2f', stache: true, h: 1.9 }), mason = mk({ kind: 'man', coat: '#8A8A86', coatD: '#5E5E5A', cap: '#C9C2B0', hair: '#5A4632', legs: '#4A4A46', boots: '#1b1b2f', h: 1.9 });
const neigh = mk({ kind: 'man', coat: '#8A4A3A', coatD: '#5E3024', hair: '#3B2A20', legs: '#3A3A44', boots: '#1b1b2f', h: 1.85 }), trav = mk({ h: 1.95 });
const ALL = [her, ...pol, ...polW, ...teens, ...fire, ...crowd, worker, mason, neigh, trav];
const hide = (...cs) => cs.forEach(c => { c.mesh.visible = false; c.sh.visible = false; });
const GY = 0.12, NET0 = V(0, 0.95, 1.75);
const RING = [[-1.55, 1.75], [1.55, 1.75], [-1.95, 2.3], [1.95, 2.3], [-1.3, 2.9], [1.3, 2.9]];

// era: 0 = 13 Aug (ground-floor windows open, door free), 1 = late Aug to 24 Sep (ground floor bricked, door nailed), 2 = after (first floor bricked too)
function begin(t, era = 1) {
  hide(...ALL); S.CLIP.constant = 1e6; card.visible = false; room.g.visible = true; room.sill.visible = true; room.tone(0.62); room.door.rotation.y = 0;
  OURS.forEach(h => { h.setDown(0); h.G.visible = true; h.P.f1.forEach(p => p && p.setK(era >= 2 ? 1 : 0)); h.P.g.forEach(p => p && p.setK(era >= 1 ? 1 : 0)); });
  boards.forEach(b => { b.visible = era >= 1; b.scale.setScalar(1); }); crate.visible = false; engine.visible = true; net.visible = false; net.position.copy(NET0); cat.visible = false; cat.material.rotation = 0; can.visible = bundle.visible = false;
  smoke.forEach(s => { s.visible = false; }); dust.forEach(s => { s.visible = false; }); st.line.visible = true; cam.fov = 40; cam.updateProjectionMatrix();
}
function shoot() { DOME.position.set(cam.position.x, 0, cam.position.z); WL.sun.target.position.set(cam.position.x * 0.3, 0, 0); WL.sun.position.set(cam.position.x * 0.3 + 10, 20, 16); paint(WD, cam); }
function ring(x, y, r, t, col = '#FFFFFF') { ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 8; ctx.setLineDash([16, 11]); ctx.lineDashOffset = -t * 40; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke(); ctx.restore(); }
function pin(text, p, t0, t, o = {}) { const k = pop(t, t0); if (k <= 0) return; const q = project(p, cam); label(text, clamp(q[0] + (o.dx ?? 0), 60, W - 60), Math.max(250, q[1] + (o.dy ?? 0)), Object.assign({ size: 40, scale: k, bg: NAVY, fit: true }, o)); }
function top(text, y, t0, t, o = {}) { const k = pop(t, t0); if (k > 0) label(text, W / 2, y, Object.assign({ size: 44, scale: k, bg: NAVY, fit: true }, o)); }
function firemen(t, k = 0, o = {}) {      // around the net; k moves them to the far side for the cross-section
  const SEC = [[1.3, 2.0], [-1.3, 2.0], [1.2, 2.75], [-1.2, 2.75], [0.3, 3.1], [-0.5, 3.1]];
  net.visible = true; const nx = o.nx ?? 0;
  fire.forEach((f, i) => { if (o.skip && o.skip.includes(i)) return; const x = lerp(RING[i][0], SEC[i][0], k) + nx + net.position.x, z = lerp(RING[i][1], SEC[i][1], k) + (net.position.z - NET0.z); put(f, t, x, GY, z, Object.assign({ armL: 1.15, armR: 1.15, look: [clamp(-x, -1, 1) * 0.6, -0.7], mouth: 'flat', brow: 0.4, walk: o.walk ? t * 13 + i : 0 }, o.st ? o.st(i) : {})); });
}
function onlookers(t, list, o = {}) { list.forEach(([i, x, z, lk]) => put(crowd[i], t, x, GY, z, Object.assign({ look: lk ?? [clamp(-x, -1, 1) * 0.5, -0.8], mouth: i % 2 ? 'o' : 'flat', brow: 0.5, armL: i === 1 ? 2.2 + 0.2 * Math.sin(t * 6) : 0.25 }, o))); }
const tugY = (t) => 0.045 * Math.sin(t * 5.4) + 0.02 * Math.sin(t * 12.1);
const camF0 = (r, tg = V(0, 2.57, 0), az = 0, pitch = 0.349) => V(tg.x + r * Math.sin(az) * Math.cos(pitch), tg.y + r * Math.sin(pitch), tg.z + r * Math.cos(az) * Math.cos(pitch));
// the tug of war on the sill, seen from the front (k = 0) or in the cross-section (k = 1)
function tugOfWar(t, k, o = {}) {
  const dy = tugY(t), pull = o.pull ?? 1;
  put(her, t, 0, 2.66 + dy, 0.25, { armL: lerp(2.45, 0.5, k), armR: lerp(2.45, 1.95, k), armLen: 1.3, look: [0.3 * Math.sin(t * 2.1), lerp(-0.2, 0.2, Math.sin(t * 3) * 0.5 + 0.5)], mouth: Math.sin(t * 3.3) > 0 ? 'o' : 'worry', brow: 0.8, tilt: 0.03 * Math.sin(t * 5.4) });
  const p0 = vlerp(V(0.71, 3.30, -0.25), V(0.25, 2.55, -1.15), k), p1 = vlerp(V(-0.71, 3.30, -0.25), V(-0.2, 2.55, -1.95), k);
  put(pol[0], t, p0.x, p0.y + dy * 0.6, p0.z, { armL: lerp(-0.15, 1.42, k), armR: 0.3, armLen: lerp(1.2, 1.4, k), look: [lerp(-0.6, -0.9, k), lerp(-0.7, 0, k)], mouth: 'flat', brow: -0.9 });
  put(pol[1], t, p1.x, p1.y + dy * 0.6, p1.z, { armR: lerp(-0.15, 0.3, k), armL: lerp(0.3, 1.3, k), armLen: lerp(1.2, 1.3, k), look: [lerp(0.6, -0.9, k), lerp(-0.7, 0, k)], mouth: 'flat', brow: -0.9 });
  const q0 = vlerp(V(-0.51, 1.42, 0.3), V(0.4, 1.42, 0.64), k), q1 = vlerp(V(0.51, 1.42, 0.3), V(-0.4, 1.42, 0.72), k);
  put(teens[0], t, q0.x, q0.y + dy * pull, q0.z, { armR: 2.9, armL: lerp(0.4, 2.6, k), armLen: 1.75, look: [0.4, 0.9], mouth: 'o', brow: 0.5 });
  put(teens[1], t, q1.x, q1.y + dy * pull, q1.z, { armL: lerp(2.9, 0.4, k), armR: lerp(0.4, 2.9, k), armLen: 1.75, look: [lerp(-0.4, 0.4, k), 0.9], mouth: 'grin', brow: 0.5 });
}

// ---------------------------------------------------------------------  line 1, frame 0: the tug of war on the sill, the sector line at the foot of the wall;
// line 2, no cut: the camera swings round her and the house opens as a cut-away (the reviewer's never-seen shot): her room EAST, the sidewalk WEST
function sOpen(t) {
  begin(t); const O0 = LT(2) - 0.1, O1 = O0 + 1.8, k = ease(seg(t, O0, O1)), push = seg(t, 0, O0);
  const tg = vlerp(V(0, 2.57, 0), V(0, 2.5, 0.45), k), r = lerp(lerp(15.7, 14.9, push), 12, k) - 0.25 * seg(t, O1, C.door);
  aim(cam, camF0(r, tg, lerp(0, 1.47, k), lerp(0.349, 0.05, k)), tg, 0.004 * Math.sin(t * 1.3));
  S.CLIP.constant = lerp(40, 1.25, ease(seg(k, 0.12, 0.8))); card.visible = k > 0.1; room.tone(lerp(0.62, 0.95, k)); R2.G.visible = R1.G.visible = k < 0.5;
  net.position.z = lerp(1.75, 1.5, k); firemen(t, k, { skip: [2, 3] }); tugOfWar(t, k);
  onlookers(t, [[0, -2.9, 2.2], [2, -3.5, 3.4]]);
  put(trav, t, lerp(-2.25, -1.7, k), GY, lerp(3.7, 3.3, k), { look: [0.6, 0.8], mouth: 'o', brow: 0.6 });
  shoot();
  const a = 1 - k;
  if (a > 0.02) {
    label('HER WINDOWSILL IS THE BORDER', W / 2, 330, { size: 50, bg: GOLD, color: INK, fit: true, a });
    pin('EAST BERLIN', V(-2.15, 3.85, 0), -1, t, { size: 46, bg: REDC, a }); pin('WEST BERLIN', V(2.3, GY, 1.25), -1, t, { size: 46, bg: TEALC, a });
    const lp = project(V(2.45, GY, 0.2), cam), l = pop(t, 0.9); if (l > 0) { ring(lp[0], lp[1], 50 * l, t); label('the sector border', lp[0] - 40, lp[1] - 88, { size: 36, scale: l, a, fit: true }); }
    pin('East Berlin police', V(0, 5.3, 0), 2.0, t, { size: 34, a, dy: -6 }); pin('strangers from the West', V(0, 1.55, 0.3), 2.9, t, { size: 34, a, dx: -300, dy: -70 });
    label('dramatized', W - 132, 250, { size: 30, weight: 700, bg: 'rgba(16,22,48,0.7)', a: 0.9 * a });
  }
  if (k > 0.85) {
    const b0 = project(V(0, GY, 0), cam), b1 = project(V(0, 9.5, 0), cam), d = seg(t, O1 - 0.1, O1 + 0.7); dashed(b0[0], b0[1], b1[0], b1[1], d, { color: '#FFFFFF', w: 9 });
    const kE = pop(t, T(2, 'east') - 0.15), kW = pop(t, T(2, 'west') - 0.15);
    if (kE > 0) { label('EAST BERLIN', 845, 330, { size: 46, bg: REDC, scale: kE, fit: true }); label('Soviet sector: her apartment', 845, 406, { size: 28, scale: kE, fit: true }); }
    if (kW > 0) { label('WEST BERLIN', 235, 330, { size: 46, bg: TEALC, scale: kW, fit: true }); label('French sector: the sidewalk', 235, 406, { size: 28, scale: kW, fit: true }); }
    pin('aged 77', V(0, 4.55, 0.25), T(2, 'seventy-seven'), t, { size: 38, bg: GOLD, color: INK, dx: -150, dy: -10 });
    const sp = project(V(0, GY, 1.75), cam), sk = pop(t, T(2, 'sidewalk') - 0.1); if (sk > 0) ring(sp[0] + 60, sp[1] + 150, 60 * sk, t);
  }
}

// ---------------------------------------------------------------------  line 3: six weeks earlier, the street door is nailed shut
function sDoor(t) {
  begin(t, 0); const k = seg(t, C.door, C.brick); aim(cam, V(-1.5, 2.3, lerp(11.9, 11.2, k)), V(-1.5, 1.55, 0));
  const hits = [T(3, 'front') - 0.1, T(3, 'nailed') - 0.05, T(3, 'shut')]; boards.forEach((b, i) => { const s = pop(t, hits[i], 0.16); b.visible = s > 0; b.scale.setScalar(Math.max(0.01, s)); });
  const sw = Math.max(...hits.map(h => 1 - seg(t, h - 0.25, h))) ; const hit = hits.some(h => t > h - 0.22 && t < h + 0.05);
  put(worker, t, -3.42, GY, 0.62, { hammer: true, armR: hit ? 1.25 + 0.9 * Math.abs(Math.sin((t - hits[0]) * 14)) : 1.9, armL: 0.3, look: [0.8, 0.1], mouth: 'flat', brow: -0.4 });
  put(her, t, 0, 0.706, 0.02, { cutY: 400, look: [-0.9, 0.05], mouth: 'worry', brow: 0.8 }, { sh: false, flat: true });
  cat.visible = true; cat.pose(false); cat.position.set(0.47, 1.4 + 0.27, 0.2); cat.scale.set(0.5, 0.5, 1);
  shoot();
  top('six weeks earlier', 330, C.door + 0.15, t, { bg: TEALC }); top('most street doors to the West: nailed shut', 412, T(3, 'nailed') - 0.1, t, { size: 38 });
}

// ---------------------------------------------------------------------  line 4: her ground-floor window is bricked up, she is moved one floor up
function sBrick(t) {
  begin(t, 1); const up = ease(seg(t, T(4, 'she') - 0.3, T(4, 'she') + 0.55));
  aim(cam, V(0.45, lerp(2.2, 3.9, up), lerp(9.4, 9.9, up) - 0.7 * seg(t, T(4, 'she') + 0.5, C.neigh)), V(0.45, lerp(1.72, 3.75, up), 0), 0.004 * Math.sin(t * 1.5));
  const bk = seg(t, C.brick + 0.15, T(4, 'bricked') + 0.45); main.P.g[2].setK(bk); crate.visible = true;
  if (bk <= 0.8) put(her, t, 0, 0.706, 0.02, { cutY: 400, look: [0.7, 0.2], mouth: 'worry', brow: 0.9 }, { sh: false, flat: true });
  else if (bk >= 1) { put(her, t, 0, 2.55, -0.32, { look: [0.1, -0.5], mouth: 'worry', brow: 0.7 }, { sh: false }); cat.visible = true; cat.pose(false); cat.position.set(0.46, 3.1 + 0.27, 0.12); cat.scale.set(0.5, 0.5, 1); }
  put(mason, t, 1.3, 0.52, 0.6, { armL: bk < 1 ? 1.3 + 0.4 * Math.sin(t * 9) : 0.3, armR: 0.3, look: [-0.8, 0.1], mouth: 'flat', brow: -0.3 }, { sh: false });
  shoot();
  top('ground-floor windows: bricked up', 330, T(4, 'ground-floor') + 0.1, t, { size: 40 }); top('late August 1961: moved up one floor', 330, T(4, 'moved') - 0.1, t, { size: 40, bg: TEALC });
}

// ---------------------------------------------------------------------  line 5: neighbours leave through the windows
function sNeigh(t) {
  begin(t, 1); const k = seg(t, C.neigh, C.sunday); aim(cam, V(1.2, 6.0, lerp(21, 19.6, k)), V(1.2, 3.8, 0));
  const td = T(5, 'leaving') + 0.1, f = ein(seg(t, td, td + 0.55)), land = seg(t, td + 0.55, td + 1.2);
  net.position.set(2.4, 0.95 - 0.28 * Math.sin(land * Math.PI) * (1 - land), 1.55); firemen(t, 0, { nx: 0 });
  put(neigh, t, 2.4, lerp(2.7, net.position.y - 0.42, f), lerp(0.3, 1.55, f), { armL: 2.2 - 1.6 * land, armR: 2.2 - 1.6 * land, look: [0, f < 1 ? -0.8 : 0.3], mouth: f < 1 ? 'o' : 'grin', brow: 0.6 }, { sh: false });
  put(her, t, 0, 2.55, -0.32, { look: [0.9, -0.3], mouth: 'o', brow: 0.7 }, { sh: false }); cat.visible = true; cat.pose(false); cat.position.set(-0.46, 3.1 + 0.27, 0.12); cat.scale.set(0.5, 0.5, 1);
  put(crowd[1], t, lerp(-0.6, -2.4, k), GY, 2.4, { walk: t * 9, bag: true, look: [-0.8, 0], mouth: 'flat', brow: 0.3 }); put(trav, t, -1.9, GY, 3.0, { look: [0.8, 0.5], mouth: 'o', brow: 0.6 });
  shoot(); top('neighbours leave through the windows', 330, C.neigh + 0.2, t, { size: 40 });
}

// ---------------------------------------------------------------------  line 6, the time jump: Sunday 24 September, police clear the border houses
function sSunday(t) {
  begin(t, 1); const k = seg(t, C.sunday, C.net); aim(cam, V(0, 6.3, lerp(20.6, 19.2, k)), V(0, 3.9, 0));
  [[-2.4, 1], [2.4, 1], [0, 2], [-2.4, 2], [2.4, 2]].forEach(([x, f], i) => {
    const a = eout(seg(t, C.sunday + 0.35 + i * 0.32, C.sunday + 0.6 + i * 0.32)); if (a <= 0) return; const sy = S.sillY(f), base = lerp(sy - 1.75, sy - 0.69, a);
    put(polW[i], t, x, base, 0.05, { cutY: clamp(640 - (sy - base) / 1.9 * 640, 0, 640), look: [0, -0.6], mouth: 'flat', brow: -0.8 }, { sh: false });
  });
  put(her, t, 0, 2.55, -0.32, { look: [Math.sin(t * 3) * 0.9, 0.2], mouth: 'worry', brow: 0.9 }, { sh: false }); cat.visible = true; cat.pose(false); cat.position.set(0.46, 3.1 + 0.27, 0.12); cat.scale.set(0.5, 0.5, 1);
  onlookers(t, [[0, -2.2, 2.6], [3, 2.6, 2.8], [4, -0.8, 3.3], [5, 1.3, 3.1]], { look: [0, 0.9] }); put(trav, t, -3.0, GY, 3.2, { look: [0.5, 0.9], mouth: 'o', brow: 0.6 });
  shoot(); top('armed men take the windows first', 330, C.sunday + 0.5, t, { size: 40 }); top('about 2,000 residents had to leave', 412, T(6, 'clearing') - 0.1, t, { size: 40, bg: REDC });
}

// ---------------------------------------------------------------------  line 7: firemen from the West bring the net under her window
function sNet(t) {
  begin(t, 1); const k = seg(t, C.net, C.cat); aim(cam, V(2.2, lerp(3.9, 3.7, k), lerp(10.6, 10.0, k)), V(0, 2.55, 0.8));
  const a = eout(seg(t, C.net, T(7, 'hold') + 0.1)); net.position.x = lerp(5.2, 0, a); firemen(t, 0, { walk: a < 1 });
  put(her, t, 0, 2.55, -0.32, { look: [0.1, -0.9], mouth: 'o', brow: 0.6 }, { sh: false }); cat.visible = true; cat.pose(false); cat.position.set(0.46, 3.1 + 0.27, 0.12); cat.scale.set(0.5, 0.5, 1);
  put(pol[0], t, lerp(2.4, 2.4, 0), S.sillY(1) - 0.69, 0.05, { cutY: 407, look: [-0.8, -0.5], mouth: 'flat', brow: -0.8 }, { sh: false });
  onlookers(t, [[0, -2.9, 3.0], [2, -3.4, 2.0]]); put(trav, t, -2.3, GY, 3.6, { look: [0.6, 0.2], mouth: 'o', brow: 0.6 });
  shoot(); top('West Berlin firemen', 330, T(7, 'firemen') + 0.15, t, { bg: TEALC }); top('a rescue net, on the West sidewalk', 412, T(7, 'net') - 0.1, t, { size: 38 });
}

// ---------------------------------------------------------------------  line 8: the cat goes first (the picture to send)
function sCat(t) {
  begin(t, 1); const tc = T(8, 'throws') + 0.12, tau = Math.max(0, t - tc), fy = Math.max(1.0, 3.42 - 0.86 * tau * tau), down = fy <= 1.0, ld = down ? seg(t, tc + 1.68, tc + 2.3) : 0;
  net.position.y = 0.95 - 0.16 * Math.sin(ld * Math.PI) * (1 - ld); firemen(t, 0, { st: () => ({ look: [0, 0.8], mouth: 'o' }) });
  const cp = V(0.42 - 0.12 * tau, down ? net.position.y + 0.22 : fy, 0.2 + Math.min(1.5, 0.93 * tau));
  aim(cam, V(1.9, lerp(3.3, 2.5, seg(tau, 0, 1.7)), 6.3), V(cp.x * 0.5, lerp(3.55, cp.y + 0.25, seg(t, tc - 0.3, tc + 0.4)), cp.z * 0.7 + 0.1));
  put(her, t, 0, 2.55, -0.32, { armL: tau > 0 ? 1.7 : 0.9, armR: tau > 0 ? 1.9 : 1.25, armLen: 1.2, look: [0.1, -0.9], mouth: tau > 0 ? 'o' : 'worry', brow: 0.9 }, { sh: false });
  cat.visible = true; cat.pose(tau > 0 && !down); cat.position.copy(tau > 0 ? cp : V(0.42, 3.42, 0.2)); cat.scale.set(0.66, 0.66, 1); cat.material.rotation = down ? 0 : 0.45 * Math.sin(tau * 4.2);
  const tb = tc + 0.75, tb2 = Math.max(0, t - tb); bundle.visible = t > tb && tb2 < 1.3; bundle.position.set(-0.3 - 0.2 * tb2, Math.max(1.1, 3.6 - 1.5 * tb2 * tb2), 0.3 + 0.9 * tb2);
  shoot(); pin('first: the cat', cp, T(8, 'cat') - 0.05, t, { size: 44, bg: GOLD, color: INK, dx: 250, dy: -40 });
}

// ---------------------------------------------------------------------  line 9: she climbs onto the sill, and freezes
function sSill(t) {
  begin(t, 1); const k = seg(t, C.sill, C.hero), cl = ease(seg(t, C.sill + 0.1, T(9, 'sill') + 0.2)), fz = t > T(9, 'freezes') - 0.1;
  aim(cam, V(2.1, lerp(4.4, 5.5, k), lerp(3.9, 3.5, k)), V(0, lerp(3.6, 3.1, k), 0.3));
  firemen(t, 0, { st: () => ({ look: [0, 0.9] }) });
  put(her, t, 0 + (fz ? 0.012 * Math.sin(t * 43) : 0), lerp(2.55, 2.66, cl) + 0.22 * Math.sin(cl * Math.PI), lerp(-0.32, 0.25, cl), { armL: lerp(0.3, 1.5, cl), armR: lerp(0.3, 1.5, cl), armLen: 1.1, look: [0, fz ? 0 : -0.9], mouth: 'worry', brow: 1, blink: fz ? 1 : 0 }, { sh: false });
  onlookers(t, [[0, -2.6, 3.2], [1, 2.6, 3.1]], { look: [0, 0.9] });
  shoot(); top('too scared to jump', 330, T(9, 'freezes') - 0.1, t, { bg: REDC, size: 46 });
}

// ---------------------------------------------------------------------  lines 10 to 13: HERO IMAGE, THE CROSSING, one continuous move:
// inside the dim room behind the policemen, out through the window over her shoulder, round and down the house front, into the net
const HK = [C.hero, T(10, 'drag'), LT(11) + 0.1, LT(11) + 0.75, T(11, 'pull'), LT(12) + 0.3, T(13, 'falls') - 0.05, LE(13) + 0.25];
const HP = new THREE.CatmullRomCurve3([V(-0.05, 4.2, -4.7), V(0.02, 4.5, -2.4), V(0.32, 4.85, -0.1), V(1.5, 4.95, 1.6), V(2.9, 4.3, 4.3), V(2.3, 3.7, 6.7), V(1.9, 3.6, 7.0), V(1.3, 3.5, 6.4)], false, 'centripetal');
const HLk = new THREE.CatmullRomCurve3([V(0, 3.7, 0.2), V(0, 3.7, 0.2), V(0.1, 3.2, 1.8), V(0, 3.3, 0.4), V(0, 3.2, 0.25), V(0, 2.3, 0.7), V(0, 2.6, 0.5), V(0, 1.1, 1.55)], false, 'centripetal');
function sHero(t) {
  begin(t, 1); let i = 0; while (i < HK.length - 2 && t > HK[i + 1]) i++; const u = (i + seg(t, HK[i], HK[i + 1])) / (HK.length - 1);
  aim(cam, HP.getPoint(u), HLk.getPoint(u), 0.006 * Math.sin(t * 1.7)); cam.fov = 46; cam.updateProjectionMatrix();
  const out = seg(cam.position.z, -0.7, 0.9), tint = lerp(0.1, 1, out); room.tone(lerp(0.09, 0.5, out));
  room.door.rotation.y = -1.9 * eout(seg(t, C.hero + 0.2, C.hero + 0.45));
  const tf = T(13, 'falls') - 0.05, fall = ein(seg(t, tf, tf + 0.5)), ld = seg(t, tf + 0.5, tf + 1.3), grab = seg(t, T(10, 'drag') - 0.35, T(10, 'drag')), tugOn = t > T(11, 'pull') - 0.2 && t < tf;
  net.position.y = 0.95 - 0.3 * Math.sin(ld * Math.PI * 2) * (1 - ld) * (ld > 0 ? 1 : 0);
  const gas = T(12, 'tear') - 0.1, gk = seg(t, gas, gas + 0.45);
  firemen(t, 0, { st: (j) => (fall >= 1 ? { look: [0, -0.3], mouth: 'grin', brow: 0.3 } : t > gas + 0.4 ? { look: [0, 0.8], mouth: 'o', brow: 0.9, blink: j % 2 ? 1 : 0 } : { look: [0, 0.9] }) });
  // the policemen: through the door, to the window, hands on her; later leaning out
  const run = ease(seg(t, C.hero + 0.3, T(10, 'apartment') + 0.25)), lean = ease(seg(t, HK[2] - 0.5, HK[2] + 0.5)), dy = tugOn ? tugY(t) : 0;
  [[0.8, 0.71], [-0.75, -0.71]].forEach(([xi, xo], j) => {
    const a = vlerp(V(j ? -1.25 : 1.5, 2.55, -4.2 - j * 0.5), V(xi, 2.55, -1.0), run), p = vlerp(a, V(xo, 3.30, -0.25), lean), inner = fall > 0 ? 0.5 : lerp(0.5, lerp(1.9, -0.15, lean), grab);
    put(pol[j], t, p.x, p.y + dy * 0.6, p.z, Object.assign({ walk: run < 1 ? t * 15 : 0, armLen: 1.2, look: [j ? 0.6 : -0.6, lean > 0.5 ? -0.8 : 0], mouth: fall >= 1 ? 'o' : 'flat', brow: -0.9 }, j ? { armR: inner, armL: t > gas - 0.3 && t < gas + 0.15 ? 2.6 : 0.3 } : { armL: inner, armR: 0.3 }), { tint, sh: false });
  });
  // the teenagers run to the wall and climb to the ledge
  const tk = ease(seg(t, LT(11) - 0.1, T(11, 'from') + 0.1)), cheer = fall >= 1;
  teens.forEach((c, j) => { const sx = j ? 1 : -1, p = vlerp(V(sx * 2.4, GY, 2.6), V(sx * 0.51, 1.42, 0.3), tk); put(c, t, p.x, p.y + 0.5 * Math.sin(tk * Math.PI) + dy, p.z, { walk: tk < 1 ? t * 15 : 0, armR: !j && tk > 0.9 && !cheer ? 2.9 : cheer ? 2.4 + 0.3 * Math.sin(t * 12) : 0.4, armL: j && tk > 0.9 && !cheer ? 2.9 : cheer ? 2.4 + 0.3 * Math.sin(t * 12 + 1) : 0.4, armLen: tk > 0.9 && !cheer ? 1.75 : 1, look: [-sx * 0.4, cheer ? -0.8 : 0.9], mouth: cheer ? 'grin' : 'o', brow: 0.5 }, { sh: false }); });
  // her: frozen on the sill, grabbed, pulled both ways, then the fall into the net
  const hy = lerp(2.66 + dy, net.position.y - 0.38, fall) , hz = lerp(0.25 - 0.1 * grab * (1 - (tugOn ? 0.5 : 0)), 1.6, fall);
  put(her, t, 0, hy, hz, { armL: fall > 0 ? lerp(2.45, 1.2, ld) : lerp(1.5, 2.45, grab), armR: fall > 0 ? lerp(2.45, 1.2, ld) : lerp(1.5, 2.45, grab), armLen: 1.3, look: [0, fall >= 1 ? 0.2 : -0.3], mouth: fall >= 1 && ld > 0.6 ? 'smile' : grab > 0 ? 'o' : 'worry', brow: fall >= 1 && ld > 0.6 ? 0.2 : 0.9, blink: grab < 0.5 ? 1 : 0, tilt: fall > 0 && fall < 1 ? 0.25 * Math.sin(fall * 3.1) : 0 }, { tint, sh: false });
  // tear gas: a canister from the window, smoke among the firemen
  can.visible = gk > 0 && gk < 1; can.position.set(lerp(-0.6, -0.95, gk), lerp(4.3, 0.35, gk * gk) + 0.9 * Math.sin(gk * Math.PI), lerp(0.2, 1.3, gk)); can.rotation.z = t * 20;
  const sk = seg(t, gas + 0.4, gas + 2.2); if (sk > 0) smoke.forEach((s, j) => { const r = rnd(j * 17 + 3), ph = (sk * (0.6 + r()) + r()) % 1, a = r() * 6.3; s.visible = true; s.position.set(-0.75 + Math.cos(a) * (0.3 + 1.3 * ph) * r(), 0.5 + 2.3 * ph * (0.4 + 0.6 * r()), 1.4 + Math.sin(a) * 0.7 * ph); const sz = (0.9 + 2.2 * ph) * (0.6 + 0.6 * r()); s.scale.set(sz, sz, 1); s.material.opacity = 0.9 * Math.sin(Math.min(1, ph * 1.15) * Math.PI) * (1 - 0.7 * seg(t, tf, tf + 1)); });
  onlookers(t, [[0, -2.75, 3.4], [1, 2.9, 3.6], [2, -3.3, 2.3], [3, 3.5, 2.5]].slice(0, tk > 0.3 ? 4 : 4), cheer ? { mouth: 'grin', armL: 2.4, armR: 2.4 } : {}); put(trav, t, -2.45, GY, 4.4, { look: [0.6, fall >= 1 ? -0.2 : 0.8], mouth: fall >= 1 ? 'grin' : 'o', brow: 0.6 });
  shoot();
  if (out < 1) { const wp = project(V(0, 4.15, 0), cam); const g = ctx.createRadialGradient(wp[0], wp[1], 30, wp[0], wp[1], 620); g.addColorStop(0, `rgba(255,250,235,${0.22 * (1 - out)})`); g.addColorStop(1, 'rgba(255,250,235,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
  top('police break in', 330, C.hero + 0.5, t, { a: 1 - seg(t, HK[2] - 0.4, HK[2]), bg: REDC });
  const o2 = seg(t, HK[4] - 0.3, HK[4]) * (1 - seg(t, gas - 0.2, gas)); if (o2 > 0) { pin('East Berlin police', V(0, 5.05, 0), HK[4] - 0.3, t, { a: o2, bg: REDC, size: 36, dy: -40 }); pin('West Berlin teenagers', V(0, 1.5, 0.3), T(11, 'pull') - 0.1, t, { a: o2, bg: TEALC, size: 36, dy: 70 }); }
  top('tear gas, thrown at the firemen', 330, gas + 0.2, t, { a: 1 - seg(t, tf - 0.3, tf), size: 40 });
  if (fall >= 1) { pin('EAST', V(0, 4.6, 0), tf + 0.6, t, { bg: REDC, size: 44 }); pin('WEST', V(0, 0.95, 1.6), tf + 0.75, t, { bg: TEALC, size: 44, dy: 150 }); top('she lands in West Berlin', 330, tf + 0.9, t, { bg: GOLD, color: INK, size: 46 }); }
}

// ---------------------------------------------------------------------  line 14: the next day, bricklayers start walling up the windows
function sNext(t) {
  begin(t, 1); const k = seg(t, C.next, C.mech); aim(cam, V(0, 5.0, lerp(13.2, 17.5, ease(k))), V(0, 4.0, 0));
  const bk = seg(t, C.next + 0.15, T(14, 'bricklayers') + 0.5); main.P.f1[2].setK(bk);
  if (bk < 1) put(mason, t, 0.1, 2.55, -0.32, { armL: 1.2 + 0.4 * Math.sin(t * 9), armR: 1.2 + 0.4 * Math.sin(t * 9 + 2), look: [0, -0.3], mouth: 'flat', brow: -0.3 }, { sh: false });
  const t1 = T(14, 'start') - 0.1; [[main, 1], [main, 3], [main, 0], [main, 4], [L1, 4], [R1, 0], [L1, 3], [R1, 1]].forEach(([h, b], i) => h.P.f1[b].setK(seg(t, t1 + i * 0.22, t1 + i * 0.22 + 0.7)));
  onlookers(t, [[0, -2.4, 2.8], [3, 2.2, 3.0], [5, 0.6, 3.4]], { look: [0, 0.9], mouth: 'flat' }); put(trav, t, -1.2, GY, 3.3, { look: [0.3, 0.9], mouth: 'flat', brow: 0.7 });
  shoot(); top('the next day', 330, C.next + 0.15, t, { bg: TEALC }); top('by November 1961: the street front is walled up', 412, T(14, 'walling') - 0.1, t, { size: 36 });
}

// ---------------------------------------------------------------------  line 15, the mechanism: the border ran along the house fronts, so the fronts became the Wall
function sMech(t) {
  begin(t, 2); engine.visible = false; const k = seg(t, C.mech, C.end); aim(cam, vlerp(V(15, 13.5, 19), V(13.5, 12, 18), ease(k)), V(-5, 2.4, 0)); cam.fov = 44; cam.updateProjectionMatrix();
  const t0 = T(15, 'when') - 0.1, kd = ease(seg(t, t0, T(15, 'down') + 0.5)); OURS.forEach(h => h.setDown(kd)); room.g.visible = room.sill.visible = kd < 0.01;
  if (kd > 0 && kd < 1) dust.forEach((s, j) => { const r = rnd(j * 31 + 7); s.visible = true; const x = -30 + r() * 44, ph = (kd * (0.8 + r()) + r() * 0.5) % 1; s.position.set(x, 2.6 + (D.HH - 2.6) * (1 - kd) * r() + ph * 1.5, -1 - r() * 6); const sz = 3 + 5 * ph; s.scale.set(sz, sz, 1); s.material.opacity = 0.75 * Math.sin(ph * Math.PI) * Math.sin(kd * Math.PI); });
  put(trav, t, -3.5, GY, 2.2, { look: [-0.2, 0.6], mouth: 'flat', brow: 0.6 });
  shoot();
  const a0 = project(V(9, 0.14, 0.2), cam), a1 = project(V(-30, 0.14, 0.2), cam); dashed(a0[0], a0[1], a1[0], a1[1], seg(t, C.mech + 0.2, C.mech + 1.2), { color: GOLD, w: 10 });
  top('the border ran along the house fronts', 330, C.mech + 0.3, t, { size: 40 });
  pin('EAST BERLIN', V(-7, 6.5 * (1 - kd) + 1.2, -4), C.mech + 0.8, t, { bg: REDC, size: 42 }); pin('WEST BERLIN', V(-3, 0, 8), C.mech + 1.1, t, { bg: TEALC, size: 42 });
  top('the houses: torn down in 1965', 412, T(15, 'came') - 0.1, t, { size: 38, a: 1 - seg(t, T(15, 'as') - 0.3, T(15, 'as')) });
  top('their ground-floor fronts: part of the Wall until 1979', 412, T(15, 'as') - 0.1, t, { size: 36, bg: REDC });
}

// ---------------------------------------------------------------------  line 16, last line: the frame-0 camera on the same window, bricked shut (the loop)
function sEnd(t) {
  begin(t, 2); const k = seg(t, C.end, TM.dur); aim(cam, camF0(lerp(15.1, 14.9, k)), V(0, 2.57, 0), 0.004 * Math.sin(t * 1.3));
  put(trav, t, -1.55, GY, 2.6, { look: [0.5, 0.9], mouth: 'flat', brow: 0.7 });
  shoot(); pin('EAST BERLIN', V(-2.15, 3.85, 0), C.end + 0.2, t, { size: 46, bg: REDC }); pin('WEST BERLIN', V(2.05, GY, 1.9), C.end + 0.35, t, { size: 46, bg: TEALC, dy: 30 });
  postcard(t, T(16, 'was') - 0.3, 'BERNAUER STRASSE', 'Border crossing: one windowsill');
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
  // stamp: a grey house front with one open window, the white dashed sector line at its foot, the teal sidewalk
  g.save(); g.translate(cw / 2 - 118, -ch / 2 + 122); g.rotate(0.07); g.fillStyle = '#FFC83D'; g.fillRect(-66, -80, 132, 160);
  g.strokeStyle = '#1b1b2f'; g.lineWidth = 4; g.strokeRect(-54, -68, 108, 136); g.fillStyle = '#B7AF9C'; g.fillRect(-52, -66, 104, 100); g.fillStyle = '#2A7F88'; g.fillRect(-52, 34, 104, 32);
  g.fillStyle = '#A0604A'; g.fillRect(-40, 2, 26, 24); g.fillRect(14, 2, 26, 24); g.fillRect(-40, -52, 26, 34); g.fillStyle = '#27303E'; g.fillRect(-12, -52, 26, 34); g.fillStyle = '#EDE6D4'; g.fillRect(-16, -18, 34, 5);
  g.strokeStyle = '#FFFFFF'; g.lineWidth = 5; g.setLineDash([9, 7]); g.beginPath(); g.moveTo(-50, 38); g.lineTo(50, 38); g.stroke(); g.setLineDash([]); g.restore();
  g.save(); g.translate(cw / 2 - 240, -ch / 2 + 200); g.rotate(-0.18); g.strokeStyle = 'rgba(40,60,120,0.6)'; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, 58, 0, 7); g.stroke(); g.beginPath(); g.arc(0, 0, 44, 0, 7); g.stroke();
  g.fillStyle = 'rgba(40,60,120,0.78)'; g.font = '900 15px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('BERLIN', 0, -11); g.font = '900 28px Inter'; g.fillText('1961', 0, 15); g.restore();
  g.textAlign = 'left'; g.textBaseline = 'alphabetic'; const x0 = -cw / 2 + 62, maxw = cw - 62 - 300;
  g.fillStyle = '#E8413A'; g.font = 'italic 700 58px "Crimson Text", Georgia, serif'; g.fillText('Greetings from', x0 + 2, -ch / 2 + 118);
  let fs = 104; g.font = `900 ${fs}px Inter`; while (g.measureText(place).width > maxw + 40 && fs > 52) { fs -= 2; g.font = `900 ${fs}px Inter`; }
  g.fillStyle = '#1b1b2f'; g.fillText(place, x0, -ch / 2 + 140 + fs * 0.86);
  let f2 = 60; g.font = `800 ${f2}px Inter`; while (g.measureText(line2).width > cw - 124 && f2 > 38) { f2 -= 2; g.font = `800 ${f2}px Inter`; }
  g.fillText(line2, x0 + 2, -ch / 2 + 330);
  g.fillStyle = '#2A7F88'; g.font = '800 34px Inter'; g.fillText('Berlin, 1961', x0 + 2, -ch / 2 + 386);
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
  let era = t < C.door ? 'Bernauer Strasse, Berlin · 24 Sep 1961' : t < C.brick ? 'Bernauer Strasse · after 13 Aug 1961' : t < C.neigh ? 'Bernauer Strasse · late Aug 1961' : t < C.sunday ? 'Bernauer Strasse · Aug to Sep 1961' : t < C.net ? 'Sunday, 24 Sep 1961' : t < C.next ? 'Bernauer Strasse · 24 Sep 1961' : t < C.mech ? 'Bernauer Strasse · 25 Sep 1961' : 'Bernauer Strasse · autumn 1961';
  if (t >= C.mech && t < C.end) { const y = t < T(15, 'when') ? 1961 : t < T(15, 'stayed') ? 1965 : Math.round(lerp(1965, 1979, seg(t, T(15, 'stayed'), T(15, 'wall') + 0.2))); era = 'Bernauer Strasse · ' + y; }
  const a = 1 - seg(t, T(16, 'was') - 0.35, T(16, 'was') - 0.15); if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; ctx.font = '800 38px Inter'; const w = ctx.measureText(era).width + 122;
  ctx.fillStyle = 'rgba(16,22,48,0.82)'; ctx.beginPath(); ctx.roundRect(48, 128, w, 76, 38); ctx.fill(); ctx.fillStyle = '#E8413A'; ctx.beginPath(); ctx.arc(92, 160, 17, 0, 7); ctx.fill(); ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(92, 177); ctx.lineTo(92, 192); ctx.stroke();
  ctx.fillStyle = '#FFFFFF'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillText(era, 126, 168); ctx.restore();
}
const CUTS = [C.door, C.brick, C.neigh, C.sunday, C.net, C.cat, C.sill, C.hero, C.next, C.mech, C.end];
export function frame(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  if (t < C.door) sOpen(t);
  else if (t < C.brick) sDoor(t);
  else if (t < C.neigh) sBrick(t);
  else if (t < C.sunday) sNeigh(t);
  else if (t < C.net) sSunday(t);
  else if (t < C.cat) sNet(t);
  else if (t < C.sill) sCat(t);
  else if (t < C.hero) sSill(t);
  else if (t < C.next) sHero(t);
  else if (t < C.mech) sNext(t);
  else if (t < C.end) sMech(t);
  else sEnd(t);
  chip(t);
  let fl = 0; for (const c of CUTS) if (t >= c && t < c + 0.1) fl = Math.max(fl, (1 - (t - c) / 0.1) * 0.25);
  finish(t, { flash: fl });
}
window.frame = frame; window.DUR = TM.dur; window.ready = true;
