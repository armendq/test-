// Odd Postcards, episode 2: Hotel Arbez, the border on the stairs. Timeline and shots. window.frame(t) paints one frame onto #out.
import { THREE, W, H, ctx, clamp, lerp, seg, ease, eout, ein, eback, V, vlerp, rnd, toon, flat, mesh, box, cyl, sph, cone, lights, skyDome, glow, Toon, project, label, dashed, setCaptions, finish, paint, camera, aim } from './core.js';
import * as S from './sets.js';

const TM = await (await fetch('./timing.json')).json();
setCaptions(await (await fetch('./captions.json')).json());
const T = (l, w) => { const v = TM.w[`${l}:${w}`]; if (v === undefined) throw new Error(`no word ${l}:${w}`); return v; };
const cam = camera(38);
const blink = (t, ph = 0) => (((t * 0.9 + Math.abs(ph) * 0.37 + 0.6) % 2.7) > 2.57 ? 1 : 0);
const pop = (t, t0, d = 0.22) => (t < t0 ? 0 : eback(seg(t, t0, t0 + d)));
const talk = (t) => (Math.floor(t * 9) % 2 ? 'o' : 'flat');
const FR = '#2B4FA8', CH = '#E8413A', INK = '#101630', GOLD = '#FFD23F', PAPER = '#FFF1D6';

// ---------- cast
function mk(scene, o = {}) {
  const c = new Toon(o); scene.add(c.mesh);
  c.sh = mesh(new THREE.CircleGeometry(0.44 * (o.h ?? 2) / 2, 20), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.2, depthWrite: false }), { r: [-Math.PI / 2, 0, 0], to: scene, cast: false, recv: false });
  c.mesh.visible = false; c.sh.visible = false; return c;
}
function put(c, t, x, y, z, st = {}, o = {}) {
  c.mesh.visible = true; c.mesh.position.set(x, y, z);
  c.draw(t, Object.assign({ armL: 0.25, armR: 0.25, look: [0, 0], mouth: 'smile', brow: 0, tilt: 0, walk: 0, cutY: 640, stepL: 0, stepR: 0, blink: blink(t, x), dive: false, headset: false }, st)); c.face(cam);
  c.sh.visible = o.sh !== false; c.sh.position.set(x, y + 0.03, z - 0.03);
}
const SOL = { kind: 'soldier', coat: '#7C8A6C', coatD: '#5E6B52', legs: '#5E6B52', boots: '#23262B', hat: '#56624F' };
const WIFE = { kind: 'woman', coat: '#8E3B46', coatD: '#6E2B36', legs: '#E7CDB0', boots: '#3B2A20', hair: '#5A3A22' };
const FUG = [
  { kind: 'man', coat: '#3E4E7A', coatD: '#2E3A5E', legs: '#2B2F3A', boots: '#3B2A20', cap: '#2B2F3A', scarf: '#C9534F', hair: '#2E2219' },
  { kind: 'woman', coat: '#6B5B8A', coatD: '#54466E', apron: '#7C6B9B', legs: '#E7CDB0', boots: '#3B2A20', hair: '#2E2219' },
  { kind: 'child', coat: '#C9534F', coatD: '#A8403C', legs: '#2B3A67', boots: '#3B2A20', hair: '#3B2A20', h: 1.35 },
  { kind: 'man', coat: '#5A6B4E', coatD: '#44523B', legs: '#3B2A20', boots: '#23262B', cap: '#6B4A32', hair: '#6B4226' },
  { kind: 'woman', coat: '#2F6F78', coatD: '#235860', apron: '#3C8F8A', legs: '#E7CDB0', boots: '#3B2A20', hair: '#8A5A2B' },
  { kind: 'child', coat: '#4E6FA8', coatD: '#3B5688', legs: '#3B2A20', boots: '#23262B', hair: '#2E2219', scarf: '#F2C14E', h: 1.3 },
];

// =====================================================================================  INSIDE
const I = new THREE.Scene(); I.background = new THREE.Color(0x103338);
lights(I, { pos: [-5, 11, 12], sunI: 1.7, hemi: 1.3, sky: 0xFFE9C4, ground: 0x2A5A60, span: 16 });
const IN = S.makeInterior(I);
const wife = mk(I, WIFE), sol = [0, 1, 2].map(() => mk(I, SOL)), trav = mk(I, {}), travW = mk(I, { h: 1.25 });
const fug = FUG.slice(0, 3).map(o => mk(I, o));
const boot = S.makeBoot(); I.add(boot);
const dust = Array.from({ length: 15 }, () => sph(0.07, new THREE.MeshBasicMaterial({ color: 0xF2E3C3, transparent: true, opacity: 0.8 }), { to: I, cast: false, recv: false }, 8));
function inside(t) {
  [wife, ...sol, trav, travW, ...fug].forEach(c => { c.mesh.visible = false; c.sh.visible = false; });
  boot.visible = false; IN.holes.forEach(h => h.visible = false); dust.forEach(d => d.visible = false); IN.bAll.forEach(m => m.visible = true); IN.bTable.forEach(m => m.visible = true);
  IN.table.position.z = 6.9; IN.table.visible = true; IN.door.rotation.y = -0.5; IN.lamps.forEach((l, i) => { l.rotation.z = 0.02 * Math.sin(t * 1.3 + i); });
  cam.fov = 38; cam.updateProjectionMatrix();
}
function hiders(t, up = 0, st = {}) {         // the people upstairs, behind the panel of the landing
  const b = S.TOPY - 0.52 + up;
  put(fug[0], t, 2.3, b, -3.0, Object.assign({ look: [-0.9, 0.5], brow: 1, mouth: 'worry', armL: 0.2, armR: 0.2 }, st), { sh: false });
  put(fug[1], t, 3.2, b - 0.04, -3.05, Object.assign({ look: [-0.9, 0.5], brow: 1, mouth: 'worry' }, st), { sh: false });
  put(fug[2], t, 2.76, b + 0.46, -2.9, Object.assign({ look: [-0.9, 0.6], brow: 1, mouth: 'o' }, st), { sh: false });
}
function window1(t, st = {}, dy = 0) { put(travW, t, -3.42, 0.86 + dy, -3.93, Object.assign({ cutY: 300, look: [0.8, 0.35], mouth: 'o', brow: 0.8 }, st), { sh: false }); }

