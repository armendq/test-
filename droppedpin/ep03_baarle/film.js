// Odd Postcards, episode 3: Baarle, the shop on the border and the front door that decides the country.
// Timeline and shots. window.frame(t) paints one frame onto #out.
import { THREE, W, H, ctx, clamp, lerp, seg, ease, eout, ein, eback, V, vlerp, rnd, toon, flat, mesh, box, cyl, sph, cone, lights, skyDome, glow, Toon, project, label, dashed, setCaptions, finish, paint, camera, aim } from './core.js';
import * as S from './sets.js';

const TM = await (await fetch('./timing.json')).json();
setCaptions(await (await fetch('./captions.json')).json());
const T = (l, w) => { const v = TM.w[`${l}:${w}`]; if (v === undefined) throw new Error(`no word ${l}:${w}`); return v; };
const cam = camera(38);
const blink = (t, ph = 0) => (((t * 0.9 + Math.abs(ph) * 0.37 + 0.6) % 2.7) > 2.57 ? 1 : 0);
const pop = (t, t0, d = 0.22) => (t < t0 ? 0 : eback(seg(t, t0, t0 + d)));
const talk = (t) => (Math.floor(t * 9) % 2 ? 'o' : 'flat');
const NL = S.NLC, BE = S.BEC, INK = '#101630', GOLD = '#FFD23F', PAPER = '#FFF1D6', TEALC = '#2A7F88', REDC = '#E8413A';
const nlLabel = (txt, x, y, o = {}) => label(txt, x, y, Object.assign({ size: 52, bg: NL }, o));
const beLabel = (txt, x, y, o = {}) => label(txt, x, y, Object.assign({ size: 52, bg: BE, color: '#FDDA24', border: '#EF3340' }, o));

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
const hide = (...cs) => cs.forEach(c => { c.mesh.visible = false; c.sh.visible = false; });
const MAN = { kind: 'man', coat: '#3E4E7A', coatD: '#2E3A5E', legs: '#2B2F3A', boots: '#3B2A20', scarf: '#E8413A', hair: '#2E2219' };
const CLERK = { kind: 'woman', coat: '#2F6F78', coatD: '#235860', apron: '#FFF1D6', legs: '#2B2F3A', boots: '#23262B', hair: '#6B4226' };
const OLD = { kind: 'woman', coat: '#7C6B9B', coatD: '#5E4F7A', apron: '#B8A9D2', legs: '#E7CDB0', boots: '#5A3A22', hair: '#E4E4E8' };
const SURV = { kind: 'man', coat: '#F08A24', coatD: '#C96E14', legs: '#2B3A67', boots: '#23262B', cap: '#F2C14E', hair: '#3B2A20' };
const Q = [
  { kind: 'woman', coat: '#C9534F', coatD: '#A8403C', apron: '#E07A6F', legs: '#2B3A67', boots: '#3B2A20', hair: '#2E2219' },
  { kind: 'man', coat: '#5A6B4E', coatD: '#44523B', legs: '#3B2A20', boots: '#23262B', cap: '#6B4A32', hair: '#6B4226' },
  { kind: 'man', coat: '#4E6FA8', coatD: '#3B5688', legs: '#2B2F3A', boots: '#23262B', hair: '#8A5A2B', scarf: '#F2C14E' },
];

