// Odd Postcards: St Kilda, 1877. A stranded man posts his rescue letter by throwing it into the Atlantic, on a lifebuoy from a wreck.
// Timeline and shots. window.frame(t) paints one frame onto #out.
import { THREE, W, H, ctx, clamp, lerp, seg, ease, eout, ein, eback, V, vlerp, rnd, toon, flat, mesh, box, cyl, sph, cone, lights, skyDome, glow, Toon, project, label, dashed, setCaptions, finish, paint, camera, aim } from './core.js';
import * as S from './sets.js';

const TM = await (await fetch('./timing.json')).json();
setCaptions(await (await fetch('./captions.json')).json());
const RINGS = await (await fetch('./britain.json')).json();
const T = (l, w) => { const v = TM.w[`${l}:${w}`]; if (v === undefined) throw new Error(`no word ${l}:${w}`); return v; };
const LAST = TM.lines[TM.lines.length - 1].t1;   // the end of the last spoken word
const cam = camera(38); cam.far = 6000; cam.updateProjectionMatrix();
const blink = (t, ph = 0) => (((t * 0.9 + Math.abs(ph) * 0.37 + 0.6) % 2.7) > 2.57 ? 1 : 0);
const pop = (t, t0, d = 0.22) => (t < t0 ? 0 : eback(seg(t, t0, t0 + d)));
const kf = (t, ks) => { if (t <= ks[0][0]) return ks[0][1]; for (let i = 0; i < ks.length - 1; i++) if (t < ks[i + 1][0]) return lerp(ks[i][1], ks[i + 1][1], (t - ks[i][0]) / (ks[i + 1][0] - ks[i][0])); return ks[ks.length - 1][1]; };
const INK = '#101630', GOLD = '#FFD23F', PAPER = '#FFF1D6', TEALC = '#2A7F88', REDC = '#E8413A';
const C = { open: 0, row: 4.45, talk: 9.8, mill: 16.9, note: 20.95, hero: 26.95, wire: 35.6, whistle: 37.8, street: 39.2, shout: 40.75, surf: 45.2, map: 49.25, later: 55.1, end: 58.85 };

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
const talk = (t, a, b) => (t > a && t < b ? (Math.sin(t * 21) > 0.1 ? 'o' : 'grin') : null);
const VIS = { kind: 'man', coat: '#34506B', coatD: '#27405A', legs: '#3A342C', boots: '#2A2420', cap: '#2444A0', hair: '#6B4A2E', scarf: '#C9A66A', h: 1.85 };
const CAPN = { kind: 'man', coat: '#2F3B33', coatD: '#232C26', legs: '#23262B', boots: '#1b1b2f', cap: '#161D1A', hair: '#A9A9A2', stache: true, h: 1.9 };
const SAILOR = (i) => ({ kind: 'man', coat: ['#3F4A3A', '#2E3F4A', '#4A4038', '#35484A'][i % 4], coatD: '#23262B', legs: '#23262B', boots: '#1b1b2f', cap: ['#232B25', '#1B2630', '#2E251C'][i % 3], hair: ['#3B2A20', '#6E5A48', '#B98A4A', '#2A2420'][i % 4], stache: i % 3 === 1, h: 1.74 + (i % 3) * 0.07 });
const ISLM = (i) => ({ kind: 'man', coat: ['#6A5A44', '#5A5348', '#74624A'][i % 3], coatD: '#4A4034', legs: '#3A342C', boots: '#3A2A20', cap: '#2E3F6A', hair: '#8A5A32', stache: i % 2 === 0, h: 1.78 });
const ISLW = (i) => ({ kind: 'woman', coat: '#33507A', coatD: '#27405A', apron: '#DAD2C0', legs: '#33507A', boots: '#3A2A20', hair: ['#B5372E', '#8A2E22'][i % 2], h: 1.7 });
const OFF = { kind: 'man', coat: '#1B2A4A', coatD: '#12203A', legs: '#1B2A4A', boots: '#1b1b2f', cap: '#F1EFE6', hair: '#3B2A20', stache: true, h: 1.85 };

