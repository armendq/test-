// THE LEAGUE: the renderer. It paints a race from its RECORDING and never changes it: every racer, crate and sheep stands where
// the simulation put it in that frame. Poses, faces, the camera, the boards and the cards are drawn on top of the recording.
// The town look comes from the town kit (read only): ../../../talewend/house_pilot/town/kit/town.js and its block cast.
// window.frame(t) paints film time t onto #out. Data: ?data=<film_data.json written by league.js>.
import { THREE, W, H, ctx, R, clamp, lerp, seg, ease, eout, V, rnd, soft, basic, mesh, box, rbox, cyl, grp, canvasTex, camera, aim, project, person, dog, TOWNCAST, T, house, tree, SANS, PI } from '../../../talewend/house_pilot/town/kit/town.js';
import { layout, BIB_COLORS } from './course.js';
import { RACERS } from './racers.js';

const DATA = await (await fetch(new URLSearchParams(location.search).get('data'), { cache: 'no-store' })).json();
const TL = DATA.timeline, REC = DATA.rec, FR = REC.frames, NF = FR.length, Lc = layout(DATA.course), F = Lc.F;
const ST = { READY: 0, RUN: 1, SLIP: 2, GETUP: 3, STUMBLE: 4, WAIT: 5, DONE: 6 };
const INK = '#221A36', WOOD = '#8A5A32', WOODL = '#B07A46', CREAM = '#FFF3D6';
const col = (b) => new THREE.Color(BIB_COLORS[b - 1]).getHex();
const fr = (s) => FR[clamp(Math.round(s * 30), 0, NF - 1)];          // the recorded frame at sim time s
const simT = (t) => t - TL.GO;
// race 2 (CONCEPT.md L2 exception, league.js timeline): frame 0 is the race already running; the loop shows the start. Lamps, fans and the
// other loops run on "street time" = race time + 1.8 s, which equals film time in the lineup opening of races 0 and 1 (their frames do not change).
const OPEN = TL.open === 'running', GO_ST = 1.8, BEEPS_ST = [0.6, 1.2, 1.8], streetT = (sR) => sR + GO_ST;

// ---------------------------------------------------------------- the street
const scene = new THREE.Scene();
scene.background = canvasTex(8, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, T.skyTop); gr.addColorStop(0.62, T.skyLow); gr.addColorStop(1, '#F4FBFF'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const hemi = new THREE.HemisphereLight(0xDDF0FF, 0xE8D6A8, 2.1); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xFFF4DC, 3.1); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
{ const c = sun.shadow.camera; c.left = -14; c.right = 14; c.top = 14; c.bottom = -14; c.near = 1; c.far = 60; } sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.03; sun.shadow.radius = 3; scene.add(sun); scene.add(sun.target);
const setSun = (fx, fz) => { sun.position.set(fx + 7, 16, fz + 9); sun.target.position.set(fx, 0, fz); sun.target.updateMatrixWorld(); };
const Z0 = -26, Z1 = F + 22, ZL = Z1 - Z0, ZM = (Z0 + Z1) / 2;
mesh(new THREE.PlaneGeometry(220, 260), soft(T.grass), { r: [-PI / 2, 0, 0], p: [0, -0.02, ZM], to: scene, cast: false });
const cobble = canvasTex(512, 512, (q, w, h) => { q.fillStyle = '#D9C49A'; q.fillRect(0, 0, w, h); const r = rnd(11); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { q.fillStyle = `rgba(${196 + r() * 34},${166 + r() * 30},${112 + r() * 30},${0.55 + r() * 0.3})`; q.beginPath(); q.roundRect(x * 64 + (y % 2) * 32 + 4, y * 64 + 4, 56, 56, 12); q.fill(); } }, { repeat: [Lc.fenceX * 2 / 1.6, ZL / 1.6] });
mesh(new THREE.PlaneGeometry(Lc.fenceX * 2 + 0.2, ZL), new THREE.MeshStandardMaterial({ map: cobble, roughness: 0.95 }), { r: [-PI / 2, 0, 0], p: [0, 0.003, ZM], to: scene, cast: false });
// pavements and a kerb on both sides, then grass to the houses
for (const s of [-1, 1]) { rbox(1.6, 0.12, ZL, soft(0xE9DFC9), { p: [s * (Lc.fenceX + 1.0), 0.06, ZM], to: scene, rad: 0.03, cast: false }); }
// painted lines: lane dashes, the start line, the finish line (checks)
const paintM = basic(0xFFFFFF), lines = grp({ to: scene });
for (let l = 1; l < Lc.st.lanes; l++) { const x = (Lc.laneX[l - 1] + Lc.laneX[l]) / 2; for (let z = 0.6; z < F - 0.4; z += 2.2) mesh(new THREE.PlaneGeometry(0.06, 1.1), soft(0xFFFFFF, { roughness: 0.9, transparent: true, opacity: 0.55 }), { r: [-PI / 2, 0, 0], p: [x, 0.008, z + 0.55], to: lines, cast: false }); }
mesh(new THREE.PlaneGeometry(Lc.half * 2 + 0.3, 0.16), soft(0xFFFFFF, { roughness: 0.8 }), { r: [-PI / 2, 0, 0], p: [0, 0.009, 0.32], to: lines, cast: false });
{ const tx = canvasTex(512, 64, (q, w, h) => { for (let i = 0; i < 16; i++) for (let j = 0; j < 2; j++) { q.fillStyle = (i + j) % 2 ? '#26203A' : '#FFFFFF'; q.fillRect(i * 32, j * 32, 32, 32); } });
  mesh(new THREE.PlaneGeometry(Lc.half * 2 + 0.3, 0.6), new THREE.MeshStandardMaterial({ map: tx, roughness: 0.85 }), { r: [-PI / 2, 0, 0], p: [0, 0.009, F], to: lines, cast: false }); }
// houses on both sides, facing the street, trees in the gaps
const HX = Lc.fenceX + 4.3; let hi = 0;
for (let z = Z0 + 4; z < Z1 - 2; z += 6.4, hi++) for (const s of [-1, 1]) {
  const k = (hi * 2 + (s > 0 ? 1 : 0)) % T.houses.length, o = { x: s * HX, z, ry: s < 0 ? PI / 2 : -PI / 2, color: T.houses[k], roof: T.roofs[(hi + (s > 0 ? 2 : 0)) % T.roofs.length], w: 4.6, d: 4.2, h: 3.2 + ((hi * 7 + (s > 0 ? 3 : 0)) % 5) * 0.2 };
  if (hi === 4 && s < 0) Object.assign(o, { sign: 'BAKERY', awning: 0xE04A3A, color: 0xFFD98A }); scene.add(house(o));
  scene.add(tree(s * (HX - 0.3), z + 3.2, 0.95, 3 + hi * 2 + (s > 0 ? 1 : 0)));
}
for (const [x, z, s] of [[-30, -60, 16], [8, -70, 22], [34, -58, 15], [-12, F + 60, 18]]) mesh(new THREE.SphereGeometry(s, 10, 6), soft(T.grassD), { p: [x, -s * 0.55, z], s: [1.6, 1, 1], to: scene, cast: false });
for (const [x, y, z, s] of [[-14, 16, -50, 5], [10, 20, -56, 6.5], [24, 13, -46, 4], [-28, 21, -62, 7]]) { const c = grp({ p: [x, y, z], to: scene }), m = basic(0xFFFFFF); rbox(s * 1.6, s * 0.5, s * 0.6, m, { to: c, rad: s * 0.2, cast: false, recv: false }); rbox(s * 0.9, s * 0.6, s * 0.6, m, { p: [s * 0.2, s * 0.3, 0], to: c, rad: s * 0.25, cast: false, recv: false }); }
// low white fences on both sides, with a gate where the sheep come through
const fenceM = soft(0xFFFFFF, { roughness: 0.8 }), sheepOb = Lc.obs.find((o) => o.type === 'sheep');
for (const s of [-1, 1]) for (let z = Z0 + 2; z < Z1 - 2; z += 1.0) {
  if (sheepOb && Math.abs(z - sheepOb.z) < 1.3) continue;
  rbox(0.08, 0.95, 0.08, fenceM, { p: [s * (Lc.fenceX + 0.1), 0.48, z], to: scene, rad: 0.02 });
  rbox(0.05, 0.08, 1.0, fenceM, { p: [s * (Lc.fenceX + 0.1), 0.8, z + 0.5], to: scene, rad: 0.02, cast: false }); rbox(0.05, 0.08, 1.0, fenceM, { p: [s * (Lc.fenceX + 0.1), 0.42, z + 0.5], to: scene, rad: 0.02, cast: false });
}