function sStop(t, a) {                 // line 1: she blocks the stairs, he has one boot up. Then the frame opens to the people upstairs.
  inside(t); const k = ease(seg(t, 1.0, 3.2));
  aim(cam, vlerp(V(-1.85, 2.3, 6.8), V(0.45, 3.0, 13.6), k), vlerp(V(-1.78, 0.42, -2.2), V(0.4, 0.62, -3), k));
  put(sol[0], t, -2.66, 0, S.ZF, { stepR: 0.72 + 0.1 * Math.sin(t * 7), armR: 2.05 + 0.12 * Math.sin(t * 7), armL: 0.3, look: [0.8, -0.75], brow: -1, mouth: 'flat', tilt: 0.05 });
  put(wife, t, S.stepX(3), S.stepY(3), S.ZF + 0.04, { armL: 1.5 + 0.04 * Math.sin(t * 5), armR: 1.5 - 0.04 * Math.sin(t * 5), look: [-0.8, 0.65], brow: -0.9, mouth: 'flat' }, { sh: false });
  hiders(t, 0.1 * seg(t, 2.2, 2.8)); window1(t);
  paint(I, cam, a);
}
function sHide(t, a) {                 // line 2, second sentence: upstairs, people are hiding
  inside(t); const k = ease(seg(t, 7.95, 9.72));
  aim(cam, vlerp(V(2.6, 5.0, 4.6), V(2.75, 4.9, 3.6), k), V(2.75, 4.02, -3));
  hiders(t, 0.14 + 0.04 * Math.sin(t * 3), { look: [-0.9, 0.9] }); IN.door.rotation.y = -0.5 + 0.1 * Math.sin(t * 2);
  paint(I, cam, a); if (a < 1) return;
  const s = pop(t, T(2, 'hiding')); if (s > 0) label('in hiding', W / 2, 400, { size: 64, scale: s, bg: GOLD, color: INK });
}
function sSays(t, a) {                 // line 3: "Higher up, it's Switzerland."
  inside(t); const k = ease(seg(t, 9.72, 11.95));
  aim(cam, vlerp(V(-1.25, 2.9, 4.4), V(-1.0, 3.0, 3.9), k), V(-0.95, 2.02, -2.2));
  const on = t > T(3, 'higher') - 0.05 && t < 11.72;
  put(sol[0], t, -2.66, 0, S.ZF, { stepR: 0.4, armR: 0.4, armL: 0.3, look: [0.8, -0.8], brow: -0.6, mouth: 'flat' });
  put(wife, t, S.stepX(3), S.stepY(3), S.ZF + 0.04, { armL: 0.9, armR: 2.4 + 0.08 * Math.sin(t * 9), look: [-0.7, 0.6], brow: -0.5, mouth: on ? talk(t) : 'flat' }, { sh: false });
  paint(I, cam, a); if (a < 1) return;
  const s = pop(t, T(3, 'switzerland')); if (s > 0) { const [x, y] = project(V(S.XB + 0.75, 4.3, -3.9), cam); label('SWITZERLAND  ↑', clamp(x, 330, W - 330), 330, { size: 62, scale: s, bg: CH }); }
}
function sBluff(t, a) {                // line 4, first sentence: it sounds like a bluff
  inside(t); const k = ease(seg(t, 11.95, 13.45));
  aim(cam, vlerp(V(-2.5, 1.95, 3.2), V(-2.6, 1.9, 2.6), k), V(-2.5, 1.22, -2.2));
  put(sol[0], t, -2.66, 0, S.ZF, { armR: 0.5, armL: 0.5, look: [0.85, -0.8], brow: -0.3, mouth: 'flat', tilt: 0.07 * Math.sin((t - 11.95) * 2.2) });
  paint(I, cam, a); if (a < 1) return;
  const s = pop(t, T(4, 'bluff') - 0.1); if (s > 0) label('?', 800, 420, { size: 190, weight: 900, scale: s, bg: null, color: GOLD, rot: 0.12 });
}
function sOneStair(t, a) {             // line 4, end: one staircase. He starts to climb.
  inside(t); const k = seg(t, 15.25, 16.22);
  aim(cam, V(0.45, 3.0, 13.4 - k * 0.5), V(0.4, 0.62, -3));
  const c = lerp(0, 1.4, ease(k)), i0 = Math.floor(c) - 1;
  put(sol[0], t, lerp(-2.66, S.stepX(1), ease(k)), S.stepY(i0 < 0 ? -1 : i0), S.ZF, { walk: t * 9, armR: 0.6, armL: 0.5, look: [0.8, -0.7], brow: -0.8, mouth: 'flat' }, { sh: false });
  put(wife, t, lerp(S.stepX(3), S.stepX(5), ease(k)), S.stepY(3 + Math.round(2 * ease(k))), S.ZF + 0.04, { armL: 1.5, armR: 1.5, look: [-0.8, 0.6], brow: -0.9, mouth: 'flat' }, { sh: false });
  hiders(t, 0.05); window1(t);
  paint(I, cam, a); if (a < 1) return;
  const s = pop(t, T(4, 'staircase') - 0.12); if (s > 0) label('1 staircase', W / 2, 330, { size: 70, scale: s, bg: GOLD, color: INK });
}
function sNeutral(t, a) {              // line 5, first sentence: he is one step under the line, she stands above it
  inside(t); const k = ease(seg(t, 16.22, 18.1));
  aim(cam, vlerp(V(0.1, 3.3, 7.4), V(-0.05, 3.2, 6.4), k), V(-0.05, 2.25, -2.2));
  put(sol[0], t, S.stepX(4), S.stepY(4), S.ZF, { stepR: 0.35 + 0.2 * Math.sin(t * 5), armR: 0.7, armL: 0.4, look: [0.8, -0.6], brow: -0.9, mouth: 'flat' }, { sh: false });
  put(wife, t, S.stepX(8), S.stepY(8), S.ZF + 0.04, { armL: 1.5, armR: 1.5, look: [-0.8, 0.7], brow: -0.9, mouth: 'flat' }, { sh: false });
  paint(I, cam, a); if (a < 1) return;
  const [bx] = project(V(S.XB, 3.2, -3.9), cam);
  const f = pop(t, 16.45); if (f > 0) label('FRANCE', bx - 250, 1345, { size: 54, scale: f, bg: FR });
  const s = pop(t, T(5, 'switzerland')); if (s > 0) label('SWITZERLAND', bx + 280, 1345, { size: 54, scale: s, bg: CH, fit: true });
  const n = pop(t, T(5, 'neutral')); if (n > 0) label('neutral', bx + 280, 1437, { size: 54, scale: n, bg: GOLD, color: INK, fit: true });
}
function sBoot(t, a) {                 // line 5, second sentence: the boot over the painted step
  inside(t); const k = seg(t, 18.1, 21.25);
  const y5 = S.stepY(5), y6 = S.stepY(6);
  aim(cam, V(S.XB - 2.7 + k * 0.15, y5 + 1.25, -0.35), V(S.XB + 0.12, y5 + 0.5, -3.15));
  const up = eout(seg(t, 18.15, T(5, 'step') + 0.1)), back = ease(seg(t, T(5, 'ground') + 0.05, T(5, 'ground') + 0.6)), g = up * (1 - back);
  const sh = up > 0.98 && back === 0 ? 0.014 * Math.sin(t * 46) : 0;
  boot.visible = true; boot.position.set(lerp(S.XB - 0.42, S.XB + 0.1, g) + sh, lerp(y5 + 0.07, y6 + 0.34, Math.sin(g * Math.PI / 2)) + sh * 0.6, -3.1); boot.rotation.z = lerp(0, -0.16, g) + sh;
  paint(I, cam, a); if (a < 1) return;
  const p5 = project(V(S.XB - 0.3, y5 + 0.08, -2.35), cam), p6 = project(V(S.XB + 0.5, y6 + 0.1, -2.35), cam);
  label('FRANCE', 250, 1345, { size: 54, bg: FR, a: seg(t, 18.2, 18.5) });
  const s = pop(t, T(5, 'neutral') - 0.4); if (s > 0) label('SWITZERLAND', clamp(p6[0] + 150, 300, W - 280), 330, { size: 58, scale: s, bg: CH });
  const n = pop(t, T(5, 'ground') - 0.5); if (n > 0) label('neutral ground', clamp(p6[0] + 150, 300, W - 280), 426, { size: 50, scale: n, bg: GOLD, color: INK });
}
function sDown(t, a) {                 // line 6: the soldiers stay downstairs. Shots in the French half of the room.
  inside(t); const k = ease(seg(t, 21.25, 26.75)), sh = T(6, 'shots'), hit = [sh + 0.02, sh + 0.3, sh + 0.62, sh + 1.0, sh + 1.25];
  aim(cam, vlerp(V(-3.5, 2.7, 10.4), V(-3.2, 2.6, 9.4), k), V(-3.1, 0.75, -2));
  const after = t > sh, jolt = after ? Math.exp(-(t - sh) * 3) : 0;
  IN.holes.forEach((h, i) => { h.visible = t >= hit[i]; h.scale.setScalar(t >= hit[i] ? 0.6 + 0.4 * eback(seg(t, hit[i], hit[i] + 0.12)) : 1); });
  const r = rnd(9); dust.forEach((d, i) => { const j = i % 5, dt = t - hit[j]; d.visible = dt > 0 && dt < 0.7; if (!d.visible) return; const hp = IN.holes[j].position, an = r() * 6.28, sp = 0.5 + r() * 1.2; d.position.set(hp.x + Math.cos(an) * sp * dt, hp.y + Math.sin(an) * sp * dt - dt * dt, hp.z + 0.1 + dt * 0.8); d.scale.setScalar(1.2 - dt); d.material.opacity = 0.8 * (1 - dt / 0.7); });
  IN.lamps[0].rotation.z = 0.02 * Math.sin(t * 1.3) + (after ? 0.22 * Math.exp(-(t - sh) * 1.2) * Math.sin((t - sh) * 7) : 0);
  put(sol[1], t, -5.0, -0.12, -0.5, { armL: 0.5, armR: 0.5, look: after ? [0.9, -0.2] : [0.7, -0.8], brow: after ? 0.6 : -0.7, mouth: after ? 'o' : 'flat', tilt: -0.03 }, { sh: false });
  put(sol[2], t, -3.6, -0.12, -0.45, { armL: 0.5, armR: 0.5, look: after ? [0.5, -0.3] : [0.8, -0.8], brow: after ? 0.5 : -0.7, mouth: after ? 'o' : 'flat' }, { sh: false });
  put(sol[0], t, -2.55, 0, S.ZF, { armL: 0.5, armR: 0.5, look: after ? [-0.8, 0] : [0.6, -0.9], brow: -0.9, mouth: 'flat' });
  put(wife, t, S.stepX(4), S.stepY(4), S.ZF + 0.04, { armL: 1.5, armR: 1.5, look: [-0.7, 0.7], brow: -0.9, mouth: 'flat', tilt: jolt * 0.04 * Math.sin(t * 30) }, { sh: false });
  const duck = eout(seg(t, sh, sh + 0.22)) * (1 - ease(seg(t, sh + 1.5, sh + 2.0)));
  window1(t, { look: [0.8, 0.5], brow: 0.9, mouth: after ? 'o' : 'flat', cutY: 300 - 150 * duck }, -0.42 * duck);
  paint(I, cam, a);
}
function sLimits(t, a) {               // line 7: upstairs stayed off limits
  inside(t); const k = ease(seg(t, 26.75, 28.55));
  aim(cam, vlerp(V(0.2, 2.6, 9.6), V(2.1, 5.3, 7.2), k), vlerp(V(-0.2, 1.7, -3), V(2.45, 4.25, -3), k));
  put(wife, t, S.stepX(7), S.stepY(7), S.ZF + 0.04, { armL: 1.5, armR: 1.5, look: [-0.7, 0.8], brow: -0.9, mouth: 'flat' }, { sh: false });
  IN.holes.forEach(h => h.visible = true); hiders(t, 0.12 + 0.2 * k, { look: [-0.7, 0.8], brow: 0.7, mouth: 'worry' });
  paint(I, cam, a); if (a < 1) return;
  const s = pop(t, T(7, 'off') - 0.05); if (s > 0) label('OFF LIMITS', W / 2, 330, { size: 86, weight: 900, scale: s, bg: CH, rot: -0.03 });
}
function sPicture(t, a) {              // line 9: all of it rested on a loophole. The old picture on the wall.
  inside(t); const k = ein(seg(t, 33.2, 35.25));
  aim(cam, vlerp(V(-5.6, 2.35, 3.4), V(-5.25, 2.45, -2.25), k), vlerp(V(-5.5, 2.15, -3.9), V(-5.25, 2.45, -3.9), k));
  put(trav, t, -6.45, 0.86, -3.4, { armR: 2.2 + 0.08 * Math.sin(t * 6), armL: 0.3, look: [0.8, -0.5], brow: 0.5, mouth: 'smile' }, { sh: false });
  paint(I, cam, a);
}
function sDining(t, a) {               // line 12: through the dining room
  inside(t); IN.table.position.z = 3.1; const k = seg(t, 57.1, 58.02);
  aim(cam, V(S.XB - 0.25 + k * 0.5, 5.4, 7.4), V(S.XB, 0.55, 2.6));
  S.show(IN.bTable, eout(seg(t, 57.1, 57.5)));
  paint(I, cam, a); if (a < 1) return;
  const [bx] = project(V(S.XB, 1.07, 3.1), cam); label('FRANCE', bx - 250, 380, { size: 56, bg: FR }); label('SWITZERLAND', bx + 270, 380, { size: 52, bg: CH, fit: true });
}
function sAcross(t, a) {               // line 12, end: across the staircase
  inside(t); const k = seg(t, 58.02, 59.35);
  aim(cam, V(-0.3 + k * 0.3, 3.4, 9.2 - k * 0.6), V(S.XB, 2.3, -3));
  const g = eout(seg(t, 58.02, 58.75)); S.show(IN.bStair, clamp(g * 2)); S.show(IN.bTread, clamp(g * 2 - 0.8)); S.show(IN.bWall, clamp(g * 2 - 1));
  paint(I, cam, a); if (a < 1) return;
  const [bx] = project(V(S.XB, 3.2, -3.9), cam); label('FRANCE', bx - 250, 300, { size: 54, bg: FR }); label('SWITZERLAND', bx + 280, 300, { size: 54, bg: CH, fit: true });
}
function sFree(t, a) {                 // line 13: freedom was halfway up the stairs. Three people climb across the line.
  inside(t); const k = seg(t, 59.35, 61.9), c = k * 1.9;
  aim(cam, V(0.15, 3.3, 9.6 - k * 0.5), V(0.1, 2.35, -3));
  [[fug[2], 7.6, 0.02], [fug[1], 5.5, 0.05], [fug[0], 3.4, 0.08]].forEach(([p, s0, dz], n) => { const s = s0 + c, i = Math.floor(s), f = s - i, hop = Math.sin(f * Math.PI) * 0.1;
    put(p, t, lerp(S.stepX(i), S.stepX(i + 1), f), lerp(S.stepY(i), S.stepY(i + 1), ease(f)) + hop, S.ZF + dz, { walk: t * 10 + n, armL: 0.5 + 0.3 * Math.sin(t * 10 + n), armR: n === 0 ? 2.5 : 0.5 - 0.3 * Math.sin(t * 10 + n), look: [0.7, -0.6], brow: 0.5, mouth: n === 0 ? 'grin' : 'smile' }, { sh: false }); });
  put(wife, t, -0.95, 0, 1.0, { armL: 0.4, armR: 2.0 + 0.2 * Math.sin(t * 8), look: [0.6, -0.9], brow: 0.3, mouth: 'smile' });
  put(trav, t, 1.2, 0, 1.2, { armL: 2.5 + 0.3 * Math.sin(t * 9), armR: 0.3, look: [-0.6, -0.9], brow: 0.5, mouth: 'grin' });
  paint(I, cam, a); if (a < 1) return;
  postcard(t, T(13, 'halfway') + 0.13, 'LA CURE', 'Border: up the stairs');
}