function paperCard(cx, cy, w, h, rot, sc, fn, a = 1) {
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot); ctx.scale(sc, sc); ctx.globalAlpha = 0.28 * a; ctx.fillStyle = '#000'; ctx.filter = 'blur(8px)'; ctx.fillRect(-w / 2 + 10, -h / 2 + 16, w, h); ctx.filter = 'none'; ctx.globalAlpha = a;
  ctx.fillStyle = PAPER; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.strokeStyle = '#DCC8A5'; ctx.lineWidth = 5; ctx.strokeRect(-w / 2 + 16, -h / 2 + 16, w - 32, h - 32); fn(ctx); ctx.restore();
}
function ring(x, y, r, t, col = '#FFFFFF') { ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 8; ctx.setLineDash([16, 11]); ctx.lineDashOffset = -t * 40; ctx.globalAlpha = 0.65 + 0.35 * Math.sin(t * 6); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke(); ctx.restore(); }
function rain(t, k = 1) { const r = rnd(Math.floor(t * 30) * 13 + 5); ctx.save(); ctx.strokeStyle = 'rgba(235,245,250,0.5)'; ctx.lineWidth = 3; ctx.globalAlpha = k; ctx.beginPath(); for (let i = 0; i < 90; i++) { const x = r() * (W + 300) - 100, y = r() * H; ctx.moveTo(x, y); ctx.lineTo(x - 30, y + 70); } ctx.stroke(); ctx.restore(); }
function coolGrade(k = 1) {             // a moonlit night: blue from above, deeper below
  if (k <= 0) return; ctx.save(); ctx.globalCompositeOperation = 'multiply'; const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, `rgba(${Math.round(255 - 60 * k)},${Math.round(255 - 40 * k)},255,1)`); g.addColorStop(0.5, '#FFFFFF'); g.addColorStop(1, `rgba(${Math.round(255 - 95 * k)},${Math.round(255 - 60 * k)},${Math.round(255 - 15 * k)},1)`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
}
function badge(n, x, y, sc) { if (sc <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); ctx.fillStyle = GOLD; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, 0, 40, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = INK; ctx.font = '900 52px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(n), 0, 3); ctx.restore(); }
// a thought bubble with a small drawing in it, and a red cross when the answer is no
function bubble(x, y, sc, icon, cross) {
  if (sc <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = INK; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.roundRect(-150, -120, 300, 220, 70); ctx.fill(); ctx.stroke(); [[-70, 128, 22], [-104, 172, 13]].forEach(([bx, by, r]) => { ctx.beginPath(); ctx.arc(bx, by, r, 0, 7); ctx.fill(); ctx.stroke(); });
  ctx.lineCap = ctx.lineJoin = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 9;
  if (icon === 'wire') { [-70, 70].forEach(px => { ctx.beginPath(); ctx.moveTo(px, 70); ctx.lineTo(px, -70); ctx.moveTo(px - 30, -52); ctx.lineTo(px + 30, -52); ctx.moveTo(px - 22, -30); ctx.lineTo(px + 22, -30); ctx.stroke(); }); ctx.lineWidth = 5; [-52, -30].forEach((yy, i) => { ctx.beginPath(); ctx.moveTo(-100 + i * 8, yy); ctx.quadraticCurveTo(0, yy + 30, 100 - i * 8, yy); ctx.stroke(); }); ctx.fillStyle = GOLD; ctx.beginPath(); ctx.moveTo(8, -6); ctx.lineTo(-16, 28); ctx.lineTo(2, 28); ctx.lineTo(-8, 58); ctx.lineTo(22, 16); ctx.lineTo(4, 16); ctx.closePath(); ctx.fill(); ctx.lineWidth = 4; ctx.stroke(); }
  else { ctx.fillStyle = PAPER; ctx.beginPath(); ctx.rect(-92, -60, 184, 120); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-92, -60); ctx.lineTo(0, 12); ctx.lineTo(92, -60); ctx.stroke(); ctx.fillStyle = REDC; ctx.beginPath(); ctx.arc(0, 26, 15, 0, 7); ctx.fill(); }
  if (cross > 0) { ctx.strokeStyle = REDC; ctx.lineWidth = 26; ctx.beginPath(); ctx.moveTo(-104, -88); ctx.lineTo(lerp(-104, 104, Math.min(1, cross * 2)), lerp(-88, 72, Math.min(1, cross * 2))); if (cross > 0.5) { ctx.moveTo(104, -88); ctx.lineTo(lerp(104, -104, cross * 2 - 1), lerp(-88, 72, cross * 2 - 1)); } ctx.stroke(); }
  ctx.restore();
}

// =====================================================================================  THE WORLD: the bay, the landing, the street, the sea, the far shore
const WD = new THREE.Scene(); WD.fog = new THREE.Fog(0x9AA8B0, 40, 260);
const MODE = {
  grey: { stops: [[0, '#56616A'], [0.4, '#86929C'], [0.5, '#B4BEC6'], [0.503, '#3F6F7A'], [1, '#3F6F7A']], hemi: [0xD3DBE2, 0x4A5560, 1.25], sun: [0xE6EEF6, 1.5, [-12, 7, 9]], fog: [0x9AA8B0, 45, 300], sea: [0x417583, 0xEEF6F5, 0x23454F] },
  night: { stops: [[0, '#04060C'], [0.36, '#0A0F1E'], [0.46, '#182236'], [0.5, '#44587A'], [0.503, '#0C2A36'], [1, '#0C2A36']], hemi: [0x5F74A6, 0x10141C, 0.95], sun: [0xBFD4FF, 2.0, [-14, 22, -40]], fog: [0x18243A, 120, 1700], sea: [0x16465A, 0xB7D6E2, 0x061C26] },
  dawn: { stops: [[0, '#3A4660'], [0.38, '#8E90A8'], [0.48, '#F0C7A0'], [0.5, '#FFE2B8'], [0.503, '#3A6470'], [1, '#3A6470']], hemi: [0xE8D8C8, 0x3A4650, 1.15], sun: [0xFFD9A8, 1.7, [16, 9, 22]], fog: [0xCDBFB2, 55, 330], sea: [0x3A6470, 0xF6E3CA, 0x24464F] },
  clear: { stops: [[0, '#1F6F78'], [0.38, '#8CCBC4'], [0.497, '#F6EDDA'], [0.503, '#2E8A96'], [1, '#2E8A96']], hemi: [0xFFF1D6, 0x3A5A60, 1.25], sun: [0xFFF1D0, 2.2, [-8, 12, 9]], fog: [0xCFE3E0, 80, 460], sea: [0x2E8A96, 0xF4FAFA, 0x1F6F78] },
  flat: { stops: [[0, '#78838C'], [0.4, '#A6AFB6'], [0.5, '#CDD3D4'], [0.503, '#4E7780'], [1, '#4E7780']], hemi: [0xDDE2E4, 0x5A6468, 1.35], sun: [0xF1F4F6, 0.9, [-6, 14, -8]], fog: [0xB4BEC2, 60, 300], sea: [0x4E7780, 0xB4CDD0, 0x356068] }
};
const DOME = {}; Object.keys(MODE).forEach((k, i) => { DOME[k] = skyDome(WD, MODE[k].stops, 3000 + i * 4); });
function shoot(a = 1) { const p = cam.position; Object.values(DOME).forEach(d => d.position.set(p.x, 0, p.z)); moon.position.set(p.x + 200, 430, p.z - 2150); moonCore.position.copy(moon.position); clouds.forEach((c, i) => { c.position.set(p.x - 1150 + i * 215 + STATE.t * 6, 330 + ((i * 37) % 5) * 70, p.z - 2100 + (i % 2) * 40); }); paint(WD, cam, a); }
const WL = lights(WD, { span: 22 });
const land = S.makeLand(WD), rocks = S.makeRocks(WD), sea = S.makeSea(WD), surf = S.makeSurf(WD);
const LY = (x, z) => S.landH(x, z);
const cots = [-32, -24, -16, -8, 0, 8, 16, 24, 32].map((x, i) => S.cottage(WD, x, S.STREET.z - 0.02 * x * x * 0.04, 0, i + 1));
const HILL = V(-14, LY(-14, -150) + 1, -150), fire = S.beacon(WD, HILL.x, HILL.y, HILL.z, 1.5);
const moon = glow(0xEAF2FF, 380, { to: WD, a: 0 }), moonCore = glow(0xFFFFFF, 150, { to: WD, a: 0 });
const clouds = Array.from({ length: 9 }, (_, i) => S.puff(0x0C1424, 480 + (i % 3) * 190, { to: WD, a: 0, fog: false }));
const buoy = S.lifebuoy(1); WD.add(buoy);
const splash = Array.from({ length: 7 }, () => S.puff(0xF4FAFA, 1, { to: WD, a: 0 }));
S.wreck(WD, 2.6, -4.7);
const ship = S.steamer(0.6); WD.add(ship); ship.visible = false;
// the cast of the world
const vis = mk(WD, VIS), visB = mk(WD, Object.assign({}, VIS, { boots: '#FFE9CF' })), capn = mk(WD, CAPN), sail = Array.from({ length: 8 }, (_, i) => mk(WD, SAILOR(i))), trav = mk(WD, { h: 1.95 });
const islm = [0, 1, 2].map(i => mk(WD, ISLM(i))), islw = [0, 1, 2].map(i => mk(WD, ISLW(i))), boy = mk(WD, { kind: 'child', coat: '#6A5A44', coatD: '#4A4034', legs: '#3A342C', boots: '#FFE9CF', cap: '#2E3F6A', hair: '#8A5A32', h: 1.3 });
const ALLW = [vis, visB, capn, ...sail, trav, ...islm, ...islw, boy];   // finder joins below
// the mill in front of a house
const MZ = S.STREET.z + 4.7, MX = 8.3, MY = LY(MX, MZ);
const bench = box(2.5, 0.62, 0.7, toon(0x77736B), { p: [MX - 0.25, MY + 0.31, MZ], to: WD }), quern = S.quern(1); quern.position.set(MX + 0.05, MY + 0.62, MZ); WD.add(quern);
const seed = S.sack('SEED', 1.0); seed.position.set(MX - 0.82, MY + 0.62, MZ); WD.add(seed); const seedTag = S.tag('SEED', 0.62); seedTag.position.set(MX - 0.82, MY + 0.98, MZ + 0.42); WD.add(seedTag);
const bowls = Array.from({ length: 9 }, (_, i) => { const b = cyl(0.13, 0.09, 0.09, toon(0xB98A5A), { p: [MX - 0.75 + (i % 5) * 0.34 + (i > 4 ? 0.17 : 0), MY + 0.06, MZ + 0.75 + (i > 4 ? 0.3 : 0)], to: WD }, 10); b.meal = cyl(0.1, 0.1, 0.03, toon(0xF1E3BE), { p: [0, 0.04, 0], to: b }, 10); return b; });
// the note, the bottle and the flat rock
const NX = 10, NZ = -2.9, NY = LY(NX, NZ) + 0.62, slab = box(1.7, 0.3, 1.25, toon(0x5A5E66), { p: [NX, NY - 0.15, NZ], r: [0, 0.06, 0], to: WD });
const noteTex = (() => { const c = document.createElement('canvas'); c.width = 512; c.height = 360; const g = c.getContext('2d'); g.fillStyle = '#FFF1D6'; g.fillRect(0, 0, 512, 360); g.strokeStyle = '#DCC8A5'; g.lineWidth = 6; g.strokeRect(8, 8, 496, 344); g.fillStyle = '#2B3A67'; g.font = 'italic 700 40px "Crimson Text", Georgia, serif'; g.textBaseline = 'middle'; ['St Kilda, 22nd Jan. 1877', '... have no means', 'of getting off:', 'provisions are scarce.'].forEach((s, i) => g.fillText(s, 30, 62 + i * 78)); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; })();
const sheet = mesh(new THREE.PlaneGeometry(0.52, 0.365), new THREE.MeshBasicMaterial({ map: noteTex, side: THREE.DoubleSide }), { r: [-Math.PI / 2, 0, 0], to: WD, cast: false }), roll = cyl(0.036, 0.036, 0.22, toon(0xFFF1D6, { emissive: 0x554a36 }), { r: [0, 0, Math.PI / 2], to: WD }, 10);
const lb2 = S.lifebuoy(1), loose = lb2.bottle; WD.add(loose); loose.visible = false; sheet.visible = roll.visible = false;
// the far shore: a finder's legs and boots (nobody recorded who it was)
const finder = mk(WD, { kind: 'man', coat: '#6A7078', coatD: '#4E545C', legs: '#3A3F4A', boots: '#2A2420', cap: '#3A3F4A', hair: '#B98A4A', scarf: '#B5372E', h: 1.8 });
const FX = 2.0, FZ = S.ORK - 0.35, legs = new THREE.Group(); WD.add(legs); legs.visible = false;
[-0.2, 0.2].forEach(dx => { cyl(0.11, 0.13, 1.6, toon(0x7A6A52), { p: [dx, 1.05, 0], to: legs }, 10); box(0.28, 0.24, 0.5, toon(0x2A2420), { p: [dx, 0.12, 0.08], to: legs }); box(0.3, 0.06, 0.54, toon(0x8A6A48), { p: [dx, 0.03, 0.08], to: legs }); }); legs.position.set(FX, LY(FX, FZ), FZ); legs.rotation.y = -0.3;
// 1885: five small wooden mailboats
const toys = Array.from({ length: 5 }, () => { const g = new THREE.Group(); box(0.62, 0.14, 0.2, toon(0x8A5E36), { p: [0, 0.07, 0], to: g }); box(0.16, 0.14, 0.16, toon(0x8A5E36), { p: [0.33, 0.08, 0], r: [0, Math.PI / 4, 0], to: g }); box(0.3, 0.08, 0.14, toon(0xB98A5A), { p: [-0.05, 0.17, 0], to: g }); cyl(0.012, 0.014, 0.44, toon(0x3a2a20), { p: [0.05, 0.36, 0], to: g }, 6); box(0.26, 0.26, 0.012, toon(0xF3E7CF), { p: [-0.09, 0.4, 0], to: g }); WD.add(g); g.visible = false; return g; });

let SEAC = MODE.grey.sea;
function mode(name, cx = 0, cz = 0) {
  const m = MODE[name]; Object.entries(DOME).forEach(([k, d]) => { d.visible = k === name; });
  WL.hemi.color.set(m.hemi[0]); WL.hemi.groundColor.set(m.hemi[1]); WL.hemi.intensity = m.hemi[2]; WL.sun.color.set(m.sun[0]); WL.sun.intensity = m.sun[1];
  WL.sun.target.position.set(cx, 0, cz); WL.sun.position.set(cx + m.sun[2][0], m.sun[2][1], cz + m.sun[2][2]);
  WD.fog.color.set(m.fog[0]); WD.fog.near = m.fog[1]; WD.fog.far = m.fog[2]; SEAC = m.sea;
  const n = name === 'night' ? 1 : 0; fire.set(STATE.t, n * STATE.fire); moon.material.opacity = 0.5 * n; moonCore.material.opacity = 0.9 * n; clouds.forEach((c, i) => { c.material.opacity = n * (0.55 + 0.25 * ((i * 7) % 3) / 2); });
  cots.forEach(c => { c.win.material.opacity = (name === 'night' || name === 'dawn') ? 0.85 : 0; S.smoke(c, STATE.t, 1); });
}
const STATE = { t: 0, fire: 1 };
function begin(t) {                     // every world shot starts from a clean stage
  STATE.t = t; STATE.fire = 1; rocks.visible = true; hide(...ALLW, finder); ship.visible = false; buoy.visible = false; surf.hide(); splash.forEach(s => { s.visible = false; }); sheet.visible = roll.visible = loose.visible = false; toys.forEach(b => { b.visible = false; b.scale.setScalar(1); });
  bench.visible = quern.visible = seed.visible = seedTag.visible = false; bowls.forEach(b => { b.visible = false; }); slab.visible = false; legs.visible = false; cam.fov = 38; cam.updateProjectionMatrix();
  buoy.bottle.visible = true; buoy.mast.scale.set(1, 1, 1); buoy.sail.scale.set(1, 1, 1); buoy.mast.visible = buoy.sail.visible = true; buoy.glint.material.opacity = 0; buoy.glint.scale.setScalar(0.22); buoy.scale.setScalar(1);
}
const seaSet = (t, cx, cz, size) => sea.set(t, cx, cz, size, SEAC[0], SEAC[1], SEAC[2]);
const feet = (x, z, off = 0.22) => LY(x, z) + off;

// ---------------------------------------------------------------------  line 1, frame 0: the throw
const SD = (s, d) => [0.69 * s + 0.73 * d, 0.73 * s - 0.69 * d + 0.75];        // screen-right and depth of the opening view, as world x and z
const B0 = V(0.35, 3.3, -0.05), B1 = V(-1.0, 0, 3.6), G0 = V(0.35, 1.75, 0.0);
function sOpen(t) {
  begin(t); mode('grey', 0, 0); S.SEA.amp = 1.35; S.SEA.big = 0; S.SEA.detail = 1;
  const u = seg(t, 0.34, 1.22); buoy.visible = true;
  if (u <= 0) { buoy.position.copy(B0); buoy.position.y += 0.05 * Math.sin(t * 9); buoy.rotation.set(1.05, -0.68, 0.1 * Math.sin(t * 7)); buoy.scale.setScalar(1.3); buoy.sail.scale.set(0.9 + 0.12 * Math.sin(t * 16), 1, 1); }
  else if (u < 1) { const p = vlerp(B0, V(B1.x, S.seaH(B1.x, B1.z, t), B1.z), u); p.y += 4 * 0.9 * u * (1 - u); buoy.position.copy(p); buoy.rotation.set(lerp(1.05, 0.1, u), -0.68 + u * 3.6, 0.4 * Math.sin(u * 5)); buoy.scale.setScalar(lerp(1.3, 1, u)); buoy.sail.scale.set(0.7 + 0.2 * Math.sin(t * 16), 1, 1); }
  else { const d = t - 1.22; S.floatOn(buoy, B1.x + 0.05 * d, B1.z + 0.42 * d, t, 2.95 + 0.15 * Math.sin(t * 0.8), 0.07); buoy.sail.scale.set(lerp(0.55, 1.08, eback(seg(t, 3.05, 3.5))), 1, 1); }
  buoy.glint.material.opacity = 0.45 + 0.3 * Math.sin(t * 5);
  const follow = ease(seg(t, 0.34, 1.05)), crane = ease(seg(t, 2.25, 3.7)), bp = buoy.position;
  const look = vlerp(vlerp(G0, V(bp.x, bp.y - 0.12, bp.z), follow), V(0.0, 1.3, -0.3), crane);
  cam.fov = 46; cam.updateProjectionMatrix(); aim(cam, vlerp(vlerp(V(-4.2, 1.35, 6.0), V(-4.6, 2.1, 6.4), follow), V(-2.6, 2.25, 11.4), crane), look, 0.01 * Math.sin(t * 0.9));
  seaSet(t, 1, 14, 64); surf.set(t, 0.8, 1.5, 12, 1.0, 1.1, 0.3);
  const sp = seg(t, 1.22, 1.95); if (sp > 0 && sp < 1) splash.forEach((s, i) => { s.visible = true; const a = i / 7 * 6.28; s.position.set(B1.x + Math.cos(a) * 0.7 * sp, 0.25 + 1.3 * Math.sin(Math.PI * sp) * (0.6 + 0.4 * (i % 3) / 2), B1.z + Math.sin(a) * 0.5 * sp); s.scale.setScalar(0.4 + 1.1 * sp); s.material.opacity = 0.9 * (1 - sp); });
  const fl = seg(t, 0.26, 0.5), dn = seg(t, 0.8, 1.5), ly = lerp(0.85, -0.5, seg(t, 0.3, 1.2)) + 0.3 * seg(t, 2.3, 3.5);
  const [vx, vz] = SD(-0.87, 0.47), [cx2, cz2] = SD(0.11, 1.21), [tx, tz] = SD(-1.62, 1.55);
  put(vis, t, vx, feet(vx, vz), vz, { armL: 0.35, armR: lerp(lerp(2.55, 2.9, fl), 0.9, dn), look: [0.35, ly], mouth: t < 0.4 ? 'flat' : 'o', brow: 0.6, tilt: 0.05 * fl * (1 - dn) });
  put(capn, t, cx2, feet(cx2, cz2), cz2, { armL: lerp(lerp(2.55, 2.9, fl), 0.8, dn), armR: 0.3, look: [-0.3, ly], mouth: 'flat', brow: -0.3, tilt: -0.05 * fl * (1 - dn) });
  put(trav, t, tx, feet(tx, tz, 0.3), tz, { armL: 0.3, armR: 0.5 + 1.3 * seg(t, 0.4, 1.0), look: [0.7, ly], mouth: 'o', brow: 0.6 });
  [[-0.5, 2.3, 0.62], [0.58, 2.35, 0.66], [1.2, 2.2, 0.6], [-1.5, 2.9, 0.75], [-1.0, 3.7, 1.25], [0.05, 3.75, 1.3], [1.0, 3.7, 1.25], [1.55, 3.5, 1.15]].forEach(([s0, d0, o], i) => { const [x, z] = SD(s0, d0); put(sail[i], t, x, feet(x, z, o), z, { armL: 0.2, armR: 0.2 + (i === 2 ? 1.1 * seg(t, 0.5, 1.1) : 0), look: [0.1, ly * 0.8], mouth: ['worry', 'flat', 'o', 'worry'][i % 4], brow: 0.4 + 0.3 * (i % 2), tilt: 0.02 * Math.sin(t * 1.3 + i) }, { sh: false }); });
  shoot(1); rain(t, 0.45);
  label('STRANDED. HIS ONLY POSTBOX: THE SEA', W / 2, 1345, { size: 48, bg: GOLD, color: INK, fit: true });
  label('dramatized', W - 132, 166, { size: 30, weight: 700, bg: 'rgba(16,22,48,0.7)', a: 0.9 });
  const l = pop(t, 2.2); if (l > 0) label('a note in a bottle, on a lifebuoy', W / 2, 330, { size: 44, scale: l, bg: TEALC, fit: true });
}
// ---------------------------------------------------------------------  line 2: stuck since summer; nine shipwrecked sailors
const ROWX = (i) => -1.72 + i * 0.86;
function sRow(t) {
  begin(t); mode('grey', 1, -2); S.SEA.amp = 1.3; S.SEA.big = 0; S.SEA.detail = 1; rocks.visible = false;
  const sw = ease(seg(t, T(2, 'now') - 0.25, T(2, 'too') + 0.25)), cx = lerp(-3.25, 4.75, sw) + 0.22 * seg(t, C.row, 7.3);
  aim(cam, V(cx + 0.1, 1.95, 4.3), V(cx, 1.5, -1.0)); seaSet(t, cx, 16, 64); surf.hide();
  put(vis, t, -3.25, feet(-3.25, -1.0), -1.0, { armL: 0.25, armR: 0.3, look: [0.3, -0.1], mouth: 'worry', brow: 0.7, tilt: 0.02 * Math.sin(t * 1.4) });
  put(trav, t, -4.0, feet(-4.0, -1.8, 0.3), -1.8, { armL: 0.3, armR: 0.3, look: [0.8, -0.1], mouth: 'flat', brow: 0.4 });
  for (let i = 0; i < 9; i++) { const c = i === 0 ? capn : sail[i - 1], x = ROWX(i), z = -1.0 - 0.3 * (i % 2); put(c, t, x, feet(x, z), z, { armL: 0.2, armR: 0.2, look: [-0.3, -0.1], mouth: ['flat', 'worry', 'flat', 'o'][i % 4], brow: 0.3 + 0.3 * (i % 2), tilt: 0.02 * Math.sin(t * 1.2 + i) }); }
  shoot(1); rain(t, 0.4);
  const a = pop(t, T(2, 'stuck') - 0.1), ae = 1 - seg(t, T(2, 'now') - 0.25, T(2, 'now')); if (a > 0 && ae > 0) label('stranded since June 1876', W / 2, 1300, { size: 50, scale: a, a: ae, bg: PAPER, color: INK, fit: true });
  const b = pop(t, T(2, 'summer') - 0.05); if (b > 0 && ae > 0) label('the boat due in August never came', W / 2, 1392, { size: 40, scale: b, a: ae, bg: REDC, fit: true });
  for (let i = 0; i < 9; i++) { const x = ROWX(i), z = -1.0 - 0.3 * (i % 2), [px, py] = project(V(x, feet(x, z) + 1.98, z), cam), k = pop(t, lerp(T(2, 'now') - 0.05, T(2, 'too') + 0.1, i / 8)); if (px > -60 && px < W + 60) badge(i + 1, px, Math.max(280, py - 30), k); }
  const n = pop(t, T(2, 'sailors') - 0.1); if (n > 0) label('shipwrecked on 17 January 1877', W / 2, 1345, { size: 42, scale: n, bg: GOLD, color: INK, fit: true });
}
// ---------------------------------------------------------------------  lines 3 and 4, and "No post either": the captain's questions
const TZ = S.STREET.z + 3.5, TY = LY(0, TZ);
function street(t, cx, look, dawn) {
  mode(dawn ? 'dawn' : 'grey', cx, TZ); S.SEA.amp = 1.0; S.SEA.big = 0; S.SEA.detail = 1; seaSet(t, cx, 30, 110);
}
function sTalk(t) {
  begin(t); street(t, 0, 0, false); const k = ease(seg(t, C.talk, C.mill));
  aim(cam, vlerp(V(0.35, TY + 1.74, TZ + 6.5), V(0.2, TY + 1.7, TZ + 6.0), k), V(0, TY + 0.86, TZ));
  const say = talk(t, T(4, 'telegraph') - 0.05, T(4, 'no') + 0.45), ask = t < T(4, 'telegraph') - 0.1, no2 = t > T(5, 'no') - 0.1;
  put(capn, t, -0.86, TY + 0.02, TZ, { armL: 0.5, armR: ask ? 1.3 + 0.2 * Math.sin(t * 5) : 0.5, look: [0.75, 0], mouth: ask && t > T(3, 'asks') ? (Math.sin(t * 19) > 0 ? 'o' : 'flat') : (t > T(4, 'no') ? 'worry' : 'flat'), brow: t > T(4, 'no') ? 0.8 : 0.3, tilt: 0.03 * Math.sin(t * 1.5) });
  put(vis, t, 0.9, TY + 0.02, TZ + 0.05, { armL: say ? 1.5 : (no2 ? 1.2 : 0.4), armR: say ? 1.5 : (no2 ? 1.2 : 0.3), look: [-0.75, 0], mouth: say || (no2 && t < T(5, 'either') + 0.4 ? 'o' : 'flat'), brow: say ? 0.9 : 0.4, tilt: say ? 0.05 * Math.sin(t * 7) : 0 });
  put(sail[1], t, -2.15, TY + 0.05, TZ - 1.1, { look: [0.8, 0], mouth: 'worry', brow: 0.6 }); put(sail[4], t, 2.2, TY + 0.05, TZ - 1.2, { look: [-0.8, 0], mouth: 'flat', brow: 0.5 }); put(islw[0], t, -0.55, TY + 0.1, S.STREET.z + 2.0, { look: [0.2, 0], mouth: 'flat', brow: 0.3 }, { sh: false });
  shoot(1);
  const [hx, hy] = project(V(-0.86, TY + 2.0, TZ), cam), bx = Math.max(250, hx - 40), by2 = Math.max(330, hy - 210);
  const b1 = pop(t, T(3, 'asks') - 0.1), post = t >= T(5, 'no') - 0.12;
  if (!post) bubble(bx, by2, b1, 'wire', seg(t, T(4, 'no') - 0.25, T(4, 'no') + 0.15)); else bubble(bx, by2, 0.9 + 0.1 * pop(t, T(5, 'no') - 0.12), 'post', seg(t, T(5, 'post') + 0.05, T(5, 'either') + 0.1));
  const q = pop(t, T(4, 'telegraph') + 0.25), qe = 1 - seg(t, T(5, 'no') - 0.3, T(5, 'no') - 0.1); if (q > 0 && qe > 0) label('his answer, as he printed it in 1878', W / 2, 1345, { size: 38, scale: q, a: qe, bg: PAPER, color: INK, fit: true });
  const p2 = pop(t, T(5, 'post') + 0.2); if (p2 > 0) label('no telegraph, no post', W / 2, 1345, { size: 48, weight: 900, scale: p2, bg: REDC, fit: true });
}
// ---------------------------------------------------------------------  line 5: the seed grain
function sMill(t) {
  begin(t); street(t, MX, 0, false); bench.visible = quern.visible = seed.visible = seedTag.visible = true; bowls.forEach(b => { b.visible = true; });
  const k = ease(seg(t, C.mill, C.note)), g = seg(t, C.mill + 0.2, C.note - 0.3);
  aim(cam, vlerp(V(MX + 0.25, MY + 1.95, MZ + 7.4), V(MX + 0.1, MY + 1.9, MZ + 6.8), k), V(MX + 0.02, MY + 0.9, MZ));
  quern.top.rotation.y = -t * 5.2; quern.meal.scale.set(0.6 + 0.4 * g, 1 + 3 * g, 0.6 + 0.4 * g); seed.scale.set(1, lerp(1, 0.52, ease(g)), 1); seed.tie.rotation.z = 0.5 * g; seedTag.position.y = MY + 0.62 + 0.36 * lerp(1, 0.52, ease(g));
  bowls.forEach((b, i) => { b.meal.visible = g > (i + 1) / 10; });
  put(islw[1], t, MX + 0.92, MY + 0.02, MZ - 0.1, { armL: 1.15 + 0.3 * Math.sin(t * 5.2), armR: 0.3, look: [-0.6, -0.6], mouth: 'flat', brow: 0.35, tilt: -0.04 + 0.02 * Math.sin(t * 5.2) });
  put(sail[0], t, MX - 0.55, MY + 0.05, MZ - 1.25, { look: [0.3, -0.5], mouth: 'worry', brow: 0.7 }, { sh: false }); put(sail[3], t, MX + 0.25, MY + 0.05, MZ - 1.4, { look: [0, -0.5], mouth: 'flat', brow: 0.6 }, { sh: false });   shoot(1);
  const a = pop(t, T(5, 'grind') - 0.1); if (a > 0) label('the seed for next year', W / 2, 330, { size: 52, weight: 900, scale: a, bg: PAPER, color: INK, fit: true });
  const b = pop(t, T(5, 'saved') - 0.05); if (b > 0) label('ground into meal for the sailors', W / 2, 1345, { size: 42, scale: b, bg: TEALC, fit: true });
}
// ---------------------------------------------------------------------  line 6: the note, the bottle, the lifebuoy, the sail
function sNote(t) {
  begin(t); mode('grey', NX, NZ); S.SEA.amp = 1.0; S.SEA.big = 0; seaSet(t, NX, 20, 70); slab.visible = true; legs.visible = false;
  const k = ease(seg(t, C.note, C.hero));
  aim(cam, vlerp(V(NX + 0.12, NY + 1.62, NZ + 2.35), V(NX + 0.08, NY + 1.5, NZ + 2.15), k), V(NX, NY - 0.12, NZ + 0.02));
  const tr = T(6, 'seals') - 0.1, ts = T(6, 'note') + 0.15, tb = T(6, 'bottle'), tl = T(6, 'tie') - 0.25, th = T(6, 'lifebuoy') - 0.25, tm = T(6, 'with') - 0.05, tsl = T(6, 'tiny') - 0.1;
  const PX = NX - 0.21, BX = NX + 0.3, r1 = seg(t, tr, ts), r2 = ease(seg(t, ts, tb - 0.1));
  sheet.visible = r1 < 1; sheet.position.set(PX, NY + 0.012, NZ + 0.05); sheet.rotation.set(-Math.PI / 2, 0, 0.06); sheet.scale.set(1, lerp(1, 0.16, ease(r1)), 1);
  roll.visible = r1 >= 1 && r2 < 1; roll.position.set(lerp(PX, BX - 0.02, r2), NY + 0.06, NZ + 0.05);
  const hop = ease(seg(t, th, th + 0.55)), inb = t >= tb - 0.1; loose.visible = hop < 1; lb2.note.visible = inb;
  const slide = eout(seg(t, tl, tl + 0.6)), bz = lerp(NZ - 1.9, NZ + 0.05, slide), bxr = NX - 0.02;
  const lp = vlerp(V(BX, NY + 0.06, NZ + 0.05), V(bxr, NY + 0.17, bz + 0.02), hop); lp.y += 0.5 * Math.sin(Math.PI * hop); loose.position.copy(lp); loose.rotation.set(0, lerp(Math.PI, 0, hop), 0); loose.scale.setScalar(1 + 0.12 * Math.sin(Math.PI * seg(t, tb - 0.1, tb + 0.25)));
  buoy.visible = slide > 0; buoy.position.set(bxr, NY + 0.09, bz); buoy.rotation.set(0, 0, 0); buoy.bottle.visible = hop >= 1;
  const mu = eback(seg(t, tm, tm + 0.4)), su = eback(seg(t, tsl, tsl + 0.45)); buoy.mast.visible = mu > 0; buoy.mast.scale.set(1, Math.max(0.01, mu), 1); buoy.mast.position.y = 0.31 * Math.max(0.01, mu) + 0.085; buoy.sail.visible = su > 0; buoy.sail.scale.set(Math.max(0.01, su), 1, 1);
  buoy.glint.material.opacity = hop >= 1 ? 0.4 + 0.3 * Math.sin(t * 6) : 0;
  shoot(1);
  const c = pop(t, C.note + 0.15, 0.3), ce = 1 - seg(t, tm - 0.4, tm - 0.15);
  if (c > 0 && ce > 0) paperCard(W / 2, 372, 880, 250, -0.015, c, (g) => { g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#2B3A67'; g.font = 'italic 700 54px "Crimson Text", Georgia, serif'; g.fillText('"... have no means of getting off:', 0, -58); g.fillText('provisions are scarce."', 0, 8); g.fillStyle = '#7a6a55'; g.font = '700 28px Inter'; g.fillText("the note, as Lloyd's List printed it, 13 Feb 1877", 0, 78); }, ce);
  const l = pop(t, th), le = 1 - seg(t, tsl - 0.3, tsl - 0.1); if (l > 0 && le > 0) label('a lifebuoy from the lost ship', W / 2, 1345, { size: 44, scale: l, a: le, bg: TEALC, fit: true });
  const s2 = pop(t, tsl + 0.1); if (s2 > 0) label('addressed to a consul in Glasgow', W / 2, 1345, { size: 42, scale: s2, bg: PAPER, color: INK, fit: true });
}
// ---------------------------------------------------------------------  THE HERO IMAGE, lines 7 and 8: one continuous camera move from the landing to Orkney
const HT = [C.hero, 29.25, 30.5, 31.7, 32.8, 34.2, 35.2, C.wire];
const HB = [[0.95, 3.3], [1.05, 5.4], [1.2, 60], [1.5, 480], [2.0, 720], [1.5, S.ORK - 34], [1.25, S.ORK - 0.95], [1.2, S.ORK - 0.75]];          // the buoy: x, z at each key
const HP = [V(0.9, 1.6, 10.4), V(1.2, 2.0, 14.6), V(3.4, 8, 120), V(-2.5, 11, 525), V(-15, 13, 716), V(-7, 7, S.ORK - 50), V(0.6, 1.7, S.ORK - 7.2), V(0.75, 1.35, S.ORK - 6.2)];
const hseg = (t) => { for (let i = 0; i < HT.length - 1; i++) if (t < HT[i + 1]) return [i, (t - HT[i]) / (HT[i + 1] - HT[i])]; return [HT.length - 2, 1]; };
const HPc = new THREE.CatmullRomCurve3(HP, false, 'centripetal');
function heroState(t) {
  const [i, u] = hseg(t), n = HT.length - 1, bx = lerp(HB[i][0], HB[i + 1][0], u), bz = lerp(HB[i][1], HB[i + 1][1], u), cp = HPc.getPoint((i + u) / n);
  return { i, u, bx, bz, cp };
}
function heroScene(t, name) {
  const h = heroState(t); mode(name, h.bx, Math.min(h.bz, 20));
  const size = kf(t, [[C.hero, 64], [29.25, 80], [30.5, 320], [31.7, 440], [32.8, 300], [34.2, 170], [C.wire, 60]]);
  S.SEA.amp = kf(t, [[C.hero, 1.2], [30.5, 1.5], [34.0, 1.3], [C.wire, 0.7]]); S.SEA.big = kf(t, [[C.hero, 0], [29.25, 0.3], [30.5, 3.3], [32.9, 3.3], [34.3, 1.2], [C.wire, 0.3]]); S.SEA.detail = clamp(1.45 - size / 190);
  // the buoy rides the swell, then slides up the sand
  const onSand = h.bz > S.ORK - 2.6; buoy.visible = true;
  if (!onSand) S.floatOn(buoy, h.bx, h.bz, t, 0.5 + 0.2 * Math.sin(t * 0.7), 0.07); else { buoy.position.set(h.bx, Math.max(S.seaH(h.bx, h.bz, t) + 0.07, LY(h.bx, h.bz) + 0.11), h.bz); buoy.rotation.set(0.03, 0.5, 0.02); }
  buoy.glint.material.opacity = 0.5 + 0.35 * Math.sin(t * 5); buoy.glint.scale.setScalar(kf(t, [[C.hero, 0.22], [30.5, 0.9], [32.0, 0.8], [34.4, 0.3], [C.wire, 0.22]]));
  const far = kf(t, [[C.hero, 1], [29.6, 1], [30.5, 2.6], [31.7, 3.2], [33.6, 2.4], [34.6, 1]]); buoy.scale.setScalar(far);   // the dot is drawn a little large at a distance, so it stays readable
  // camera: looks at the landing, then at the island with the buoy below it, then follows the buoy round to the far shore
  const cp = h.cp.clone(); cp.y = Math.max(cp.y, S.seaH(cp.x, cp.z, t) + 1.15);
  const bp = buoy.position, LA = [V(0.4, 0.9, -2), V(0.5, 0.35, -2), V(0.4, 20, -40)], Q = V(bp.x, 5, bp.z - 70), BL = V(bp.x, bp.y + 0.3 + 0.45 * seg(t, 34.2, 35.2), bp.z);
  let lk; if (t < 29.25) lk = vlerp(LA[0], LA[1], seg(t, C.hero, 29.25)); else if (t < 30.5) lk = vlerp(LA[1], LA[2], ease(seg(t, 29.25, 30.5))); else if (t < 31.6) lk = vlerp(LA[2], Q, ease(seg(t, 30.5, 31.6))); else lk = vlerp(Q, BL, ease(seg(t, 31.6, 32.5)));
  aim(cam, cp, lk);
  const dx = lk.x - cp.x, dz = lk.z - cp.z, dl = Math.hypot(dx, dz) + 1e-6; seaSet(t, cp.x + dx / dl * size * 0.36, cp.z + dz / dl * size * 0.36, size);
  if (t < 30.6) surf.set(t, 0.3, -12, 12, 1.15, 0.9, 0.25); else surf.hide();
  if (t < 30.9) {                      // the islanders on the landing, laughing kindly; the sender watches it go
    const lg = (i) => ({ armL: 0.5 + 0.3 * Math.sin(t * 9 + i), armR: 0.6 + 0.3 * Math.sin(t * 9 + i + 1), look: [0.1, -0.3], mouth: 'grin', brow: 0.2, tilt: 0.05 * Math.sin(t * 9 + i * 1.7) });
    put(islm[0], t, -1.35, feet(-1.35, -1.6), -1.6, lg(0)); put(islw[0], t, -0.5, feet(-0.5, -1.3), -1.3, lg(1)); put(islm[1], t, 0.32, feet(0.32, -1.7), -1.7, lg(2)); put(islw[1], t, 1.1, feet(1.1, -1.4), -1.4, lg(3));
    put(vis, t, 1.95, feet(1.95, -1.2), -1.2, { armL: 0.3, armR: 0.3, look: [-0.3, -0.5], mouth: 'worry', brow: 0.9 }); put(trav, t, -2.15, feet(-2.15, -1.9, 0.3), -1.9, { armR: 1.6 + 0.2 * Math.sin(t * 6), look: [0.6, -0.4], mouth: 'smile', brow: 0.3 });
  } else hide(...ALLW);
  if (t > 33.4) { const fz = S.ORK + 0.9, fx = 0.45; put(finder, t, fx, LY(fx, fz) + 0.02, fz, { armL: 0.3, armR: 0.5 + 0.9 * seg(t, 34.9, 35.4), look: [0.5, -0.9], mouth: t > 35.0 ? 'o' : 'flat', brow: 0.6 * seg(t, 34.8, 35.2), tilt: 0.06 * seg(t, 34.9, 35.4) }); } else hide(finder);
}
function sHero(t) {
  begin(t);
  const n1 = ease(seg(t, 29.15, 30.45)), d2 = ease(seg(t, 32.1, 33.5));
  if (d2 >= 1) { heroScene(t, 'flat'); shoot(1); }
  else if (n1 <= 0) { heroScene(t, 'grey'); shoot(1); }
  else if (d2 > 0) { heroScene(t, 'night'); shoot(1); coolGrade(1 - d2); heroScene(t, 'flat'); shoot(d2); }
  else if (n1 < 1) { heroScene(t, 'grey'); shoot(1); heroScene(t, 'night'); shoot(n1); coolGrade(n1); }
  else { heroScene(t, 'night'); shoot(1); coolGrade(1); }
  if (t < 29.6) rain(t, 0.4 * (1 - seg(t, 29.0, 29.6)));
  const [px, py] = project(buoy.position.clone().add(V(0, 0.3, 0)), cam);
  if (t > 30.3 && t < 32.45) ring(px, py, 46, t, '#FFFFFF');
  const q = pop(t, T(7, 'even') - 0.05), qe = 1 - seg(t, 31.6, 31.9); if (q > 0 && qe > 0) { label('"None of us had much hope"', W / 2, 1345, { size: 46, scale: q, a: qe, bg: PAPER, color: INK, fit: true }); label('his account, 1878', W / 2, 1422, { size: 30, weight: 700, scale: q, a: qe }); }
  const d0 = 31.75, d1 = T(8, 'ashore') + 0.1; if (t > d0 && t < d1 + 0.5) { const day = Math.min(9, 1 + Math.floor(9 * seg(t, d0, d1))), tk = d0 + (day - 1) * (d1 - d0) / 9, de = 1 - seg(t, d1 + 0.3, d1 + 0.5); label(`DAY ${day}`, W / 2, 330, { size: 92, weight: 900, scale: 0.9 + 0.1 * pop(t, tk, 0.12), a: de, bg: PAPER, color: INK }); label('30 January to 8 February 1877', W / 2, 452, { size: 38, a: de }); }
  const o = pop(t, T(8, 'orkney') - 0.15); if (o > 0) { label('picked up at Birsay, Orkney', W / 2, 330, { size: 52, weight: 900, scale: o, bg: GOLD, color: INK, fit: true }); label('nine days later, about 340 km away', W / 2, 428, { size: 40, scale: pop(t, T(8, 'orkney') + 0.2), bg: TEALC, fit: true }); }
}
// ---------------------------------------------------------------------  THE MAP: the telegraph (line 9) and the currents (line 13)
const MP = new THREE.Scene(); MP.background = new THREE.Color(0x1F6F78); MP.fog = new THREE.Fog(0x1F6F78, 40, 90);
lights(MP, { sky: 0xFFF1D6, ground: 0x3A5A60, hemi: 1.2, sun: 0xFFF1D0, sunI: 1.6, pos: [-6, 14, 8], span: 12 });
const MA = S.makeMap(MP, RINGS), mtrav = mk(MP, { h: 1.7 }), PL = S.PLACES;
const WIRE = [PL.birsay, [-3.9, 57.5], [-3.2, 55.95], [-1.6, 54.9], [-1.2, 53.0], PL.london];
const GYRE = [[-7.3, 55.2], [-7.9, 56.6], [-7.6, 58.0], [-6.2, 59.0], [-4.3, 59.5], [-2.3, 59.3], [-1.3, 58.3], [-1.2, 57.0], [-1.7, 55.9]];
const DRIFT = [PL.kilda, [-8.0, 58.5], [-6.3, 59.2], [-4.6, 59.35], PL.birsay];
const curveOf = (pts) => new THREE.CatmullRomCurve3(pts.map(([lo, la]) => { const [x, y] = MA.XY(lo, la); return V(x, y, 0); }), false, 'catmullrom', 0.5);
const GY = curveOf(GYRE), DR = curveOf(DRIFT), WR = curveOf(WIRE);
function drawMap(t, kind) {
  const g = MA.g; g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(MA.base, 0, 0); g.lineCap = g.lineJoin = 'round';
  const dot = (lo, la, col, r = 11) => { const [x, y] = MA.XY(lo, la); g.fillStyle = col; g.strokeStyle = '#1b1b2f'; g.lineWidth = 4; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.stroke(); };
  if (kind === 'wire') {
    const p = seg(t, C.wire + 0.12, T(9, 'admiralty') + 0.25), n = 60; g.strokeStyle = '#1b1b2f'; g.lineWidth = 6; g.setLineDash([14, 10]); g.beginPath(); for (let i = 0; i <= n * p; i++) { const q = WR.getPoint(i / n); i ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y); } g.stroke(); g.setLineDash([]);
    for (let i = 1; i < 12; i++) if (i / 12 < p) { const q = WR.getPoint(i / 12); g.fillStyle = '#8A5E36'; g.fillRect(q.x - 3, q.y - 16, 6, 22); g.fillRect(q.x - 11, q.y - 16, 22, 5); }
    dot(...PL.birsay, '#FFD23F'); dot(...PL.london, p >= 1 ? '#E8413A' : '#FFFFFF', 13);
    if (p > 0 && p < 1) { const q = WR.getPoint(p); const gr = g.createRadialGradient(q.x, q.y, 2, q.x, q.y, 46); gr.addColorStop(0, 'rgba(255,240,150,1)'); gr.addColorStop(0.4, 'rgba(255,210,63,0.8)'); gr.addColorStop(1, 'rgba(255,210,63,0)'); g.fillStyle = gr; g.beginPath(); g.arc(q.x, q.y, 46, 0, 7); g.fill(); }
  } else {
    const a = seg(t, T(13, 'the') - 0.2, T(13, 'clockwise') + 0.7), n = 90;
    g.strokeStyle = 'rgba(42,127,136,0.95)'; g.lineWidth = 20; g.beginPath(); for (let i = 0; i <= n * a; i++) { const q = GY.getPoint(i / n); i ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y); } g.stroke();
    g.strokeStyle = '#FFFFFF'; g.lineWidth = 5; g.setLineDash([18, 22]); g.lineDashOffset = -t * 60; g.beginPath(); for (let i = 0; i <= n * a; i++) { const q = GY.getPoint(i / n); i ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y); } g.stroke(); g.setLineDash([]);
    [0.3, 0.62, 0.97].forEach(u => { if (a < u) return; const q = GY.getPoint(u), d = GY.getTangent(u), an = Math.atan2(d.y, d.x); g.save(); g.translate(q.x, q.y); g.rotate(an); g.fillStyle = '#2A7F88'; g.strokeStyle = '#FFFFFF'; g.lineWidth = 4; g.beginPath(); g.moveTo(30, 0); g.lineTo(-16, -26); g.lineTo(-16, 26); g.closePath(); g.fill(); g.stroke(); g.restore(); });
    const d = seg(t, T(13, 'up') - 0.1, T(13, 'orkney') + 0.2), m = 40; g.strokeStyle = '#E8413A'; g.lineWidth = 7; g.setLineDash([4, 16]); g.beginPath(); for (let i = 0; i <= m * d; i++) { const q = DR.getPoint(i / m); i ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y); } g.stroke(); g.setLineDash([]);
    dot(...PL.kilda, '#FFD23F', 12); dot(...PL.birsay, d >= 1 ? '#E8413A' : '#FFFFFF', 12);
    if (d > 0) { const q = DR.getPoint(d); g.fillStyle = '#F4EFE2'; g.strokeStyle = '#C8473A'; g.lineWidth = 8; g.beginPath(); g.arc(q.x, q.y, 15, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#BFE0DC'; g.beginPath(); g.arc(q.x, q.y, 6, 0, 7); g.fill(); }
  }
  MA.tex.needsUpdate = true;
}
function sWire(t) {
  cam.fov = 38; cam.updateProjectionMatrix(); drawMap(t, 'wire'); hide(mtrav); const k = ease(seg(t, C.wire, C.whistle));
  aim(cam, vlerp(V(0, 24.5, 14.2), V(0, 23.6, 13.6), k), V(0, 0, 0.35)); paint(MP, cam, 1);
  const [ox, oy] = project(MA.W3(...PL.birsay), cam), [lx, ly] = project(MA.W3(...PL.london), cam);
  label('Orkney', ox + 118, oy + 4, { size: 38, bg: GOLD, color: INK, scale: pop(t, C.wire + 0.05) });
  const s = pop(t, T(9, 'admiralty') + 0.2); if (s > 0) label('ADMIRALTY, LONDON', Math.min(W - 330, lx - 150), Math.min(1405, ly + 84), { size: 46, weight: 900, scale: s, rot: -0.04, bg: REDC, fit: true });
  const o = pop(t, T(9, 'reaches') - 0.05), oe = 1 - seg(t, T(9, 'admiralty') + 0.35, T(9, 'admiralty') + 0.5); if (o > 0 && oe > 0) label('by telegraph', W / 2, 330, { size: 50, scale: o, a: oe, bg: PAPER, color: INK });
  const r = pop(t, T(9, 'admiralty') + 0.5); if (r > 0) { label('"proceed to the relief ... immediately"', W / 2, 330, { size: 42, scale: r, bg: PAPER, color: INK, fit: true }); label('the order, as an officer told him', W / 2, 410, { size: 30, weight: 700, scale: r }); }
}
function sMap(t) {
  cam.fov = 38; cam.updateProjectionMatrix(); drawMap(t, 'gyre'); const k = ease(seg(t, C.map, C.later)), c = MA.W3(-5.2, 57.75, 0);
  aim(cam, vlerp(V(c.x, 10.4, c.z + 8.7), V(c.x, 9.5, c.z + 8.0), k), V(c.x, 0, c.z + 0.2));
  const tp = MA.W3(-7.25, 54.75); put(mtrav, t, tp.x, 0.08, tp.z, { armL: 0.3, armR: 1.9 + 0.1 * Math.sin(t * 4), look: [0.5, 0.5], mouth: 'o', brow: 0.5 }, { sh: false });
  paint(MP, cam, 1);
  const [kx, ky] = project(MA.W3(...PL.kilda), cam), [ox, oy] = project(MA.W3(...PL.birsay), cam);
  label('St Kilda', Math.max(150, kx + 6), ky - 58, { size: 38, bg: GOLD, color: INK, scale: pop(t, C.map + 0.1), fit: true }); label('Orkney', Math.min(W - 130, ox + 40), oy - 58, { size: 38, bg: GOLD, color: INK, scale: pop(t, C.map + 0.3), fit: true });
  const a = pop(t, T(13, 'clockwise') - 0.15); if (a > 0) label('CLOCKWISE AROUND SCOTLAND', W / 2, 330, { size: 50, weight: 900, scale: a, bg: PAPER, color: INK, fit: true });
  const b = pop(t, T(13, 'clockwise') + 0.5); if (b > 0) label('general circulation: Scottish Marine Assessment 2020', W / 2, 432, { size: 30, weight: 700, scale: b, fit: true });
  const d = pop(t, T(13, 'then') - 0.1); if (d > 0) label('its exact route: not recorded', W / 2, 1345, { size: 40, scale: d, bg: 'rgba(16,22,48,0.86)', fit: true });
  label('schematic', W - 120, 236, { size: 26, weight: 700, bg: 'rgba(16,22,48,0.6)', a: 0.85 });
}
// ---------------------------------------------------------------------  line 10: the steam whistle
function sWhistle(t) {
  begin(t); mode('dawn', 0, -20); S.SEA.amp = 0.9; S.SEA.big = 0; S.SEA.detail = 0.6; const k = ease(seg(t, C.whistle, C.street));
  aim(cam, vlerp(V(-3.5, 11.6, -41), V(-3.0, 11.0, -39.5), k), V(5, 3.2, 30)); seaSet(t, 6, 60, 240); surf.set(t, 0.5, -12, 12, 1.15, 1.0, 0.25);
  ship.visible = true; S.floatOn(ship, 8, 62, t, 0.06, 0.6); ship.rotation.x *= 0.2; ship.rotation.z *= 0.2; S.shipSmoke(ship, t, seg(t, T(10, 'steam') - 0.2, T(10, 'steam')));
  shoot(1);
  const a = pop(t, C.whistle + 0.1); if (a > 0) label('22 Feb 1877, about 7 in the morning', W / 2, 330, { size: 44, scale: a, bg: PAPER, color: INK, fit: true });
  const [sx, sy] = project(V(8, 9.5, 62), cam), w = seg(t, T(10, 'steam') - 0.15, T(10, 'steam') + 0.5); if (w > 0) { ctx.save(); ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.globalAlpha = 0.9 * (1 - 0.5 * w); for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(sx, sy, 50 + i * 34 + 60 * w, -1.25, -0.3); ctx.stroke(); ctx.beginPath(); ctx.arc(sx, sy, 50 + i * 34 + 60 * w, Math.PI + 0.3, Math.PI + 1.25); ctx.stroke(); } ctx.restore(); }
}
function sStreet(t) {
  begin(t); street(t, 5, 0, true); const u = seg(t, C.street, C.shout), x = lerp(3.8, 6.5, eout(u));
  cam.fov = 46; cam.updateProjectionMatrix(); aim(cam, V(lerp(4.5, 5.5, u), TY + 1.75, TZ + 8.6), V(lerp(4.6, 5.6, u), TY + 0.95, TZ - 0.6));
  cots[5].door.visible = t < C.street + 0.75;
  put(visB, t, x, TY + 0.02, TZ + 0.2, { armL: 1.9 + 0.3 * Math.sin(t * 14), armR: 1.9 - 0.3 * Math.sin(t * 14), look: [0.7, 0], mouth: Math.sin(t * 17) > 0 ? 'o' : 'grin', brow: 0.9, walk: t * 16, tilt: 0.1 * (1 - u) });
  const o = eout(seg(t, C.street + 0.75, C.street + 1.15)); if (o > 0) put(islw[2], t, 7.4, TY + 0.06, lerp(S.STREET.z + 1.7, S.STREET.z + 2.7, o), { armL: 0.9, armR: 0.9, look: [-0.7, 0], mouth: 'o', brow: 0.8 }, { sh: false });
  put(islm[2], t, 3.95, TY + 0.06, lerp(S.STREET.z + 0.3, S.STREET.z + 2.2, eout(seg(t, C.street + 0.25, C.street + 0.7))), { armL: 1.2, armR: 0.4, look: [0.7, 0], mouth: 'o', brow: 0.7 }, { sh: false });
  put(sail[5], t, 2.4, TY + 0.05, TZ - 1.6, { armL: 1.8, armR: 1.8, look: [0.6, 0], mouth: 'grin', brow: 0.6 }, { sh: false });
  shoot(1); cots[5].door.visible = true;
  const a = pop(t, C.street + 0.15); if (a > 0) { label('barefoot, rattling at every door', W / 2, 1345, { size: 44, scale: a, bg: PAPER, color: INK, fit: true }); label('his account, 1878', W / 2, 1422, { size: 28, weight: 700, scale: a }); }
}
// ---------------------------------------------------------------------  line 11: at the ship's side. The never-seen shot: the men go up, biscuit and oatmeal go down
const SP = new THREE.Scene(); SP.fog = new THREE.Fog(0xCDBFB2, 40, 200);
skyDome(SP, MODE.dawn.stops, 600); lights(SP, { sky: 0xE8D8C8, ground: 0x3A4650, hemi: 1.2, sun: 0xFFD9A8, sunI: 1.8, pos: [9, 12, 16], span: 16 });
const side = S.shipSide(SP), sea2 = S.makeSea(SP), DKY = side.DK;
const pv = mk(SP, VIS), po = mk(SP, OFF), ps = [mk(SP, SAILOR(2)), mk(SP, SAILOR(5))], pi = [mk(SP, Object.assign(ISLM(0), { h: 1.7 })), mk(SP, ISLW(0)), mk(SP, Object.assign(ISLM(1), { h: 1.7 }))], ptrav = mk(SP, { h: 1.7 });
const skiff = S.rowboat(7.4); SP.add(skiff); const oat = S.sack('', 1.5); SP.add(oat); const oatTag = S.tag('OATMEAL', 1.25); oatTag.position.set(0, 0.62, 0.5); oat.add(oatTag); const bis = S.crate('BISCUIT', 1.35); SP.add(bis); side.ladder.position.set(2.75, 0, 0);
function sShout(t) {
  cam.fov = 38; cam.updateProjectionMatrix(); S.SEA.amp = 0.55; S.SEA.big = 0; S.SEA.detail = 1; const k = ease(seg(t, C.shout, C.surf));
  aim(cam, vlerp(V(0.5, 3.7, 16.4), V(0.35, 3.85, 15.4), k), V(0.1, 3.72, 0)); sea2.set(t, 0, 22, 80, MODE.dawn.sea[0], MODE.dawn.sea[1], MODE.dawn.sea[2]);
  const say = talk(t, T(11, 'it') - 0.05, T(11, 'fellows') + 0.55);
  put(pv, t, -0.55, DKY, -0.6, { armL: 0.4, armR: say ? 2.0 + 0.15 * Math.sin(t * 6) : 0.6, look: [-0.2, -0.9], mouth: say || 'grin', brow: 0.6, tilt: say ? 0.05 * Math.sin(t * 7) : 0 }, { sh: false });
  put(po, t, 0.85, DKY, -0.7, { armL: 0.3, armR: 0.3, look: [-0.5, -0.3], mouth: 'smile', brow: 0.2 }, { sh: false });
  const cl = (t - C.shout) * 0.3; put(ps[0], t, 2.75, 0.6 + cl, 0.32, { armL: 2.4 + 0.3 * Math.sin(t * 6), armR: 2.4 - 0.3 * Math.sin(t * 6), look: [0, 0.8], mouth: 'grin', brow: 0.4, walk: t * 6 }, { sh: false }); put(ps[1], t, 2.75, 2.9 + cl, 0.32, { armL: 2.4 - 0.3 * Math.sin(t * 6), armR: 2.4 + 0.3 * Math.sin(t * 6), look: [0, 0.8], mouth: 'smile', brow: 0.4, walk: t * 6 + 2 }, { sh: false });
  const by = 0.12 + 0.08 * Math.sin(t * 1.5), bx = -1.0; skiff.position.set(bx, by, 3.0); skiff.rotation.set(0.02 * Math.sin(t * 1.3), 0.06, 0.03 * Math.sin(t * 1.5));
  const up = { armL: 2.2 + 0.15 * Math.sin(t * 5), armR: 2.2 - 0.15 * Math.sin(t * 5), look: [0.2, 0.9], mouth: 'grin', brow: 0.5 };
  put(pi[0], t, bx - 2.2, by + 0.72, 3.0, Object.assign({}, up, { look: [-0.1, 0.9] }), { sh: false }); put(pi[1], t, bx - 1.0, by + 0.72, 3.1, { armL: 0.6, armR: 0.6, look: [0.3, 0.9], mouth: 'o', brow: 0.6 }, { sh: false }); put(pi[2], t, bx + 0.25, by + 0.72, 2.95, up, { sh: false });
  put(ptrav, t, bx + 2.45, by + 0.72, 3.0, { armL: 1.9, armR: 0.4, look: [-0.4, 0.8], mouth: 'smile', brow: 0.4 }, { sh: false });
  const sy = lerp(DKY - 0.6, 2.1, ease(seg(t, C.shout - 0.4, T(11, 'fellows') + 0.4))), sx = -1.45, sw = 0.12 * Math.sin(t * 2.2);
  oat.position.set(sx + sw, sy, 1.15); oat.rotation.z = sw * 0.5; side.rope.position.set(sx + sw / 2, (DKY + 1.0 + sy + 1.2) / 2, 0.6); side.rope.scale.set(1, DKY + 1.0 - sy - 1.2, 1); side.rope.rotation.set(-0.12, 0, 0);
  bis.position.set(bx + 1.3, by + 0.74, 3.15); bis.rotation.y = 0.12;
  paint(SP, cam, 1);
  const a = pop(t, T(11, 'it') + 0.15); if (a > 0) label('his words, as he printed them in 1878', W / 2, 310, { size: 36, scale: a, bg: PAPER, color: INK, fit: true });
  const b = pop(t, T(11, 'brought') + 0.3); if (b > 0) label('left for the island: biscuit and oatmeal', W / 2, 396, { size: 36, scale: b, bg: TEALC, fit: true });
}
// ---------------------------------------------------------------------  line 12: half an hour later
function sSurf(t) {
  begin(t); mode('grey', 0, -4); S.SEA.amp = 2.2; S.SEA.big = 0.6; S.SEA.detail = 0.8; const k = ease(seg(t, C.surf, C.map)), g = seg(t, C.surf, C.map);
  aim(cam, vlerp(V(-1.5, 5.0, -13.2), V(-1.3, 4.8, -12.4), k), V(2.5, 0.0, 22)); seaSet(t, 4, 50, 180);
  surf.set(t, 0.6 + 0.4 * g, -12, 12, 0.9, 2.2 + 3.2 * g, 0.4);
  ship.visible = true; S.floatOn(ship, lerp(10, 22, g), lerp(70, 100, g), t, -1.05, 0.6); ship.rotation.x *= 0.25; ship.rotation.z *= 0.25; S.shipSmoke(ship, t, 0);
  put(trav, t, -1.75, feet(-1.75, -4.3, 0.3), -4.3, { armL: 0.4, armR: 1.9 + 0.15 * Math.sin(t * 5), look: [0.5, 0.3], mouth: 'o', brow: 0.6, tilt: 0.04 * Math.sin(t * 3) });
  put(islm[0], t, -0.55, feet(-0.55, -4.1, 0.3), -4.1, { armL: 1.9 + 0.2 * Math.sin(t * 5), armR: 0.3, look: [0.4, 0.3], mouth: 'smile', brow: 0.3 }); put(islw[1], t, 0.55, feet(0.55, -4.4, 0.3), -4.4, { armL: 0.4, armR: 1.8 + 0.2 * Math.sin(t * 5 + 1), look: [0.2, 0.3], mouth: 'smile', brow: 0.3 });
  shoot(1); rain(t, 0.3 + 0.5 * g);
  const a = pop(t, T(12, 'half') - 0.05); if (a > 0) label('HALF AN HOUR LATER', W / 2, 330, { size: 62, weight: 900, scale: a, bg: PAPER, color: INK, fit: true });
  const b = pop(t, T(12, 'surf') - 0.1); if (b > 0) label('no boat could have landed: his account', W / 2, 432, { size: 38, scale: b, bg: REDC, fit: true });
}
// ---------------------------------------------------------------------  line 14: 1885, the islanders post their own
function toyAt(b, t, x, z, yaw) { b.visible = true; S.floatOn(b, x, z, t, yaw, 0.02); }
function sLater(t) {
  begin(t); mode('clear', 0, 0); S.SEA.amp = 0.75; S.SEA.big = 0; S.SEA.detail = 1; const k = ease(seg(t, C.later, C.end)), g = seg(t, C.later, C.end);
  aim(cam, vlerp(V(3.9, 2.5, 9.6), V(3.5, 2.35, 8.9), k), V(0.35, 1.05, 0.2)); seaSet(t, 1, 16, 64); surf.hide();
  const go = seg(t, T(14, 'posted') - 0.5, T(14, 'sea') + 0.3);
  put(boy, t, 0.1, feet(0.1, -1.0), -1.0, { armL: 0.4, armR: 1.2 + 0.9 * Math.sin(Math.PI * seg(t, T(14, 'posted') - 0.7, T(14, 'posted'))), look: [0.5, -0.5], mouth: 'smile', brow: 0.4 });
  put(islw[0], t, -0.95, feet(-0.95, -1.9), -1.9, { armL: 0.5, armR: 0.5, look: [0.5, -0.4], mouth: 'smile', brow: 0.2 }); put(islm[1], t, 1.25, feet(1.25, -2.2), -2.2, { armL: 0.3, armR: 0.4, look: [0.1, -0.5], mouth: 'smile', brow: 0.2 }); put(trav, t, -1.95, feet(-1.95, -1.5, 0.3), -1.5, { armL: 0.3, armR: 1.7, look: [0.7, -0.4], mouth: 'grin', brow: 0.4 });
  toyAt(toys[0], t, lerp(0.9, 2.3, go), lerp(1.7, 6.3, go), 0.9); toyAt(toys[1], t, lerp(0.3, 1.2, seg(g, 0.45, 1)), lerp(1.4, 3.6, seg(g, 0.45, 1)), 1.1);
  [2, 3, 4].forEach((n, i) => { const b = toys[n]; b.visible = true; b.position.set(0.95 + i * 0.5, feet(0.95 + i * 0.5, -0.45, 0.42), -0.45 + 0.1 * i); b.rotation.set(0, 0.9, 0.06); });
  shoot(1);
  const a = pop(t, C.later + 0.1), ae = 1 - seg(t, T(14, 'posted') - 0.3, T(14, 'posted') - 0.1); if (a > 0 && ae > 0) label('1885: a storm ruins the food stores', W / 2, 330, { size: 44, scale: a, a: ae, bg: REDC, fit: true });
  const b = pop(t, T(14, 'posted') - 0.1); if (b > 0) label('a schoolboy launches five mailboats', W / 2, 330, { size: 44, scale: b, bg: PAPER, color: INK, fit: true });
  const c = pop(t, T(14, 'into') - 0.1); if (c > 0) label('one reaches Lewis: help arrives', W / 2, 1345, { size: 44, scale: c, bg: GOLD, color: INK, fit: true });
}
// ---------------------------------------------------------------------  line 15 and the postcard
function sEnd(t) {
  begin(t); mode('clear', 0, 0); S.SEA.amp = 0.9; S.SEA.big = 0.6; S.SEA.detail = 0.7; const k = ease(seg(t, C.end, TM.dur));
  aim(cam, vlerp(V(4, 5.2, 44), V(6, 8.5, 66), k), V(0, 15, -40)); seaSet(t, 3, 40, 220); surf.hide();
  put(trav, t, 0.2, feet(0.2, -1.4, 0.3), -1.4, { armL: 0.3, armR: 2.2 + 0.25 * Math.sin(t * 6), look: [0.2, 0], mouth: 'grin', brow: 0.4 });
  toyAt(toys[0], t, 3.4, 20 + (t - C.end) * 0.8, 1.0); toys[0].scale.setScalar(2.2); toyAt(toys[1], t, 1.2, 9 + (t - C.end) * 0.6, 1.2); toys[1].scale.setScalar(2.2);
  shoot(1);
  postcard(t, T(15, 'only') - 0.3, 'ST KILDA', 'Post office: the Atlantic');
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
  // stamp: a lifebuoy with a rag of sail on a teal sea
  g.save(); g.translate(cw / 2 - 118, -ch / 2 + 122); g.rotate(0.07); g.fillStyle = '#FFC83D'; g.fillRect(-66, -80, 132, 160);
  g.strokeStyle = '#1b1b2f'; g.lineWidth = 4; g.strokeRect(-54, -68, 108, 136); g.fillStyle = '#2A7F88'; g.fillRect(-52, -66, 104, 132);
  g.fillStyle = '#BFE0DC'; g.fillRect(-52, -66, 104, 58);
  g.strokeStyle = '#F4EFE2'; g.lineWidth = 15; g.beginPath(); g.ellipse(0, 22, 30, 15, 0, 0, 7); g.stroke(); g.strokeStyle = '#C8473A'; g.lineWidth = 15; [0.3, 1.9, 3.5, 5.1].forEach(a => { g.beginPath(); g.ellipse(0, 22, 30, 15, 0, a, a + 0.42); g.stroke(); });
  g.strokeStyle = '#3a2a20'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, 16); g.lineTo(0, -46); g.stroke(); g.fillStyle = '#FFF1D6'; g.beginPath(); g.moveTo(3, -44); g.lineTo(32, -12); g.lineTo(3, -6); g.closePath(); g.fill(); g.strokeStyle = '#1b1b2f'; g.lineWidth = 2.5; g.stroke();
  g.strokeStyle = '#FFF1D6'; g.lineWidth = 3; g.beginPath(); g.moveTo(-46, 50); g.quadraticCurveTo(-34, 44, -22, 50); g.quadraticCurveTo(-10, 56, 2, 50); g.quadraticCurveTo(14, 44, 26, 50); g.stroke(); g.restore();
  g.save(); g.translate(cw / 2 - 240, -ch / 2 + 200); g.rotate(-0.18); g.strokeStyle = 'rgba(40,60,120,0.6)'; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, 58, 0, 7); g.stroke(); g.beginPath(); g.arc(0, 0, 44, 0, 7); g.stroke();
  g.fillStyle = 'rgba(40,60,120,0.78)'; g.font = '900 20px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('ST KILDA', 0, -11); g.font = '900 28px Inter'; g.fillText('1877', 0, 15); g.restore();
  g.textAlign = 'left'; g.textBaseline = 'alphabetic'; const x0 = -cw / 2 + 62, maxw = cw - 62 - 300;
  g.fillStyle = '#E8413A'; g.font = 'italic 700 58px "Crimson Text", Georgia, serif'; g.fillText('Greetings from', x0 + 2, -ch / 2 + 118);
  let fs = 104; g.font = `900 ${fs}px Inter`; while (g.measureText(place).width > maxw && fs > 52) { fs -= 2; g.font = `900 ${fs}px Inter`; }
  g.fillStyle = '#1b1b2f'; g.fillText(place, x0, -ch / 2 + 140 + fs * 0.86);
  let f2 = 60; g.font = `800 ${f2}px Inter`; while (g.measureText(line2).width > cw - 124 && f2 > 38) { f2 -= 2; g.font = `800 ${f2}px Inter`; }
  g.fillText(line2, x0 + 2, -ch / 2 + 330);
  g.fillStyle = '#2A7F88'; g.font = '800 34px Inter'; g.fillText('Scotland, 1877', x0 + 2, -ch / 2 + 386);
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
  const era = t < C.row ? 'St Kilda, Scotland · 30 Jan 1877' : t < C.talk ? 'St Kilda · January 1877' : t < C.mill ? 'St Kilda · 17 Jan 1877' : t < C.note ? 'St Kilda · January 1877' : t < 29.6 ? 'St Kilda · 30 Jan 1877' : t < T(8, 'ashore') ? 'North Atlantic · 1877' : t < C.wire ? 'Orkney · 8 Feb 1877' : t < C.whistle ? 'February 1877' : t < C.map ? 'St Kilda · 22 Feb 1877' : t < C.later ? 'How it got there' : t < C.end ? 'St Kilda · 1885' : 'St Kilda';
  const a = 1 - seg(t, T(15, 'only') - 0.5, T(15, 'only') - 0.3); if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; ctx.font = '800 38px Inter'; const w = ctx.measureText(era).width + 122;
  ctx.fillStyle = 'rgba(16,22,48,0.82)'; ctx.beginPath(); ctx.roundRect(48, 128, w, 76, 38); ctx.fill(); ctx.fillStyle = '#E8413A'; ctx.beginPath(); ctx.arc(92, 160, 17, 0, 7); ctx.fill(); ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(92, 177); ctx.lineTo(92, 192); ctx.stroke();
  ctx.fillStyle = '#FFFFFF'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillText(era, 126, 168); ctx.restore();
}
const CUTS = [C.row, C.talk, C.mill, C.note, C.hero, C.wire, C.whistle, C.street, C.shout, C.surf, C.map, C.later, C.end];
export function frame(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  if (t < C.row) sOpen(t);
  else if (t < C.talk) sRow(t);
  else if (t < C.mill) sTalk(t);
  else if (t < C.note) sMill(t);
  else if (t < C.hero) sNote(t);
  else if (t < C.wire) sHero(t);
  else if (t < C.whistle) sWire(t);
  else if (t < C.street) sWhistle(t);
  else if (t < C.shout) sStreet(t);
  else if (t < C.surf) sShout(t);
  else if (t < C.map) sSurf(t);
  else if (t < C.later) sMap(t);
  else if (t < C.end) sLater(t);
  else sEnd(t);
  chip(t);
  let fl = 0; for (const c of CUTS) if (t >= c && t < c + 0.1) fl = Math.max(fl, (1 - (t - c) / 0.1) * 0.3);
  finish(t, { flash: fl });
}
window.frame = frame; window.DUR = TM.dur; window.ready = true;