// ---------------------------------------------------------------- the start arch: six painted number boards, three lamps (CONCEPT.md L2)
const woodM = soft(T.wood, { roughness: 0.9 }), woodD = soft(T.woodD, { roughness: 0.95 });
const numTex = (b, o = {}) => canvasTex(256, 256, (q, w, h) => { q.fillStyle = BIB_COLORS[b - 1]; q.fillRect(0, 0, w, h); q.font = `900 ${o.size ?? 200}px "${SANS}"`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.lineJoin = 'round'; q.strokeStyle = INK; q.lineWidth = 26; q.strokeText(String(b), w / 2, h / 2 + 12); q.fillStyle = '#FFFFFF'; q.fillText(String(b), w / 2, h / 2 + 12); });
const arch = grp({ p: [0, 0, 0], to: scene }), AW = Lc.half + 0.55, AH = 3.15;
for (const s of [-1, 1]) rbox(0.26, AH + 0.2, 0.26, woodM, { p: [s * AW, (AH + 0.2) / 2, 0], to: arch, rad: 0.05 });
rbox(AW * 2 + 0.5, 0.3, 0.3, woodM, { p: [0, AH, 0], to: arch, rad: 0.06 });
const lamps = [-0.55, 0, 0.55].map((x) => { const g = grp({ p: [x, AH + 0.38, 0.02], to: arch }); rbox(0.42, 0.42, 0.26, woodD, { to: g, rad: 0.06 }); const m = new THREE.MeshStandardMaterial({ color: 0x5A5048, emissive: 0x000000, roughness: 0.4 }); cyl(0.15, 0.15, 0.06, m, { r: [PI / 2, 0, 0], p: [0, 0, 0.14], to: g, cast: false }, 24); return m; });
const boardY = 2.32, boards = [];
for (let b = 1; b <= 6; b++) { const x = Lc.laneX[REC.lanes[b - 1] - 1], g = grp({ p: [x, boardY, 0.06], to: arch });
  for (const s of [-1, 1]) box(0.02, AH - boardY - 0.32, 0.02, soft(0x6A6A70, { metalness: 0.5, roughness: 0.4 }), { p: [s * 0.24, (AH - boardY) / 2 + 0.16, 0], to: g, cast: false });
  rbox(0.7, 0.7, 0.07, woodD, { to: g, rad: 0.03 }); mesh(new THREE.PlaneGeometry(0.62, 0.62), new THREE.MeshStandardMaterial({ map: numTex(b), roughness: 0.75 }), { p: [0, 0, 0.04], to: g, cast: false }); boards.push(g); }
// the finish: two posts and a tape that breaks across the winner's chest
const tapeY = 1.18, posts = [-1, 1].map((s) => rbox(0.16, 1.5, 0.16, soft(0xFFFFFF), { p: [s * (Lc.half + 0.35), 0.75, F], to: scene, rad: 0.04 }));
const tapeM = soft(0xE04A3A, { roughness: 0.6, side: THREE.DoubleSide }), tapeL = grp({ p: [-(Lc.half + 0.35), tapeY, F], to: scene }), tapeR = grp({ p: [Lc.half + 0.35, tapeY, F], to: scene });
const TL2 = Lc.half + 0.35; mesh(new THREE.PlaneGeometry(TL2, 0.08), tapeM, { p: [TL2 / 2, 0, 0], to: tapeL, cast: false }); mesh(new THREE.PlaneGeometry(TL2, 0.08), tapeM, { p: [-TL2 / 2, 0, 0], to: tapeR, cast: false });
// Mabel the mayor on a little stand by the finish, with her sash
const mabel = dog(); mabel.at(Lc.fenceX + 0.9, 0.42, F - 0.6, -PI / 2 + 0.5); scene.add(mabel.root); rbox(0.9, 0.42, 0.9, woodM, { p: [Lc.fenceX + 0.9, 0.21, F - 0.6], to: scene, rad: 0.05 });
{ const g = grp(), m = soft(0x2F6FD0, { roughness: 0.6 }), gold = soft(0xF7C948, { roughness: 0.4, metalness: 0.3 }); rbox(0.275, 0.275, 0.09, m, { p: [0, 0, 0.16], to: g, rad: 0.03 }); rbox(0.07, 0.07, 0.03, gold, { p: [0.09, 0.1, 0.2], to: g, rad: 0.012 }); mabel.body.add(g); }
// spectators behind the fences (never racers: the children only watch)
const fans = [['kid', -1, 2.6], ['sister', -1, 3.6], ['gus', 1, 2.4], ['brother', 1, 3.8], ['mom', -1, F - 1.2], ['gus', 1, F + 1.6]].map(([k, s, z], i) => {
  const f = person(TOWNCAST[k]); f.at(s * (Lc.fenceX + 0.75), 0.12, z, s < 0 ? PI / 2 - 0.3 : -PI / 2 + 0.3); scene.add(f.root); return { f, ph: i * 1.7 }; });

