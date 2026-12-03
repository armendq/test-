// Odd Postcards: Heimaey, 1973. A fishing fleet carries a town away from a volcano; crews pump the sea onto the lava.
// Timeline and shots. window.frame(t) paints one frame onto #out.
import { THREE, W, H, ctx, clamp, lerp, seg, ease, eout, ein, eback, V, vlerp, rnd, toon, flat, mesh, box, cyl, sph, cone, lights, skyDome, glow, Toon, project, label, dashed, setCaptions, finish, paint, camera, aim } from './core.js';
import * as S from './sets.js';

const TM = await (await fetch('./timing.json')).json();
setCaptions(await (await fetch('./captions.json')).json());
const T = (l, w) => { const v = TM.w[`${l}:${w}`]; if (v === undefined) throw new Error(`no word ${l}:${w}`); return v; };
const LAST = TM.lines[TM.lines.length - 1].t1;   // the end of the last spoken word
const cam = camera(38);
const blink = (t, ph = 0) => (((t * 0.9 + Math.abs(ph) * 0.37 + 0.6) % 2.7) > 2.57 ? 1 : 0);
const pop = (t, t0, d = 0.22) => (t < t0 ? 0 : eback(seg(t, t0, t0 + d)));
const INK = '#101630', GOLD = '#FFD23F', PAPER = '#FFF1D6', TEALC = '#2A7F88', REDC = '#E8413A';
const C = { open: 0, wide: 4.2, storm: 9.85, exodus: 14.4, lava: 19.5, hero: 25.4, third: 36.95, gap: 40.95, cut: 44.5, end: 52.05 };

// ---------- cast
function mk(scene, o = {}) {
  const c = new Toon(o); scene.add(c.mesh);
  c.sh = mesh(new THREE.CircleGeometry(0.44 * (o.h ?? 2) / 2, 20), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.22, depthWrite: false }), { r: [-Math.PI / 2, 0, 0], to: scene, cast: false, recv: false });
  c.mesh.visible = false; c.sh.visible = false; if (o.tint) c.mesh.material.color.set(o.tint); return c;
}
function put(c, t, x, y, z, st = {}, o = {}) {
  c.mesh.visible = true; c.mesh.position.set(x, y, z);
  c.draw(t, Object.assign({ armL: 0.25, armR: 0.25, look: [0, 0], mouth: 'smile', brow: 0, tilt: 0, walk: 0, cutY: 640, stepL: 0, stepR: 0, blink: blink(t, x), dive: false, headset: false }, st)); c.face(cam);
  c.sh.visible = o.sh !== false; c.sh.position.set(x, y + 0.03, z - 0.03);
}
const hide = (...cs) => cs.forEach(c => { c.mesh.visible = false; c.sh.visible = false; });
const FISHER = { kind: 'man', coat: '#2E5A6E', coatD: '#234A5A', legs: '#23262B', boots: '#23262B', cap: '#1F3A4A', hair: '#B98A4A', stache: true };
const CREW = (i) => ({ kind: 'man', coat: ['#3A4A5E', '#4A4038', '#35484A', '#4A3A44'][i % 4], coatD: '#23262B', legs: '#23262B', boots: '#1b1b2f', cap: '#F2C14E', hair: '#3B2A20', h: 0.74, tint: 0x9A8A8A });

function paperCard(cx, cy, w, h, rot, sc, fn) {
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot); ctx.scale(sc, sc); ctx.globalAlpha = 0.28; ctx.fillStyle = '#000'; ctx.filter = 'blur(8px)'; ctx.fillRect(-w / 2 + 10, -h / 2 + 16, w, h); ctx.filter = 'none'; ctx.globalAlpha = 1;
  ctx.fillStyle = PAPER; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.strokeStyle = '#DCC8A5'; ctx.lineWidth = 5; ctx.strokeRect(-w / 2 + 16, -h / 2 + 16, w - 32, h - 32); fn(ctx); ctx.restore();
}
function ring(x, y, r, t, col = '#FFFFFF') { ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 9; ctx.setLineDash([16, 11]); ctx.lineDashOffset = -t * 40; ctx.globalAlpha = 0.65 + 0.35 * Math.sin(t * 6); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke(); ctx.restore(); }
function tintOver(col, a) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = col; ctx.fillRect(0, 0, W, H); ctx.restore(); }
function nightGrade(k = 1) {              // a fire-lit night: warm from above, deep teal below
  ctx.save(); ctx.globalCompositeOperation = 'multiply'; const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, `rgba(255,${Math.round(235 - 20 * k)},${Math.round(225 - 45 * k)},1)`); g.addColorStop(0.55, '#FFFFFF'); g.addColorStop(1, `rgba(${Math.round(255 - 105 * k)},${Math.round(255 - 70 * k)},${Math.round(255 - 20 * k)},1)`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
}

