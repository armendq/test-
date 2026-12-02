// Odd Postcards, episode 4: Hans Island, the sea border with a hole in it.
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
const INK = '#101630', GOLD = '#FFD23F', PAPER = '#FFF1D6', TEALC = '#2A7F88', REDC = '#E8413A';
const caLabel = (txt, x, y, o = {}) => label(txt, x, y, Object.assign({ size: 50, bg: '#D52B1E' }, o));
const dkLabel = (txt, x, y, o = {}) => label(txt, x, y, Object.assign({ size: 50, bg: '#C8102E', border: '#FFFFFF' }, o));
const Y = (x, z) => S.isleH(x, z);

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
const DIP1 = { kind: 'man', coat: '#2B3A67', coatD: '#1F2A4D', legs: '#23262B', boots: '#23262B', hair: '#3B2A20' };
const DIP2 = { kind: 'man', coat: '#4A4F5C', coatD: '#353945', legs: '#23262B', boots: '#23262B', hair: '#9A8A7A', stache: true };
const DANE1 = { kind: 'man', coat: '#C8102E', coatD: '#9E0C24', legs: '#2B2F3A', boots: '#23262B', cap: '#1b1b2f', hair: '#C9A06A', h: 1.1 };
const DANE2 = { kind: 'woman', coat: '#D94B3D', coatD: '#B83A2E', apron: '#B83A2E', legs: '#2B2F3A', boots: '#23262B', hair: '#E2C08A', h: 1.05 };
const CAN1 = { kind: 'man', coat: '#2F5D3A', coatD: '#234A2D', legs: '#2B2F3A', boots: '#23262B', cap: '#D52B1E', hair: '#3B2A20', h: 1.1 };
const CAN2 = { kind: 'man', coat: '#3E4E7A', coatD: '#2E3A5E', legs: '#2B2F3A', boots: '#23262B', scarf: '#D52B1E', hair: '#8A5A2B', h: 1.08 };
const SOLD = { kind: 'soldier', coat: '#5E6B4E', coatD: '#46523A', legs: '#3B4A33', boots: '#23262B', hat: '#4A5640', h: 1.08 };
const MIN = { kind: 'man', coat: '#2B2F3A', coatD: '#1b1b2f', legs: '#23262B', boots: '#23262B', scarf: '#D52B1E', hair: '#7A7A7A', h: 1.1 };
const OFF = { kind: 'man', coat: '#2B3A67', coatD: '#1F2A4D', legs: '#23262B', boots: '#23262B', hair: '#4A3A2A', h: 2.5 };
const TIP = { kind: 'man', coat: '#7C6B9B', coatD: '#5E4F7A', legs: '#2B2F3A', boots: '#23262B', cap: '#F2C14E', hair: '#3B2A20', h: 1.05 };
const HUNT = [{ kind: 'man', coat: '#8A6A4A', coatD: '#6B4A32', legs: '#3B2A20', boots: '#23262B', scarf: '#E9DCC0', hair: '#2E2219', h: 1.0 }, { kind: 'woman', coat: '#6B4A32', coatD: '#553A26', apron: '#E9DCC0', legs: '#3B2A20', boots: '#23262B', hair: '#1E1A18', h: 0.98 }];

function paperCard(cx, cy, w, h, rot, sc, fn) {
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot); ctx.scale(sc, sc); ctx.globalAlpha = 0.28; ctx.fillStyle = '#000'; ctx.filter = 'blur(8px)'; ctx.fillRect(-w / 2 + 10, -h / 2 + 16, w, h); ctx.filter = 'none'; ctx.globalAlpha = 1;
  ctx.fillStyle = PAPER; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.strokeStyle = '#DCC8A5'; ctx.lineWidth = 5; ctx.strokeRect(-w / 2 + 16, -h / 2 + 16, w - 32, h - 32); fn(ctx); ctx.restore();
}
function miniFlag(g, kind, x, y, w, h) { g.save(); g.translate(x, y); S.drawFlag(g, kind, w, h); g.strokeStyle = INK; g.lineWidth = 4; g.strokeRect(0, 0, w, h); g.restore(); }

// =====================================================================================  THE SIGNING ROOM (1973)
const RM = new THREE.Scene(); RM.background = new THREE.Color(0x1F6F78);
lights(RM, { pos: [-3, 10, 8], sunI: 1.5, hemi: 1.35, sky: 0xFFF0D6, ground: 0x2A5A60, span: 8 });
const ROOM = S.makeRoom(RM); const dip1 = mk(RM, DIP1), dip2 = mk(RM, DIP2), rtrav = mk(RM, { h: 1.75 });
function sOpen(t, a) {                 // line 1: two diplomats sign a sea border with a hole in it
  cam.fov = 38; cam.updateProjectionMatrix(); const k = ease(seg(t, 0, 3.0));
  aim(cam, vlerp(V(0.0, 4.4, 4.2), V(0.0, 4.1, 3.7), k), V(0, 1.1, 0.2));
  S.drawChart(ROOM, 1, 1, { sig: clamp(t / 2.4), gap: 0.6 + 0.4 * Math.sin(t * 5) });
  ROOM.pens[0].position.set(-0.62 + 0.08 * Math.sin(t * 7), 1.16, 0.55); ROOM.pens[1].position.set(0.7 + 0.08 * Math.sin(t * 6 + 1), 1.16, 0.55);
  put(dip1, t, -0.72, 0, -0.85, { armR: 1.0 + 0.1 * Math.sin(t * 7), armL: 0.3, look: [0.2, 0.9], mouth: 'flat', brow: -0.2 });
  put(dip2, t, 0.74, 0, -0.85, { armL: 1.0 + 0.1 * Math.sin(t * 6), armR: 0.3, look: [-0.2, 0.9], mouth: 'flat', brow: 0.2 });
  put(rtrav, t, 0.0, 0, -1.6, { armR: 1.2 + 0.08 * Math.sin(t * 4), armL: 1.2 + 0.08 * Math.sin(t * 4 + 1), look: [0, 0.9], brow: 0.8, mouth: 'o' });
  paint(RM, cam, a); if (a < 1) return;
  label("THE BORDER THEY COULDN'T FINISH", W / 2, 330, { size: 50, bg: GOLD, color: INK, fit: true });
  const [x, y] = project(V(0.03, 1.07, 0.15), cam); ctx.save(); ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 8; ctx.setLineDash([14, 10]); ctx.globalAlpha = 0.6 + 0.4 * Math.sin(t * 5); ctx.beginPath(); ctx.arc(x, y, 92, 0, 7); ctx.stroke(); ctx.restore();
  label('no line here', x, y + 130, { size: 40, scale: pop(t, 1.9), bg: REDC });
}