// ---------------------------------------------------------------- the obstacles (from the course file; moving ones from the recording)
const plankTex = canvasTex(128, 128, (q, w, h) => { q.fillStyle = '#C98E52'; q.fillRect(0, 0, w, h); q.fillStyle = '#A9703D'; for (let i = 0; i < 4; i++) q.fillRect(0, i * 32 + 28, w, 4); q.strokeStyle = '#7E5129'; q.lineWidth = 10; q.strokeRect(5, 5, w - 10, h - 10); q.beginPath(); q.moveTo(8, 8); q.lineTo(w - 8, h - 8); q.stroke(); });
const crateM = new THREE.MeshStandardMaterial({ map: plankTex, roughness: 0.85 });
const crateMeshes = [], sheepMeshes = [], SPRAY = [], MUD = [];
for (const ob of Lc.obs) {
  if (ob.type === 'wet') {                // dark, glossy wet cobbles, puddles, and a sprinkler on each side spraying across the street
    const wetTex = cobble.clone(); wetTex.needsUpdate = true; wetTex.repeat.set(Lc.fenceX * 2 / 1.6, (ob.z1 - ob.z0) / 1.6);
    mesh(new THREE.PlaneGeometry(Lc.fenceX * 2 + 0.2, ob.z1 - ob.z0), new THREE.MeshStandardMaterial({ map: wetTex, color: 0x7C8EA6, roughness: 0.18, metalness: 0.2 }), { r: [-PI / 2, 0, 0], p: [0, 0.006, ob.z], to: scene, cast: false });
    const r = rnd(5); for (let i = 0; i < 10; i++) mesh(new THREE.CircleGeometry(0.16 + r() * 0.22, 20), soft(0x9FD3F5, { roughness: 0.04, metalness: 0.5, transparent: true, opacity: 0.85 }), { r: [-PI / 2, 0, 0], p: [(r() - 0.5) * Lc.half * 1.9, 0.01, ob.z0 + 0.3 + r() * (ob.z1 - ob.z0 - 0.6)], s: [1.5, 1, 1], to: scene, cast: false });
    const dropM = basic(0x8FD3FF, { transparent: true, opacity: 0.95 }), dropG = new THREE.SphereGeometry(0.05, 6, 4);
    for (const s of [-1, 1]) { const g = grp({ p: [s * (Lc.fenceX + 0.05), 0, ob.z + 0.6], to: scene }); cyl(0.12, 0.16, 0.22, soft(0x3F7F6A, { roughness: 0.5 }), { p: [0, 0.11, 0], to: g }, 14); cyl(0.04, 0.04, 0.2, soft(0xB8BCC4, { metalness: 0.6, roughness: 0.3 }), { p: [0, 0.3, 0], to: g, cast: false }, 8);
      const drops = []; for (let j = 0; j < 90; j++) { const m = mesh(dropG, dropM, { to: scene, cast: false }); m.scale.set(1, 1.8, 1); drops.push({ m, k: j / 90, a: (j % 3 - 1) * 0.12 }); } SPRAY.push({ s, z: ob.z + 0.6, drops }); }
  }
  if (ob.type === 'mud') {                // a puddly mud patch with ragged edges and wet shine; racers in it kick up brown splashes (render only, from the recording)
    const mw = Lc.half * 2 + 0.6, ml = ob.z1 - ob.z0 + 0.5, mudTex = canvasTex(1024, Math.round(1024 * ml / mw), (q, w, h) => { const r = rnd(41); q.clearRect(0, 0, w, h);
      const blob = (x, y, rx, ry, c) => { q.fillStyle = c; q.beginPath(); for (let k = 0; k <= 24; k++) { const a = k / 24 * 2 * PI, j = 0.78 + 0.22 * r(); const px = x + Math.cos(a) * rx * j, py = y + Math.sin(a) * ry * j; k ? q.lineTo(px, py) : q.moveTo(px, py); } q.closePath(); q.fill(); };
      const ex = w * 0.035, ey = h * 0.14; blob(w / 2, h / 2, w / 2 - ex, h / 2 - ey, '#5B3B22');
      for (let i = 0; i < 26; i++) blob(ex + r() * (w - 2 * ex), ey + r() * (h - 2 * ey), 30 + r() * 70, 14 + r() * 30, i % 3 ? '#4A2F1A' : '#6E4A2C');
      for (let i = 0; i < 16; i++) blob(ex * 2 + r() * (w - 4 * ex), ey * 1.6 + r() * (h - 3.2 * ey), 24 + r() * 46, 8 + r() * 16, 'rgba(150,118,84,0.55)');
      for (let i = 0; i < 40; i++) blob(r() * w, ey * 0.5 + r() * (h - ey), 6 + r() * 14, 4 + r() * 8, '#5B3B22'); });
    mesh(new THREE.PlaneGeometry(mw, ml), new THREE.MeshStandardMaterial({ map: mudTex, transparent: true, alphaTest: 0.4, roughness: 0.42, metalness: 0.08 }), { r: [-PI / 2, 0, 0], p: [0, 0.012, ob.z], to: scene, cast: false });
    const dropM = soft(0x4E3220, { roughness: 0.6 }), dropG = new THREE.SphereGeometry(0.045, 6, 4), drops = [];
    for (let b = 0; b < 6; b++) for (let j = 0; j < 9; j++) { const m = mesh(dropG, dropM, { to: scene, cast: false }); m.visible = false; drops.push({ m, b, k: j / 9, a: ((j * 7) % 9) / 8 - 0.5 }); }
    MUD.push({ z0: ob.z0, z1: ob.z1, drops });
  }
  if (ob.type === 'bump') { const hz = ob.p.look === 'hazard', tx = canvasTex(256, 32, (q, w, h) => { for (let i = 0; i < 8; i++) { q.fillStyle = hz ? (i % 2 ? '#22201E' : '#FFC20E') : (i % 2 ? '#FFFFFF' : '#F7C948'); q.fillRect(i * 32, 0, 32, h); } }); tx.wrapS = THREE.RepeatWrapping; tx.repeat.set(hz ? 4 : 3, 1);   // look "hazard" (race 3 on): dark and yellow stripes that read on the cobbles in frame 0; races 0 to 2 keep the old look
    const a = Math.acos((ob.p.r - ob.p.h) / ob.p.r), geo = new THREE.CylinderGeometry(ob.p.r, ob.p.r, Lc.half * 2 + 0.2, 40, 1, true, PI / 2 - a, 2 * a); geo.rotateZ(PI / 2);
    mesh(geo, new THREE.MeshStandardMaterial({ map: tx, roughness: 0.7 }), { p: [0, ob.p.h - ob.p.r, ob.z], to: scene, cast: false }); }
  if (ob.type === 'hedges') for (const b of ob.boxes) { const w = b.x1 - b.x0; rbox(w, 1.15, ob.p.len, soft(T.leaf, { roughness: 0.95 }), { p: [(b.x0 + b.x1) / 2, 0.6, ob.z], to: scene, rad: 0.22 }); const r = rnd(3); for (let i = 0; i < w * 3; i++) rbox(0.3, 0.26, 0.3, soft(i % 2 ? T.leafL : T.leaf), { p: [b.x0 + 0.15 + r() * (w - 0.3), 1.12 + r() * 0.08, ob.z + (r() - 0.5) * (ob.p.len - 0.3)], r: [r(), r(), r()], to: scene, rad: 0.06, cast: false }); }
  if (ob.type === 'crates') for (const c of ob.crates) { const m = rbox(c.s, c.s, c.s, crateM, { to: scene, rad: 0.03 }); crateMeshes.push(m); }
  if (ob.type === 'sheep') for (let k = 0; k < ob.flock.length; k++) {
    const g = grp({ to: scene }), wool = soft(0xF6F2EA, { roughness: 1 }), dk = soft(0x3A3236, { roughness: 0.8 });
    rbox(0.78, 0.5, 0.5, wool, { p: [0, 0.6, 0], to: g, rad: 0.16 }); for (let i = 0; i < 5; i++) rbox(0.26, 0.2, 0.26, wool, { p: [-0.28 + i * 0.14, 0.86, (i % 2 ? 0.1 : -0.1)], to: g, rad: 0.08, cast: false });
    const head = grp({ p: [0.46, 0.72, 0], to: g }); rbox(0.24, 0.26, 0.22, dk, { to: head, rad: 0.06 }); rbox(0.16, 0.12, 0.1, wool, { p: [0.02, 0.16, 0], to: head, rad: 0.04, cast: false });
    for (const s of [-1, 1]) { rbox(0.05, 0.11, 0.14, dk, { p: [-0.02, 0.06, s * 0.15], r: [s * 0.5, 0, 0], to: head, rad: 0.02, cast: false }); rbox(0.035, 0.05, 0.01, basic(0xFFFFFF), { p: [0.1, 0.03, s * 0.112], to: head, cast: false }); rbox(0.02, 0.03, 0.012, basic(0x111111), { p: [0.11, 0.03, s * 0.118], to: head, cast: false }); }
    const legs = [[0.25, 0.15], [0.25, -0.15], [-0.25, 0.15], [-0.25, -0.15]].map(([x, z]) => { const l = grp({ p: [x, 0.38, z], to: g }); rbox(0.09, 0.38, 0.09, dk, { p: [0, -0.19, 0], to: l, rad: 0.02 }); return l; });
    sheepMeshes.push({ g, legs, dir: ob.flock[k].dir });
  }
}
// the sign at the obstacle of the day: the commenter's handle, or Mabel's paw (L9)
{ const ob = Lc.obs.find((o) => o.slot === 1), src = DATA.credit;
  if (ob) { const tx = canvasTex(512, 256, (q, w, h) => { q.fillStyle = CREAM; q.fillRect(0, 0, w, h); q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillStyle = INK;
      if (src.kind === 'comment') { let s = 96; q.font = `800 ${s}px "${SANS}"`; while (q.measureText(src.sign).width > w - 40 && s > 40) { s -= 4; q.font = `800 ${s}px "${SANS}"`; } q.fillText(src.sign, w / 2, h / 2 + 4); }
      else { q.fillStyle = '#7A5238'; const pad = (x, y, r) => { q.beginPath(); q.ellipse(x, y, r, r * 1.15, 0, 0, 7); q.fill(); }; pad(w / 2, h / 2 + 30, 62); pad(w / 2 - 78, h / 2 - 44, 26); pad(w / 2 - 28, h / 2 - 80, 28); pad(w / 2 + 28, h / 2 - 80, 28); pad(w / 2 + 78, h / 2 - 44, 26); } });
    const paint = canvasTex(1024, 256, (q, w, h) => { q.clearRect(0, 0, w, h); q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillStyle = '#FFFFFF';
      if (src.kind === 'comment') { let s = 200; q.font = `900 ${s}px "${SANS}"`; while (q.measureText(src.sign).width > w - 40 && s > 60) { s -= 6; q.font = `900 ${s}px "${SANS}"`; } q.fillText(src.sign, w / 2, h / 2 + 8); }
      else { const pad = (x, y, r) => { q.beginPath(); q.ellipse(x, y, r, r * 1.1, 0, 0, 7); q.fill(); }; pad(w / 2, h / 2 + 40, 70); pad(w / 2 - 92, h / 2 - 40, 30); pad(w / 2 - 34, h / 2 - 82, 32); pad(w / 2 + 34, h / 2 - 82, 32); pad(w / 2 + 92, h / 2 - 40, 30); } });
    const pz = Math.max(1.2, (ob.z0 ?? ob.z - 1) - 0.95); mesh(new THREE.PlaneGeometry(3.6, 0.9), new THREE.MeshStandardMaterial({ map: paint, transparent: true, opacity: 0.92, roughness: 0.9, depthWrite: false }), { r: [-PI / 2, 0, 0], p: [0, 0.012, pz], to: scene, cast: false });
    const g = grp({ p: [Lc.fenceX - 0.35, 0, ob.z0 !== undefined ? ob.z0 - 0.4 : ob.z - 1], r: [0, -0.35, 0], to: scene }); rbox(0.1, 1.3, 0.1, woodM, { p: [0, 0.65, 0], to: g, rad: 0.02 });
    const b = grp({ p: [0, 1.35, 0.06], to: g }); rbox(0.98, 0.52, 0.06, woodD, { to: b, rad: 0.02 }); mesh(new THREE.PlaneGeometry(0.92, 0.46), new THREE.MeshStandardMaterial({ map: tx, roughness: 0.8 }), { p: [0, 0, 0.035], to: b, cast: false }); } }