// =====================================================================================  OUTSIDE
const X = new THREE.Scene(); X.fog = new THREE.Fog(0xCFE6DC, 70, 300);
const sky40 = skyDome(X, [[0, '#0F5E6B'], [0.4, '#58B3B0'], [0.497, '#F6E7C3'], [0.503, '#D9CC9A'], [1, '#D9CC9A']], 320);
const sky45 = skyDome(X, [[0, '#17535B'], [0.32, '#5FB7B4'], [0.45, '#FFD9A0'], [0.497, '#FFF1D6'], [0.503, '#D9CC9A'], [1, '#D9CC9A']], 318);
const sky62 = skyDome(X, [[0, '#A9B8A8'], [0.4, '#DCD8BE'], [0.497, '#FBF3DE'], [0.503, '#F6EFE0'], [1, '#F6EFE0']], 316);
const xL = lights(X, { pos: [9, 17, 13], span: 24 });
const EX = S.makeExterior(X);
const xsol = [0, 1].map(() => mk(X, SOL)), xwife = mk(X, WIFE), xtrav = mk(X, {});
const smug = mk(X, { kind: 'man', coat: '#7A5230', coatD: '#5E3E22', legs: '#3B2A20', boots: '#23262B', cap: '#4A3A2A', stache: true, hair: '#3B2A20' });
const xfug = FUG.map(o => mk(X, o)), cases = FUG.map((o, i) => { const c = S.makeCase([0x8A5E36, 0x6E4A2A, 0xB98A3E][i % 3]); X.add(c); return c; });
const hammer = S.makeHammer(); X.add(hammer); const pin = S.makePin(3.4); X.add(pin);
const RTOP = V(0, 3 * EX.dim.FH + 1.82, 0);
function outside(t, era) {
  [...xsol, xwife, xtrav, smug, ...xfug].forEach(c => { c.mesh.visible = false; c.sh.visible = false; }); cases.forEach(c => c.visible = false); hammer.visible = false; pin.visible = false;
  sky40.visible = era === 40; sky45.visible = era === 45; sky62.visible = era === 62;
  const snow = era === 62; EX.groundM.color.set(snow ? 0xF6EFE0 : 0xD9CC9A); X.fog.color.set(snow ? 0xF6EFE0 : (era === 45 ? 0xFFE4BC : 0xCFE6DC)); EX.road.visible = !snow; EX.snow.forEach(s => s.visible = snow); EX.pines.forEach(p => p.userData.snow.visible = snow);
  xL.sun.color.set(era === 45 ? 0xFFC98A : 0xFFF1D0); xL.sun.intensity = era === 45 ? 2.0 : 2.3; xL.hemi.color.set(snow ? 0xFFF6E2 : 0xCFE3FF);
  EX.house.visible = true; EX.floors.forEach(f => { f.visible = true; f.scale.set(1, 1, 1); }); EX.roof.visible = true; EX.roof.position.y = 3 * EX.dim.FH; EX.roof.rotation.z = 0;
  EX.signBar.visible = snow; EX.signShop.visible = snow; EX.signHotel.visible = !snow; EX.signBar.scale.setScalar(1); EX.signShop.scale.setScalar(1);
  EX.check.visible = era === 40; EX.timber.visible = snow; EX.plot.visible = snow; EX.stones.forEach(s => { s.visible = !snow; s.position.y = 0; });
  [EX.bFar, EX.bNear, EX.bRoof, EX.bFront].forEach(b => b.forEach(m => m.visible = true)); EX.bUnder.forEach(m => m.visible = false); EX.bOld.forEach(m => m.visible = false);
  EX.flags.forEach((f, i) => { f.visible = true; f.scale.setScalar(1); f.userData.flag.rotation.y = 0.25 * Math.sin(t * 5 + i); });
  cam.fov = 38; cam.updateProjectionMatrix();
}
function shade(k, col = 'rgba(52,62,50,') {      // a dull veil over the French half, left of the border line
  if (k <= 0) return; const a0 = project(V(0, 0, -46), cam), a1 = project(V(0, 0, 30), cam);
  ctx.save(); ctx.fillStyle = col + (0.42 * k) + ')'; ctx.beginPath(); ctx.moveTo(a0[0], a0[1]); ctx.lineTo(a1[0], a1[1] + 400); ctx.lineTo(-200, H + 400); ctx.lineTo(-200, a0[1]); ctx.closePath(); ctx.fill(); ctx.restore();
}
function sFrom40(t, a) {               // line 2: the pin drops on the house on the line. German troops hold the French side.
  outside(t, 40); const k = ease(seg(t, 4.05, 7.95));
  aim(cam, vlerp(V(-0.6, 27, 23), V(-0.6, 22, 19.5), k), V(-0.6, 1.2, 1.2));
  const hit = 4.62, fall = ein(seg(t, 4.1, hit)), wob = t > hit ? Math.exp(-(t - hit) * 7) * Math.sin((t - hit) * 34) * 0.2 : 0;
  pin.visible = true; pin.position.copy(RTOP).add(V(0.6 * (1 - fall), 16 * (1 - fall), 0)); pin.rotation.z = -0.22 + wob;
  put(xsol[0], t, -5.4, 0, 8.3, { armL: 0.4, armR: 0.4, look: [0.8, 0], brow: -0.8, mouth: 'flat' }); put(xsol[1], t, -3.3, 0, 9.0, { armL: 0.4, armR: 0.4, look: [0.9, -0.2], brow: -0.8, mouth: 'flat' });
  paint(X, cam, a); if (a < 1) return;
  shade(ease(seg(t, T(2, 'held') - 0.1, T(2, 'held') + 0.5)));
  if (t > hit && t < hit + 0.45) { const [x, y] = project(RTOP, cam), q = seg(t, hit, hit + 0.45); ctx.save(); ctx.globalAlpha = (1 - q) * 0.95; ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(x, y, 24 + q * 240, 0, 7); ctx.stroke(); ctx.restore(); }
  const y0 = pop(t, T(2, 'nineteen') - 0.05); if (y0 > 0) label('1940', 250, 380, { size: 120, weight: 900, scale: y0, bg: null });
  const [bx, by] = project(V(0, 0, 9), cam);
  const f = pop(t, T(2, 'french') - 0.1); if (f > 0) { label('FRANCE', bx - 265, 1345, { size: 56, scale: f, bg: FR }); label('occupied', bx - 265, 1431, { size: 46, scale: f }); }
  const s = pop(t, T(2, 'border') - 0.1); if (s > 0) label('SWITZERLAND', bx + 285, 1345, { size: 54, scale: s, bg: CH, fit: true });
}
function sOneRoof(t, a) {              // line 4: one building, one roof
  outside(t, 40); const k = ease(seg(t, 13.45, 15.25));
  aim(cam, vlerp(V(-2.2, 3.6, 22.5), V(-0.4, 3.8, 21.5), k), V(-1, 1.1, 0));
  put(xsol[0], t, -8.2, 0, 7.4, { armL: 0.4, armR: 0.4, look: [0.8, -0.6], brow: -0.8, mouth: 'flat' });
  paint(X, cam, a); if (a < 1) return;
  const p = project(V(-1, 2.2, 2.3), cam), q = project(V(-1, 5.4, 0), cam);
  const b = pop(t, T(4, 'building') - 0.12); if (b > 0) label('1 building', p[0], p[1] + 20, { size: 70, scale: b, bg: GOLD, color: INK });
  const r = pop(t, T(4, 'roof') - 0.12); if (r > 0) label('1 roof', q[0], q[1] - 30, { size: 70, scale: r, bg: GOLD, color: INK });
}
function sEscape(t, a) {               // line 8: by the end of the war the family had helped hundreds of people escape
  outside(t, 45); const k = seg(t, 28.85, 32.72);
  aim(cam, V(4.9 - k * 0.5, 3.0, 17.6 - k * 0.8), V(2.8, 0.75, 3));
  const dx = 1.4, dz = 2.75;
  xfug.forEach((p, i) => { const u = (k * 0.55 + i * 0.16) % 1, x = lerp(dx, 12.5, u), z = lerp(dz + 0.2, 9.5, u * u * 0.8 + u * 0.2), vis = u > 0.02;
    if (!vis) return; put(p, t, x, Math.abs(Math.sin(t * 8 + i)) * 0.05, z, { walk: t * 8 + i, armL: 0.4 + 0.3 * Math.sin(t * 8 + i), armR: 0.25, look: [0.8, 0], brow: 0.4, mouth: 'smile' });
    cases[i].visible = true; cases[i].position.set(x + 0.52, 0.3 + Math.abs(Math.sin(t * 8 + i)) * 0.05, z + 0.06); });
  put(xwife, t, dx - 1.05, 0, dz + 0.1, { armR: 2.4 + 0.3 * Math.sin(t * 7), armL: 0.3, look: [0.8, 0], brow: 0.3, mouth: 'smile' });
  put(xtrav, t, 7.4, 0, 3.4, { armL: 2.4 + 0.3 * Math.sin(t * 7 + 1), armR: 0.3, look: [-0.5, 0.2], brow: 0.5, mouth: 'grin' });
  paint(X, cam, a); if (a < 1) return;
  const [bx, by] = project(V(0, 0, 8), cam);
  const h = pop(t, T(8, 'hundreds') - 0.1); if (h > 0) { label('hundreds', W / 2, 420, { size: 124, weight: 900, scale: h, bg: null }); label('of people helped to escape', W / 2, 525, { size: 44, a: seg(t, T(8, 'hundreds') + 0.15, T(8, 'hundreds') + 0.45) }); }
}
function field62(t, drawn, houseK) {   // the plot in the winter of 1862 to 1863
  outside(t, 62); EX.signHotel.visible = false; EX.flags.forEach(f => f.visible = false);
  S.show(EX.bFar, clamp(drawn * 2.2)); S.show(EX.bUnder, clamp(drawn * 2.2 - 1)); S.show(EX.bNear, clamp(drawn * 2.2 - 1.2)); EX.bUnder.forEach(m => { if (houseK > 0.02) m.visible = false; });
  EX.bRoof.forEach(m => m.visible = false); EX.bFront.forEach(m => m.visible = false);
  const fl = [seg(houseK, 0, 0.3), seg(houseK, 0.3, 0.6), seg(houseK, 0.6, 0.85)], rf = seg(houseK, 0.85, 1);
  EX.house.visible = houseK > 0; EX.floors.forEach((f, i) => { f.visible = fl[i] > 0; f.scale.set(1, Math.max(0.001, eback(fl[i])), 1); });
  EX.roof.visible = rf > 0; EX.roof.position.y = 3 * EX.dim.FH + (1 - eout(rf)) * 7; EX.roof.rotation.z = (1 - eout(rf)) * 0.25; EX.snow.forEach(s => s.visible = rf >= 1);
  EX.signBar.visible = EX.signShop.visible = false;
}
function sepia(k = 1) { ctx.fillStyle = `rgba(196,150,84,${0.15 * k})`; ctx.fillRect(0, 0, W, H); }
function paper(cx, cy, w, h, rot, sc, fn) {
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot); ctx.scale(sc, sc); ctx.globalAlpha = 0.28; ctx.fillStyle = '#000'; ctx.filter = 'blur(8px)'; ctx.fillRect(-w / 2 + 10, -h / 2 + 16, w, h); ctx.filter = 'none'; ctx.globalAlpha = 1;
  ctx.fillStyle = PAPER; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.strokeStyle = '#DCC8A5'; ctx.lineWidth = 5; ctx.strokeRect(-w / 2 + 16, -h / 2 + 16, w - 32, h - 32); fn(ctx); ctx.restore();
}
function sTreaty(t, a) {               // line 10: December 1862, a treaty moves the border. In force 74 days later.
  const mv = ease(seg(t, T(10, 'moved') - 0.05, T(10, 'border') + 0.55));
  field62(t, mv, 0); const k = ease(seg(t, 35.05, 41.98));
  aim(cam, vlerp(V(-2.6, 27, 27), V(-2.0, 24, 24), k), V(-2.2, 0, -1.5));
  EX.bOld.forEach((m, i) => { m.visible = i >= Math.round(mv * EX.bOld.length); });
  put(xtrav, t, 3.4, 0, 6.2, { armR: mv > 0.1 ? 2.3 : 0.3, armL: 0.3, look: [-0.8, 0.2], brow: 0.6, mouth: mv > 0.1 ? 'o' : 'smile' });
  paint(X, cam, a); sepia(); if (a < 1) return;
  { const po = project(V(-7.4, 0, 2), cam), pn = project(V(0, 0, 2), cam), lo = (1 - mv) * seg(t, T(10, 'signed'), T(10, 'signed') + 0.3), ln = pop(t, T(10, 'border') - 0.25) * (1 - seg(t, T(10, 'it') - 0.3, T(10, 'it') - 0.1));
    if (lo > 0) label('old border', po[0] + 10, po[1] + 250, { size: 44, a: lo, bg: 'rgba(90,96,110,0.92)' }); if (ln > 0) label('new border', pn[0] + 190, pn[1] + 250, { size: 48, scale: Math.min(1, ln), a: Math.min(1, ln), bg: CH }); }
  { const la = seg(t, T(10, 'border') + 0.3, T(10, 'border') + 0.6); label('FRANCE', 230, 1345, { size: 54, bg: FR, a: la }); label('SWITZERLAND', W - 250, 1345, { size: 52, bg: CH, a: la }); }
  const y0 = pop(t, T(10, 'december') - 0.1), y1 = 1 - seg(t, T(10, 'it') - 0.3, T(10, 'it') - 0.1);
  if (y0 > 0 && y1 > 0) label('December 1862', W / 2, 310, { size: 78, weight: 900, scale: y0, a: y1, bg: GOLD, color: INK });
  const p0 = pop(t, T(10, 'signed') - 0.1, 0.3); if (p0 > 0 && y1 > 0) paper(W / 2, 560, 720, 300, -0.03, p0 * y1, (g) => {
    g.fillStyle = '#1b1b2f'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = 'italic 700 62px "Crimson Text", Georgia, serif'; g.fillText('Treaty', 0, -84);
    g.font = '800 34px Inter'; g.fillStyle = FR; g.fillText('FRANCE', -180, -10); g.fillStyle = CH; g.fillText('SWITZERLAND', 170, -10);
    const sg = seg(t, T(10, 'signed'), T(10, 'treaty') + 0.3); g.strokeStyle = '#1b1b2f'; g.lineWidth = 5; g.lineCap = 'round';
    [[-180, 1], [170, 0.5]].forEach(([x0, d]) => { const q = clamp(sg * 2 - (1 - d) * 2 + 0.0); g.beginPath(); for (let i = 0; i <= 30 * q; i++) { const u = i / 30, x = x0 - 110 + u * 220, y = 62 + Math.sin(u * 19 + x0) * 16 * (1 - u * 0.5); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); });
  });
  const n0 = T(10, 'it'), c = pop(t, n0); if (c > 0) {
    const run = seg(t, T(10, 'took'), T(10, 'days') + 0.25), n = Math.round(74 * eout(run));
    label('8 Dec 1862', 232, 300, { size: 44, scale: c, bg: PAPER, color: INK }); label('signed', 232, 366, { size: 38, scale: c });
    const e = pop(t, T(10, 'effect') - 0.05); if (e > 0) { label('20 Feb 1863', W - 244, 300, { size: 44, scale: e, bg: PAPER, color: INK }); label('in force', W - 244, 366, { size: 38, scale: e }); }
    ctx.save(); ctx.fillStyle = 'rgba(16,22,48,0.86)'; ctx.beginPath(); ctx.roundRect(110, 430, W - 220, 30, 15); ctx.fill(); ctx.fillStyle = GOLD; ctx.beginPath(); ctx.roundRect(110, 430, Math.max(30, (W - 220) * eout(run)), 30, 15); ctx.fill(); ctx.restore();
    const d = pop(t, T(10, 'seventy-four') - 0.25); if (d > 0) { label(String(n), W / 2, 570, { size: 170, weight: 900, scale: d, bg: null }); label('days', W / 2, 682, { size: 54, a: seg(t, T(10, 'seventy-four'), T(10, 'seventy-four') + 0.3) }); }
  }
}
function buildCam(t, k) { aim(cam, vlerp(V(-2.7, 3.9, 24.5), V(0.3, 3.6, 22), k), V(-0.5, 1.0, 0)); }
function sBuild(t, a) {                // line 11: in that gap a smuggler builds a house on the new line. A bar in France, a shop in Switzerland.
  const hk = seg(t, T(11, 'smuggler') - 0.1, T(11, 'line') + 0.35);
  field62(t, 1, hk); buildCam(t, ease(seg(t, 41.98, 48.38)));
  const bar = pop(t, T(11, 'bar') - 0.1, 0.25), shop = pop(t, T(11, 'shop') - 0.1, 0.25);
  EX.signBar.visible = bar > 0; EX.signBar.scale.setScalar(Math.max(0.01, bar)); EX.signShop.visible = shop > 0; EX.signShop.scale.setScalar(Math.max(0.01, shop));
  EX.flags[0].visible = bar > 0; EX.flags[0].scale.setScalar(Math.max(0.01, bar)); EX.flags[1].visible = shop > 0; EX.flags[1].scale.setScalar(Math.max(0.01, shop));
  const work = hk > 0 && hk < 1, sw = Math.sin(t * 16);
  put(smug, t, -2.0, 0, 3.3, { armR: work ? 1.7 + 0.8 * sw : (bar > 0 ? 2.5 : 0.4), armL: 0.4, look: [0.8, -0.4], brow: work ? -0.4 : 0.5, mouth: hk >= 1 ? 'grin' : 'flat', tilt: work ? 0.03 * sw : 0 });
  hammer.visible = work; hammer.position.set(-2.0 + 0.62 + 0.12 * sw, 1.2 + 0.28 * sw, 3.4); hammer.rotation.z = -0.9 - 0.7 * sw;
  put(xtrav, t, 2.45, 0, 3.4, { armR: 0.3, armL: 0.3, look: [-0.8, -0.4], brow: hk > 0 ? 0.9 : 0.3, mouth: hk > 0.2 ? 'o' : 'smile' });
  paint(X, cam, a); sepia(); if (a < 1) return;
  const g = pop(t, T(11, 'gap') - 0.25); if (g > 0) { const run = seg(t, T(11, 'gap') - 0.2, T(11, 'line') + 0.35);
    label('74 days', W / 2, 300, { size: 64, weight: 900, scale: g, bg: GOLD, color: INK });
    ctx.save(); ctx.globalAlpha = Math.min(1, g); ctx.fillStyle = 'rgba(16,22,48,0.86)'; ctx.beginPath(); ctx.roundRect(170, 372, W - 340, 26, 13); ctx.fill(); ctx.fillStyle = CH; ctx.beginPath(); ctx.roundRect(170, 372, Math.max(26, (W - 340) * run), 26, 13); ctx.fill(); ctx.restore(); }
  const pb = project(V(-3.4, 1.6, 2.3), cam), ps = project(V(1.4, 1.6, 2.3), cam);
  if (bar > 0) label('FRANCE', clamp(pb[0] - 40, 170, W - 170), pb[1] - 120, { size: 50, scale: bar, bg: FR });
  if (shop > 0) label('SWITZERLAND', clamp(ps[0] + 60, 260, W - 250), ps[1] - 120, { size: 46, scale: shop, bg: CH });
}
function sRights(t, a) {               // line 12: the treaty respects acquired rights. By the hotel's own history that saved the house.
  field62(t, 1, 1); EX.signBar.visible = EX.signShop.visible = true; EX.flags.forEach(f => f.visible = true); const k = ease(seg(t, 48.38, 54.9));
  aim(cam, vlerp(V(0.3, 3.6, 22), V(-0.5, 4.4, 20.4), k), V(-0.5, 1.0, 0));
  const sv = T(12, 'saved'), drop = [sv - 0.05, sv + 0.22];
  EX.stones.forEach((s, i) => { const q = ein(seg(t, drop[i] - 0.35, drop[i])); s.visible = q > 0; s.position.y = (1 - q) * 9; });
  const joy = t > sv;
  put(smug, t, -2.0, joy ? Math.abs(Math.sin((t - sv) * 9)) * 0.22 * Math.exp(-(t - sv) * 1.2) : 0, 3.3, { armR: joy ? 2.7 : 0.4, armL: joy ? 2.7 : 0.4, look: [0.7, -0.3], brow: 0.5, mouth: joy ? 'grin' : 'smile' });
  put(xtrav, t, 2.45, 0, 3.4, { armR: joy ? 2.5 : 0.3, armL: 0.3, look: [-0.8, -0.4], brow: 0.6, mouth: joy ? 'grin' : 'smile' });
  paint(X, cam, a); sepia(); if (a < 1) return;
  const p0 = pop(t, T(12, 'treaty') - 0.1, 0.3), p1 = 1 - seg(t, T(12, 'by') - 0.3, T(12, 'by') - 0.08);
  if (p0 > 0 && p1 > 0) paper(W / 2, 450, 800, 400, 0.025, p0 * p1, (g) => {
    g.fillStyle = '#1b1b2f'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = 'italic 700 54px "Crimson Text", Georgia, serif'; g.fillText('Treaty of 1862', 0, -128);
    g.font = '900 60px Inter'; g.fillText('ARTICLE VII', 0, -52); g.font = '700 42px Inter'; g.fillText('rights acquired before', 0, 28); g.fillText('it took effect', 0, 80);
    const st = pop(t, T(12, 'rights') + 0.1, 0.2); if (st > 0) { g.save(); g.translate(170, 132); g.rotate(-0.12); g.scale(st, st); g.strokeStyle = CH; g.fillStyle = CH; g.lineWidth = 7; g.strokeRect(-150, -34, 300, 68); g.font = '900 44px Inter'; g.fillText('RESPECTED', 0, 3); g.restore(); }
  });
  const h = pop(t, T(12, 'by') - 0.05); if (h > 0) label("the hotel's own history", W / 2, 310, { size: 50, scale: h, bg: PAPER, color: INK });
  const s = pop(t, sv); if (s > 0) label('the house stays', W / 2, 410, { size: 76, weight: 900, scale: s, bg: GOLD, color: INK });
}
function sThrough(t, a) {              // line 12: the new border ran straight through it
  field62(t, 1, 1); EX.signBar.visible = EX.signShop.visible = true; EX.flags.forEach(f => f.visible = true); EX.stones.forEach(s => s.visible = true); const k = ease(seg(t, 54.9, 57.1));
  aim(cam, vlerp(V(-0.8, 26, 20), V(-0.4, 21, 16), k), V(-0.5, 1.6, 0.6));
  const g = ease(seg(t, T(12, 'border') - 0.1, T(12, 'it') + 0.25));
  S.show(EX.bFar, clamp(g * 3)); S.show(EX.bRoof, clamp(g * 3 - 1)); S.show(EX.bNear, clamp(g * 3 - 2)); S.show(EX.bFront, clamp(g * 3 - 1.9));
  put(smug, t, -2.0, 0, 3.3, { armR: 0.4, armL: 0.4, look: [0.7, -0.5], brow: 0.5, mouth: 'grin' }); put(xtrav, t, 2.45, 0, 3.4, { armR: 0.3, armL: 0.3, look: [-0.8, -0.6], brow: 0.6, mouth: 'o' });
  paint(X, cam, a); sepia(); if (a < 1) return;
  const [bx, by] = project(V(0, 0, 9.5), cam);
  label('FRANCE', bx - 265, 1345, { size: 54, bg: FR, a: seg(t, 54.95, 55.2) }); label('SWITZERLAND', bx + 285, 1345, { size: 52, bg: CH, a: seg(t, 54.95, 55.2), fit: true });
}