// =====================================================================================  THE STRAIT (map relief)
const MP = new THREE.Scene(); MP.background = new THREE.Color(0x2E8A96); MP.fog = new THREE.Fog(0x9FD3D0, 70, 220);
lights(MP, { pos: [-6, 20, 10], span: 30, sunI: 1.9, hemi: 1.3, sky: 0xFFF1D6 });
const ST = S.makeStrait(MP); const pin = S.makePin(1.1); MP.add(pin);
const qf = [S.makeFlag('q', 0.32), S.makeFlag('q', 0.32)]; qf[0].position.set(-0.16, 0.04, 0.05); qf[1].position.set(0.16, 0.04, -0.05); qf.forEach(f => MP.add(f));
// the treaty line as red and white dashes along a polyline; show(k) reveals a fraction from its start
function polyDash(scene, pts, o = {}) {
  const segs = []; let L = 0; const mr = flat(o.red ?? 0xE8413A), mw = flat(0xFFFFFF);
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1], d = b.clone().sub(a), l = d.length(), n = Math.max(1, Math.round(l / (o.len ?? 0.5)));
    const q = new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), d.clone().normalize());
    for (let j = 0; j < n; j++) { const m = mesh(new THREE.BoxGeometry(o.w ?? 0.12, 0.03, l / n * 0.9), j % 2 ? mw : mr, { to: scene, cast: false, recv: false }); m.position.copy(a).addScaledVector(d, (j + 0.5) / n); m.quaternion.copy(q); m.userData.s = L + l * (j + 0.5) / n; segs.push(m); }
    L += l;
  }
  return { segs, L, show(k) { segs.forEach(m => { m.visible = m.userData.s <= k * L; }); } };
}
const P = (n, y = 0.06) => V(S.PTS[n][0], y, S.PTS[n][1]);
const farA = [V(-1.2, 0.06, 60), V(-0.9, 0.06, 30), V(-0.7, 0.06, 14)], farB = [V(1.3, 0.06, -14), V(1.6, 0.06, -30), V(2.0, 0.06, -60)];
const lineA = polyDash(MP, [...farA, P(118), P(119), P(120), P(121), P(122)], { w: 0.045, len: 0.22 });
const lineB = polyDash(MP, [P(123), P(124), P(125), P(126), P(127), ...farB], { w: 0.045, len: 0.22 });
const dots = [118, 119, 120, 121, 122, 123, 124, 125, 126, 127].map(n => { const m = sph(0.07, toon(0x1b1b2f), { p: [S.PTS[n][0], 0.08, S.PTS[n][1]], to: MP }, 12); m.userData.n = n; return m; });
// big-scale versions of the lines for the dive (the far parts of both series)
const bigA = polyDash(MP, [V(-3.0, 0.07, 70), V(-2.2, 0.07, 45), V(-1.2, 0.07, 20), V(-0.4, 0.07, 6), P(122, 0.07)], { w: 1.6, len: 5 });
const bigB = polyDash(MP, [V(3.2, 0.07, -70), V(2.4, 0.07, -45), V(1.3, 0.07, -20), V(0.5, 0.07, -6), P(123, 0.07)], { w: 1.6, len: 5 });
function strait(t) { pin.visible = false; qf.forEach(f => f.visible = false); [lineA, lineB, bigA, bigB].forEach(l => l.show(0)); dots.forEach(d => d.visible = false); cam.fov = 38; cam.updateProjectionMatrix(); }
function sDive(t, a) {                 // line 2: Ottawa, 1973. Canada and Denmark split the seabed, except one rock both claim.
  strait(t);
  const d = ease(seg(t, 3.0, 4.4)), p = ease(seg(t, T(2, 'except') - 0.2, T(2, 'claim') + 0.6));
  const hi = vlerp(V(0, 140, 30), V(0, 70, 26), d);
  aim(cam, vlerp(hi, V(0.05, 1.7, 2.6), p), vlerp(V(0, 0, -2), V(0, 0.05, 0), p));
  const k = ease(seg(t, T(2, 'split') - 0.3, T(2, 'except') + 0.1)); bigA.show(p < 0.45 ? k : 0); bigB.show(p < 0.45 ? k : 0);
  lineA.show(p > 0.5 ? 1 : 0); lineB.show(p > 0.5 ? 1 : 0);
  const hit = T(2, 'rock') - 0.1, fall = ein(seg(t, hit - 0.45, hit)), wob = t > hit ? Math.exp(-(t - hit) * 7) * Math.sin((t - hit) * 34) * 0.2 : 0;
  if (t > hit - 0.45) { pin.visible = true; pin.position.set(0.02, 0.05 + 3 * (1 - fall), 0.0); pin.rotation.z = -0.15 + wob; pin.scale.setScalar(0.35); }
  const q = pop(t, T(2, 'claim') - 0.1); qf.forEach((f, i) => { f.visible = q > 0; f.scale.setScalar(Math.max(0.01, q)); });
  paint(MP, cam, a); if (a < 1) return;
  const y0 = pop(t, T(2, 'nineteen') - 0.1); if (y0 > 0 && p < 0.3) label('1973', W / 2, 330, { size: 96, weight: 900, scale: y0, bg: PAPER, color: INK });
  if (p < 0.35) { const c = pop(t, T(2, 'canada') - 0.1); if (c > 0) caLabel('CANADA', 230, 1345, { scale: c }); const dn = pop(t, T(2, 'denmark') - 0.1); if (dn > 0) { dkLabel('GREENLAND', W - 250, 1345, { scale: dn }); label('Kingdom of Denmark', W - 250, 1430, { size: 34, scale: dn }); } }
  const sb = pop(t, T(2, 'seabed') - 0.1); if (sb > 0 && p < 0.35) label('the seabed: split', W / 2, 440, { size: 50, scale: sb });
  if (p > 0.6) { const [x, y] = project(V(0, 0.05, 0), cam); label('HANS ISLAND', W / 2, 330, { size: 70, weight: 900, scale: pop(t, hit), bg: GOLD, color: INK }); label('1.2 km² · nobody lives here', W / 2, 440, { size: 42, scale: pop(t, hit + 0.15) }); }
}
function sMap(t, a) {                  // lines 13 and 14: line one stops at 122, line two restarts at 123; 1.4 km with no agreed line for 49 years
  strait(t); dots.forEach(d => d.visible = true);
  const k = ease(seg(t, 51.0, 55.2)), b = ease(seg(t, 55.2, 57.0));
  aim(cam, vlerp(vlerp(V(-0.6, 4.6, 4.6), V(-0.3, 3.4, 3.2), k), V(0.15, 3.0, 2.2), b), vlerp(V(-0.15, 0, 0.9), V(0.02, 0, -0.03), Math.max(k, b)));
  lineA.show(ease(seg(t, 51.0, 51.4))); lineB.show(ease(seg(t, T(13, 'restarts') - 0.1, T(13, 'twenty-three') + 0.5)));
  paint(MP, cam, a); if (a < 1) return;
  const lab = (n, dx, col, on) => { if (!on) return; const [x, y] = project(P(n, 0.1), cam); if (y < 280 || y > 1430 || x < 60 || x > W - 60) return; label(String(n), x + dx, y, { size: 38, bg: col, a: 0.95 }); };
  lab(121, -80, '#1b1b2f', true); lab(122, -80, REDC, true); lab(123, 80, TEALC, t > T(13, 'restarts') - 0.1); lab(124, 80, '#1b1b2f', t > T(13, 'restarts') + 0.3);
  const s1 = pop(t, 51.0); if (s1 > 0 && b < 0.5) label('LINE 1 · SERIES A', W / 2, 330, { size: 48, scale: s1, bg: REDC });
  const sh = pop(t, T(13, 'south') - 0.1); if (sh > 0 && b < 0.5) label('ends at the south shore', W / 2, 430, { size: 42, scale: sh });
  const s2 = pop(t, T(13, 'restarts') - 0.1); if (s2 > 0 && b < 0.5) label('LINE 2 · SERIES B', W / 2, 1345, { size: 48, scale: s2, bg: TEALC });
  if (b > 0) {                         // the bracket between 122 and 123
    const [x1, y1] = project(P(122, 0.1), cam), [x2, y2] = project(P(123, 0.1), cam); const kk = ease(seg(t, T(14, 'between') - 0.1, T(14, 'between') + 0.5));
    ctx.save(); ctx.strokeStyle = GOLD; ctx.lineWidth = 9; ctx.setLineDash([16, 12]); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(lerp(x1, x2, kk), lerp(y1, y2, kk)); ctx.stroke(); ctx.restore();
    const km = pop(t, T(14, 'kilometres') - 0.3); if (km > 0) label('1.4 km', W / 2, 330, { size: 92, weight: 900, scale: km, bg: GOLD, color: INK });
    const no = pop(t, T(14, 'no') - 0.1); if (no > 0) label('no agreed line', W / 2, 450, { size: 54, scale: no, bg: REDC });
    const yr = pop(t, T(14, 'forty-nine') - 0.3); if (yr > 0) { label('1973 → 2022', W / 2, 1345, { size: 50, scale: yr }); label('49 years', W / 2, 1432, { size: 44, scale: yr, bg: GOLD, color: INK }); }
  }
  label('schematic', W - 120, 1460, { size: 26, weight: 700, bg: 'rgba(16,22,48,0.6)', a: 0.85 });
}