// =====================================================================================  THE SHOP (2020)
const P = new THREE.Scene(); P.background = new THREE.Color(0x1F6F78);
lights(P, { pos: [-4, 11, 9], sunI: 1.6, hemi: 1.35, sky: 0xFFF0D6, ground: 0x2A5A60, span: 12 });
const SH = S.makeShop(P);
const man = mk(P, MAN), clerk = mk(P, CLERK), trav = mk(P, {});
function shop(t) { hide(man, clerk, trav); SH.tagOpen.visible = false; SH.tagShut.visible = false; cam.fov = 38; cam.updateProjectionMatrix(); }
const shake = (t) => 0.55 * Math.sin(t * 9);
function sOpen(t, a) {                 // line 1: the clerk will not sell him the shirts behind her
  shop(t); const k = ease(seg(t, 0, 3.55));
  aim(cam, vlerp(V(-0.15, 3.1, 7.3), V(0.0, 2.95, 6.6), k), V(0.15, 1.05, -0.5));
  put(man, t, -0.52, 0, 0.35, { armR: 1.55 + 0.08 * Math.sin(t * 6), armL: 0.3, look: [0.9, 0.1], brow: 0.6, mouth: t > 1.2 ? 'o' : 'smile', tilt: 0.06 });
  put(clerk, t, 0.72, 0, 0.1, { armL: 1.25, armR: 0.3, look: [shake(t), 0.1], brow: -0.4, mouth: 'flat' });
  put(trav, t, -1.2, 0, -2.3, { armR: 0.9 + 0.1 * Math.sin(t * 3), armL: 0.3, look: [0.7, 0.2], brow: 0.4, mouth: 'smile' });
  paint(P, cam, a); if (a < 1) return;
  nlLabel('NETHERLANDS', 270, 1345, { size: 46 }); beLabel('BELGIUM', W - 220, 1345, { size: 46 });
}
function sSays(t, a) {                 // line 3: "Sorry. The men's shirts are in Belgium."
  shop(t); const k = ease(seg(t, 10.3, 13.3));
  aim(cam, vlerp(V(0.35, 2.35, 5.6), V(0.45, 2.3, 5.0), k), V(0.35, 1.15, -0.5));
  const on = t > T(3, 'sorry') - 0.05 && t < 13.15;
  put(man, t, -0.48, 0, -0.1, { armR: 0.4, armL: 0.3, look: [0.8, 0], brow: t > T(3, 'belgium') ? 1 : -0.3, mouth: t > T(3, 'belgium') + 0.1 ? 'o' : 'flat' });
  put(clerk, t, 0.72, 0, 0.1, { armL: 0.3, armR: 2.3 + 0.06 * Math.sin(t * 8), look: [-0.7, 0.1], brow: 0.3, mouth: on ? talk(t) : 'smile' });
  paint(P, cam, a); if (a < 1) return;
  const s = pop(t, T(3, 'belgium') - 0.1); if (s > 0) { const [x] = project(V(1.6, 2.2, -1.4), cam); beLabel('BELGIUM  →', clamp(x, 280, W - 250), 360, { size: 60, scale: s }); }
  const s2 = pop(t, T(3, 'shirts') - 0.1); if (s2 > 0) label("men's shirts", W - 260, 470, { size: 44, scale: s2, bg: PAPER, color: INK, a: 0.95 });
}
function sAbove(t, a) {                // line 4: tape cuts the shop in half, baby clothes stay on sale on the Dutch side
  shop(t); const k = ease(seg(t, 13.3, 17.5));
  aim(cam, vlerp(V(0.2, 8.2, 8.2), V(0.1, 7.4, 7.0), k), V(0.0, 0.2, -0.9));
  const bb = seg(t, T(4, 'baby') - 0.1, T(4, 'baby') + 0.3);
  put(man, t, -0.7, 0, 0.6, { armL: 0.3, armR: 0.3, look: [0.6, -0.5], mouth: 'flat' });
  put(clerk, t, 0.75, 0, 0.3, { armL: 0.6, armR: 0.3, look: [-0.6, -0.5], mouth: 'smile' });
  put(trav, t, -1.85, 0, -0.3, { armR: 1.0, armL: 0.3, look: [0.2, -0.8], mouth: 'grin', brow: 0.4 });
  SH.tagOpen.visible = bb > 0; SH.tagOpen.position.set(-1.5, 1.25, -1.0); SH.tagOpen.rotation.set(-0.7, 0, 0); SH.tagOpen.scale.setScalar(Math.max(0.01, eback(bb)));
  paint(P, cam, a); if (a < 1) return;
  // grey veil over the Belgian half
  const g = ease(seg(t, T(4, 'half') - 0.2, T(4, 'half') + 0.3)); if (g > 0) { const p0 = project(V(0.22, 0, -4.2), cam), p1 = project(V(0.22, 0, 6), cam); ctx.save(); ctx.fillStyle = `rgba(40,44,56,${0.5 * g})`; ctx.beginPath(); ctx.moveTo(p0[0], -50); ctx.lineTo(p0[0], p0[1]); ctx.lineTo(p1[0], H + 50); ctx.lineTo(W + 50, H + 50); ctx.lineTo(W + 50, -50); ctx.closePath(); ctx.fill(); ctx.restore(); }
  const c = pop(t, T(4, 'half') - 0.05); if (c > 0) beLabel('BELGIUM: closed', W - 270, 330, { size: 50, scale: c, fit: true });
  const o = pop(t, T(4, 'dutch') - 0.15); if (o > 0) nlLabel('NETHERLANDS: open', 300, 430, { size: 50, scale: o, fit: true });
}
function paperCard(cx, cy, w, h, rot, sc, fn) {
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot); ctx.scale(sc, sc); ctx.globalAlpha = 0.28; ctx.fillStyle = '#000'; ctx.filter = 'blur(8px)'; ctx.fillRect(-w / 2 + 10, -h / 2 + 16, w, h); ctx.filter = 'none'; ctx.globalAlpha = 1;
  ctx.fillStyle = PAPER; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.strokeStyle = '#DCC8A5'; ctx.lineWidth = 5; ctx.strokeRect(-w / 2 + 16, -h / 2 + 16, w - 32, h - 32); fn(ctx); ctx.restore();
}
function sLaw(t, a) {                  // line 5: Dutch law let it stay open. It closed its Belgian half anyway.
  shop(t); const k = ease(seg(t, 17.5, 22.35));
  aim(cam, vlerp(V(1.9, 3.0, 6.2), V(1.5, 2.9, 5.5), k), V(0.9, 1.05, -1.2));
  const cl = T(5, 'closed'), pull = ease(seg(t, cl - 0.2, cl + 0.5));
  SH.tagShut.visible = t > cl - 0.1; const s0 = eback(seg(t, cl - 0.1, cl + 0.2)); SH.tagShut.scale.setScalar(Math.max(0.01, s0)); SH.tagShut.position.set(1.25, 2.0, -1.3); SH.tagShut.rotation.set(0, 0, 0.06 * Math.sin(t * 3));
  put(clerk, t, lerp(1.3, 0.62, pull), 0, lerp(-0.2, 0.45, pull), { walk: pull > 0 && pull < 1 ? t * 9 : 0, armL: pull > 0.1 ? 1.4 : 0.3, armR: 0.3, look: [-0.6, 0], brow: 0.2, mouth: 'flat' });
  put(man, t, -0.55, 0, 1.3, { armL: 0.3, armR: 0.3, look: [0.8, -0.1], brow: 0.8, mouth: t > cl ? 'o' : 'smile' });
  paint(P, cam, a); if (a < 1) return;
  const p = pop(t, T(5, 'dutch') - 0.1, 0.3), pe = 1 - seg(t, cl - 0.35, cl - 0.1);
  if (p > 0 && pe > 0) paperCard(W / 2, 470, 760, 330, -0.03, p * pe, (g) => {
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = INK; g.font = 'italic 700 58px "Crimson Text", Georgia, serif'; g.fillText('Dutch law', 0, -86);
    g.font = '900 60px Inter'; g.fillText('may stay open', 0, 0);
    const ok = pop(t, T(5, 'open') - 0.05); if (ok > 0) { g.save(); g.translate(250, 96); g.scale(ok, ok); g.strokeStyle = '#2E9E6A'; g.lineWidth = 16; g.lineCap = 'round'; g.beginPath(); g.moveTo(-34, 0); g.lineTo(-8, 26); g.lineTo(40, -32); g.stroke(); g.restore(); }
  });
  const an = pop(t, T(5, 'anyway') - 0.1); if (an > 0) beLabel('Belgian half: shut anyway', W / 2, 1345, { size: 50, scale: an, fit: true });
  const so = pop(t, T(5, 'solidarity') - 0.05); if (so > 0) label('solidarity', W / 2, 1440, { size: 58, scale: so, bg: GOLD, color: INK });
}