// ---------- end card: a postcard flips in. "Greetings from <place>" plus one odd line.
const PC = document.createElement('canvas'); PC.width = 880; PC.height = 580; const pg = PC.getContext('2d'); let pcKey = '';
function drawCard(place, line2) {
  const g = pg, cw = 820, ch = 520; g.clearRect(0, 0, 880, 580); g.save(); g.translate(440, 290);
  g.fillStyle = '#FFF1D6'; g.fillRect(-cw / 2, -ch / 2, cw, ch);
  g.globalCompositeOperation = 'destination-out';
  for (let i = -cw / 2 + 16; i <= cw / 2; i += 32) { g.beginPath(); g.arc(i, -ch / 2, 11, 0, 7); g.fill(); g.beginPath(); g.arc(i, ch / 2, 11, 0, 7); g.fill(); }
  for (let j = -ch / 2 + 16; j <= ch / 2; j += 32) { g.beginPath(); g.arc(-cw / 2, j, 11, 0, 7); g.fill(); g.beginPath(); g.arc(cw / 2, j, 11, 0, 7); g.fill(); }
  g.globalCompositeOperation = 'source-over';
  g.strokeStyle = '#DCC8A5'; g.lineWidth = 5; g.strokeRect(-cw / 2 + 26, -ch / 2 + 26, cw - 52, ch - 52);
  // stamp: a little staircase with the dashed line across it
  g.save(); g.translate(cw / 2 - 118, -ch / 2 + 122); g.rotate(0.07); g.fillStyle = '#FFC83D'; g.fillRect(-66, -80, 132, 160);
  g.strokeStyle = '#1b1b2f'; g.lineWidth = 4; g.strokeRect(-54, -68, 108, 136);
  g.fillStyle = '#2A7F88'; g.fillRect(-52, -66, 104, 132); g.fillStyle = '#D9B27A'; g.strokeStyle = '#1b1b2f'; g.lineWidth = 3;
  for (let i = 0; i < 5; i++) { g.fillRect(-46 + i * 19, 44 - i * 20, 98 - i * 19, 22 + i * 20 - (i ? 0 : 0)); g.strokeRect(-46 + i * 19, 44 - i * 20, 98 - i * 19, 20); }
  g.setLineDash([9, 7]); g.strokeStyle = '#E8413A'; g.lineWidth = 6; g.beginPath(); g.moveTo(2, -62); g.lineTo(2, 62); g.stroke(); g.setLineDash([]); g.restore();
  g.strokeStyle = 'rgba(40,60,120,0.5)'; g.lineWidth = 5; g.beginPath(); g.arc(cw / 2 - 200, -ch / 2 + 205, 46, 0, 7); g.stroke();
  g.textAlign = 'left'; g.textBaseline = 'alphabetic'; const x0 = -cw / 2 + 62, maxw = cw - 62 - 250;
  g.fillStyle = '#E8413A'; g.font = 'italic 700 58px "Crimson Text", Georgia, serif'; g.fillText('Greetings from', x0 + 2, -ch / 2 + 118);
  let fs = 104; g.font = `900 ${fs}px Inter`; while (g.measureText(place).width > maxw && fs > 52) { fs -= 2; g.font = `900 ${fs}px Inter`; }
  g.fillStyle = '#1b1b2f'; g.fillText(place, x0, -ch / 2 + 140 + fs * 0.86);
  let f2 = 64; g.font = `800 ${f2}px Inter`; while (g.measureText(line2).width > cw - 124 && f2 > 40) { f2 -= 2; g.font = `800 ${f2}px Inter`; }
  g.fillText(line2, x0 + 2, -ch / 2 + 340);
  g.strokeStyle = '#DCC8A5'; g.lineWidth = 4; g.beginPath(); g.moveTo(x0 + 2, ch / 2 - 110); g.lineTo(cw / 2 - 62, ch / 2 - 110); g.stroke();
  g.font = '900 46px Inter'; g.fillText('ODD POSTCARDS', x0 + 2, ch / 2 - 56);
  g.textAlign = 'right'; g.fillStyle = '#7a6a55'; g.font = '700 36px Inter'; g.fillText('@oddpostcards', cw / 2 - 62, ch / 2 - 58);
  g.restore();
}
function postcard(t, t0, place, line2) {
  const k = seg(t, t0, t0 + 0.45); if (k <= 0) return;
  if (pcKey !== place + line2) { drawCard(place, line2); pcKey = place + line2; }
  const e = eback(k); ctx.save(); ctx.translate(W / 2, 560 + (1 - e) * 900); ctx.rotate(lerp(-0.5, -0.045, e));
  ctx.globalAlpha = 0.3; ctx.filter = 'blur(8px)'; ctx.fillStyle = '#000'; ctx.fillRect(-396, -240, 820, 520); ctx.filter = 'none'; ctx.globalAlpha = 1;
  ctx.drawImage(PC, -440, -290); ctx.restore();
}