// =====================================================================================  THE ISLAND
const IS = new THREE.Scene(); IS.fog = new THREE.Fog(0xDCEFF0, 30, 140);
skyDome(IS, [[0, '#1F6F78'], [0.38, '#8CCBC4'], [0.497, '#F6EDDA'], [0.503, '#2E8A96'], [1, '#2E8A96']], 300);
lights(IS, { pos: [-6, 12, 8], span: 6, sun: 0xFFE6C0, sunI: 2.1 });
S.makeSea(IS, { n: 46 }); S.makeIsland(IS);
const fDK = S.makeFlag('dk', 0.8), fCA = S.makeFlag('ca', 0.8), fGL = S.makeFlag('gl', 0.8), fCA2 = S.makeFlag('ca', 0.8), fTiny = S.makeFlag('ca', 0.35); [fDK, fCA, fGL, fCA2, fTiny].forEach(f => IS.add(f));
const more = [['dk', 0.95, -0.55], ['ca', -0.95, -0.35], ['dk', 0.75, 0.7], ['ca', -0.6, 0.9]].map(([k, x, z]) => { const f = S.makeFlag(k, 0.6); f.position.set(x, Y(x, z), z); IS.add(f); return f; });
const bDK = S.bottle(0x8A5A2B, '#FFF1D6', 0.9), bCA = S.bottle(0xB5652A, '#E8413A', 0.9); IS.add(bDK); IS.add(bCA);
const pile = Array.from({ length: 6 }, (_, i) => { const b = S.bottle(i % 2 ? 0xB5652A : 0x3E7D4E, i % 2 ? '#E8413A' : '#FFF1D6', 0.8); IS.add(b); return b; });
const note = S.makeNote(); IS.add(note);
const sign = S.signBoard(''); IS.add(sign);
const marker = S.makeMarker(); IS.add(marker); const heli = S.makeHeli(); IS.add(heli);
const dane = [mk(IS, DANE1), mk(IS, DANE2)], cans = [mk(IS, CAN1), mk(IS, CAN2)], sold = [mk(IS, SOLD), mk(IS, Object.assign({}, SOLD, { coat: '#6B7A58' }))], mini = mk(IS, MIN), tip = mk(IS, TIP), hunt = HUNT.map(o => mk(IS, o)), itrav = mk(IS, { h: 1.2 });
// the 2022 line down the ravine
const ravPts = []; for (let z = 2.45; z >= -2.45; z -= 0.12) ravPts.push(V(S.ravX(z), Math.max(0.03, Y(S.ravX(z), z)) + 0.035, z));
const ravLine = polyDash(IS, ravPts, { w: 0.06, len: 0.16 });
const FX = { dk: [0.42, -0.05], ca: [-0.62, 0.15] };
function island(t) {
  hide(...dane, ...cans, ...sold, mini, tip, ...hunt, itrav);
  [fDK, fCA, fGL, fCA2, fTiny, bDK, bCA, note, sign, marker, heli, ...more, ...pile].forEach(o => o.visible = false); ravLine.show(0);
  cam.fov = 38; cam.updateProjectionMatrix();
}
const at = (o, x, z, dy = 0) => { o.visible = true; o.position.set(x, Y(x, z) + dy, z); };
function plant(f, x, z, k) { at(f, x, z, -1.1 * (1 - k)); }
function wave(f, t, ph = 0) { f.cloth.rotation.y = 0.25 * Math.sin(t * 3 + ph); }
function s1984(t, a) {                 // line 3: 1984. Danish officials land, plant their flag, and leave a bottle.
  island(t); const k = ease(seg(t, 9.6, 14.1));
  aim(cam, vlerp(V(2.3, 3.0, 6.6), V(1.8, 2.6, 5.6), k), V(0.3, 0.6, 0));
  const w = seg(t, T(3, 'land') - 0.3, T(3, 'plant')); const wx = lerp(1.9, 0.85, ease(w));
  put(dane[0], t, wx, Y(wx, 0.35), 0.35, { walk: w > 0 && w < 1 ? t * 9 : 0, armR: t > T(3, 'plant') - 0.1 ? 2.1 : 0.4, armL: 0.3, look: [-0.7, 0], mouth: 'grin', brow: 0.3 });
  const w2 = clamp(w * 1.1 - 0.1), wx2 = lerp(2.1, 1.25, ease(w2));
  put(dane[1], t, wx2, Y(wx2, 0.75), 0.75, { walk: w2 > 0 && w2 < 1 ? t * 9 + 1 : 0, armL: t > T(3, 'bottle') - 0.2 ? 1.3 : 0.3, armR: 0.3, look: [-0.8, 0.2], mouth: 'smile' });
  plant(fDK, FX.dk[0], FX.dk[1], eback(seg(t, T(3, 'plant') - 0.05, T(3, 'flag') + 0.2))); wave(fDK, t);
  const bk = pop(t, T(3, 'bottle') - 0.15); if (bk > 0) { at(bDK, 0.62, 0.38); bDK.scale.setScalar(0.9 * bk); at(note, 0.8, 0.42, 0.03); note.scale.setScalar(bk); }
  paint(IS, cam, a); if (a < 1) return;
  const y0 = pop(t, T(3, 'nineteen') - 0.1); if (y0 > 0) label('1984', W / 2, 330, { size: 96, weight: 900, scale: y0, bg: PAPER, color: INK });
  const d = pop(t, T(3, 'danish') - 0.1); if (d > 0) dkLabel('DENMARK', W / 2, 1345, { scale: d });
}
function sNote(t, a) {                 // line 4: the note reads: Welcome to the Danish Island.
  island(t); const k = ease(seg(t, 14.1, 16.95));
  aim(cam, vlerp(V(1.3, 1.35, 1.9), V(1.15, 1.2, 1.6), k), V(0.65, 0.55, 0.3));
  at(fDK, FX.dk[0], FX.dk[1]); wave(fDK, t); at(bDK, 0.62, 0.38); bDK.scale.setScalar(0.9); at(note, 0.8, 0.42, 0.03); note.scale.setScalar(1);
  paint(IS, cam, a); if (a < 1) return;
  const c = pop(t, T(4, 'note') - 0.05, 0.3);
  if (c > 0) paperCard(W / 2, 560, 820, 420, -0.035, c, (g) => {
    g.textAlign = 'center'; g.textBaseline = 'middle'; miniFlag(g, 'dk', -350, -170, 96, 66);
    g.fillStyle = '#7a6a55'; g.font = 'italic 700 46px "Crimson Text", Georgia, serif'; g.fillText('Velkommen til den danske ø', 30, -96);
    const wl = pop(t, T(4, 'welcome') - 0.1); if (wl > 0) { g.save(); g.scale(wl, wl); g.fillStyle = INK; g.font = '900 70px Inter'; g.fillText('Welcome to', 0, 16); g.fillText('the Danish Island', 0, 100); g.restore(); }
  });
  label('Hans Island, 1984', W / 2, 1345, { size: 44 });
}
function sCanada(t, a) {               // line 5: then Canada lands with its own sign, flag, and Canadian whisky
  island(t); const k = ease(seg(t, 16.95, 20.95));
  aim(cam, vlerp(V(-2.3, 2.9, 6.3), V(-1.8, 2.5, 5.4), k), V(-0.3, 0.6, 0));
  at(fDK, FX.dk[0], FX.dk[1]); wave(fDK, t); at(bDK, 0.62, 0.38); bDK.scale.setScalar(0.9); at(note, 0.8, 0.42, 0.03);
  const w = seg(t, T(5, 'lands') - 0.2, T(5, 'sign') + 0.1), wx = lerp(-2.0, -1.0, ease(w));
  put(cans[0], t, wx, Y(wx, 0.5), 0.5, { walk: w > 0 && w < 1 ? t * 9 : 0, armR: t > T(5, 'flag') - 0.1 ? 2.1 : 0.4, armL: 0.3, look: [0.8, 0], mouth: 'grin', brow: 0.3 });
  const w2 = clamp(w * 1.15 - 0.15), wx2 = lerp(-2.0, -0.35, ease(w2));
  put(cans[1], t, wx2, Y(wx2, 0.75), 0.75, { walk: w2 > 0 && w2 < 1 ? t * 9 + 2 : 0, armL: 0.3, armR: t > T(5, 'whisky') - 0.25 ? 1.4 : 0.3, look: [0.7, 0.2], mouth: 'smile' });
  const sg = eback(seg(t, T(5, 'sign') - 0.1, T(5, 'sign') + 0.25)); if (sg > 0) { at(sign, -1.25, 0.05, -0.75 * (1 - sg)); sign.rotation.y = 0.35; }
  plant(fCA, FX.ca[0], FX.ca[1], eback(seg(t, T(5, 'flag') - 0.1, T(5, 'flag') + 0.25))); wave(fCA, t, 1);
  const bw = pop(t, T(5, 'whisky') - 0.2); if (bw > 0) { at(bCA, 0.32, 0.45); bCA.scale.setScalar(0.9 * bw); }
  paint(IS, cam, a); if (a < 1) return;
  const c = pop(t, T(5, 'canada') - 0.1); if (c > 0) caLabel('CANADA', W / 2, 1345, { scale: c });
}
function sVisits(t, a) {               // line 6: on later visits, both sides leave flags and bottles
  island(t); const k = ease(seg(t, 20.95, 24.2));
  aim(cam, vlerp(V(0.2, 3.6, 7.0), V(0.1, 3.3, 6.3), k), V(0.0, 0.45, 0));
  at(fDK, FX.dk[0], FX.dk[1]); at(fCA, FX.ca[0], FX.ca[1]); wave(fDK, t); wave(fCA, t, 1); at(bDK, 0.62, 0.38); at(bCA, 0.32, 0.45); at(note, 0.8, 0.42, 0.03); at(sign, -1.25, 0.05); sign.rotation.y = 0.35;
  const t0 = T(6, 'visits') - 0.2, t1 = T(6, 'bottles') + 0.3;
  more.forEach((f, i) => { const kk = eback(seg(t, lerp(t0, t1, i / 4), lerp(t0, t1, i / 4) + 0.25)); f.visible = kk > 0; f.position.y = Y(f.position.x, f.position.z) - 0.9 * (1 - kk); wave(f, t, i); });
  put(itrav, t, -0.55, Y(-0.55, 1.15), 1.15, { armL: 0.3, armR: 1.3 + 0.1 * Math.sin(t * 4), look: [0.7, -0.2], mouth: 'grin', brow: 0.5 });
  pile.forEach((b, i) => { const kk = pop(t, lerp(t0 + 0.3, t1, i / 6)); if (kk > 0) { at(b, 0.05 + i * 0.13, 0.62 + (i % 2) * 0.1); b.scale.setScalar(0.8 * kk); } });
  paint(IS, cam, a); if (a < 1) return;
  const l = pop(t, T(6, 'later') - 0.1); if (l > 0) label('later visits', W / 2, 330, { size: 60, scale: l, bg: PAPER, color: INK });
}
function s2005(t, a) {                 // line 7: 2005. Canada builds a stone marker and flies in a minister. Denmark protests.
  island(t); const k = ease(seg(t, 24.2, 30.2));
  aim(cam, vlerp(V(-1.1, 2.8, 6.2), V(-0.7, 2.5, 5.4), k), V(-0.2, 0.7, 0));
  at(fCA2, -0.25, -0.35); wave(fCA2, t);
  const ms = seg(t, T(7, 'stone') - 0.2, T(7, 'marker') + 0.3); at(marker, -0.85, -0.1); marker.scale.setScalar(0.9); marker.parts.forEach((m, i) => { m.visible = ms * marker.parts.length > i; });
  put(sold[0], t, -1.45, Y(-1.45, 0.2), 0.2, { armL: ms > 0 && ms < 1 ? 1.6 + 0.4 * Math.sin(t * 9) : 0.3, armR: 0.3, look: [0.7, 0], mouth: 'smile' });
  put(sold[1], t, -0.2, Y(-0.2, 0.35), 0.35, { armR: ms > 0 && ms < 1 ? 1.6 + 0.4 * Math.sin(t * 9 + 1) : 0.3, armL: 0.3, look: [-0.7, 0], mouth: 'smile' });
  const hl = ease(seg(t, T(7, 'flies') - 0.5, T(7, 'minister') - 0.05)); heli.visible = true; heli.position.set(0.6, Y(0.6, -0.7) + 3.2 * (1 - hl), -0.7); heli.scale.setScalar(0.8); heli.rotation.y = -0.4; heli.rotor.rotation.y = t * 26;
  if (t > T(7, 'minister') - 0.15) { const st = seg(t, T(7, 'minister') - 0.15, T(7, 'minister') + 0.4), mx = lerp(0.6, 0.35, ease(st)), mz = lerp(-0.3, 0.4, ease(st)); put(mini, t, mx, Y(mx, mz), mz, { walk: st > 0 && st < 1 ? t * 9 : 0, armR: 1.2, armL: 0.3, look: [-0.6, 0], mouth: 'smile' }); }
  paint(IS, cam, a); if (a < 1) return;
  const y0 = pop(t, T(7, 'two') - 0.1); if (y0 > 0) label('2005', W / 2, 330, { size: 96, weight: 900, scale: y0, bg: PAPER, color: INK });
  const p = pop(t, T(7, 'protests') - 0.12, 0.28);
  if (p > 0) paperCard(W / 2, 620, 640, 330, 0.04, p, (g) => { g.textAlign = 'center'; g.textBaseline = 'middle'; miniFlag(g, 'dk', -60, -130, 120, 82); g.save(); g.rotate(-0.12); g.strokeStyle = REDC; g.lineWidth = 12; g.strokeRect(-230, -10, 460, 120); g.fillStyle = REDC; g.font = '900 90px Inter'; g.fillText('PROTEST', 0, 54); g.restore(); });
  else { const c = pop(t, T(7, 'canada') - 0.1); if (c > 0) caLabel('CANADA', W / 2, 1345, { scale: c }); }
}
function sLowKey(t, a) {               // line 10: and every visit will now be low key and restrained
  island(t); const k = ease(seg(t, 37.1, 40.2));
  aim(cam, vlerp(V(1.5, 2.5, 5.4), V(1.2, 2.3, 4.8), k), V(0.35, 0.6, 0.2));
  at(fCA2, -0.25, -0.35); wave(fCA2, t); at(marker, -0.85, -0.1); marker.parts.forEach(m => m.visible = true); at(fDK, 0.55, -0.5); wave(fDK, t, 2);
  const w = seg(t, 37.1, 40.2), x = lerp(1.25, 0.2, w), stp = Math.max(0, Math.sin(t * 5));
  put(tip, t, x, Y(x, 0.55), 0.55, { stepL: stp * 0.35, stepR: (1 - stp) * 0.2, armR: 2.2, armL: 1.0, look: [-0.6, 0.3], mouth: 'flat', brow: 0.9, tilt: -0.08 });
  fTiny.visible = true; fTiny.position.set(x - 0.32, Y(x, 0.55) + 0.68, 0.55); wave(fTiny, t);
  paint(IS, cam, a); if (a < 1) return;
  const l = pop(t, T(10, 'low') - 0.15); if (l > 0) { label('“low key and restrained”', W / 2, 330, { size: 54, scale: l, bg: GOLD, color: INK, fit: true }); label('joint statement, 2005', W / 2, 430, { size: 38, scale: l }); }
}
function calendar(t, t0, y0, y1) {
  const k = seg(t, t0, t0 + 0.9); if (k <= 0 || t > t0 + 2.2) return; const a = 1 - seg(t, t0 + 1.8, t0 + 2.2);
  ctx.save(); ctx.globalAlpha = a; ctx.translate(W / 2, 470);
  ctx.fillStyle = PAPER; ctx.beginPath(); ctx.roundRect(-230, -170, 460, 340, 22); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.stroke();
  ctx.fillStyle = REDC; ctx.beginPath(); ctx.roundRect(-230, -170, 460, 84, [22, 22, 0, 0]); ctx.fill(); ctx.stroke();
  const yr = k < 0.6 ? Math.round(lerp(y0, y1, ease(k / 0.6))) : y1;
  ctx.font = '900 150px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = INK; ctx.fillText(String(yr), 0, 50); ctx.restore();
}
function s2022(t, a) {                 // line 11: in 2022 they sign the missing piece: a line down a ravine across the island
  island(t); const k = ease(seg(t, 40.2, 45.45));
  aim(cam, vlerp(V(0.3, 8.4, 6.8), V(0.15, 7.4, 5.8), k), V(-0.05, 0.1, -0.2));
  const sgn = eback(seg(t, T(11, 'sign') - 0.1, T(11, 'sign') + 0.25));
  plant(fCA, -0.95, 0.05, sgn); plant(fDK, 0.5, -0.45, sgn); plant(fGL, 0.8, 0.15, sgn); [fCA, fDK, fGL].forEach((f, i) => wave(f, t, i));
  ravLine.show(ease(seg(t, T(11, 'line') - 0.15, T(11, 'island') + 0.1)));
  const hw = seg(t, T(11, 'across') - 0.3, 45.45);
  hunt.forEach((h, i) => { const x = lerp(-1.3, 1.1, hw) - i * 0.4, z = -1.05 + i * 0.22; if (hw > 0) put(h, t, x, Y(x, z), z, { walk: t * 8 + i, armL: 0.3, armR: 0.4, look: [0.6, 0], mouth: 'smile' }); });
  paint(IS, cam, a); if (a < 1) return;
  calendar(t, 40.2, 2005, 2022);
  if (t > 42.2) { const l = pop(t, 42.2); label('2022 agreement', W / 2, 330, { size: 60, scale: l, bg: PAPER, color: INK }); }
  const c = pop(t, T(11, 'ravine') - 0.1); if (c > 0) { caLabel('CANADA', 230, 1345, { scale: c, size: 44 }); dkLabel('DENMARK · GREENLAND', W - 330, 1345, { scale: c, size: 40 }); }
  const i = pop(t, T(11, 'across') - 0.1); if (i > 0) label('Inuit keep access to the whole island', W / 2, 440, { size: 38, scale: i, fit: true });
}
function sEnd(t, a) {                  // line 15: the hole was the one thing both sides agreed on
  island(t); const k = ease(seg(t, 60.5, TM.dur));
  aim(cam, vlerp(V(-0.15, 2.3, 5.2), V(-0.12, 2.1, 4.6), k), V(-0.1, 1.05, 0));
  const z0 = 0.45, rx = S.ravX(z0); ravLine.show(1);
  put(itrav, t, rx, Y(rx, z0) + 0.04, z0, { armL: 1.9 + 0.1 * Math.sin(t * 4), armR: 1.9 + 0.1 * Math.sin(t * 4 + 1), stepL: 0.12, look: [0, 0.3], mouth: 'grin', brow: 0.5 }, { sh: false });
  at(fCA, -0.75, -0.35); at(fDK, 0.45, -0.55); at(fGL, 0.75, -0.2); [fCA, fDK, fGL].forEach((f, i) => wave(f, t, i));
  paint(IS, cam, a); if (a < 1) return;
  postcard(t, T(15, 'one') - 0.15, 'HANS ISLAND', 'Border: one ravine');
}