// =====================================================================================  THE STREET (2020) and the row of houses
const X = new THREE.Scene(); X.fog = new THREE.Fog(0xCFE6DC, 60, 240);
skyDome(X, [[0, '#0F5E6B'], [0.4, '#58B3B0'], [0.497, '#F6E7C3'], [0.503, '#E3D5B6'], [1, '#E3D5B6']], 300);
lights(X, { pos: [8, 16, 12], span: 22 });
const ST = S.makeStreet(X); const pin = S.makePin(3.0); X.add(pin);
const letter = S.makeLetter(); X.add(letter); letter.visible = false;
const qp = Q.map(o => mk(X, o)), xtrav = mk(X, {}), doorman = mk(X, CLERK);
// the row of houses for the front-door rule, away from the main street at x = 40
const ROWX = 40; const row = [[-2.7, 2, 'nl', 0x3D3D46, -0.5], [0, 0, 'be', 0x2F4F57, 0.45], [2.7, 3, 'be', 0x2A5A60, -0.5]].map(([x, b, pl, rf, dx]) => S.house(X, ROWX + x, -0.2, { w: 2.5, b, roof: rf, dx, wins: [[dx > 0 ? -0.55 : 0.55, 1.0]], plate: pl }));
box(14, 0.03, 2.6, toon(0xBFB397), { p: [ROWX, 0.015, 3.0], to: X, cast: false });
const rowLine = S.dashes(X, V(ROWX - 0.15, 0.05, 9), V(ROWX - 0.15, 0.05, -6), 0.45, 0.16, 0.03);
const rowLineUp = S.dashes(X, V(ROWX - 0.15, 0.06, 0.93), V(ROWX - 0.15, 2.18, 0.93), 0.26, 0.1, 0.04);
// the moving door: a stand-in carried by the traveler in the last shot
const mid = row[1]; const plateMid = mid.plate; mid.door.add(plateMid); plateMid.position.set(0.0, 1.5, 0.04);
function street(t) { ST.trees.forEach(g => g.visible = true); hide(...qp, xtrav, doorman); pin.visible = false; letter.visible = false; cam.fov = 38; cam.updateProjectionMatrix(); mid.door.position.set(0.45, 0, 1.12); mid.door.rotation.set(0, 0, 0); plateMid.material.map = S.FLAG.be; }
function sTown(t, a) {                 // line 2: March 2020. Belgium shut its shops, the Netherlands did not. The line runs through this one.
  street(t); const k = ease(seg(t, 3.55, 10.3));
  aim(cam, vlerp(V(-1.2, 19, 21), V(-0.4, 7.5, 12.5), k), vlerp(V(0, 0.6, 0), V(0, 1.4, 0), k));
  const hit = 4.2, fall = ein(seg(t, 3.6, hit)), wob = t > hit ? Math.exp(-(t - hit) * 7) * Math.sin((t - hit) * 34) * 0.2 : 0;
  pin.visible = true; pin.position.set(0.5 + 0.5 * (1 - fall), 3.75 + 16 * (1 - fall), 0.2); pin.rotation.z = -0.2 + wob;
  paint(X, cam, a); if (a < 1) return;
  if (t > hit && t < hit + 0.45) { const [x, y] = project(V(0.5, 3.75, 0.2), cam), q = seg(t, hit, hit + 0.45); ctx.save(); ctx.globalAlpha = (1 - q) * 0.95; ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(x, y, 24 + q * 240, 0, 7); ctx.stroke(); ctx.restore(); }
  const g = ease(seg(t, T(2, 'shut') - 0.1, T(2, 'shut') + 0.5)); if (g > 0) { const p0 = project(V(0, 0, -30), cam), p1 = project(V(0, 0, 14), cam); ctx.save(); ctx.fillStyle = `rgba(36,40,52,${0.45 * g})`; ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.lineTo(p1[0] + (p1[0] - p0[0]) * 3, H + 400); ctx.lineTo(W + 600, H + 400); ctx.lineTo(W + 600, p0[1] - 400); ctx.closePath(); ctx.fill(); ctx.restore(); }
  const y0 = pop(t, T(2, 'march') - 0.05); if (y0 > 0) label('March 2020', W / 2, 330, { size: 84, weight: 900, scale: y0, bg: PAPER, color: INK });
  const b = pop(t, T(2, 'belgium') - 0.05); if (b > 0) { beLabel('BELGIUM', W - 230, 1345, { size: 54, scale: b }); label('shops shut', W - 230, 1431, { size: 44, scale: b }); }
  const n = pop(t, T(2, 'netherlands') - 0.05); if (n > 0) { nlLabel('NETHERLANDS', 250, 1345, { size: 50, scale: n }); label('open', 250, 1431, { size: 44, scale: n }); }
  const th = pop(t, T(2, 'through') - 0.1); if (th > 0) { const [x, y] = project(V(0, 3.9, 0), cam); label('↓', x, y - 70, { size: 110, weight: 900, scale: th, bg: null, color: GOLD }); }
}
function sMayor(t, a) {                // line 6: even the Dutch mayor asked shops to follow Belgian limits. One customer per 10 m2.
  street(t); ST.trees.forEach(g => g.visible = false); const k = ease(seg(t, 22.35, 27.8));
  const hx = ST.qshop.g.position.x;
  aim(cam, vlerp(V(hx + 0.1, 3.3, 11.2), V(hx + 0.3, 3.1, 10.2), k), V(hx + 0.4, 1.0, 1.4));
  // the queue: three people outside, one is let in at "one customer"
  const go = seg(t, T(6, 'one') - 0.1, T(6, 'one') + 0.9);
  put(qp[0], t, hx - 0.45, 0, lerp(2.2, 1.35, ease(go)), { walk: go > 0 && go < 1 ? t * 9 : 0, armL: 0.3, armR: 0.3, look: [0, 0.2], mouth: 'smile' });
  if (go >= 1) qp[0].mesh.visible = false;
  put(qp[1], t, hx + 0.35, 0, 2.9, { armL: 0.3, armR: 0.3, look: [-0.6, 0.1], mouth: 'flat', brow: -0.3 });
  put(qp[2], t, hx + 1.15, 0, 3.6, { armL: 0.3, armR: 0.3, look: [-0.7, 0.1], mouth: 'flat', brow: 0.3 });
  paint(X, cam, a); if (a < 1) return;
  const l = pop(t, T(6, 'mayor') - 0.15, 0.35), le = 1 - seg(t, T(6, 'one') - 0.3, T(6, 'one') - 0.05);
  if (l > 0 && le > 0) paperCard(W / 2, 600, 700, 760, 0.03, l * le, (g) => {
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = INK; g.font = '900 52px Inter'; g.fillText('FROM THE MAYOR', 0, -280); g.fillStyle = '#7a6a55'; g.font = '700 34px Inter'; g.fillText('Baarle-Nassau, Netherlands', 0, -222);
    g.strokeStyle = '#DCC8A5'; g.lineWidth = 5; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(-270, -150 + i * 46); g.lineTo(270 - (i === 2 ? 160 : 0), -150 + i * 46); g.stroke(); }
    g.fillStyle = INK; g.font = '900 56px Inter'; g.fillText('Please follow', 0, 20); g.fillText('the Belgian limits', 0, 90);
    const fl = pop(t, T(6, 'belgian') - 0.05); if (fl > 0) { g.save(); g.translate(0, 210); g.scale(fl, fl); g.fillStyle = '#1b1b1b'; g.fillRect(-90, -50, 60, 100); g.fillStyle = '#FDDA24'; g.fillRect(-30, -50, 60, 100); g.fillStyle = '#EF3340'; g.fillRect(30, -50, 60, 100); g.restore(); }
  });
  const o = pop(t, T(6, 'one') - 0.05); if (o > 0) { label('1 customer', W / 2, 330, { size: 86, weight: 900, scale: o, bg: GOLD, color: INK }); }
  const m2 = pop(t, T(6, 'per') - 0.05); if (m2 > 0) label('per 10 m²', W / 2, 440, { size: 64, scale: m2 });
  const dl = pop(t, T(6, 'dutch') - 0.05); if (dl > 0 && le > 0) nlLabel('NETHERLANDS', 250, 1345, { size: 46, scale: dl });
}
function sRow(t, a) {                  // line 12: where the line cuts a house, the front door decides the country
  street(t); const k = ease(seg(t, 51.0, 54.9));
  aim(cam, vlerp(V(ROWX - 0.4, 3.8, 14.5), V(ROWX - 0.2, 3.3, 12.8), k), V(ROWX - 0.1, 1.1, 0));
  const dd = pop(t, T(12, 'decides') - 0.1);
  row.forEach((h, i) => { const s = 1 + 0.25 * Math.max(0, Math.sin(seg(t, T(12, 'front') + i * 0.15, T(12, 'front') + i * 0.15 + 0.5) * Math.PI)); h.plate.scale.setScalar(s); });
  paint(X, cam, a); if (a < 1) return;
  const c = pop(t, T(12, 'cuts') - 0.05); if (c > 0) { nlLabel('NETHERLANDS', 260, 330, { size: 50, scale: c }); beLabel('BELGIUM', W - 230, 330, { size: 52, scale: c }); }
  if (dd > 0) { row.forEach((h) => { const p = project(h.door.getWorldPosition(new THREE.Vector3()).add(V(0, 1.75, 0.2)), cam); label('↓', p[0], p[1] - 40, { size: 84, weight: 900, scale: dd, bg: null, color: GOLD }); }); label('the front door decides', W / 2, 440, { size: 50, scale: dd, bg: GOLD, color: INK }); }
}
function sMove(t, a) {                 // line 13: here you change country by moving your front door. The traveler carries the door across the line.
  street(t); const k = ease(seg(t, 54.9, TM.dur));
  aim(cam, vlerp(V(ROWX + 0.2, 3.2, 10.4), V(ROWX + 0.1, 3.1, 9.6), k), V(ROWX - 0.1, 0.75, 0.4));
  const mv = ease(seg(t, T(13, 'change') - 0.2, T(13, 'moving') + 0.25));
  const dx = lerp(0.45, -0.75, mv), lift = Math.sin(mv * Math.PI) * 0.5;
  mid.door.position.set(dx, lift, 1.12 + Math.sin(mv * Math.PI) * 0.5);
  plateMid.material.map = mv > 0.5 ? S.FLAG.nl : S.FLAG.be; plateMid.scale.setScalar(1 + 0.3 * Math.max(0, Math.sin(seg(t, T(13, 'moving') - 0.1, T(13, 'moving') + 0.4) * Math.PI)));
  put(xtrav, t, ROWX + lerp(1.25, -0.05, mv), 0, 1.75, { walk: mv > 0 && mv < 1 ? t * 9 : 0, armL: mv > 0 && mv < 1 ? 2.3 : 0.6, armR: mv > 0 && mv < 1 ? 2.3 : 0.6, look: [-0.7, 0.4], brow: 0.5, mouth: mv >= 1 ? 'grin' : 'o' });
  paint(X, cam, a); if (a < 1) return;
  nlLabel('NETHERLANDS', 260, 330, { size: 50 }); beLabel('BELGIUM', W - 230, 330, { size: 52 });
  postcard(t, T(13, 'front') - 0.15, 'BAARLE', 'Country: see front door');
}