// =====================================================================================  THE DECK (line 1, frame 0)
const DK = new THREE.Scene(); DK.fog = new THREE.Fog(0x24141A, 45, 150);
skyDome(DK, [[0, '#05070D'], [0.3, '#0C0D18'], [0.44, '#2E1616'], [0.492, '#A04418'], [0.5, '#D8651E'], [0.503, '#0B2630'], [1, '#0B2630']], 300);
lights(DK, { sky: 0x4A5878, ground: 0x241A20, hemi: 1.0, sun: 0xFF8A3A, sunI: 2.6, pos: [3, 7, -16], span: 9 });
const cabLight = new THREE.PointLight(0xFFD98A, 5, 6, 1.6); DK.add(cabLight);
const D = S.makeDeck(DK);
const HY = 0.95;                           // the wheelhouse stands on a raised deck
D.house.position.y = HY; box(3.7, HY, 2.2, toon(0x234A63), { p: [-0.3, HY / 2, -2.3], to: D.boat });
const hatch = box(3.4, 0.36, 2.2, toon(0x8A5E36), { p: [0.55, 0.18, 1.5], to: D.boat });
const fisher = mk(DK, Object.assign({ h: 1.85, tint: 0xFFE9CC }, FISHER));
const woman = mk(DK, { kind: 'woman', coat: '#7A8FA6', coatD: '#5E7288', apron: '#8FA3B8', legs: '#3A3F4A', boots: '#23262B', hair: '#5A3A22', h: 1.9, tint: 0xCDB8B0 });
const child = mk(DK, { kind: 'child', coat: '#C8473A', coatD: '#9E3428', legs: '#2B3A67', boots: '#23262B', hair: '#C9A06A', scarf: '#F3E7CF', h: 1.2, tint: 0xD6BEB2 });
const manS = mk(DK, { kind: 'man', coat: '#5A5348', coatD: '#3F3A32', legs: '#2B2F3A', boots: '#23262B', cap: '#3A3F4A', hair: '#6E5A48', h: 2.0, tint: 0xC9B4AC });
const boy = mk(DK, { kind: 'child', coat: '#E9DCC0', coatD: '#CDBF9F', legs: '#3A3F4A', boots: '#23262B', hair: '#3B2A20', cap: '#2A7F88', h: 1.3, tint: 0xD2BDB2 });
const dtrav = mk(DK, { h: 1.6, tint: 0xF2D8B0 }); const crates = [box(0.7, 0.4, 0.6, toon(0x8A5E36), { p: [-0.95, 0.56, 1.9], to: D.boat })];
const suitcase = box(0.62, 0.44, 0.2, toon(0x8A5E36), { to: D.boat }); box(0.2, 0.05, 0.05, toon(0x3a2a20), { p: [0, 0.25, 0], to: suitcase });
function sOpen(t, a) {
  cam.fov = 38; cam.updateProjectionMatrix(); const k = ease(seg(t, 0, C.wide));
  const bob = 0.05 * Math.sin(t * 1.25), roll = 0.014 * Math.sin(t * 1.05 + 0.6);
  aim(cam, vlerp(V(0.62, 3.25 + bob, 7.9), V(0.5, 3.1 + bob, 7.0), k), V(0.12, 2.3 + bob * 0.6, 0), roll);
  D.town.position.set(lerp(1.5, 0.5, k), -0.6, lerp(-34, -41, k)); D.fire.set(t, 1); D.sea.position.x = -t * 0.4;
  D.wheel.rotation.z = 0.35 * Math.sin(t * 1.4); D.mastLamp.material.opacity = 0.8 + 0.2 * Math.sin(t * 9); cabLight.position.set(-1.0, HY + 1.75, -2.0);
  put(fisher, t, -1.0, HY + 0.3, -2.18, { armL: 0.95 + 0.12 * Math.sin(t * 1.4), armR: 1.05 - 0.12 * Math.sin(t * 1.4), look: [0.25, 0.05], mouth: 'flat', brow: -0.55 }, { sh: false });
  put(woman, t, -0.32, 0.36, 1.25, { armL: 0.2, armR: 1.2, look: [0.5, -0.5], mouth: 'worry', brow: 0.7, tilt: 0.02 * Math.sin(t * 1.2) });
  put(child, t, 0.2, 0.78, 1.55, { armL: 0.5, armR: 0.5, look: [-0.3, -0.7], mouth: 'o', brow: 0.8, cutY: 520 }, { sh: false });
  put(manS, t, 0.92, 0.2, 1.05, { armL: 0.15, armR: 0.3, look: [-0.6, -0.45], mouth: 'flat', brow: 0.5 });
  put(boy, t, -0.95, 0.76, 1.9, { armL: 0.3, armR: 0.3, look: [0.6, -0.6], mouth: 'worry', brow: 0.7 }, { sh: false });
  put(dtrav, t, 1.18, HY, -2.0, { armL: 0.25, armR: 0.3, look: [-0.7, -0.5], mouth: 'o', brow: 0.6 }, { sh: false });
  suitcase.position.set(1.45, 0.58, 1.5);
  paint(DK, cam, a); if (a < 1) return;
  nightGrade(1);
  label('THE NIGHT A TOWN SAILED AWAY', W / 2, 330, { size: 52, bg: GOLD, color: INK, fit: true });
  label('dramatized', W - 132, 166, { size: 30, weight: 700, bg: 'rgba(16,22,48,0.7)', a: 0.9 });
}