// ---------------------------------------------------------------- the six racers: the block cast with shirts in the bib colours, a bib on chest and back,
// each with its own look and running style (L6). The style is drawn here only: it never touches the physics.
const bibTex = (b) => canvasTex(256, 256, (q, w, h) => { q.fillStyle = '#FFFFFF'; q.beginPath(); q.roundRect(8, 8, w - 16, h - 16, 26); q.fill(); q.strokeStyle = BIB_COLORS[b - 1]; q.lineWidth = 12; q.stroke(); q.fillStyle = INK; q.font = `900 200px "${SANS}"`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(String(b), w / 2, h / 2 + 12); });
const racers = RACERS.map((R0, i) => {
  const b = i + 1, d = Object.assign({}, TOWNCAST[R0.k], { top: col(b), open: undefined, hood: false, phones: undefined, buttons: undefined }), f = person(d);
  const sw = d.sw ?? d.h * 0.125, TW = sw * 1.7, TD = sw * 2 * 0.72 * 0.86, bt = bibTex(b), bm = new THREE.MeshStandardMaterial({ map: bt, roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -2 });
  for (const s of [1, -1]) mesh(new THREE.PlaneGeometry(TW * 0.66, Math.min(f.torsoLen * 0.56, TW * 0.66)), bm, { p: [0, f.torsoLen * 0.52, s * (TD / 2 + 0.006)], r: [0, s > 0 ? 0 : PI, 0], to: f.body, cast: false });
  const hs = f.headSize;
  if (R0.cap) { const g = grp(), m = soft(0x2A2A34, { roughness: 0.7 }); rbox(hs.w * 1.06, hs.h * 0.3, hs.d * 1.06, m, { p: [0, hs.y + hs.h * 0.6, 0], to: g, rad: hs.h * 0.06 }); rbox(hs.w * 0.9, hs.h * 0.06, hs.d * 0.5, m, { p: [0, hs.y + hs.h * 0.46, hs.d * 0.68], to: g, rad: hs.h * 0.02 }); f.head.add(g); }
  if (R0.baker) { const g = grp(), m = soft(0xFFFFFF, { roughness: 0.8 }); rbox(hs.w * 1.04, hs.h * 0.22, hs.d * 1.04, m, { p: [0, hs.y + hs.h * 0.56, 0], to: g, rad: hs.h * 0.05 }); rbox(hs.w * 1.2, hs.h * 0.5, hs.d * 1.16, m, { p: [0, hs.y + hs.h * 0.9, -hs.d * 0.02], to: g, rad: hs.h * 0.12 }); f.head.add(g); }
  scene.add(f.root); return { f, b, st: R0.style, d };
});
// headings, smoothed along the recording (render only)
const HEAD = racers.map((_, i) => { let a = 0; return FR.map((fr0) => { const v = fr0.r[i]; const sp = Math.hypot(v[3], v[4]); if (sp > 0.6 && v[5] !== ST.SLIP) { const want = Math.atan2(v[3], v[4]); let dlt = want - a; while (dlt > PI) dlt -= 2 * PI; while (dlt < -PI) dlt += 2 * PI; a += dlt * 0.35; } return a; }); });