// =====================================================================================  THE HOUSE OF 1995
const Y = new THREE.Scene(); Y.fog = new THREE.Fog(0xE4EFE0, 50, 200);
skyDome(Y, [[0, '#2A7F88'], [0.4, '#8CCBC4'], [0.497, '#FBF1DA'], [0.503, '#DCE6C8'], [1, '#DCE6C8']], 300);
lights(Y, { pos: [-7, 15, 12], span: 16, sun: 0xFFE6C0 });
const HS = S.makeHouse95(Y); const HH = HS.h;
const plate95 = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.24), new THREE.MeshBasicMaterial({ map: S.FLAG.be, side: THREE.DoubleSide })); HH.door.add(plate95); plate95.position.set(0, 1.52, 0.05);
const old = mk(Y, OLD), sv = [mk(Y, SURV), mk(Y, Object.assign({}, SURV, { coat: '#F2A33A', cap: '#E8413A' }))], ytrav = mk(Y, {});
const LINE_OLD = -2.4, LINE_NEW = -0.22;
function yard(t) { hide(old, ...sv, ytrav); HS.tripod.visible = false; HS.pole.visible = false; HS.lineUp.visible = false; HS.line.position.x = LINE_OLD; HH.door.position.set(-0.6, 0, 1.32); HH.wins[0].position.set(0.6, 1.05, 1.32); plate95.material.map = S.FLAG.be; cam.fov = 38; cam.updateProjectionMatrix(); }
function calendar(t, t0) {             // a calendar sheet flips from 2020 back to 1995
  const k = seg(t, t0, t0 + 0.9); if (k <= 0 || t > t0 + 2.4) return; const a = 1 - seg(t, t0 + 2.0, t0 + 2.4);
  ctx.save(); ctx.globalAlpha = a; ctx.translate(W / 2, 470);
  ctx.fillStyle = PAPER; ctx.beginPath(); ctx.roundRect(-230, -170, 460, 340, 22); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.stroke();
  ctx.fillStyle = REDC; ctx.beginPath(); ctx.roundRect(-230, -170, 460, 84, [22, 22, 0, 0]); ctx.fill(); ctx.stroke();
  const yr = k < 0.55 ? Math.round(lerp(2020, 1995, ease(k / 0.55))) : 1995;
  ctx.font = '900 150px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = INK; ctx.fillText(String(yr), 0, 50); ctx.restore();
}
function sHome(t, a) {                 // line 7: in 1995 this border nearly moved a woman out of her own country
  yard(t); const k = ease(seg(t, 27.8, 32.45));
  aim(cam, vlerp(V(-3.4, 5.6, 13.5), V(-1.6, 3.0, 9.8), k), V(-0.4, 1.2, 0.8));
  put(old, t, -0.15, 0, 2.05, { armL: 0.3, armR: 1.2 + 0.25 * Math.sin(t * 3), look: [-0.4, 0.2], brow: 0.3, mouth: 'smile' });
  paint(Y, cam, a); if (a < 1) return;
  calendar(t, 27.8);
  const b = pop(t, T(7, 'own') - 0.1); if (b > 0) beLabel('BELGIUM', W - 230, 1345, { size: 52, scale: b });
}
function sSurvey(t, a) {               // line 8: new surveys found her Belgian house had its front door in the Netherlands
  yard(t); const k = ease(seg(t, 32.45, 36.25));
  aim(cam, vlerp(V(-0.4, 7.4, 14.2), V(-0.2, 6.6, 12.6), k), V(-0.3, 0.9, 0.8));
  const sl = ease(seg(t, T(8, 'found') - 0.1, T(8, 'front') + 0.2)); HS.line.position.x = lerp(LINE_OLD, LINE_NEW, sl); HS.lineUp.visible = sl >= 1; HS.lineUp.position.x = LINE_NEW;
  HS.tripod.visible = true; HS.tripod.position.set(-3.6, 0, 4.4); HS.pole.visible = true; HS.pole.position.set(lerp(LINE_OLD, LINE_NEW, sl), 0, 3.4);
  put(sv[0], t, -4.2, 0, 4.7, { armL: 0.3, armR: 1.4, look: [0.9, -0.1], brow: 0.5, mouth: 'flat' });
  put(sv[1], t, lerp(LINE_OLD, LINE_NEW, sl) + 0.45, 0, 3.55, { walk: sl > 0 && sl < 1 ? t * 9 : 0, armL: 1.7, armR: 0.3, look: [-0.8, 0], mouth: 'smile' });
  const fl = seg(t, T(8, 'netherlands') - 0.2, T(8, 'netherlands') + 0.1); plate95.material.map = fl > 0.5 ? S.FLAG.nl : S.FLAG.be;
  put(old, t, 1.05, 0, 2.3, { armL: 0.3, armR: 0.3, look: [-0.8, 0], brow: fl > 0 ? 1 : 0.2, mouth: fl > 0 ? 'o' : 'smile' });
  paint(Y, cam, a); if (a < 1) return;
  const h = pop(t, T(8, 'house') - 0.1); if (h > 0) { const p = project(V(0.7, 2.9, 0.8), cam); beLabel('BELGIUM', clamp(p[0] + 60, 230, W - 230), 330, { size: 54, scale: h }); }
  const d = pop(t, T(8, 'netherlands') - 0.05); if (d > 0) { const p = project(V(-0.6, 1.3, 1.4), cam); nlLabel('NETHERLANDS', clamp(p[0] - 90, 270, W - 270), 440, { size: 52, scale: d }); label('front door', clamp(p[0] - 90, 270, W - 270), 530, { size: 42, scale: d }); }
}
function sStay(t, a) {                 // line 9: she was 84, about to emigrate without moving
  yard(t); const k = ease(seg(t, 36.25, 39.45));
  HS.line.position.x = LINE_NEW; HS.lineUp.visible = true; HS.lineUp.position.x = LINE_NEW; plate95.material.map = S.FLAG.nl;
  aim(cam, vlerp(V(0.6, 2.2, 6.6), V(0.5, 2.1, 5.8), k), V(0.2, 1.3, 0.8));
  put(old, t, 0.55, 0, 2.05, { armL: 0.3, armR: 0.3, look: [-0.3 + 0.2 * Math.sin(t * 1.5), 0.1], brow: 0.8, mouth: 'flat', tilt: 0.02 * Math.sin(t * 2) });
  paint(Y, cam, a); if (a < 1) return;
  const e = pop(t, T(9, 'eighty-four') - 0.1); if (e > 0) label('84', W - 230, 360, { size: 120, weight: 900, scale: e, bg: null });
  const m = pop(t, T(9, 'emigrate') - 0.1); if (m > 0) { paperCard(W / 2 - 60, 500, 600, 170, -0.04, m, (g) => { g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = INK; g.font = '700 38px Inter'; g.fillText('MOVING TO:', 0, -34); g.font = '900 50px Inter'; g.fillStyle = '#B5652A'; g.fillText('THE NETHERLANDS', 0, 28); }); }
  const n = pop(t, T(9, 'moving') - 0.05); if (n > 0) label('without moving', W / 2, 640, { size: 56, scale: n, bg: GOLD, color: INK });
}
function sSwap(t, a) {                 // line 10: the front door and the window beside it swap places. She stays in Belgium.
  yard(t); const k = ease(seg(t, 39.45, 44.1));
  HS.line.position.x = LINE_NEW; HS.lineUp.visible = true; HS.lineUp.position.x = LINE_NEW;
  aim(cam, vlerp(V(-0.3, 3.6, 12.6), V(-0.2, 3.4, 11.6), k), V(-0.1, 1.15, 0.8));
  const s = ease(seg(t, T(10, 'front') - 0.1, T(10, 'places') + 0.2)), out = Math.sin(s * Math.PI) * 0.6;
  HH.door.position.set(lerp(-0.6, 0.6, s), 0, 1.32 + out); HH.wins[0].position.set(lerp(0.6, -0.6, s), 1.05, 1.32 + out * 0.6);
  plate95.material.map = s > 0.5 ? S.FLAG.be : S.FLAG.nl;
  const st = t > T(10, 'stayed') - 0.1;
  put(old, t, 1.2, 0, 2.4, { armL: 0.3, armR: st ? 2.4 + 0.25 * Math.sin(t * 8) : 0.3, look: [-0.6, 0], brow: st ? 0.3 : 0.9, mouth: st ? 'grin' : 'o' });
  put(ytrav, t, -1.45, 0, 3.3, { armL: st ? 2.4 + 0.25 * Math.sin(t * 8 + 1) : 0.4, armR: 0.3, look: [0.7, 0], brow: 0.5, mouth: st ? 'grin' : 'o' });
  paint(Y, cam, a); if (a < 1) return;
  const w = pop(t, T(10, 'swapped') - 0.1); if (w > 0) label('swapped', W / 2, 330, { size: 70, weight: 900, scale: w, bg: GOLD, color: INK });
  const b = pop(t, T(10, 'belgium') - 0.1); if (b > 0) { beLabel('BELGIUM  ✓', W / 2, 440, { size: 60, scale: b }); }
  nlLabel('NETHERLANDS', 260, 1345, { size: 44 });
}