// =====================================================================================  NEW YORK, THE PODIUM (2005)
const PD = new THREE.Scene(); PD.background = new THREE.Color(0x1F6F78);
lights(PD, { pos: [-3, 9, 8], sunI: 1.5, hemi: 1.35, sky: 0xFFF0D6, ground: 0x2A5A60, span: 6 });
const POD = S.makePodium(PD); const off = mk(PD, OFF);
function sPodium(t, a) {               // lines 8 and 9: that September both governments write it down. "We hold very different views ..."
  cam.fov = 38; cam.updateProjectionMatrix(); const k = ease(seg(t, 30.2, 37.1));
  aim(cam, vlerp(V(0.25, 2.3, 6.8), V(0.1, 2.1, 5.8), k), V(0, 1.4, -0.2));
  const on = t > T(9, 'we') - 0.05 && t < T(9, 'island') + 0.35;
  put(off, t, 0, 0, -0.15, { armL: 0.3, armR: on ? 0.9 + 0.15 * Math.sin(t * 5) : 0.3, look: on ? [0, 0.1] : [0, 0.6], brow: on ? 0.4 : 0, mouth: on ? talk(t) : 'flat' });
  paint(PD, cam, a); if (a < 1) return;
  const c = pop(t, T(8, 'september') - 0.1, 0.3), ce = 1 - seg(t, T(9, 'we') - 0.25, T(9, 'we'));
  if (c > 0 && ce > 0) paperCard(W / 2, 520, 760, 380, -0.03, c * ce, (g) => {
    g.textAlign = 'center'; g.textBaseline = 'middle'; miniFlag(g, 'ca', -170, -150, 120, 72); miniFlag(g, 'dk', 50, -150, 120, 72);
    g.fillStyle = INK; g.font = '900 64px Inter'; g.fillText('JOINT STATEMENT', 0, 0); g.fillStyle = '#7a6a55'; g.font = '700 40px Inter'; g.fillText('New York, 19 September 2005', 0, 80);
  });
  if (on) label('from the joint statement, 2005', W / 2, 1345, { size: 38, bg: 'rgba(16,22,48,0.8)' });
}