// poses. ph: the stride phase from the recorded distance; s: the speed factor 0..1.
function poseRace(R0, v, t, i, winner) {
  const f = R0.f, S = R0.st, st = v[5], stT = v[6], sp = Math.hypot(v[3], v[4]), k = clamp(sp / 5.2), ph = (v[7] / S.stride) * 2 * PI;
  const face = { brow: -0.1, browIn: 0.35, smile: 0.05, lid: 0.15, look: [0, 0.05] };
  const run = (amp) => ({ legL: { f: Math.sin(ph) * amp * 0.9, k: 0.2 + Math.max(0, -Math.cos(ph)) * amp * 1.5 }, legR: { f: -Math.sin(ph) * amp * 0.9, k: 0.2 + Math.max(0, Math.cos(ph)) * amp * 1.5 },
    armL: { f: -Math.sin(ph) * amp * S.arm, o: S.wide, e: S.elbow }, armR: { f: Math.sin(ph) * amp * S.arm, o: S.wide, e: S.elbow },
    lean: S.lean * (0.4 + k), drop: -Math.abs(Math.cos(ph)) * S.bounce * (0.3 + k) - 0.02 * k, twist: Math.sin(ph) * 0.07 * k });
  let p;
  if (st === ST.READY) { p = { legL: { f: 0.45, k: 0.55 }, legR: { f: -0.35, k: 0.35 }, armL: { f: -0.5, o: 0.12, e: 1.3 }, armR: { f: 0.55, o: 0.12, e: 1.3 }, lean: 0.3, drop: -0.07, head: [0, -0.25] }; Object.assign(face, { browIn: 0.5, look: [0, 0.2] }); }
  else if (st === ST.RUN) { p = run(0.35 + 0.55 * k); }
  else if (st === ST.WAIT) { const ww = Math.sin(t * 9 + i); p = { legL: { f: 0.1 + 0.1 * ww, k: 0.2 + 0.15 * Math.max(0, ww) }, legR: { f: 0.1 - 0.1 * ww, k: 0.2 + 0.15 * Math.max(0, -ww) }, armL: { f: 0.2, o: 0.5, e: 1.6 }, armR: { f: 0.2, o: 0.5, e: 1.6 }, lean: 0.05, drop: -0.03 * Math.abs(ww), head: [-0.5, 0] }; Object.assign(face, { browIn: 0.8, smile: -0.3, look: [-0.8, 0] }); }
  else if (st === ST.STUMBLE) { const q = seg(stT, 0, 0.55), w = Math.sin(stT * 22); p = { legL: { f: 0.5 * Math.sin(stT * 14), k: 0.5 }, legR: { f: -0.5 * Math.sin(stT * 14), k: 0.4 }, armL: { f: 2.0 + 0.9 * w, o: 0.6, e: 0.3 }, armR: { f: 2.0 - 0.9 * w, o: 0.6, e: 0.3 }, lean: 0.45 * Math.sin(PI * q), drop: -0.05 }; Object.assign(face, { wide: 1, gape: 0.6, round: 1, brow: 0.6, browIn: 0 }); }
  else if (st === ST.SLIP) { const up = ease(seg(stT, 0, 0.2)), down = ease(seg(stT, 0.1, 0.32)), legL0 = f.legLen; p = { legL: { f: 1.45 * up, k: 0.15 }, legR: { f: 1.6 * up, k: 0.1 }, armL: { f: 2.6 * up, o: 0.7, e: 0.2 }, armR: { f: 2.4 * up, o: 0.8, e: 0.2 }, lean: -0.55 * up + 0.25 * ease(seg(stT, 0.45, 0.9)), drop: -legL0 * 0.86 * down }; Object.assign(face, { wide: 1, gape: 0.7, round: 1, brow: 0.8, browIn: 0 }); }
  else if (st === ST.GETUP) { const u = ease(seg(stT, 0, 0.6)); p = { legL: { f: 1.45 * (1 - u) + 0.3 * Math.sin(PI * u), k: 1.4 * Math.sin(PI * u) }, legR: { f: 1.6 * (1 - u), k: 1.1 * Math.sin(PI * u) }, armL: { f: 0.6 * (1 - u), o: 0.3, e: 0.6 }, armR: { f: 0.6, o: 0.3, e: 0.6 }, lean: -0.3 * (1 - u) + 0.45 * Math.sin(PI * u), drop: -f.legLen * 0.86 * (1 - u) }; Object.assign(face, { smile: 0.4, browIn: -0.4, brow: 0.3, lid: 0.3 }); }
  else if (st === ST.DONE) {
    if (winner) { const u = ease(seg(stT, 0, 0.35)), w = Math.sin(t * 8); p = Object.assign(run(0.3 * (1 - u) + 0.15 * k), { armL: { f: 2.9 * u, o: 0.35 + 0.1 * w, e: 0.2 }, armR: { f: 2.9 * u, o: 0.35 - 0.1 * w, e: 0.2 }, lean: -0.08 * u }); Object.assign(face, { joy: 1, smile: 1, gape: 0.6 }); }
    else { const u = ease(seg(stT, 0.6, 1.4)); p = Object.assign(run(0.4 * (1 - u) + 0.3 * k * (1 - u)), {}); if (u > 0) { p.lean = lerp(p.lean ?? 0, 0.55, u); p.armL = { f: lerp(0, 0.9, u), o: 0.15, e: 0.5 }; p.armR = { f: lerp(0, 0.9, u), o: 0.15, e: 0.5 }; p.legL = { f: 0.25 * u, k: 0.35 * u }; p.legR = { f: 0.25 * u, k: 0.35 * u }; } Object.assign(face, { smile: 0.2, gape: 0.3 * u, lid: 0.35 }); }
  }
  f.pose(Object.assign(p, face));
  // the slip spins the racer once round as they slide (drawn only; the slide itself is the recording)
  let spin = 0; if (st === ST.SLIP) spin = (i % 2 ? 1 : -1) * 2 * PI * ease(seg(stT, 0.2, 1.0));
  return spin;
}
function placeRacers(s, t) {
  const fr0 = fr(s), ix = clamp(Math.round(s * 30), 0, NF - 1), win = DATA.result.order[0].bib;
  racers.forEach((R0, i) => { const v = fr0.r[i]; const spin = poseRace(R0, v, t, i, R0.b === win); R0.f.at(v[0], v[1] - 0.825, v[2], HEAD[i][ix] + spin); });
  fr0.c.forEach((c, i) => { const m = crateMeshes[i]; m.position.set(c[0], c[1], c[2]); m.quaternion.set(c[3], c[4], c[5], c[6]); });
  fr0.s.forEach((p, i) => { const S = sheepMeshes[i]; S.g.position.set(p[0], 0, p[1]); S.g.rotation.y = S.dir > 0 ? 0 : PI; const ph = p[0] * 7; S.legs.forEach((l, j) => (l.rotation.z = Math.sin(ph + (j === 0 || j === 3 ? 0 : PI)) * 0.4)); });
  // mud splashes: drops arc up behind the feet of every racer that is in the mud in this recorded frame (picture only)
  for (const M of MUD) for (const d of M.drops) { const v = fr0.r[d.b], inMud = v[2] > M.z0 - 0.1 && v[2] < M.z1 + 0.2 && Math.hypot(v[3], v[4]) > 0.4;
    d.m.visible = inMud; if (!inMud) continue; const u = (d.k + s * 2.6) % 1; d.m.position.set(v[0] + d.a * 0.5 * u, 0.05 + 0.75 * u * (1 - u) * 2, v[2] - 0.15 - 0.55 * u); }
  // the tape breaks at the winner's crossing
  const tw = DATA.result.order[0].finish, ts = s - tw;
  if (ts < 0) { tapeL.rotation.set(0, 0, 0); tapeR.rotation.set(0, 0, 0); tapeL.scale.x = tapeR.scale.x = 1; }
  else { const u = eout(seg(ts, 0, 0.5)); tapeL.rotation.set(0.3 * u, -1.0 * u, -1.1 * u); tapeR.rotation.set(0.3 * u, 1.0 * u, 1.1 * u); }
  fans.forEach((F0, i) => { const w = Math.sin(t * 6 + F0.ph), up = t > GO_ST ? 1 : 0.4; F0.f.pose({ armL: { f: 2.6 * up + 0.3 * w, o: 0.3, e: 0.3 }, armR: { f: 2.6 * up - 0.3 * w, o: 0.3, e: 0.3 }, drop: -0.02 * Math.abs(w), joy: up > 0.5 ? 1 : 0, smile: 0.9, gape: up > 0.5 ? 0.5 : 0 }); });
  for (const sp of SPRAY) for (const d of sp.drops) { const u = (d.k + t * 0.9) % 1, reach = Lc.fenceX * 1.1; d.m.position.set(-sp.s * reach * u + sp.s * Lc.fenceX, 0.3 + 3.6 * u * (1 - u), sp.z + d.a * u * 1.2); }
  mabel.pose({ sit: 1, tail: 0.6, wag: Math.sin(t * 9) * 0.6, head: [0.4, 0.1], tongue: s > tw ? 1 : 0, earUp: 0.2 });
}

// ---------------------------------------------------------------- the camera, precomputed over the whole recording (smooth, no whip pans: Y17 lesson)
const cam = camera(55), VFH = Math.tan((55 / 2) * PI / 180), HFH = VFH * (W / H);
const CAM0 = { p: V(0, 5.0, 10.9), l: V(0, 1.05, 1.4) }, CAM0b = { p: V(0, 4.85, 10.45), l: V(0, 1.05, 1.5) };
// FROM RACE 2 (FIT): the camera follows the leader by offsets smoothed RELATIVE to the leader (no lag behind a running pack), and its distance
// is the smallest that keeps every racer of the shot, body width and feet to head, inside the frame (race 1 left its leader half out at the edge).
// Races 0 and 1 keep the first camera (their frames do not change). Picture only: the recording is never touched.
const FIT = DATA.race >= 2, PC = camera(55);
function fitOz(list, lead, o, oz0, m = 0.8) { let oz = oz0;
  for (let it = 0; it < 80; it++) { aim(PC, V(o.ox, o.oy, lead + oz), V(o.lx, o.ly, lead + o.lz)); let ok = true;
    for (const v of list) { for (const dx of [-0.4, 0.4]) for (const yy of [0.05, 1.9]) { const q = V(v[0] + dx, yy, v[2]).project(PC); if (Math.abs(q.x) > m || q.y < -0.96 || q.z > 1) ok = false; } if (!ok) break; }
    if (ok) return oz; oz += 0.2; } return oz; }