// =====================================================================================  THE MAP
const M = new THREE.Scene(); M.background = new THREE.Color(0x17535B);
lights(M, { pos: [-4, 14, 6], span: 10, sunI: 1.5, hemi: 1.4, sky: 0xFFF1D6 });
const MP = S.makeMapTable(M); const mtrav = mk(M, { h: 1.5 });
let mapN = -1, mapPop = -1;
function sMap(t, a) {                  // line 11: 22 pieces of Belgium inside the Netherlands. The patchwork began with a land deal in 1198.
  hide(mtrav); cam.fov = 38; cam.updateProjectionMatrix(); const k = ease(seg(t, 44.1, 51.0));
  aim(cam, vlerp(V(0, 10.6, 5.6), V(0, 9.8, 4.6), k), V(0, 0, 0.2));
  const t0 = T(11, 'is') - 0.3, t1 = T(11, 'twenty-two') + 0.5, run = seg(t, t0, t1), n = Math.round(22 * run), pp = n > 0 ? seg(t, t0 + (n - 1) / 22 * (t1 - t0), t0 + n / 22 * (t1 - t0)) : 1;
  const pq = Math.round(eback(clamp(pp * 1.3)) * 20) / 20; if (n !== mapN || pq !== mapPop) { S.drawMap(MP, n, { pop: pq }); mapN = n; mapPop = pq; }
  put(mtrav, t, 1.55, 0.02, 1.9, { armL: 2.0 + 0.1 * Math.sin(t * 4), armR: 0.3, look: [-0.6, -0.5], brow: 0.6, mouth: 'grin' });
  paint(M, cam, a); if (a < 1) return;
  const c = pop(t, t0); nlLabel('NETHERLANDS', 260, 330, { size: 50 }); if (c > 0) { label(String(n), W - 170, 350, { size: 140, weight: 900, scale: c, bg: null, color: '#FDDA24' }); beLabel('pieces of Belgium', W - 250, 470, { size: 40, scale: c, fit: true }); }
  const d = pop(t, T(11, 'land') - 0.15, 0.3); if (d > 0) { ctx.save(); ctx.translate(210, 560); ctx.rotate(-0.15); ctx.scale(d, d); ctx.fillStyle = '#B3262B'; ctx.beginPath(); for (let i = 0; i < 24; i++) { const an = i / 24 * Math.PI * 2, r = i % 2 ? 118 : 132; ctx.lineTo(Math.cos(an) * r, Math.sin(an) * r); } ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#7A1418'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, 0, 96, 0, 7); ctx.stroke(); ctx.fillStyle = '#FFF1D6'; ctx.font = '900 64px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('1198', 0, -8); ctx.font = '800 26px Inter'; ctx.fillText('LAND DEAL', 0, 44); ctx.restore(); }
  const sc = pop(t, T(11, 'patchwork') - 0.1); if (sc > 0) label('schematic map', W / 2, 1460, { size: 32, weight: 700, scale: sc, bg: 'rgba(16,22,48,0.7)', a: 0.9 });
}

// ---------- end card: a postcard flips in. "Greetings from <place>" plus one odd line. Running number and the next stop.
const PC = document.createElement('canvas'); PC.width = 880; PC.height = 580; const pg = PC.getContext('2d'); let pcKey = '';
function drawCard(place, line2) {
  const g = pg, cw = 820, ch = 520; g.clearRect(0, 0, 880, 580); g.save(); g.translate(440, 290);
  g.fillStyle = '#FFF1D6'; g.fillRect(-cw / 2, -ch / 2, cw, ch);
  g.globalCompositeOperation = 'destination-out';
  for (let i = -cw / 2 + 16; i <= cw / 2; i += 32) { g.beginPath(); g.arc(i, -ch / 2, 11, 0, 7); g.fill(); g.beginPath(); g.arc(i, ch / 2, 11, 0, 7); g.fill(); }
  for (let j = -ch / 2 + 16; j <= ch / 2; j += 32) { g.beginPath(); g.arc(-cw / 2, j, 11, 0, 7); g.fill(); g.beginPath(); g.arc(cw / 2, j, 11, 0, 7); g.fill(); }
  g.globalCompositeOperation = 'source-over';
  g.strokeStyle = '#DCC8A5'; g.lineWidth = 5; g.strokeRect(-cw / 2 + 26, -ch / 2 + 26, cw - 52, ch - 52);
  // stamp: a little house with its door on one side of a dashed line
  g.save(); g.translate(cw / 2 - 118, -ch / 2 + 122); g.rotate(0.07); g.fillStyle = '#FFC83D'; g.fillRect(-66, -80, 132, 160);
  g.strokeStyle = '#1b1b2f'; g.lineWidth = 4; g.strokeRect(-54, -68, 108, 136);
  g.fillStyle = '#2A7F88'; g.fillRect(-52, -66, 104, 132);
  g.fillStyle = '#B5654A'; g.fillRect(-36, -6, 72, 56); g.strokeRect(-36, -6, 72, 56); g.fillStyle = '#2F4F57'; g.beginPath(); g.moveTo(-44, -6); g.lineTo(0, -42); g.lineTo(44, -6); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#1F6F78'; g.fillRect(12, 16, 16, 34); g.strokeRect(12, 16, 16, 34); g.fillStyle = '#9ED8E8'; g.fillRect(-26, 10, 20, 18); g.strokeRect(-26, 10, 20, 18);
  g.setLineDash([9, 7]); g.strokeStyle = '#E8413A'; g.lineWidth = 6; g.beginPath(); g.moveTo(4, -62); g.lineTo(4, 62); g.stroke(); g.setLineDash([]); g.restore();
  // postmark with the running number
  g.save(); g.translate(cw / 2 - 236, -ch / 2 + 196); g.rotate(-0.18); g.strokeStyle = 'rgba(40,60,120,0.6)'; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, 52, 0, 7); g.stroke(); g.beginPath(); g.arc(0, 0, 40, 0, 7); g.stroke();
  g.fillStyle = 'rgba(40,60,120,0.75)'; g.font = '900 30px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('No. 3', 0, 2); g.restore();
  g.textAlign = 'left'; g.textBaseline = 'alphabetic'; const x0 = -cw / 2 + 62, maxw = cw - 62 - 300;
  g.fillStyle = '#E8413A'; g.font = 'italic 700 58px "Crimson Text", Georgia, serif'; g.fillText('Greetings from', x0 + 2, -ch / 2 + 118);
  let fs = 104; g.font = `900 ${fs}px Inter`; while (g.measureText(place).width > maxw && fs > 52) { fs -= 2; g.font = `900 ${fs}px Inter`; }
  g.fillStyle = '#1b1b2f'; g.fillText(place, x0, -ch / 2 + 140 + fs * 0.86);
  let f2 = 60; g.font = `800 ${f2}px Inter`; while (g.measureText(line2).width > cw - 124 && f2 > 40) { f2 -= 2; g.font = `800 ${f2}px Inter`; }
  g.fillText(line2, x0 + 2, -ch / 2 + 330);
  g.fillStyle = '#2A7F88'; g.font = '800 34px Inter'; g.fillText('Next stop: Hans Island', x0 + 2, -ch / 2 + 386);
  g.strokeStyle = '#DCC8A5'; g.lineWidth = 4; g.beginPath(); g.moveTo(x0 + 2, ch / 2 - 110); g.lineTo(cw / 2 - 62, ch / 2 - 110); g.stroke();
  g.fillStyle = '#1b1b2f'; g.font = '900 46px Inter'; g.fillText('ODD POSTCARDS', x0 + 2, ch / 2 - 56);
  g.textAlign = 'right'; g.fillStyle = '#7a6a55'; g.font = '700 36px Inter'; g.fillText('@oddpostcards', cw / 2 - 62, ch / 2 - 58);
  g.restore();
}
function postcard(t, t0, place, line2) {
  const k = seg(t, t0, t0 + 0.45); if (k <= 0) return;
  if (pcKey !== place + line2) { drawCard(place, line2); pcKey = place + line2; }
  const e = eback(k); ctx.save(); ctx.translate(W / 2, 600 + (1 - e) * 900); ctx.rotate(lerp(-0.5, -0.045, e));
  ctx.globalAlpha = 0.3; ctx.filter = 'blur(8px)'; ctx.fillStyle = '#000'; ctx.fillRect(-396, -240, 820, 520); ctx.filter = 'none'; ctx.globalAlpha = 1;
  ctx.drawImage(PC, -440, -290); ctx.restore();
}