// =====================================================================================  THE LIST OF POINTS (desk)
const DK = new THREE.Scene(); DK.background = new THREE.Color(0x17535B);
lights(DK, { pos: [-4, 12, 6], span: 6, sunI: 1.6, hemi: 1.35, sky: 0xFFF1D6 });
const DESK = S.makeDesk(DK); const dtrav = mk(DK, { h: 1.0 }); let listKey = '';
function sList(t, a) {                 // line 12 and the start of 13: the treaty is just a list of points. Line one stops at point 122.
  cam.fov = 38; cam.updateProjectionMatrix(); const k = ease(seg(t, 45.45, 51.0));
  aim(cam, vlerp(V(0.0, 7.0, 5.2), V(0.05, 5.8, 4.3), k), V(0.0, 0.0, -0.3));
  const gm = Math.round(ease(seg(t, T(12, 'points') - 0.2, T(12, 'points') + 0.5)) * 10) / 10, h122 = t > T(13, 'twenty-two') - 0.15;
  const key = gm + '|' + h122; if (key !== listKey) { S.drawList(DESK, { gapMark: gm, hi: { 122: h122 } }); listKey = key; }
  const rise = eback(seg(t, T(12, 'points') - 0.05, T(12, 'points') + 0.9)); const grow = ease(seg(t, T(12, 'points') - 0.05, T(12, 'points') + 0.35)); DESK.isle.visible = grow > 0.01; DESK.isle.scale.set(0.95 * Math.max(0.05, grow), Math.max(0.01, rise), 0.95 * Math.max(0.05, grow));
  if (false) put(dtrav, t, -1.6, 0.01, 0.75, { armR: 1.7 + 0.08 * Math.sin(t * 4), armL: 0.3, look: [0.8, 0.4], mouth: rise > 0.5 ? 'grin' : 'o', brow: 0.6 });
  paint(DK, cam, a); if (a < 1) return;
  const tl = pop(t, T(12, 'treaty') - 0.1); if (tl > 0 && !h122) label('the 1973 treaty', W / 2, 300, { size: 52, scale: tl, bg: PAPER, color: INK });
  if (h122) label('LINE 1 STOPS AT 122', W / 2, 300, { size: 48, scale: pop(t, T(13, 'twenty-two') - 0.15), bg: REDC });
}