function fitPath(i0, pick, look, cap) { const out = []; let c = null;
  for (let i = i0; i < NF; i++) { const s = i / 30, rr = FR[i].r, lead = Math.max(...rr.map((v) => v[2])), list = pick(rr, lead), t = look(rr, lead, list);
    t.oz = fitOz(list, lead, t, t.min);
    if (!c) c = i0 === 0 ? { ox: CAM0b.p.x, oy: CAM0b.p.y, oz: CAM0b.p.z - lead, lx: CAM0b.l.x, ly: CAM0b.l.y, lz: CAM0b.l.z - lead } : Object.assign({}, t);
    const k = i0 === 0 && s < 0.6 ? 0.03 : 0.07; for (const key of ['ox', 'oy', 'lx', 'ly', 'lz']) c[key] += (t[key] - c[key]) * k;
    c.oz += (t.oz - c.oz) * (t.oz > c.oz ? Math.max(k, 0.3) : k * 0.6);            // pull back at once when the pack spreads, come in slowly
    c.oz = Math.max(c.oz, fitOz(list, lead, c, c.oz));                               // and never leave a racer of the shot outside the frame
    out[i] = { p: V(c.ox, c.oy, Math.min(lead + c.oz, cap)), l: V(c.lx, c.ly, lead + c.lz) }; }
  return out; }
const TRACK_FIT = FIT ? fitPath(0, (rr, lead) => rr.filter((v) => v[2] > lead - 14), (rr, lead, keep) => { const xs = keep.map((v) => v[0]), cx = (Math.max(...xs) + Math.min(...xs)) / 2, tail = Math.min(...keep.map((v) => v[2]));
  return { ox: cx * 0.3, oy: Math.min(7.0, 4.4 + 0.2 * (lead - tail)), lx: cx * 0.5, ly: 0.9, lz: (tail - lead) / 2 + 0.6, min: 4.0 }; }, F + 12) : null;
const CLOSE_FIT = FIT ? fitPath(Math.max(0, Math.round((TL.close - TL.GO) * 30)), (rr) => { const ord = rr.map((v, j) => [v[2], j]).sort((a, b) => b[0] - a[0]); return [rr[ord[0][1]], rr[ord[1][1]]]; },
  (rr, lead, two) => { const mx = (two[0][0] + two[1][0]) / 2, gap = Math.abs(two[0][2] - two[1][2]); return { ox: mx * 0.5, oy: 2.3, lx: mx * 0.7, ly: 1.15, lz: Math.min(two[0][2], two[1][2]) - lead + 0.5 * Math.min(gap, 3), min: 4.6 }; }, F + 12) : null;
const TRACK_OLD = (() => { const out = []; let p = CAM0b.p.clone(), l = CAM0b.l.clone(); const lead0 = DATA.result.order[0].finish;
  for (let i = 0; i < NF; i++) { const s = i / 30, rr = FR[i].r, zs = rr.map((v) => v[2]), lead = Math.max(...zs), keep = rr.filter((v) => v[2] > lead - 14);
    const tail = Math.min(...keep.map((v) => v[2])), xs = keep.map((v) => v[0]), xspan = Math.max(...xs) - Math.min(...xs), cx = (Math.max(...xs) + Math.min(...xs)) / 2, spread = lead - tail;
    const h = 4.4 + 0.2 * spread, need = (xspan + 1.7) / (2 * HFH), horiz = Math.sqrt(Math.max(9, need * need - (h - 1) * (h - 1)));
    let wp = V(cx * 0.35, h, Math.min(lead + horiz, F + 7.5)), wl = V(cx * 0.6, 0.9, (lead + tail) / 2 + 0.6);
    const k = s < 0.6 ? 0.03 : 0.06; p.lerp(wp, k); l.lerp(wl, k * 1.3); out.push({ p: p.clone(), l: l.clone() }); }
  return out; })();
// race 2 on: the opening keeps the first camera (frame 0 framing), then blends into the leader-fit path by race time 2.6 s
const TRACK = FIT ? TRACK_OLD.map((o, i) => { const w = ease(seg(i / 30, 1.3, 2.6)); return { p: o.p.clone().lerp(TRACK_FIT[i].p, w), l: o.l.clone().lerp(TRACK_FIT[i].l, w) }; }) : TRACK_OLD;
// the close shot of the last 3 s: the leader and the nearest challenger, then the tape from beyond the line
const CLOSE = FIT ? CLOSE_FIT : (() => { const out = []; let p = null, l = null; const i0 = Math.max(0, Math.round((TL.close - TL.GO) * 30)), win = DATA.result.order[0].bib - 1;
  for (let i = i0; i < NF; i++) { const rr = FR[i].r, ord = rr.map((v, j) => [v[2], j]).sort((a, b) => b[0] - a[0]), a = rr[ord[0][1]], b = rr[ord[1][1]];
    const w = rr[win], mx = (a[0] + b[0]) / 2, mz = Math.max(a[2], b[2]), xspan = Math.abs(a[0] - b[0]), gap = Math.abs(a[2] - b[2]), need = (xspan + 1.5) / (2 * HFH);
    const wp = V(mx * 0.5, 2.3, Math.min(mz + Math.max(4.6, need) + 0.5 * Math.min(gap, 5), F + 6.2)), wl = V(mx * 0.8, 1.15, Math.min(a[2], b[2]) + 0.5 * Math.min(gap, 3));
    if (!p) { p = wp.clone(); l = wl.clone(); } p.lerp(wp, 0.12); l.lerp(wl, 0.15); out[i] = { p: p.clone(), l: l.clone() }; } return out; })();
function camAt(s) { const i = clamp(Math.round(s * 30), 0, NF - 1);           // s: race time (negative before GO)
  if (s < 0) { if (OPEN) return { p: CAM0b.p.clone(), l: CAM0b.l.clone() }; const u = ease(seg(s + GO_ST, 0, GO_ST)); return { p: CAM0.p.clone().lerp(CAM0b.p, u), l: CAM0.l.clone().lerp(CAM0b.l, u) }; }
  if (s + TL.GO >= TL.close && CLOSE[i]) return CLOSE[i]; return TRACK[i]; }
function raceCam(t) { return camAt(simT(t)); }

// ---------------------------------------------------------------- the live order (a wooden town scoreboard, L7)
const placeAt = (s) => { const fr0 = fr(s), res = DATA.result.order; return fr0.r.map((v, i) => ({ b: i + 1, z: v[2], fin: res.find((o) => o.bib === i + 1).finish })).sort((a, b) => {
  const fa = a.fin !== null && a.fin <= s, fb = b.fin !== null && b.fin <= s; return fa && fb ? a.fin - b.fin : fa ? -1 : fb ? 1 : b.z - a.z; }).map((o) => o.b); };