// =====================================================================================  TIMELINE
function chip(t) {                     // top left: place and time. Under it, during the wartime scenes, whose account this is.
  const era = t < 28.85 ? 'La Cure, 1940s' : (t < 32.72 ? 'La Cure, end of the war' : (t < 35.05 ? 'La Cure' : (t < 57.1 ? 'La Cure, winter 1862 to 1863' : 'La Cure')));
  const a = 1 - seg(t, T(13, 'halfway') - 0.1, T(13, 'halfway') + 0.1); if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; ctx.font = '800 38px Inter'; const w = ctx.measureText(era).width + 122;
  ctx.fillStyle = 'rgba(16,22,48,0.82)'; ctx.beginPath(); ctx.roundRect(48, 128, w, 76, 38); ctx.fill(); ctx.fillStyle = '#E8413A'; ctx.beginPath(); ctx.arc(92, 160, 17, 0, 7); ctx.fill(); ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(92, 177); ctx.lineTo(92, 192); ctx.stroke();
  ctx.fillStyle = '#FFFFFF'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillText(era, 126, 168); ctx.restore();
  if (t < 28.85) label('as the family tells it', 64, 246, { size: 34, weight: 700, align: 'left', padx: 16, bg: PAPER, color: INK, a: a * 0.96 });
}
const CUTS = [4.05, 7.95, 9.72, 11.95, 13.45, 15.25, 16.22, 18.1, 21.25, 26.75, 28.85, 32.72, 41.98, 48.38, 54.9, 57.1, 58.02, 59.35];
export function frame(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  if (t < 4.05) sStop(t, 1);
  else if (t < 7.95) sFrom40(t, 1);
  else if (t < 9.72) sHide(t, 1);
  else if (t < 11.95) sSays(t, 1);
  else if (t < 13.45) sBluff(t, 1);
  else if (t < 15.25) sOneRoof(t, 1);
  else if (t < 16.22) sOneStair(t, 1);
  else if (t < 18.1) sNeutral(t, 1);
  else if (t < 21.25) sBoot(t, 1);
  else if (t < 26.75) sDown(t, 1);
  else if (t < 28.85) sLimits(t, 1);
  else if (t < 32.72) sEscape(t, 1);
  else if (t < 34.85) sPicture(t, 1);
  else if (t < 35.25) { sPicture(t, 1); sTreaty(t, ease(seg(t, 34.85, 35.25))); }
  else if (t < 41.98) sTreaty(t, 1);
  else if (t < 48.38) sBuild(t, 1);
  else if (t < 54.9) sRights(t, 1);
  else if (t < 57.1) sThrough(t, 1);
  else if (t < 58.02) sDining(t, 1);
  else if (t < 59.35) sAcross(t, 1);
  else sFree(t, 1);
  chip(t);
  let fl = 0; for (const c of CUTS) if (t >= c && t < c + 0.1) fl = Math.max(fl, (1 - (t - c) / 0.1) * 0.3);
  finish(t, { flash: fl });
}
window.frame = frame; window.DUR = TM.dur; window.ready = true;