// =====================================================================================  THE ISLAND
const IS = new THREE.Scene(); IS.fog = new THREE.Fog(0x0A1018, 30, 130);
const DOME = {
  night: skyDome(IS, [[0, '#05070D'], [0.36, '#0C0E1A'], [0.47, '#20222E'], [0.5, '#4A5466'], [0.503, '#0B2F38'], [1, '#0B2F38']], 300),
  storm: skyDome(IS, [[0, '#59636E'], [0.4, '#7E8A94'], [0.5, '#A9B4BA'], [0.503, '#3E6670'], [1, '#3E6670']], 301),
  ash: skyDome(IS, [[0, '#6A6661'], [0.4, '#8E8982'], [0.5, '#B9AFA0'], [0.503, '#2A5A64'], [1, '#2A5A64']], 302),
  day: skyDome(IS, [[0, '#1F6F78'], [0.38, '#8CCBC4'], [0.497, '#F6EDDA'], [0.503, '#2E8A96'], [1, '#2E8A96']], 303)
};
const IL = lights(IS, { pos: [14, 7, 9], span: 16, sunI: 2.0 });
const I = S.makeIsland(IS);
const qmen = [0, 1, 2].map(i => mk(IS, Object.assign({}, FISHER, { h: 0.5, coat: ['#2E5A6E', '#5A5348', '#3A4A5E'][i], stache: i === 0 }))), itrav = mk(IS, { h: 0.5 }), ctrav = mk(IS, { h: 1.0 });
const MODE = {
  night: { dome: 'night', sea: 0x0B2F38, calm: 0x0E3D48, hemi: [0x5A6E9C, 0x1A1E2A, 1.25], sun: [0xFF7A2A, 1.1, [14, 5, 7]], fog: [0x0A1018, 34, 140], land: 0x3A484A, cliff: 0x2A3A3A, lamps: 1 },
  storm: { dome: 'storm', sea: 0x3E6670, calm: 0x4E7A84, hemi: [0xC9D2DA, 0x4A5560, 1.3], sun: [0xDDE6F0, 0.9, [-6, 12, 8]], fog: [0x9AA8B0, 22, 95], land: 0x9A9C80, cliff: 0x5A6658, lamps: 0 },
  ash: { dome: 'ash', sea: 0x2A5A64, calm: 0x356A74, hemi: [0xC9C2B8, 0x3A3632, 1.1], sun: [0xFFD9B0, 1.3, [-6, 10, 6]], fog: [0x8A8580, 26, 110], land: 0x77745F, cliff: 0x545C4C, lamps: 0 },
  day: { dome: 'day', sea: 0x2A7F88, calm: 0x3FA3AC, hemi: [0xFFF1D6, 0x3A5A60, 1.2], sun: [0xFFF1D0, 2.2, [-8, 12, 6]], fog: [0xCFE3E0, 45, 170], land: 0xB9B48A, cliff: 0x5E6B4E, lamps: 0 }
};
const grow = (m, px, pz, sx, sz = sx) => { m.scale.set(sx, 1, sz); m.position.x = px * (1 - sx); m.position.z = pz * (1 - sz); };
const ASHC = new THREE.Color(0x3A3836);
I.houses.forEach(h => { h.userData.w0 = h.wall.color.clone(); h.userData.r0 = h.roof.color.clone(); });
// o: { fire, lava: { a, town, sea, tongue, glow }, cone, ash, bury }
function isle(t, mode, o = {}) {
  const m = MODE[mode]; Object.entries(DOME).forEach(([k, d]) => { d.visible = k === m.dome; });
  I.sea.material.color.set(m.sea); I.calm.material.color.set(m.calm); I.landM.color.set(m.land); I.cliffM.color.set(m.cliff);
  IL.hemi.color.set(m.hemi[0]); IL.hemi.groundColor.set(m.hemi[1]); IL.hemi.intensity = m.hemi[2]; IL.sun.color.set(m.sun[0]); IL.sun.intensity = m.sun[1]; IL.sun.position.set(...m.sun[2]);
  IS.fog.color.set(m.fog[0]); IS.fog.near = m.fog[1]; IS.fog.far = m.fog[2];
  const fire = o.fire ?? 0; I.fire.set(t, fire);
  const lv = Object.assign({ a: 0, town: 0, sea: 0, tongue: 0, glow: 1.3 }, o.lava || {});
  I.lobeA.visible = lv.a > 0.01; grow(I.lobeA, 6.4, 5, Math.max(0.01, lv.a));
  I.lobeTown.visible = lv.town > 0.01; grow(I.lobeTown, 5.3, 4.2, Math.max(0.01, lv.town));
  I.lobeSea.visible = lv.sea > 0.01; grow(I.lobeSea, 6.2, 2.0, Math.max(0.01, lv.sea));
  I.crag.visible = lv.sea > 0.9;
  I.tongue.visible = lv.tongue > 0.01; I.tongue.scale.set(0.6 + 0.4 * lv.tongue, 1, Math.max(0.01, lv.tongue));
  I.lavaM.emissiveIntensity = lv.glow; I.lavaM2.emissiveIntensity = lv.glow * 1.1;
  const tipP = V(lerp(I.TONGUE.root[0], I.TONGUE.tip[0], lv.tongue), 0.75, lerp(I.TONGUE.root[1], I.TONGUE.tip[1], lv.tongue)); I.tip.visible = lv.tongue > 0.05 && lv.glow > 0.6; I.tip.position.copy(tipP); I.tip.material.opacity = 0.5 + 0.3 * Math.sin(t * 7);
  const ck = o.cone ?? 0; I.cone.visible = ck > 0.02; I.cone.scale.set(Math.max(0.01, 0.4 + 0.6 * ck), Math.max(0.01, ck), Math.max(0.01, 0.4 + 0.6 * ck)); I.crater.visible = ck > 0.02 && fire > 0.05; I.crater.position.y = 0.3 + 2.1 * ck; I.crater.material.opacity = 0.6 + 0.3 * Math.sin(t * 9);
  I.ashM.opacity = (o.ash ?? 0) * 0.8;
  const bury = o.bury ?? 0;                 // 0: the town whole. 1: the eastern third under lava and ash
  I.houses.forEach(h => {
    const u = h.userData, lost = u.east && bury > 0.5 + (1 - u.k) * 0.0 && (u.x > 5.3 - (5.3 - 1.25) * lv.town - 0.2);
    h.visible = !lost; const ak = clamp((u.x + 2.6) / 4.5) * (o.ash ?? 0);
    h.position.y = 0.2 - 0.16 * ak * bury; h.wall.color.copy(u.w0).lerp(ASHC, ak * 0.7); h.roof.color.copy(u.r0).lerp(ASHC, ak * 0.75);
    h.lamp.visible = m.lamps > 0 && (u.k > 0.3); if (h.lamp.visible) h.lamp.material.opacity = 0.75 + 0.2 * Math.sin(t * 3 + u.k * 20);
  });
  I.church.lamp.visible = m.lamps > 0; I.plants.forEach((p, i) => { p.visible = !(bury > 0.5 && i === 0 && lv.town > 0.9); });
  I.beacons.forEach(b => { b.visible = m.lamps > 0; b.material.opacity = 0.6 + 0.4 * Math.sin(t * 4); }); I.lanterns.forEach(s => { s.visible = false; }); I.crests.forEach(c => { c.visible = false; }); I.foam.forEach(f => { f.visible = false; }); I.fires.forEach(f => { f.a.visible = f.b.visible = false; });
  hide(...qmen, itrav, ctrav); cam.fov = 38; cam.updateProjectionMatrix();
}
function moor(t, rock = 0, lamps = true) { I.boats.forEach((b, i) => { b.visible = true; b.position.set(b.userData.mx, 0.02 + rock * 0.03 * Math.sin(t * 2.2 + i), b.userData.mz); b.rotation.set(rock * 0.14 * Math.sin(t * 2.0 + i * 1.3), b.userData.rot, rock * 0.1 * Math.sin(t * 2.4 + i)); b.lamp.visible = b.lamp2.visible = lamps; }); }
function sail(t, t0, gap = 0.2, speed = 15) {   // the fleet leaves one after another; negative progress keeps a boat at its mooring
  I.boats.forEach((b, n) => {
    const order = (n * 7) % 24, u = clamp((t - t0 - order * gap) / speed); b.visible = true; b.lamp.visible = b.lamp2.visible = true;
    if (u <= 0) { b.position.set(b.userData.mx, 0.02, b.userData.mz); b.rotation.set(0, b.userData.rot, 0); return; }
    const p = b.userData.curve.getPointAt(u), q = b.userData.curve.getPointAt(Math.min(1, u + 0.01)); b.position.copy(p); b.rotation.set(0, Math.atan2(-(q.z - p.z), q.x - p.x), 0.05 * Math.sin(t * 3 + n));
  });
}
function lanterns(t, k = 1) { I.lanterns.forEach((s, i) => { const u = s.userData, p = (t * u.sp + u.ph) % 1; s.visible = i < 46 * k; s.position.set(u.x + 0.05 * Math.sin(t * 5 + i), 0.34, lerp(u.z0, -0.2, p)); s.material.opacity = 0.9 * Math.min(1, p * 8) * Math.min(1, (1 - p) * 6); }); }
function crests(t, zone, k = 1) {         // swell from the open sea: into the entrance (storm), past the new lava (today)
  I.crests.forEach((c, i) => {
    const u = c.userData, p = (t * 0.22 + u.ph) % 1, f = (i % 11) / 10, far = i >= 22 ? 1 : 0; let ex, ez;
    if (zone === 'storm') { ex = 2.2 + far * 7; ez = lerp(-3.0, -0.9, f) + far * (f - 0.5) * 9; }
    else { ex = 6.0 + far * 6; ez = lerp(-9.5, -4.8, f) - far * 3; }
    c.visible = true; c.material.opacity = 0.9 * k * Math.sin(Math.PI * p) ** 0.8; c.position.set(ex + 11 * (1 - p), 0.05, ez + (zone === 'storm' ? 0 : -3 * (1 - p))); c.rotation.y = Math.PI / 2 + 0.15 * Math.sin(i); c.scale.set(0.55 + 0.5 * far, 1, 1 + 0.8 * p);
  });
}
function rain(t, k = 1) { const r = rnd(Math.floor(t * 30) * 13 + 5); ctx.save(); ctx.strokeStyle = 'rgba(235,245,250,0.55)'; ctx.lineWidth = 3; ctx.globalAlpha = k; ctx.beginPath(); for (let i = 0; i < 110; i++) { const x = r() * (W + 300) - 100, y = r() * H; ctx.moveTo(x, y); ctx.lineTo(x - 26, y + 84); } ctx.stroke(); ctx.restore(); }
const VP = V(-9.8, 4.6, -1.9), VL = V(3.6, 0.2, -1.7), VFOV = 52; const vfov = () => { cam.fov = VFOV; cam.updateProjectionMatrix(); };   // the harbour-entrance vantage: used three times (storm, escape, today)