const SLOTX = (k) => W / 2 + (k - 2.5) * 132;
// the shown order changes only when a racer leads the one ahead by 0.35 m or has crossed the tape first (no flicker in a neck-and-neck run)
const ORDER = (() => { const xs = [1, 2, 3, 4, 5, 6].map((b) => SLOTX(b - 1)), out = [], res = DATA.result.order, fin = (b) => res.find((o) => o.bib === b).finish; let o = [1, 2, 3, 4, 5, 6];
  for (let i = 0; i < NF; i++) { const s = i / 30, rr = FR[i].r, done = (b) => fin(b) !== null && fin(b) <= s;
    for (let pass = 0; pass < 6; pass++) for (let k = 0; k < 5; k++) { const a = o[k], b = o[k + 1], za = rr[a - 1][2], zb = rr[b - 1][2];
      const swap = done(b) ? (!done(a) || fin(b) < fin(a)) : (!done(a) && zb > za + 0.6); if (swap) { o[k] = b; o[k + 1] = a; } }
    const ys = o.map(() => 0); o.forEach((b, k) => { xs[b - 1] = lerp(xs[b - 1], SLOTX(k), 0.3); ys[b - 1] = clamp((SLOTX(k) - xs[b - 1]) * 0.5, -30, 30); }); out.push({ xs: xs.slice(), ys, o: o.slice() }); } return out; })();
function peg(x, y, r, b, o = {}) { ctx.save(); ctx.translate(x, y); ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fillStyle = BIB_COLORS[b - 1]; ctx.fill(); ctx.lineWidth = r * 0.16; ctx.strokeStyle = o.ring ?? '#FFF3D6'; ctx.stroke();
  ctx.font = `900 ${Math.round(r * 1.25)}px "${SANS}"`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = r * 0.26; ctx.strokeStyle = INK; ctx.strokeText(String(b), 0, r * 0.07); ctx.fillStyle = '#FFFFFF'; ctx.fillText(String(b), 0, r * 0.07); ctx.restore(); }
function woodPanel(x, y, w, h, r = 26) { ctx.save(); ctx.shadowColor = 'rgba(30,20,40,0.35)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6; ctx.fillStyle = WOOD; ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill(); ctx.restore();
  ctx.save(); ctx.beginPath(); ctx.roundRect(x + 8, y + 8, w - 16, h - 16, r - 6); ctx.clip(); ctx.fillStyle = WOODL; ctx.fillRect(x, y, w, h); ctx.strokeStyle = 'rgba(122,78,40,0.45)'; ctx.lineWidth = 3; for (let yy = y + 30; yy < y + h; yy += 34) { ctx.beginPath(); ctx.moveTo(x, yy); ctx.lineTo(x + w, yy); ctx.stroke(); } ctx.restore();
  ctx.save(); ctx.fillStyle = '#6B4424'; for (const [px, py] of [[x + 20, y + 20], [x + w - 20, y + 20], [x + 20, y + h - 20], [x + w - 20, y + h - 20]]) { ctx.beginPath(); ctx.arc(px, py, 6, 0, 7); ctx.fill(); } ctx.restore(); }
function orderBoard(s, a = 1) { if (a <= 0.01) return; const i = clamp(Math.round(s * 30), 0, NF - 1), O = ORDER[i]; ctx.save(); ctx.globalAlpha = a; woodPanel(W / 2 - 420, 150, 840, 130, 30);
  const byY = [1, 2, 3, 4, 5, 6].sort((a, b) => Math.abs(O.ys[a - 1]) - Math.abs(O.ys[b - 1])); for (const b of byY) { const lead = O.o[0] === b; peg(O.xs[b - 1], 215 + O.ys[b - 1], lead ? 50 : 44, b, { ring: lead ? '#FFD84A' : CREAM }); } ctx.restore(); }