// ---------- end card: a postcard flips in. "Greetings from <place>" plus one odd line, running number, next stop, then the subscribe line.
const PC = document.createElement('canvas'); PC.width = 880; PC.height = 580; const pg = PC.getContext('2d'); let pcKey = '';
function drawCard(place, line2) {
  const g = pg, cw = 820, ch = 520; g.clearRect(0, 0, 880, 580); g.save(); g.translate(440, 290);
  g.fillStyle = '#FFF1D6'; g.fillRect(-cw / 2, -ch / 2, cw, ch);
  g.globalCompositeOperation = 'destination-out';
  for (let i = -cw / 2 + 16; i <= cw / 2; i += 32) { g.beginPath(); g.arc(i, -ch / 2, 11, 0, 7); g.fill(); g.beginPath(); g.arc(i, ch / 2, 11, 0, 7); g.fill(); }
  for (let j = -ch / 2 + 16; j <= ch / 2; j += 32) { g.beginPath(); g.arc(-cw / 2, j, 11, 0, 7); g.fill(); g.beginPath(); g.arc(cw / 2, j, 11, 0, 7); g.fill(); }
  g.globalCompositeOperation = 'source-over';
  g.strokeStyle = '#DCC8A5'; g.lineWidth = 5; g.strokeRect(-cw / 2 + 26, -ch / 2 + 26, cw - 52, ch - 52);
  // stamp: a small grey island in a teal sea, a dashed red line that stops at both shores
  g.save(); g.translate(cw / 2 - 118, -ch / 2 + 122); g.rotate(0.07); g.fillStyle = '#FFC83D'; g.fillRect(-66, -80, 132, 160);
  g.strokeStyle = '#1b1b2f'; g.lineWidth = 4; g.strokeRect(-54, -68, 108, 136); g.fillStyle = '#2A7F88'; g.fillRect(-52, -66, 104, 132);
  g.fillStyle = '#8C8780'; g.beginPath(); g.ellipse(0, 0, 26, 20, 0.3, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#F2F5F7'; g.beginPath(); g.ellipse(4, -4, 13, 8, 0.3, 0, 7); g.fill();
  g.setLineDash([9, 7]); g.strokeStyle = '#E8413A'; g.lineWidth = 6; g.beginPath(); g.moveTo(-10, 62); g.lineTo(-6, 24); g.stroke(); g.beginPath(); g.moveTo(8, -24); g.lineTo(14, -62); g.stroke(); g.setLineDash([]); g.restore();
  g.save(); g.translate(cw / 2 - 236, -ch / 2 + 196); g.rotate(-0.18); g.strokeStyle = 'rgba(40,60,120,0.6)'; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, 52, 0, 7); g.stroke(); g.beginPath(); g.arc(0, 0, 40, 0, 7); g.stroke();
  g.fillStyle = 'rgba(40,60,120,0.75)'; g.font = '900 30px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('No. 4', 0, 2); g.restore();
  g.textAlign = 'left'; g.textBaseline = 'alphabetic'; const x0 = -cw / 2 + 62, maxw = cw - 62 - 300;
  g.fillStyle = '#E8413A'; g.font = 'italic 700 58px "Crimson Text", Georgia, serif'; g.fillText('Greetings from', x0 + 2, -ch / 2 + 118);
  let fs = 104; g.font = `900 ${fs}px Inter`; while (g.measureText(place).width > maxw && fs > 52) { fs -= 2; g.font = `900 ${fs}px Inter`; }
  g.fillStyle = '#1b1b2f'; g.fillText(place, x0, -ch / 2 + 140 + fs * 0.86);
  let f2 = 60; g.font = `800 ${f2}px Inter`; while (g.measureText(line2).width > cw - 124 && f2 > 40) { f2 -= 2; g.font = `800 ${f2}px Inter`; }
  g.fillText(line2, x0 + 2, -ch / 2 + 330);
  g.fillStyle = '#2A7F88'; g.font = '800 34px Inter'; g.fillText('Next stop: Kiruna', x0 + 2, -ch / 2 + 386);
  g.strokeStyle = '#DCC8A5'; g.lineWidth = 4; g.beginPath(); g.moveTo(x0 + 2, ch / 2 - 110); g.lineTo(cw / 2 - 62, ch / 2 - 110); g.stroke();
  g.fillStyle = '#1b1b2f'; g.font = '900 46px Inter'; g.fillText('ODD POSTCARDS', x0 + 2, ch / 2 - 56);
  g.textAlign = 'right'; g.fillStyle = '#7a6a55'; g.font = '700 36px Inter'; g.fillText('@oddpostcards', cw / 2 - 62, ch / 2 - 58);
  g.restore();
}
const LAST = TM.lines[TM.lines.length - 1].t1;   // the end of the last spoken word
function postcard(t, t0, place, line2) {
  const k = seg(t, t0, t0 + 0.45); if (k <= 0) return;
  if (pcKey !== place + line2) { drawCard(place, line2); pcKey = place + line2; }
  const e = eback(k); ctx.save(); ctx.translate(W / 2, 540 + (1 - e) * 900); ctx.rotate(lerp(-0.5, -0.045, e));
  ctx.globalAlpha = 0.3; ctx.filter = 'blur(8px)'; ctx.fillStyle = '#000'; ctx.fillRect(-396, -240, 820, 520); ctx.filter = 'none'; ctx.globalAlpha = 1;
  ctx.drawImage(PC, -440, -290);
  // subscribe cue: one small line fades onto the card once the last word has ended
  const s = ease(seg(t, LAST + 0.02, LAST + 0.4)); if (s > 0) { ctx.globalAlpha = s; ctx.fillStyle = '#2A7F88'; ctx.beginPath(); ctx.roundRect(-360, 268, 720, 72, 36); ctx.fill(); ctx.fillStyle = '#FFF1D6'; ctx.font = '800 36px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('NEXT POSTCARD TOMORROW · SUBSCRIBE', 0, 305); ctx.globalAlpha = 1; }
  ctx.restore();
}

// =====================================================================================  TIMELINE
function chip(t) {                     // top left: place and time
  const era = t < 3.0 ? 'Ottawa, 1973' : t < 9.6 ? 'Nares Strait' : t < 24.2 ? 'Hans Island, 1984' : t < 30.2 ? 'Hans Island, 2005' : t < 37.1 ? 'New York, 2005' : t < 40.2 ? 'Hans Island' : t < 45.45 ? 'Hans Island, 2022' : t < 51.0 ? 'Treaty of 1973' : 'Hans Island';
  const a = 1 - seg(t, T(15, 'one') - 0.35, T(15, 'one') - 0.1); if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; ctx.font = '800 38px Inter'; const w = ctx.measureText(era).width + 122;
  ctx.fillStyle = 'rgba(16,22,48,0.82)'; ctx.beginPath(); ctx.roundRect(48, 128, w, 76, 38); ctx.fill(); ctx.fillStyle = '#E8413A'; ctx.beginPath(); ctx.arc(92, 160, 17, 0, 7); ctx.fill(); ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(92, 177); ctx.lineTo(92, 192); ctx.stroke();
  ctx.fillStyle = '#FFFFFF'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillText(era, 126, 168); ctx.restore();
}
const CUTS = [3.0, 9.6, 14.1, 16.95, 20.95, 24.2, 30.2, 37.1, 40.2, 45.45, 51.0, 60.5];
export function frame(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  if (t < 3.0) sOpen(t, 1);
  else if (t < 9.6) sDive(t, 1);
  else if (t < 14.1) s1984(t, 1);
  else if (t < 16.95) sNote(t, 1);
  else if (t < 20.95) sCanada(t, 1);
  else if (t < 24.2) sVisits(t, 1);
  else if (t < 30.2) s2005(t, 1);
  else if (t < 37.1) sPodium(t, 1);
  else if (t < 40.2) sLowKey(t, 1);
  else if (t < 45.45) s2022(t, 1);
  else if (t < 51.0) sList(t, 1);
  else if (t < 60.5) sMap(t, 1);
  else sEnd(t, 1);
  chip(t);
  let fl = 0; for (const c of CUTS) if (t >= c && t < c + 0.1) fl = Math.max(fl, (1 - (t - c) / 0.1) * 0.3);
  finish(t, { flash: fl });
}
window.frame = frame; window.DUR = TM.dur; window.ready = true;