function sWide(t, a) {                 // line 2: tonight the ground split open at the edge of town. Five thousand people live here.
  isle(t, 'night', { fire: 0.85 + 0.15 * Math.sin(t * 2.2) }); moor(t, 0, true); lanterns(t);
  const k = ease(seg(t, C.wide, C.storm)); cam.fov = 46; cam.updateProjectionMatrix(); aim(cam, vlerp(V(-2.4, 21, 22.5), V(-2.1, 18.5, 20), k), V(0.3, 0, 1.4));
  paint(IS, cam, a); if (a < 1) return; nightGrade(0.25);
  const [fx, fy] = project(V(6.6, 2.2, 5.2), cam); const f = pop(t, T(2, 'split') - 0.15); if (f > 0) label('the ground splits open', Math.min(W - 250, fx - 40), Math.max(300, fy - 250), { size: 44, scale: f, bg: REDC, fit: true });
  const p = pop(t, T(2, 'five') - 0.15); if (p > 0) label('about 5,000 people', W / 2, 1345, { size: 58, weight: 900, scale: p, bg: PAPER, color: INK });
}
function sStorm(t, a) {                // line 3: a storm saves them. Yesterday's weather kept the fishing fleet in harbour.
  const rw = ease(seg(t, C.storm + 0.15, C.storm + 1.15));
  if (rw < 1) { isle(t, 'night', { fire: 1 - rw }); sail(lerp(C.exodus + 1.6, C.exodus - 4, rw), C.exodus - 2.4); vfov(); aim(cam, VP, VL); paint(IS, cam, a); if (a >= 1) nightGrade(0.6 * (1 - rw)); }
  if (rw > 0) { isle(t, 'storm'); moor(t, 1, false); crests(t, 'storm'); qmen.forEach((q, i) => put(q, t, -1.4 + i * 0.42, 0.26, -0.36, { armL: 0.2, armR: 0.2, look: [0.8, -0.3], mouth: 'flat', brow: -0.5, tilt: 0.03 * Math.sin(t * 2 + i) }, { sh: false })); put(itrav, t, 0.25, 0.26, -0.36, { armR: 1.4, armL: 0.2, look: [0.8, -0.2], mouth: 'o', brow: 0.5, tilt: 0.05 * Math.sin(t * 2.2) }, { sh: false }); vfov(); aim(cam, VP, VL); paint(IS, cam, a * rw); }
  if (a < 1) return;
  if (rw > 0.25) rain(t, Math.min(1, (rw - 0.25) * 2));
  if (rw > 0 && rw < 1) { ctx.save(); ctx.globalAlpha = 0.5 * Math.sin(Math.PI * rw); ctx.fillStyle = '#FFFFFF'; for (let i = 0; i < 9; i++) ctx.fillRect(0, ((i * 233 + t * 2600) % H), W, 5); ctx.restore(); label('<<  REWIND', W / 2, 760, { size: 64, weight: 900, bg: 'rgba(16,22,48,0.8)', a: Math.sin(Math.PI * rw) }); }
  const c = pop(t, C.storm + 0.95, 0.3); if (c > 0) paperCard(W / 2, 372, 640, 180, -0.02, c, (g) => { g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#7a6a55'; g.font = '700 38px Inter'; g.fillText('22 January 1973', 0, -42); g.fillStyle = INK; g.font = '900 68px Inter'; g.fillText('THE DAY BEFORE', 0, 30); });
  const l = pop(t, T(3, 'kept') - 0.1); if (l > 0) label('bad weather: the fleet stays in port', W / 2, 1345, { size: 44, scale: l, bg: TEALC, fit: true });
}
function sExodus(t, a) {               // line 4: within hours, almost everyone has left the island. No one dies in the escape.
  isle(t, 'night', { fire: 0.9 + 0.1 * Math.sin(t * 2.4) }); sail(t, C.exodus - 2.4); lanterns(t, 1 - seg(t, 16.5, 19));
  const k = ease(seg(t, C.exodus, C.lava)); vfov(); aim(cam, vlerp(VP, V(-9.4, 4.4, -1.9), k), VL);
  paint(IS, cam, a); if (a < 1) return; nightGrade(0.6);
  const l = pop(t, T(4, 'almost') - 0.15); if (l > 0) label('within hours: almost everyone gone', W / 2, 330, { size: 44, scale: l, bg: PAPER, color: INK, fit: true });
  const n = pop(t, T(4, 'no') - 0.12); if (n > 0) label('no deaths in the escape', W / 2, 1345, { size: 50, weight: 900, scale: n, bg: GOLD, color: INK });
}
function sLava(t, a) {                 // line 5: then the lava turns toward the harbour entrance. Close that, and the fishing town is finished.
  const g = seg(t, C.lava, C.hero), tg = lerp(0.28, 0.84, ease(g));
  isle(t, 'ash', { fire: 0.55, lava: { a: 1, town: 0.5 + 0.1 * g, sea: 0.45 + 0.2 * g, tongue: tg, glow: 0.95 }, cone: 0.55 + 0.1 * g, ash: 1, bury: 1 });
  I.boats.forEach((b, i) => { b.visible = i < 3; if (i < 3) { b.position.set(-6.5 + i * 1.1, 0.02, -0.95); b.rotation.set(0, 0, 0); b.lamp.visible = b.lamp2.visible = false; } });
  [[1.55, 2.9], [2.05, 4.4], [1.7, 5.7], [2.45, 1.6], [0.9, 6.6]].forEach(([x, z], i) => { const f = I.fires[i], fl = 0.75 + 0.25 * Math.sin(t * 13 + i * 2); f.a.visible = f.b.visible = true; f.a.position.set(x, 0.72, z); f.b.position.set(x, 0.62, z); f.a.scale.set(0.8 * fl, 1.3 * fl, 1); f.b.scale.set(0.4, 0.7 * fl, 1); });
  const k = ease(seg(t, C.lava + 0.5, T(5, 'toward') + 0.5));
  aim(cam, vlerp(V(-3.4, 2.7, 3.6), V(4.3, 19, 8.2), k), vlerp(V(5.5, 1.0, 4.4), V(4.3, 0, 0.6), k));
  paint(IS, cam, a); if (a < 1) return;
  const [gx, gy] = project(V(S.GAP.x + 0.1, 0.1, S.GAP.zMid), cam); const e = pop(t, T(5, 'entrance') - 0.2);
  if (e > 0) { ring(gx, gy, 96, t, '#FFFFFF'); label('the harbour entrance', Math.max(300, gx), Math.max(300, gy - 150), { size: 46, scale: e, bg: PAPER, color: INK, fit: true }); }
  const f = pop(t, T(5, 'finished') - 0.3); if (f > 0) label('no harbour, no fishing town', W / 2, 1345, { size: 46, scale: f, bg: REDC, fit: true });
}
function sThird(t, a) {                // line 9: when the eruption ends, a third of the town is gone
  isle(t, 'day', { fire: 0, lava: { a: 1, town: 1, sea: 1, tongue: 1, glow: 0.3 }, cone: 1, ash: 0.75, bury: 1 }); moor(t, 0, false); I.boats.forEach((b, i) => { b.visible = i < 6; });
  const k = ease(seg(t, C.third, C.gap)); aim(cam, vlerp(V(-4.2, 15.5, 11.5), V(-3.0, 13.6, 10.2), k), V(1.5, 0, 3.2));
  paint(IS, cam, a); if (a < 1) return;
  const d = seg(t, T(9, 'third') - 0.3, T(9, 'third') + 0.7);
  if (d > 0) { const pts = [[5.3, 0.4], [5.5, 7.7], [2.5, 8.0], [1.1, 5.6], [1.35, 2.6], [2.1, 0.6]].map(([x, z]) => project(V(x, 0.82, z), cam)); ctx.save(); ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 9; ctx.setLineDash([18, 13]); ctx.lineCap = 'round'; ctx.beginPath(); const n = Math.ceil(d * pts.length); for (let i = 0; i <= n; i++) { const [x, y] = pts[i % pts.length]; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); ctx.restore(); }
  const c = pop(t, C.third + 0.1, 0.28); if (c > 0) label('July 1973: the eruption ends', W / 2, 330, { size: 46, scale: c, bg: PAPER, color: INK, fit: true });
  const l = pop(t, T(9, 'third') - 0.15); if (l > 0) label('about one third of the town', W / 2, 1345, { size: 50, weight: 900, scale: l, bg: REDC, fit: true });
}
function sGap(t, a) {                  // line 10: but the lava stopped just short of sealing the harbour
  isle(t, 'day', { fire: 0, lava: { a: 1, town: 1, sea: 1, tongue: 1, glow: 0.3 }, cone: 1, ash: 0.75, bury: 1 }); moor(t, 0, false);
  const b0 = I.boats[0], u = lerp(0.2, 0.085, ease(seg(t, C.gap, C.cut))), p = b0.userData.curve.getPointAt(u), q = b0.userData.curve.getPointAt(u - 0.01); b0.position.copy(p); b0.rotation.set(0, Math.atan2(-(q.z - p.z), q.x - p.x), 0);
  const k = ease(seg(t, C.gap, C.cut)); aim(cam, vlerp(V(0.9, 8.4, 3.0), V(1.5, 7.0, 2.0), k), V(3.95, 0, -2.1));
  paint(IS, cam, a); if (a < 1) return;
  const A = project(V(I.TONGUE.tip[0] - 0.05, 0.72, I.TONGUE.tip[1] - 0.1), cam), B = project(V(S.GAP.x + 0.05, 0.3, S.GAP.zN + 0.2), cam), bk = ease(seg(t, T(10, 'short') - 0.25, T(10, 'short') + 0.35));
  if (bk > 0) { ctx.save(); ctx.strokeStyle = GOLD; ctx.lineWidth = 11; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(lerp(A[0], B[0], bk), lerp(A[1], B[1], bk)); ctx.stroke(); [A, B].forEach(([x, y], i) => { if (i === 1 && bk < 1) return; ctx.beginPath(); ctx.arc(x, y, 15, 0, 7); ctx.fillStyle = GOLD; ctx.fill(); }); ctx.restore(); label('about 100 m', (A[0] + B[0]) / 2 - 190, (A[1] + B[1]) / 2, { size: 54, weight: 900, scale: pop(t, T(10, 'short') + 0.05), bg: GOLD, color: INK, fit: true }); }
  const s = pop(t, T(10, 'stopped') - 0.15); if (s > 0) label('the lava stopped here', W / 2, 330, { size: 50, scale: s, bg: PAPER, color: INK });
  label('schematic', W - 120, 1420, { size: 26, weight: 700, bg: 'rgba(16,22,48,0.6)', a: 0.85 });
}
function sEnd(t, a) {                  // lines 13 and 14: that same lava now shields the harbour from storms. The volcano left this town a better harbour.
  isle(t, 'day', { fire: 0, lava: { a: 1, town: 1, sea: 1, tongue: 1, glow: 0.1 }, cone: 1, ash: 0.4, bury: 1 });
  Object.entries(DOME).forEach(([k, d]) => { d.visible = k === 'storm'; }); I.sea.material.color.set(0x35616C); IS.fog.color.set(0x8FA0A8); IS.fog.near = 30; IS.fog.far = 120;
  I.boats.forEach((b, i) => { const [x, z, r] = I.anchor[i]; b.visible = true; b.lamp.visible = b.lamp2.visible = false; b.position.set(x, 0.02 + 0.008 * Math.sin(t * 1.6 + i), z); b.rotation.set(0.02 * Math.sin(t * 1.4 + i), r, 0); });
  // the swell runs in from the open sea and bursts on the far side of the lava: plumes of spray above its skyline
  I.crests.forEach((c, i) => { const p = (t * 0.2 + c.userData.ph) % 1, f = (i % 11) / 10, far = i >= 22 ? 1 : 0; c.visible = true; c.material.opacity = 0.95 * Math.sin(Math.PI * p) ** 0.7; c.position.set(13.2 + far * 7 + 12 * (1 - p), 0.06, lerp(-7.5, 3.5, f) + far * 1.3); c.rotation.y = Math.PI / 2 + 0.1 * Math.sin(i); c.scale.set(1.3 + far, 1, 1.4 + 1.4 * p); });
  I.foam.forEach((f, i) => { const cyc = 1.9 + (i % 5) * 0.23, p = ((t + i * 0.37) % cyc) / cyc, c = I.coast.getPointAt((i * 0.618) % 1), up = Math.sin(Math.PI * Math.min(1, p * 1.25)); f.visible = p < 0.8; f.position.set(c.x + 0.5, 0.7 + 3.4 * up * (0.6 + 0.4 * ((i * 7) % 5) / 4), c.z); f.scale.set(1.1 + 1.5 * p, 1.8 + 3.6 * up, 1); f.material.opacity = 0.92 * (1 - p / 0.8) ** 0.6; });
  const k = ease(seg(t, C.end, TM.dur)); vfov(); aim(cam, vlerp(VP, V(-9.2, 4.3, -1.9), k), VL);
  put(ctrav, t, 5.5, 1.5, -0.9, { armL: 1.7 + 0.1 * Math.sin(t * 4), armR: 0.4, look: [0.5, -0.2], mouth: 'grin', brow: 0.5, tilt: 0.04 * Math.sin(t * 3) }, { sh: false });
  paint(IS, cam, a); if (a < 1) return;
  const l = pop(t, T(13, 'shields') - 0.2), le = 1 - seg(t, T(14, 'better') - 0.5, T(14, 'better') - 0.25);
  if (l > 0 && le > 0) { label('the new lava: a storm wall', W / 2, 330, { size: 50, scale: l, a: le, bg: PAPER, color: INK, fit: true }); const [sx, sy] = project(V(13, 3.2, -1), cam); label('storm swell', Math.min(W - 170, Math.max(170, sx)), Math.max(470, sy - 60), { size: 38, scale: l, a: le, bg: 'rgba(16,22,48,0.8)' }); const [hx, hy] = project(V(-3.0, 0.1, -2.1), cam); label('calm inside', hx, hy, { size: 40, scale: pop(t, T(13, 'harbour') - 0.1), a: le, bg: TEALC }); }
  postcard(t, T(14, 'better') - 0.3, 'HEIMAEY', 'Harbour wall: built by a volcano');
}

// =====================================================================================  THE LAVA WALL (hero image, lines 6 to 8: one continuous camera move)
const HR = new THREE.Scene(); HR.fog = new THREE.Fog(0x160E12, 30, 120);
skyDome(HR, [[0, '#05070D'], [0.34, '#0D0D17'], [0.46, '#3A1812'], [0.5, '#7A2E12'], [0.503, '#0B2630'], [1, '#0B2630']], 300);
const HL = lights(HR, { sky: 0x2A3350, ground: 0x1A1420, hemi: 0.6, sun: 0xFF6A1A, sunI: 2.5, pos: [3, 12, -12], span: 26 });
const quayLight = new THREE.PointLight(0xBFE6E0, 60, 34, 1.5); quayLight.position.set(3.5, 3.4, 15.5); HR.add(quayLight);
const HE = S.makeHero(HR);
const CREWS = [[-4.6, 4.4, 4.6], [-1.3, 4.9, 3.8], [1.6, 4.5, 5.2], [4.8, 5.2, 4.0]];      // x, z, the height where the jet hits the wall
const crew = CREWS.map(([x, z, hy], i) => ({ x, z, hy, a: mk(HR, CREW(i)), b: mk(HR, CREW(i + 1)), arc: S.waterArc(HR), steam: S.steamJet(HR, 12, 1), hose: S.hoseLine(HR, [V(x + 0.2, 0.06, z + 0.2), V(x + 0.9 * Math.sin(i * 2), 0.06, z + 4), V(x * 0.7 + 1, 0.06, 11), V(7.6 + i * 0.3, 0.06, 15.4)], 0.05, 0xC9B26A) }));
const topSteam = [S.steamJet(HR, 10, 1.1), S.steamJet(HR, 10, 1.1)], htrav = mk(HR, { h: 0.82, tint: 0xE8CFA8 });
const HP = new THREE.CatmullRomCurve3([V(0.6, 1.2, 16.6), V(1.0, 2.2, 13.5), V(5.5, 11.6, 2.6), V(1.5, 12.6, 3.6), V(0.5, 8, 33)], false, 'catmullrom', 0.5);
const HK = new THREE.CatmullRomCurve3([V(0.0, 2.1, 0), V(0.0, 3.2, -1), V(3.4, 8.3, -5.6), V(-1.0, 8.3, -5.6), V(0, 3.4, 0)], false, 'catmullrom', 0.5);
const HT = [C.hero, 30.0, 32.5, 35.0, C.third];
function sHero(t, a) {
  cam.fov = 38; cam.updateProjectionMatrix();
  let u = 1; for (let i = 0; i < 4; i++) if (t < HT[i + 1]) { u = (i + seg(t, HT[i], HT[i + 1])) / 4; break; }
  aim(cam, HP.getPoint(u), HK.getPoint(u));
  HE.rocks.forEach((m, i) => { if (i % 23 === 0) { const p = (t * 0.12 + m.userData.ph) % 1; m.position.set(m.userData.x, lerp(S.WALLH, 0.3, p * p), lerp(-3.6, 1.6, p)); m.rotation.x = p * 9; } });
  HE.glows.forEach(g => { g.material.opacity = g.userData.a * (0.7 + 0.3 * Math.sin(t * 4 + g.userData.ph)); });
  HE.wallM.emissiveIntensity = 1.4 + 0.2 * Math.sin(t * 2.3); HE.rim.material.opacity = 0.3 + 0.05 * Math.sin(t * 2);
  crew.forEach((c, i) => {
    const sway = 0.25 * Math.sin(t * 1.3 + i * 2), hit = V(c.x + sway, c.hy + 0.3 * Math.sin(t * 1.7 + i), 0.9 - (c.hy / S.WALLH) * 4.2 + 0.55), noz = V(c.x + 0.1, 0.48, c.z - 0.28);
    put(c.a, t, c.x, 0, c.z, { armL: 1.5, armR: 1.5, look: [0, -0.8], mouth: 'flat', brow: -0.4, stepL: 0.08, tilt: -0.05 + 0.02 * Math.sin(t * 5 + i) });
    put(c.b, t, c.x + 0.45, 0, c.z + 0.5, { armL: 1.2, armR: 1.3, look: [-0.3, -0.8], mouth: 'flat', brow: -0.3, tilt: -0.04 });
    c.arc.set(t, noz, hit, 1.5 + 0.2 * Math.sin(t * 2 + i), 1); c.steam.set(t, hit.x, hit.y, hit.z, 1 - 0.8 * seg(t, 30.3, 31.6) + 0.8 * seg(t, 35.3, 36.4), 1);
  });
  put(htrav, t, -2.9, 0, 9.6, { armL: 0.3, armR: 1.5, look: [0.4, -0.9], mouth: 'o', brow: 0.7 });
  // the bulldozer drives out across the top of the lava, the pipes behind it; the rock glows under its tracks
  const dk = seg(t, T(7, 'bulldozer') - 1.2, T(8, 'five') + 0.3), dx = lerp(9.5, -2.5, dk); HE.dozer.position.set(dx, S.WALLH, -6.1 + 0.05 * Math.sin(t * 9)); HE.dozer.rotation.set(0, Math.PI, 0.012 * Math.sin(t * 11));
  HE.dozer.sparks.forEach((s, i) => { s.material.opacity = 0.5 + 0.5 * Math.sin(t * 17 + i * 2.1); s.scale.setScalar(0.55 + 0.35 * Math.sin(t * 13 + i)); });
  topSteam[0].set(t, 6.5, S.WALLH + 0.1, -8.8, 0.9, 1); topSteam[1].set(t, Math.max(dx + 2.4, 0.5), S.WALLH + 0.1, -8.9, dk > 0.3 ? 0.9 : 0, 1);
  paint(HR, cam, a); if (a < 1) return; nightGrade(0.75);
  const s = pop(t, T(6, 'pump') - 0.15), se = 1 - seg(t, T(7, 'bulldozer') - 0.4, T(7, 'bulldozer') - 0.15); if (s > 0 && se > 0) label('seawater, pumped from the harbour', W / 2, 330, { size: 44, scale: s, a: se, bg: TEALC, fit: true });
  const b = pop(t, T(7, 'still-moving') - 0.15), be = 1 - seg(t, T(8, 'for') - 0.3, T(8, 'for') - 0.1); if (b > 0 && be > 0) { label('a bulldozer on still-flowing lava', W / 2, 1345, { size: 44, scale: b, a: be, bg: GOLD, color: INK, fit: true }); label('"probably the first time": the cooling report', W / 2, 1428, { size: 32, weight: 700, scale: b, a: be, fit: true }); }
  const m = pop(t, T(8, 'five') - 0.2); if (m > 0) { label('5 MONTHS', W / 2, 330, { size: 96, weight: 900, scale: m, bg: PAPER, color: INK }); label('7 February to 10 July 1973', W / 2, 452, { size: 40, scale: m }); }
}

// =====================================================================================  THE CUT-AWAY (lines 11 and 12)
const CT = new THREE.Scene(); CT.background = new THREE.Color(0x10262B); CT.fog = new THREE.Fog(0x10262B, 26, 70);
lights(CT, { sky: 0x9FB8C0, ground: 0x1A2A30, hemi: 1.0, sun: 0xFFE2C0, sunI: 1.9, pos: [-6, 12, 9], span: 14 });
const CU = S.makeCut(CT); const cmen = [mk(CT, Object.assign(CREW(0), { h: 1.0, tint: 0xE8DCD0 })), mk(CT, Object.assign(CREW(2), { h: 1.0, tint: 0xE8DCD0 }))], cutTrav = mk(CT, { h: 1.15 });
const cArc = S.waterArc(CT), cArc2 = S.waterArc(CT, 8), cSteam = S.steamJet(CT, 10, 0.5), cSteam2 = S.steamJet(CT, 8, 0.4);
const cHose = S.hoseLine(CT, [V(-8, 0.05, 5.4), V(-6.2, 0.05, 4.2), V(-4.9, 0.05, 3.2)], 0.05, 0xC9B26A);
function sCut(t, a) {
  cam.fov = 38; cam.updateProjectionMatrix(); const k = ease(seg(t, C.cut, C.end));
  aim(cam, vlerp(V(-9.6, 4.6, 11.6), V(-9.0, 4.3, 10.9), k), V(-1.3, 1.9, 0.9));
  const cool = ease(seg(t, C.cut + 0.3, T(11, 'rock') + 1.0)), slow = ease(seg(t, T(11, 'slowed') - 0.3, T(11, 'behind') + 1.0));
  S.drawCut(CU, t, cool, slow);
  CU.over.visible = CU.overFace.visible = false; CU.topM.emissiveIntensity = 1.2 - 0.9 * cool;
  put(cmen[0], t, -4.6, 0, 3.1, { armL: 1.5, armR: 1.5, look: [0.8, -0.5], mouth: 'flat', brow: -0.4, stepL: 0.08, tilt: -0.04 });
  put(cmen[1], t, -5.25, 0, 3.6, { armL: 1.3, armR: 1.3, look: [0.8, -0.5], mouth: 'flat', brow: -0.3 });
  const hit = V(-3.25, 2.2 + 0.3 * Math.sin(t * 1.6), 1.25); cArc.set(t, V(-4.25, 0.62, 2.9), hit, 0.9, 1); cSteam.set(t, hit.x, hit.y + 0.2, hit.z, 0.9, 1 - 0.6 * cool);
  CU.dozer.position.set(-1.3 + 0.04 * Math.sin(t * 9), CU.H, 0.25); CU.dozer.sparks.forEach((s, i) => { s.material.opacity = (1 - cool) * (0.5 + 0.5 * Math.sin(t * 17 + i * 2.1)); });
  cArc2.set(t, V(0.9, CU.H + 0.1, 0.45), V(1.9, CU.H + 0.02, 0.7), 0.35, 1); cSteam2.set(t, 1.9, CU.H + 0.1, 0.7, 0.8, 1 - 0.6 * cool);
  put(cutTrav, t, -1.9, 0, 4.2, { armL: 0.3, armR: 1.9, look: [0.6, -0.6], mouth: 'o', brow: 0.6 });
  paint(CT, cam, a); if (a < 1) return;
  const P = (x, y) => project(V(x, y, 1.52), cam);
  const r = pop(t, T(11, 'rock') - 0.2), re = 1 - seg(t, T(12, 'nobody') - 0.3, T(12, 'nobody') - 0.05);
  if (r > 0) { const [x, y] = P(-2.45, 2.75); label('cooled to rock', x + 30, y, { size: 42, weight: 900, scale: r, bg: '#4B4744', border: '#FFFFFF', fit: true }); }
  const m = pop(t, C.cut + 0.5); if (m > 0) { const [x, y] = P(1.7, 3.05); label('still molten', x, y, { size: 40, scale: m, bg: '#C8380F', fit: true }); }
  const sl = pop(t, T(11, 'slowed') - 0.15); if (sl > 0 && re > 0) label('the flow behind it slows', W / 2, 330, { size: 48, scale: sl, a: re, bg: PAPER, color: INK, fit: true });
  const n = pop(t, T(12, 'nobody') - 0.05); if (n > 0) { label('USGS: "a marked effect"', W / 2, 330, { size: 48, scale: n, bg: PAPER, color: INK, fit: true }); label('and the eruption was fading too', W / 2, 432, { size: 40, scale: pop(t, T(12, 'water') - 0.1), fit: true }); }
  label('cut-away, schematic', W - 190, 240, { size: 26, weight: 700, bg: 'rgba(16,22,48,0.6)', a: 0.85 });
}

// ---------- end card: a postcard flips in. "Greetings from <place>" plus one odd line, then the subscribe line once the last word has ended.
const PC = document.createElement('canvas'); PC.width = 880; PC.height = 580; const pg = PC.getContext('2d'); let pcKey = '';
function drawCard(place, line2) {
  const g = pg, cw = 820, ch = 520; g.clearRect(0, 0, 880, 580); g.save(); g.translate(440, 290);
  g.fillStyle = '#FFF1D6'; g.fillRect(-cw / 2, -ch / 2, cw, ch);
  g.globalCompositeOperation = 'destination-out';
  for (let i = -cw / 2 + 16; i <= cw / 2; i += 32) { g.beginPath(); g.arc(i, -ch / 2, 11, 0, 7); g.fill(); g.beginPath(); g.arc(i, ch / 2, 11, 0, 7); g.fill(); }
  for (let j = -ch / 2 + 16; j <= ch / 2; j += 32) { g.beginPath(); g.arc(-cw / 2, j, 11, 0, 7); g.fill(); g.beginPath(); g.arc(cw / 2, j, 11, 0, 7); g.fill(); }
  g.globalCompositeOperation = 'source-over';
  g.strokeStyle = '#DCC8A5'; g.lineWidth = 5; g.strokeRect(-cw / 2 + 26, -ch / 2 + 26, cw - 52, ch - 52);
  // stamp: a teal harbour with one boat, a black arm of lava around it, a red glow behind
  g.save(); g.translate(cw / 2 - 118, -ch / 2 + 122); g.rotate(0.07); g.fillStyle = '#FFC83D'; g.fillRect(-66, -80, 132, 160);
  g.strokeStyle = '#1b1b2f'; g.lineWidth = 4; g.strokeRect(-54, -68, 108, 136); g.fillStyle = '#2A7F88'; g.fillRect(-52, -66, 104, 132);
  g.fillStyle = '#E8413A'; g.beginPath(); g.moveTo(52, -66); g.lineTo(52, -20); g.lineTo(6, -66); g.closePath(); g.fill();
  g.fillStyle = '#231E1C'; g.beginPath(); g.moveTo(52, -34); g.quadraticCurveTo(-6, -30, -18, 10); g.quadraticCurveTo(-22, 34, 2, 44); g.quadraticCurveTo(30, 30, 52, 40); g.closePath(); g.fill();
  g.fillStyle = '#FFF1D6'; g.fillRect(-40, 24, 24, 9); g.fillRect(-34, 14, 9, 10); g.strokeStyle = '#FFF1D6'; g.lineWidth = 3; g.beginPath(); g.moveTo(-46, 46); g.quadraticCurveTo(-34, 40, -22, 46); g.quadraticCurveTo(-10, 52, 2, 46); g.stroke(); g.restore();
  g.save(); g.translate(cw / 2 - 240, -ch / 2 + 200); g.rotate(-0.18); g.strokeStyle = 'rgba(40,60,120,0.6)'; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, 58, 0, 7); g.stroke(); g.beginPath(); g.arc(0, 0, 44, 0, 7); g.stroke();
  g.fillStyle = 'rgba(40,60,120,0.78)'; g.font = '900 22px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('HEIMAEY', 0, -11); g.font = '900 28px Inter'; g.fillText('1973', 0, 15); g.restore();
  g.textAlign = 'left'; g.textBaseline = 'alphabetic'; const x0 = -cw / 2 + 62, maxw = cw - 62 - 300;
  g.fillStyle = '#E8413A'; g.font = 'italic 700 58px "Crimson Text", Georgia, serif'; g.fillText('Greetings from', x0 + 2, -ch / 2 + 118);
  let fs = 104; g.font = `900 ${fs}px Inter`; while (g.measureText(place).width > maxw && fs > 52) { fs -= 2; g.font = `900 ${fs}px Inter`; }
  g.fillStyle = '#1b1b2f'; g.fillText(place, x0, -ch / 2 + 140 + fs * 0.86);
  let f2 = 60; g.font = `800 ${f2}px Inter`; while (g.measureText(line2).width > cw - 124 && f2 > 38) { f2 -= 2; g.font = `800 ${f2}px Inter`; }
  g.fillText(line2, x0 + 2, -ch / 2 + 330);
  g.fillStyle = '#2A7F88'; g.font = '800 34px Inter'; g.fillText('Iceland, 1973', x0 + 2, -ch / 2 + 386);
  g.strokeStyle = '#DCC8A5'; g.lineWidth = 4; g.beginPath(); g.moveTo(x0 + 2, ch / 2 - 110); g.lineTo(cw / 2 - 62, ch / 2 - 110); g.stroke();
  g.fillStyle = '#1b1b2f'; g.font = '900 46px Inter'; g.fillText('ODD POSTCARDS', x0 + 2, ch / 2 - 56);
  g.textAlign = 'right'; g.fillStyle = '#7a6a55'; g.font = '700 36px Inter'; g.fillText('@oddpostcards', cw / 2 - 62, ch / 2 - 58);
  g.restore();
}
function postcard(t, t0, place, line2) {
  const k = seg(t, t0, t0 + 0.45); if (k <= 0) return;
  if (pcKey !== place + line2) { drawCard(place, line2); pcKey = place + line2; }
  const e = eback(k); ctx.save(); ctx.translate(W / 2, 540 + (1 - e) * 900); ctx.rotate(lerp(-0.5, -0.045, e));
  ctx.globalAlpha = 0.3; ctx.filter = 'blur(8px)'; ctx.fillStyle = '#000'; ctx.fillRect(-396, -240, 820, 520); ctx.filter = 'none'; ctx.globalAlpha = 1;
  ctx.drawImage(PC, -440, -290);
  const s = ease(seg(t, LAST + 0.02, LAST + 0.4)); if (s > 0) { ctx.globalAlpha = s; ctx.fillStyle = '#2A7F88'; ctx.beginPath(); ctx.roundRect(-360, 268, 720, 72, 36); ctx.fill(); ctx.fillStyle = '#FFF1D6'; ctx.font = '800 36px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('NEXT POSTCARD TOMORROW · SUBSCRIBE', 0, 305); ctx.globalAlpha = 1; }
  ctx.restore();
}

// =====================================================================================  TIMELINE
function chip(t) {                     // top left: place and time
  const era = t < C.storm ? 'Heimaey, Iceland · 23 Jan 1973' : t < C.exodus ? 'Heimaey harbour' : t < C.lava ? 'Heimaey · 23 Jan 1973' : t < C.hero ? 'Heimaey · February 1973' : t < C.third ? 'Heimaey · 1973' : t < C.cut ? 'Heimaey · July 1973' : t < C.end ? 'How it worked' : 'Heimaey harbour, after 1973';
  const a = 1 - seg(t, T(14, 'better') - 0.5, T(14, 'better') - 0.3); if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; ctx.font = '800 38px Inter'; const w = ctx.measureText(era).width + 122;
  ctx.fillStyle = 'rgba(16,22,48,0.82)'; ctx.beginPath(); ctx.roundRect(48, 128, w, 76, 38); ctx.fill(); ctx.fillStyle = '#E8413A'; ctx.beginPath(); ctx.arc(92, 160, 17, 0, 7); ctx.fill(); ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(92, 177); ctx.lineTo(92, 192); ctx.stroke();
  ctx.fillStyle = '#FFFFFF'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillText(era, 126, 168); ctx.restore();
}
const CUTS = [C.wide, C.storm, C.exodus, C.lava, C.hero, C.third, C.gap, C.cut, C.end];
export function frame(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  if (t < C.wide) sOpen(t, 1);
  else if (t < C.storm) sWide(t, 1);
  else if (t < C.exodus) sStorm(t, 1);
  else if (t < C.lava) sExodus(t, 1);
  else if (t < C.hero) sLava(t, 1);
  else if (t < C.third) sHero(t, 1);
  else if (t < C.gap) sThird(t, 1);
  else if (t < C.cut) sGap(t, 1);
  else if (t < C.end) sCut(t, 1);
  else sEnd(t, 1);
  chip(t);
  let fl = 0; for (const c of CUTS) if (t >= c && t < c + 0.1) fl = Math.max(fl, (1 - (t - c) / 0.1) * 0.3);
  finish(t, { flash: fl });
}
window.frame = frame; window.DUR = TM.dur; window.ready = true;