// =====================================================================================  TIMELINE
function chip(t) {                     // top left: place and time
  const era = t < 27.8 ? 'Baarle, March 2020' : (t < 44.1 ? 'Baarle, 1995' : 'Baarle');
  const a = 1 - seg(t, T(13, 'front') - 0.2, T(13, 'front')); if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; ctx.font = '800 38px Inter'; const w = ctx.measureText(era).width + 122;
  ctx.fillStyle = 'rgba(16,22,48,0.82)'; ctx.beginPath(); ctx.roundRect(48, 128, w, 76, 38); ctx.fill(); ctx.fillStyle = '#E8413A'; ctx.beginPath(); ctx.arc(92, 160, 17, 0, 7); ctx.fill(); ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(92, 177); ctx.lineTo(92, 192); ctx.stroke();
  ctx.fillStyle = '#FFFFFF'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillText(era, 126, 168); ctx.restore();
}
const CUTS = [3.55, 10.3, 13.3, 17.5, 22.35, 27.8, 32.45, 36.25, 39.45, 44.1, 51.0, 54.9];
export function frame(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  if (t < 3.55) sOpen(t, 1);
  else if (t < 10.3) sTown(t, 1);
  else if (t < 13.3) sSays(t, 1);
  else if (t < 17.5) sAbove(t, 1);
  else if (t < 22.35) sLaw(t, 1);
  else if (t < 27.8) sMayor(t, 1);
  else if (t < 32.45) sHome(t, 1);
  else if (t < 36.25) sSurvey(t, 1);
  else if (t < 39.45) sStay(t, 1);
  else if (t < 44.1) sSwap(t, 1);
  else if (t < 51.0) sMap(t, 1);
  else if (t < 54.9) sRow(t, 1);
  else sMove(t, 1);
  chip(t);
  let fl = 0; for (const c of CUTS) if (t >= c && t < c + 0.1) fl = Math.max(fl, (1 - (t - c) / 0.1) * 0.3);
  finish(t, { flash: fl });
}
window.frame = frame; window.DUR = TM.dur; window.ready = true;