function word(text, y, size, o = {}) { ctx.save(); ctx.globalAlpha = o.a ?? 1; ctx.translate(W / 2, y); const k = o.k ?? 1; ctx.scale(k, k); ctx.font = `900 ${size}px "${SANS}"`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = size * 0.2; ctx.strokeStyle = INK; ctx.strokeText(text, 0, 0); ctx.fillStyle = o.fill ?? '#FFFFFF'; ctx.fillText(text, 0, 0); ctx.restore(); }
const vg = (() => { const c = document.createElement('canvas'); c.width = W / 4; c.height = H / 4; const g = c.getContext('2d'), gr = g.createRadialGradient(c.width / 2, c.height * 0.48, c.height * 0.3, c.width / 2, c.height * 0.5, c.height * 0.8); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(30,20,60,0.2)'); g.fillStyle = gr; g.fillRect(0, 0, c.width, c.height); return c; })();

// ---------------------------------------------------------------- the race and the lineup
function paintStreet(t, s, camPose, o = {}) {
  placeRacers(s, t);
  lamps.forEach((m, k) => { const on = t >= BEEPS_ST[k] && t < GO_ST + 0.9 && !o.loop; m.emissive.setHex(on ? (k === 2 ? 0x2FE06A : 0xFFB020) : 0x000000); m.color.setHex(on ? (k === 2 ? 0x2FE06A : 0xFFB020) : 0x5A5048); });
  aim(cam, camPose.p, camPose.l); setSun(camPose.l.x, camPose.l.z); R.render(scene, cam); ctx.drawImage(R.domElement, 0, 0); ctx.drawImage(vg, 0, 0, W, H);
}
// ---------------------------------------------------------------- the winner card: the winner on a wooden podium past the line, confetti in its colour (L8)
const stage = new THREE.Scene(); stage.background = scene.background; stage.add(new THREE.HemisphereLight(0xDDF0FF, 0xE8D6A8, 2.2)); const sun2 = new THREE.DirectionalLight(0xFFF4DC, 2.8); sun2.position.set(3, 8, 9); stage.add(sun2);
const WB = DATA.result.order[0].bib, WR = racers[WB - 1];
const champ = person(Object.assign({}, WR.d)); { const sw = WR.d.sw ?? WR.d.h * 0.125, TW = sw * 1.7, TD = sw * 2 * 0.72 * 0.86; mesh(new THREE.PlaneGeometry(TW * 0.66, Math.min(champ.torsoLen * 0.56, TW * 0.66)), new THREE.MeshStandardMaterial({ map: bibTex(WB), roughness: 0.8 }), { p: [0, champ.torsoLen * 0.52, TD / 2 + 0.006], to: champ.body, cast: false });
  const R0 = RACERS[WB - 1], hs = champ.headSize;
  if (R0.cap) { const g = grp(), m = soft(0x2A2A34, { roughness: 0.7 }); rbox(hs.w * 1.06, hs.h * 0.3, hs.d * 1.06, m, { p: [0, hs.y + hs.h * 0.6, 0], to: g, rad: hs.h * 0.06 }); rbox(hs.w * 0.9, hs.h * 0.06, hs.d * 0.5, m, { p: [0, hs.y + hs.h * 0.46, hs.d * 0.68], to: g, rad: hs.h * 0.02 }); champ.head.add(g); }
  if (R0.baker) { const g = grp(), m = soft(0xFFFFFF, { roughness: 0.8 }); rbox(hs.w * 1.04, hs.h * 0.22, hs.d * 1.04, m, { p: [0, hs.y + hs.h * 0.56, 0], to: g, rad: hs.h * 0.05 }); rbox(hs.w * 1.2, hs.h * 0.5, hs.d * 1.16, m, { p: [0, hs.y + hs.h * 0.9, -hs.d * 0.02], to: g, rad: hs.h * 0.12 }); champ.head.add(g); } }
stage.add(champ.root); champ.at(0, 0.62, 0, 0);
rbox(1.5, 0.62, 1.1, woodM, { p: [0, 0.31, 0], to: stage, rad: 0.06 }); rbox(1.58, 0.08, 1.18, woodD, { p: [0, 0.62, 0], to: stage, rad: 0.03 });
mesh(new THREE.PlaneGeometry(60, 60), soft(T.grass), { r: [-PI / 2, 0, 0], to: stage, cast: false });
for (let k = -3; k <= 3; k++) if (k) stage.add(house({ x: k * 5.2, z: -9 - Math.abs(k) * 0.6, color: T.houses[(k + 7) % T.houses.length], roof: T.roofs[(k + 4) % T.roofs.length], w: 4.4, h: 3.4 }));
stage.add(tree(-2.8, -5.5, 1.1, 21)); stage.add(tree(2.9, -5.8, 1.2, 22));
const CONF = (() => { const r = rnd(77), n = 160, g = new THREE.Group(), cols = [col(WB), 0xFFFFFF, col(WB), 0xFFD84A]; const items = [];
  for (let i = 0; i < n; i++) { const m = mesh(new THREE.PlaneGeometry(0.07, 0.11), basic(cols[i % 4], { side: THREE.DoubleSide }), { to: g, cast: false }); items.push({ m, x: (r() - 0.5) * 5, z: (r() - 0.5) * 3 + 0.5, y0: 3.4 + r() * 3.5, v: 0.7 + r() * 0.6, w: r() * 6, a: r() * 6 }); }
  stage.add(g); return items; })();
function paintCard(t) { const u = t - TL.card, w = Math.sin(t * 7);
  champ.pose({ armL: { f: 2.95, o: 0.38 + 0.12 * w, e: 0.15 }, armR: { f: 2.95, o: 0.38 - 0.12 * w, e: 0.15 }, legL: { f: 0, k: 0.05 }, legR: { f: 0, k: 0.05 }, drop: -0.03 * Math.abs(Math.sin(t * 7)), lean: -0.06, joy: 1, smile: 1, gape: 0.65, head: [0, 0.12] });
  CONF.forEach((c) => { const y = c.y0 - c.v * (u + 0.6); const yy = ((y % 4) + 4) % 4 - 0.2; c.m.position.set(c.x + 0.25 * Math.sin(u * 2 + c.w), yy + 0.3, c.z); c.m.rotation.set(u * 3 + c.a, u * 2 + c.w, 0); });
  const k = ease(seg(u, 0, 2.6)), hp = champ.headPos(); aim(cam, V(0.35 * (1 - k), lerp(2.0, 2.25, k), lerp(4.6, 3.0, k)), V(0, lerp(1.62, hp.y - 0.12, k), 0));
  R.render(stage, cam); ctx.drawImage(R.domElement, 0, 0); ctx.drawImage(vg, 0, 0, W, H); }
function cardOverlay(t) { const u = t - TL.card, k = eout(seg(u, 0, 0.3)); orderBoard(DATA.result.order[0].finish + 2, 1);
  ctx.save(); ctx.translate(W / 2, 470); ctx.scale(0.6 + 0.4 * k, 0.6 + 0.4 * k); ctx.globalAlpha = k; peg(0, 0, 128, WB, { ring: '#FFD84A' }); ctx.restore();
  word('WINNER', 1330, 140, { a: k, fill: '#FFD84A', k: 0.85 + 0.15 * k }); }
// ---------------------------------------------------------------- the standings: a wooden town scoreboard (L8)
function standings(t, a = 1) { const u = t - TL.board, S = DATA.standings; if (a <= 0.01) return;
  ctx.save(); ctx.globalAlpha = a * 0.55; ctx.fillStyle = '#1C1430'; ctx.fillRect(0, 0, W, H); ctx.restore(); ctx.save(); ctx.globalAlpha = a;
  const x = 90, y = 330, w = W - 180, h = 1150; woodPanel(x, y, w, h, 40); word('STANDINGS', y + 92, 92, { fill: CREAM });
  const max = Math.max(1, ...S.rows.map((r) => r.total));
  const z = 1 + 0.03 * seg(u, 0, TL.loop - TL.board); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2);      // a slow push in: the board never sits still
  S.rows.forEach((r, k) => { const ry = y + 230 + k * 150, kk = eout(seg(u, 0.05 + k * 0.05, 0.35 + k * 0.05)), grow = ease(seg(u, 0.25, 1.65));
    ctx.save(); ctx.globalAlpha = a * kk; ctx.translate((1 - kk) * 60, 0);
    ctx.font = `900 64px "${SANS}"`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = INK; ctx.fillText(String(k + 1), x + 80, ry);
    peg(x + 190, ry, 54, r.bib, { ring: k === 0 ? '#FFD84A' : CREAM });
    const bx = x + 270, bw = w - 270 - 250, val = lerp(r.before, r.total, grow); ctx.fillStyle = 'rgba(80,50,25,0.35)'; ctx.beginPath(); ctx.roundRect(bx, ry - 24, bw, 48, 24); ctx.fill();
    ctx.fillStyle = BIB_COLORS[r.bib - 1]; ctx.beginPath(); ctx.roundRect(bx, ry - 24, Math.max(48, bw * val / max), 48, 24); ctx.fill();
    ctx.textAlign = 'right'; ctx.font = `900 64px "${SANS}"`; ctx.fillStyle = INK; ctx.fillText(String(Math.round(val)), x + w - 120, ry);
    ctx.font = `900 46px "${SANS}"`; ctx.fillStyle = '#1F6B2A'; ctx.fillText('+' + r.today, x + w - 28, ry + 2); ctx.restore(); });
  ctx.restore(); }

// ---------------------------------------------------------------- the film
function frameOpen(t) {        // race 2: the race already running at frame 0 (PICK over the first second), the loop back to the start line
  if (t < TL.card) { const sR = simT(t); paintStreet(streetT(sR), Math.max(0, sR), camAt(sR));
    word('PICK', 330, 170, { a: 1 - seg(t, 0.7, 1.0), fill: '#FFD84A' }); orderBoard(sR, seg(t, 1.0, 1.4)); return; }
  if (t < TL.loop) { paintCard(t); if (t < TL.board) cardOverlay(t); else { orderBoard(DATA.result.order[0].finish + 2, 1 - seg(t, TL.board, TL.board + 0.2)); standings(t, seg(t, TL.board, TL.board + 0.15)); } return; }
  // the loop: race time -pre to at, ending one frame before frame 0 (the start line, the green lamp and the beep, the burst off the line)
  const sR = TL.at - (TL.dur - t); paintStreet(streetT(sR), Math.max(0, sR), camAt(sR));
  standings(TL.loop, 1 - seg(t, TL.loop, TL.loop + 0.22)); word('PICK', 330, 170, { a: seg(sR, -0.12, 0.08), fill: '#FFD84A' });
}
function frame(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (OPEN) return frameOpen(t);
  if (t < TL.card) { const s = Math.max(0, simT(t)); paintStreet(t, s, raceCam(t));
    if (t < TL.GO + 0.35) word('PICK', 330, 170, { a: 1 - seg(t, TL.GO, TL.GO + 0.35), fill: '#FFD84A' });
    orderBoard(s, seg(t, TL.GO + 0.8, TL.GO + 1.2)); return; }
  if (t < TL.loop) { paintCard(t); if (t < TL.board) cardOverlay(t); else { orderBoard(DATA.result.order[0].finish + 2, 1 - seg(t, TL.board, TL.board + 0.2)); standings(t, seg(t, TL.board, TL.board + 0.15)); } return; }
  // the loop: back to the lineup, ending on frame 0's exact picture
  const u = seg(t, TL.loop, TL.dur - 1 / 30), k = ease(u); paintStreet(0, 0, { p: V(0, lerp(5.0, CAM0.p.y, k), lerp(12.2, CAM0.p.z, k)), l: CAM0.l.clone() }, { loop: true });
  standings(TL.loop, 1 - seg(t, TL.loop, TL.loop + 0.22)); word('PICK', 330, 170, { a: seg(t, TL.loop + 0.25, TL.dur - 0.12), fill: '#FFD84A' });
}
// a debugging probe: where each racer is at film time t
window.probe = (t) => { const s = Math.max(0, simT(t)), f0 = fr(s); return f0.r.map((v, i) => `${i + 1}:z${v[2].toFixed(1)} x${v[0].toFixed(1)} st${v[5]}`).join(' '); };
window.frame = frame; window.DUR = TL.dur; window.ready = true;
