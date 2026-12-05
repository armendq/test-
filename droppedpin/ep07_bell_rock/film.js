// Odd Postcards: Bell Rock, 2 September 1807. Thirty-two men on a reef the tide will cover; their attending sloop has drifted off.
// Timeline and shots. window.frame(t) paints one frame onto #out.
import { THREE, W, H, ctx, clamp, lerp, seg, ease, eout, ein, eback, V, vlerp, rnd, toon, flat, mesh, box, cyl, sph, cone, lights, skyDome, glow, Toon, project, label, dashed, setCaptions, finish, paint, camera, aim } from './core.js';
import * as S from './sets.js';

const TM = await (await fetch('./timing.json')).json();
setCaptions(await (await fetch('./captions.json')).json());
const T = (l, w) => { const v = TM.w[`${l}:${w}`]; if (v === undefined) throw new Error(`no word ${l}:${w}`); return v; };
const LAST = TM.lines[TM.lines.length - 1].t1;
const LT = (i) => TM.lines[i - 1].t0;
const cam = camera(38); cam.far = 6000; cam.updateProjectionMatrix();
const blink = (t, ph = 0) => (((t * 0.9 + Math.abs(ph) * 0.37 + 0.6) % 2.7) > 2.57 ? 1 : 0);
const pop = (t, t0, d = 0.22) => (t < t0 ? 0 : eback(seg(t, t0, t0 + d)));
const INK = '#101630', GOLD = '#FFD23F', PAPER = '#FFF1D6', TEALC = '#2A7F88', REDC = '#E8413A';
const C = { open: 0, tide: LT(2) - 0.12, seats: T(2, 'in') - 0.15, eng: LT(3) - 0.12, fear: LT(4) - 0.12, work: LT(5) - 0.15, forge: LT(6) - 0.12, hero: LT(7) - 0.15, dry: LT(9) - 0.15, pool: LT(10) - 0.12, shout: LT(11) - 0.15, pilot: LT(12) - 0.15, off: LT(14) - 0.15, rope: LT(15) - 0.15, rule: LT(16) - 0.15, tower: T(16, 'man') - 0.1, end: LT(17) - 0.12 };

// ---------- cast
function mk(scene, o = {}) {
  const c = new Toon(o); scene.add(c.mesh);
  c.sh = mesh(new THREE.CircleGeometry(0.44 * (o.h ?? 2) / 2, 20), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.22, depthWrite: false }), { r: [-Math.PI / 2, 0, 0], to: scene, cast: false, recv: false });
  c.mesh.visible = false; c.sh.visible = false; return c;
}
function put(c, t, x, y, z, st = {}, o = {}) {
  const kneel = !!st.kneel; c.mesh.visible = true; c.mesh.position.set(x, y - (kneel ? 0.19 * c.h : 0), z);
  c.draw(t, Object.assign({ armL: 0.25, armR: 0.25, look: [0, 0], mouth: 'flat', brow: 0, tilt: 0, walk: 0, cutY: 640, stepL: 0, stepR: 0, blink: blink(t, x + z), kneel: false, hammer: false }, st)); c.face(cam);
  c.sh.visible = o.sh !== false; c.sh.position.set(x, y + 0.03, z - 0.03);
}
const hide = (...cs) => cs.forEach(c => { c.mesh.visible = false; c.sh.visible = false; });
const talk = (t, a, b) => (t > a && t < b ? (Math.sin(t * 21) > 0.1 ? 'o' : 'grin') : null);
const WORK = (i) => ({ kind: 'man', coat: ['#D9CFB8', '#B9C4CF', '#C9B48A', '#A9B39A', '#D2C2A2'][i % 5], coatD: '#8A7A60', legs: ['#3A342C', '#2E3440', '#4A3E30'][i % 3], boots: '#2A2420', cap: ['#2E3F6A', '#5A3E28', '#3A4A3A', '#6A2E2A', null][i % 5] || undefined, hair: ['#3B2A20', '#6E5A48', '#B98A4A', '#2A2420', '#8A5A32'][i % 5], stache: i % 4 === 1, h: 1.72 + (i % 3) * 0.06 });
const ENG = { kind: 'man', coat: '#1E2430', coatD: '#141820', legs: '#2A2E36', boots: '#15171C', hair: '#6E5A48', tophat: '#15171C', h: 1.92 };
const SMITH = { kind: 'man', coat: '#5A4632', coatD: '#3E3022', legs: '#2E2A24', boots: '#1b1b2f', hair: '#2A2420', stache: true, scarf: '#B5372E', h: 1.8 };
const MASTER = { kind: 'man', coat: '#2E3F4A', coatD: '#22303A', legs: '#23262B', boots: '#1b1b2f', cap: '#1B2630', hair: '#6E5A48', h: 1.82 };
const PILOT = { kind: 'man', coat: '#34404A', coatD: '#262F37', legs: '#23262B', boots: '#1b1b2f', cap: '#2A2E36', hair: '#C9C6BE', stache: true, h: 1.84 };
const YOUNG = { kind: 'man', coat: '#C9B48A', coatD: '#8A7A60', legs: '#3A342C', boots: '#2A2420', hair: '#B98A4A', h: 1.74 };

function paperCard(cx, cy, w, h, rot, sc, fn, a = 1) {
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot); ctx.scale(sc, sc); ctx.globalAlpha = 0.28 * a; ctx.fillStyle = '#000'; ctx.filter = 'blur(8px)'; ctx.fillRect(-w / 2 + 10, -h / 2 + 16, w, h); ctx.filter = 'none'; ctx.globalAlpha = a;
  ctx.fillStyle = PAPER; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.strokeStyle = '#DCC8A5'; ctx.lineWidth = 5; ctx.strokeRect(-w / 2 + 16, -h / 2 + 16, w - 32, h - 32); fn(ctx); ctx.restore();
}
function ring(x, y, r, t, col = '#FFFFFF') { ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 8; ctx.setLineDash([16, 11]); ctx.lineDashOffset = -t * 40; ctx.globalAlpha = 0.65 + 0.35 * Math.sin(t * 6); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke(); ctx.restore(); }
function warm(k = 1) {               // the hazy morning: warm light at the horizon, a cooler sky above
  if (k <= 0) return; ctx.save(); ctx.globalCompositeOperation = 'soft-light'; const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, `rgba(120,150,190,${0.35 * k})`); g.addColorStop(0.45, `rgba(255,200,130,${0.4 * k})`); g.addColorStop(1, `rgba(60,70,90,${0.3 * k})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
}
function sepia(k = 1) {              // the picture of what he feared: pale, warm grey, a dashed frame
  if (k <= 0) return; ctx.save(); ctx.globalCompositeOperation = 'saturation'; ctx.fillStyle = `rgba(128,128,128,${0.85 * k})`; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = `rgba(255,236,205,${k})`; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = `rgba(70,60,50,${0.35 * k})`; ctx.fillRect(0, 0, W, H); ctx.restore();
  ctx.save(); ctx.globalAlpha = k; ctx.strokeStyle = '#FFF1D6'; ctx.lineWidth = 10; ctx.setLineDash([30, 20]); ctx.strokeRect(40, 230, W - 80, H - 520); ctx.restore();
}

// =====================================================================================  THE WORLD: the reef, the sea, the boats
const WD = new THREE.Scene(); WD.fog = new THREE.Fog(0xD9C7A6, 60, 420);
const MODE = {
  haze: { stops: [[0, '#8FA3B4'], [0.38, '#C9C3B4'], [0.5, '#F2D3A0'], [0.56, '#E8C9A0'], [1, '#C9B8A0']], hemi: [0xE6DCCB, 0x4A5060, 1.25], sun: [0xFFD8A0, 2.1, [60, 26, -90]], fog: [0xDCC9A6, 50, 380], sea: [0x3E6A70, 0xC9D6D2, 0x1C3A44] },
  grey: { stops: [[0, '#7E8C98'], [0.45, '#B9BEC0'], [0.52, '#D9D3C4'], [1, '#B0B4B4']], hemi: [0xDCE2E6, 0x40464E, 1.3], sun: [0xF4EEE0, 1.5, [40, 30, -80]], fog: [0xC3C6C3, 40, 300], sea: [0x395F66, 0xD2DCDA, 0x1A343E] },
  dusk: { stops: [[0, '#1E2440'], [0.4, '#4A4466'], [0.5, '#E0905A'], [0.55, '#C9785A'], [1, '#3A3446']], hemi: [0x8A86A6, 0x2A2A3A, 0.95], sun: [0xFFB27A, 1.4, [80, 12, -120]], fog: [0x6A5A6A, 60, 420], sea: [0x2E4A5A, 0xC9A08A, 0x141E2E] }
};
const DOME = {}; Object.keys(MODE).forEach((k, i) => { DOME[k] = skyDome(WD, MODE[k].stops, 3000 + i * 4); });
const WL = lights(WD, { span: 30 }); let SEAC = MODE.haze.sea;
const sunDisc = glow(0xFFF0C8, 420, { to: WD, a: 0.55 }), sunCore = glow(0xFFFFFF, 120, { to: WD, a: 0.7 });
function shoot() { const p = cam.position; Object.values(DOME).forEach(d => d.position.set(p.x, 0, p.z)); sunDisc.position.set(p.x + 1100, 260, p.z - 2600); sunCore.position.copy(sunDisc.position); paint(WD, cam); }
function mode(name, cx = 0, cz = 0) {
  const m = MODE[name]; Object.entries(DOME).forEach(([k, d]) => { d.visible = k === name; });
  WL.hemi.color.set(m.hemi[0]); WL.hemi.groundColor.set(m.hemi[1]); WL.hemi.intensity = m.hemi[2]; WL.sun.color.set(m.sun[0]); WL.sun.intensity = m.sun[1];
  WL.sun.target.position.set(cx, 0, cz); WL.sun.position.set(cx + m.sun[2][0], m.sun[2][1], cz + m.sun[2][2]);
  WD.fog.color.set(m.fog[0]); WD.fog.near = m.fog[1]; WD.fog.far = m.fog[2]; SEAC = m.sea; sunDisc.visible = sunCore.visible = name === 'haze';
}
const reef = S.makeReef(WD), sea = S.makeSea(WD), surf = S.makeSurf(WD);
const RY = (x, z) => S.reefH(x, z);
const FX = -1.5, FZ = 4.2; const forge = S.forge(WD, FX, FZ);
const boatA = S.rowboat(6.2), boatB = S.rowboat(6.0, 0x5A4030); WD.add(boatA, boatB);
const creekRope = S.ropeMesh(0xC9B26A, 0.04); WD.add(creekRope);
const sl = S.sloop(), slBoat = S.rowboat(5.5, 0x5A4030), praam = S.barge(); WD.add(sl, slBoat, praam);
const pb = S.pilotBoat(); WD.add(pb);
const rod = cyl(0.025, 0.035, 3.4, toon(0x6B4A2E), { to: WD }, 6), line = S.ropeMesh(0xEDEFEA, 0.012); WD.add(line);
const buoy = S.caskBuoy(); WD.add(buoy); const moor = S.ropeMesh(0xC9B26A, 0.09), moor2 = S.ropeMesh(0xC9B26A, 0.09); WD.add(moor, moor2);
const fray = Array.from({ length: 10 }, () => box(0.5, 0.025, 0.025, toon(0xE2CF92), { to: WD, cast: false }));
const tw = S.tower(); WD.add(tw);
const spray = Array.from({ length: 10 }, () => S.puff(0xF4FAFA, 1, { to: WD, a: 0 }));

// the 32: 26 workmen (some at the boats' crews), the smith, the engineer, the landing-master, the pilot is separate
const work = Array.from({ length: 26 }, (_, i) => mk(WD, WORK(i)));
const smith = mk(WD, SMITH), eng = mk(WD, ENG), master = mk(WD, MASTER), crew = Array.from({ length: 4 }, (_, i) => mk(WD, WORK(i + 7)));
const young = mk(WD, YOUNG), pilot = mk(WD, PILOT), trav = mk(WD, { h: 1.95 });
const ALL = [...work, smith, eng, master, ...crew, young, pilot, trav];
// work spots on the crown: kneeling at the drill holes in rows
const SPOT = Array.from({ length: 26 }, (_, i) => { const r = rnd(i * 31 + 7); const a = i / 26 * 6.283 + 0.2, rr = i % 2 ? 5.2 : 3.2 + r() * 1.2; return [1.5 + Math.cos(a) * rr * 1.25 + (r() - 0.5) * 0.6, -0.5 + Math.sin(a) * rr * 0.85 + (r() - 0.5) * 0.4]; });
const BOATZ = [CR(0), CR(1)];
function CR(i) { return [S.CREEK.x + (i ? 1.7 : -1.6), 9.5 + i * 0.6]; }
const STATE = { t: 0 };
function begin(t) {
  STATE.t = t; hide(...ALL); reef.visible = true; forge.visible = true; boatA.visible = boatB.visible = true; creekRope.visible = true; sl.visible = slBoat.visible = praam.visible = false; pb.visible = false; rod.visible = line.visible = false;
  buoy.visible = moor.visible = moor2.visible = false; fray.forEach(f => { f.visible = false; }); tw.visible = false; spray.forEach(s => { s.visible = false; }); surf.hide();
  S.SEA.tide = 0; S.SEA.amp = 1; S.SEA.big = 0.3; S.SEA.detail = 1; cam.fov = 38; cam.updateProjectionMatrix(); forge.set(t, 1, 0); pb.letters.visible = true;
}
const seaSet = (t, cx, cz, size) => sea.set(t, cx, cz, size, SEAC[0], SEAC[1], SEAC[2]);
const feet = (x, z, off = 0.02) => RY(x, z) + off;
function boats(t, k = 1) {         // the two rowing boats in the creek, and the trailing rope where the third lay
  const [ax, az] = BOATZ[0], [bx, bz] = BOATZ[1]; S.floatOn(boatA, ax, az, t, Math.PI / 2 + 0.06, 0.15); S.floatOn(boatB, bx, bz, t, Math.PI / 2 - 0.05, 0.15);
  S.setRope(creekRope, V(S.CREEK.x + 0.1, RY(S.CREEK.x + 0.1, 6.2) + 0.25, 6.2), V(S.CREEK.x + 0.2, S.seaH(S.CREEK.x, 14, t) - 0.05, 14), 0.25);
}
function sloopAt(t, x, z, yaw = -0.6) {       // the sloop under her mainsail, her boat and the barge towed astern
  sl.visible = slBoat.visible = praam.visible = true; S.floatOn(sl, x, z, t, yaw, 0.3);
  const bx = x - Math.cos(yaw) * 14, bz = z + Math.sin(yaw) * 14, px = x - Math.cos(yaw) * 27, pz = z + Math.sin(yaw) * 27;
  S.floatOn(slBoat, bx, bz, t, yaw, 0.1); S.floatOn(praam, px, pz, t, yaw, 0.2);
}
function workers(t, o = {}) {      // the men at work, kneeling with hammers
  const n = o.n ?? 26; for (let i = 0; i < n; i++) { const [x, z] = SPOT[i]; const ph = i * 1.37; const sw = o.stand ? 0 : 1;
    put(work[i], t, x, feet(x, z), z, { kneel: !o.stand, hammer: !o.stand && i % 3 !== 2, armR: o.stand ? 0.3 : 1.75 + 0.85 * Math.sin(t * 6.5 + ph), armL: o.stand ? 0.3 : 0.6, look: o.look ?? [0, 0.4], mouth: 'flat', brow: o.brow ?? 0.1, tilt: 0.03 * Math.sin(t * 6.5 + ph) * sw }, { sh: false }); }
}

// ---------------------------------------------------------------------  line 1, frame 0: waterline at the reef's edge
const OP = { cam: V(-10.5, 3.4, 20.5), look: V(-2.5, -0.9, 3) };
function sOpen(t) {
  begin(t); mode('haze', 0, 0); S.SEA.tide = 0.1; S.SEA.amp = 0.75; S.SEA.big = 0.35;
  const k = ease(seg(t, 0, C.tide)); cam.fov = 44; cam.updateProjectionMatrix();
  aim(cam, vlerp(OP.cam, V(-9.8, 3.2, 19.0), k), vlerp(OP.look, V(-2.2, -0.8, 2), k), 0.008 * Math.sin(t * 0.9));
  seaSet(t, -3, 8, 90); boats(t); surf.set(t, 0.8);
  sloopAt(t, 110 + t * 0.9, -260 - t * 0.6, -0.4);
  // the foreground man: kneeling, hammering, the foam sliding over his boots
  const fx = -5.2, fz = 10.0; put(work[0], t, fx, feet(fx, fz), fz, { kneel: true, hammer: true, armR: 1.75 + 0.85 * Math.sin(t * 6.5), armL: 0.6, look: [0.6, 0.6], mouth: 'flat', brow: 0.3 });
  [[-3.4, 8.2], [-1.8, 9.3], [-6.5, 7.6], [-4.4, 6.0], [-2.2, 6.6], [0.2, 7.4], [-0.6, 5.2], [1.6, 6.3]].forEach(([x, z], i) => put(work[i + 1], t, x, feet(x, z), z, { kneel: true, hammer: i % 3 !== 1, armR: 1.75 + 0.85 * Math.sin(t * 6.5 + i * 1.9), armL: 0.6, look: [0.3, 0.5], brow: 0.1 }, { sh: false }));
  put(smith, t, FX + 0.9, feet(FX + 0.9, FZ + 0.6), FZ + 0.6, { armR: 1.4 + 0.7 * Math.sin(t * 7), armL: 0.5, hammer: true, look: [0.2, 0.3], brow: 0.2 });
  put(eng, t, -4.8, feet(-4.8, 1.2), 1.2, { armL: 0.25, armR: lerp(0.3, 1.3, ease(seg(t, 1.6, 2.4))), look: [1, -0.1], mouth: 'flat', brow: 0.7 });
  put(trav, t, -3.2, feet(-3.2, 0.2), 0.2, { armL: 0.3, armR: 0.3, look: [0.8, 0], mouth: 'o', brow: 0.5 });
  const wv = Math.max(0, Math.sin(t * 1.6 - 0.4)); spray.forEach((s, i) => { s.visible = wv > 0.05; const a = i / 10; s.position.set(fx - 1.6 + a * 3.2, feet(fx, fz) + 0.15 + 0.35 * wv * Math.sin(a * 3.1), fz + 0.4 + 0.3 * Math.sin(i)); s.scale.set(1.0 + 0.8 * wv, 0.5 + 0.5 * wv, 1); s.material.opacity = 0.75 * wv; });
  shoot(); warm(0.7);
  const sp = project(V(sl.position.x, sl.position.y + 6, sl.position.z), cam); const l = pop(t, 1.1);
  if (l > 0) { ring(sp[0], sp[1], 80 * l, t, '#FFFFFF'); label('their ship, adrift', clamp(sp[0], 250, W - 250), sp[1] - 120, { size: 42, scale: l, bg: TEALC, fit: true }); }
  const l3 = pop(t, 3.0); if (l3 > 0) label('a reef about 11 miles out at sea', W / 2, 1262, { size: 34, scale: l3, bg: 'rgba(16,22,48,0.86)', fit: true });
  label('THEIR SHIP IS GONE. THE SEA IS COMING.', W / 2, 1345, { size: 46, bg: GOLD, color: INK, fit: true });
  label('dramatized', W - 132, 166, { size: 30, weight: 700, bg: 'rgba(16,22,48,0.7)', a: 0.9 });
}
// ---------------------------------------------------------------------  line 2a: the tide covers the rock (a quick ghost time-lapse)
function sTide(t) {
  begin(t); mode('haze', 0, 0); const up = ease(seg(t, C.tide + 0.25, C.tide + 1.9)), back = ease(seg(t, C.seats - 0.75, C.seats - 0.1));
  S.SEA.tide = lerp(0.2, 4.2, up) * (1 - back) + 0.35 * back; S.SEA.amp = 0.8; S.SEA.big = 0.4;
  aim(cam, vlerp(V(16, 40, 50), V(14, 37, 46), seg(t, C.tide, C.seats)), V(0, 0, -1)); cam.fov = 40; cam.updateProjectionMatrix();
  seaSet(t, 0, 0, 160); boats(t); surf.set(t, 1 - up * 0.6);
  workers(t, { n: 26 }); put(smith, t, FX + 0.9, feet(FX + 0.9, FZ + 0.6), FZ + 0.6, { armR: 1.4 + 0.7 * Math.sin(t * 7), hammer: true }); put(eng, t, S.LEDGE.x, feet(S.LEDGE.x, S.LEDGE.z), S.LEDGE.z, { look: [1, 0], brow: 0.6 });
  const ghost = up * (1 - back); ALL.forEach(c => { if (c.mesh.visible) c.mesh.material.opacity = 1 - 0.8 * ghost; });
  shoot(); warm(0.6); ALL.forEach(c => { c.mesh.material.opacity = 1; c.mesh.material.transparent = true; });
  if (ghost > 0.3) { ctx.save(); ctx.globalAlpha = (ghost - 0.3) / 0.7; ctx.strokeStyle = '#FFF1D6'; ctx.lineWidth = 7; ctx.setLineDash([20, 14]); ctx.beginPath(); for (let i = 0; i <= 48; i++) { const a = i / 48 * 6.283, p = project(V(Math.cos(a) * 22, 0.3, Math.sin(a) * 12), cam); i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); } ctx.stroke(); ctx.restore(); label('the rock', project(V(0, 0.3, 0), cam)[0], project(V(0, 0.3, 0), cam)[1], { size: 40, bg: 'rgba(16,22,48,0.7)', a: (ghost - 0.3) / 0.7 }); }
  const l = pop(t, C.tide + 0.35); if (l > 0) label('high tide', W / 2, 330, { size: 50, scale: l, bg: TEALC });
  const l2 = pop(t, C.tide + 0.9); if (l2 > 0) label('at least 12 ft of sea over the rock', W / 2, 420, { size: 40, scale: l2, bg: 'rgba(16,22,48,0.86)', fit: true });
  if (ghost > 0.6) label('his account, 1824', W / 2, 1345, { size: 34, weight: 700, bg: 'rgba(16,22,48,0.7)', a: (ghost - 0.6) / 0.4 });
  if (back > 0.5) label('back to that morning', W / 2, 1345, { size: 36, weight: 700, bg: 'rgba(16,22,48,0.7)', a: (back - 0.5) * 2 });
}
// ---------------------------------------------------------------------  line 2b and 3 start: the engineer's view, counting seats (ChatGPT's never-seen shot)
function sSeats(t) {
  begin(t); mode('haze', 0, 0); S.SEA.tide = 0.35; S.SEA.amp = 0.8; S.SEA.big = 0.4;
  const turn = ease(seg(t, T(2, 'half') - 0.1, C.eng - 0.2));
  const ex = S.LEDGE.x - 1.5, ez = S.LEDGE.z + 0.4, eye = V(ex, feet(ex, ez) + 3.4, ez);
  aim(cam, eye, vlerp(V(S.CREEK.x + 0.4, 0.0, 9.8), V(1.5, 0.6, -0.5), turn)); cam.fov = lerp(30, 44, turn); cam.updateProjectionMatrix();
  seaSet(t, 4, 6, 90); boats(t); surf.set(t, 0.7);
  workers(t, { n: 26, look: [0, 0.3] }); put(smith, t, FX + 0.9, feet(FX + 0.9, FZ + 0.6), FZ + 0.6, { armR: 1.4 + 0.7 * Math.sin(t * 7), hammer: true });
  [...work, smith].forEach(c => { if (c.mesh.visible && c.mesh.position.distanceTo(eye) < 15) c.mesh.visible = false; });
  shoot(); warm(0.6);
  // translucent figures fill the seats: eight to a boat
  const n = Math.floor(clamp(seg(t, C.seats + 0.25, T(2, 'half') - 0.15)) * 16 + 0.001);
  [boatA, boatB].forEach((b, bi) => { for (let s = 0; s < 8; s++) { if (bi * 8 + s >= n) continue; const along = -0.38 + (s % 4) * 0.25, side = (s < 4 ? -1 : 1) * 0.22; const p = new THREE.Vector3(along * b.L, 0.9, side * b.W).applyMatrix4(b.matrixWorld); const [sx, sy] = project(p, cam); const a = 0.55 * (1 - turn);
    ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(sx, sy - 52, 20, 0, 7); ctx.fill(); ctx.beginPath(); ctx.roundRect(sx - 22, sy - 30, 44, 48, 14); ctx.fill(); ctx.restore(); } });
  const l = pop(t, C.seats + 0.3); if (l > 0 && turn < 0.6) label(`seats: ${Math.min(n, 16)}`, W / 2, 330, { size: 52, scale: l, bg: TEALC });
  if (turn < 0.6) { const l2 = pop(t, C.seats + 0.9); if (l2 > 0) label('in this sea: 8 to a boat', W / 2, 420, { size: 40, scale: l2, bg: 'rgba(16,22,48,0.86)' }); }
  if (turn > 0.4) { label('32 men on the rock', W / 2, 330, { size: 50, bg: REDC, a: (turn - 0.4) / 0.6 }); label('no seat for half of them', W / 2, 420, { size: 40, bg: 'rgba(16,22,48,0.86)', a: (turn - 0.4) / 0.6 }); }
}
// ---------------------------------------------------------------------  line 3: the engineer on his ledge; the landing-master walks off to watch
function sEng(t) {
  begin(t); mode('haze', 0, 0); S.SEA.tide = 0.45; S.SEA.amp = 0.8; S.SEA.big = 0.4; const k = ease(seg(t, C.eng, C.fear));
  const ex = S.LEDGE.x, ez = S.LEDGE.z, ey = feet(ex, ez);
  aim(cam, vlerp(V(ex - 0.9, ey + 1.7, ez + 5.1), V(ex - 0.5, ey + 1.6, ez + 4.5), k), V(ex + 6, ey - 0.6, ez - 18)); cam.fov = 44; cam.updateProjectionMatrix();
  seaSet(t, ex + 20, ez - 30, 140); sloopAt(t, 110 + t * 0.9, -260 - t * 0.6, -0.4);
  put(eng, t, ex, ey, ez, { armL: 0.25, armR: 0.25, look: [0.9, -0.1], mouth: 'flat', brow: 0.8 });
  const mx = lerp(ex + 3, ex + 11, ease(seg(t, C.eng + 0.3, C.fear))), mz = lerp(ez + 1, ez - 4, ease(seg(t, C.eng + 0.3, C.fear)));
  put(master, t, mx, feet(mx, mz), mz, { walk: t * 9, look: [0.8, -0.1], brow: 0.6 });
  workers(t, { n: 14, look: [0, 0.4] });
  shoot(); warm(0.65);
  const sp = project(V(sl.position.x, sl.position.y + 6, sl.position.z), cam); ring(sp[0], sp[1], 70, t, '#FFFFFF');
  const l = pop(t, C.eng + 0.5); if (l > 0) label('only two men know', W / 2, 330, { size: 50, scale: l, bg: TEALC });
  const l2 = pop(t, C.eng + 1.2); if (l2 > 0) label('the engineer and the landing-master', W / 2, 420, { size: 38, scale: l2, bg: 'rgba(16,22,48,0.86)', fit: true });
}
// ---------------------------------------------------------------------  line 4: what he feared: too many men rushing two boats
function sFear(t) {
  begin(t); mode('haze', 0, 0); S.SEA.tide = 0.5; S.SEA.amp = 0.9; S.SEA.big = 0.45; const k = seg(t, C.fear, C.work);
  aim(cam, vlerp(V(S.CREEK.x + 9, 4.2, 19), V(S.CREEK.x + 7.5, 3.6, 17.5), k), V(S.CREEK.x, 0.6, 9)); cam.fov = 46; cam.updateProjectionMatrix();
  seaSet(t, S.CREEK.x, 10, 90); surf.set(t, 0.7);
  const tip = ease(seg(t, C.fear + 1.4, C.fear + 2.6));
  const [ax, az] = BOATZ[0], [bx, bz] = BOATZ[1]; S.floatOn(boatA, ax, az, t, Math.PI / 2 + 0.06, 0.15); S.floatOn(boatB, bx, bz, t, Math.PI / 2 - 0.05, 0.15); boatA.rotation.z += 0.5 * tip; boatB.rotation.z -= 0.42 * tip; boatA.position.y -= 0.4 * tip;
  for (let i = 0; i < 22; i++) { const r = rnd(i * 13 + 5); const sx = SPOT[i][0], sz = SPOT[i][1]; const tx = S.CREEK.x + (r() - 0.5) * 4.5, tz = 7.4 + r() * 2.8; const u = ease(clamp(seg(t, C.fear + r() * 0.5, C.fear + 1.6 + r() * 0.6)));
    const x = lerp(sx, tx, u), z = lerp(sz, tz, u); put(work[i], t, x, feet(x, z), z, { walk: t * 12 + i, armL: 0.6 + 1.6 * u * r(), armR: 0.6 + 1.6 * u * (1 - r()), look: [0.3 * (r() - 0.5), 0.2], mouth: u > 0.5 ? 'o' : 'worry', brow: 0.8 }, { sh: false }); }
  shoot(); sepia(1);
  label('WHAT HE FEARED', W / 2, 330, { size: 54, bg: PAPER, color: INK });
  label('a fight for the seats: his account, 1824', W / 2, 1345, { size: 36, weight: 700, bg: 'rgba(16,22,48,0.8)', fit: true });
}
// ---------------------------------------------------------------------  line 5: the hammers keep ringing as the water climbs
function sWork(t) {
  begin(t); mode('haze', 0, 0); const k = seg(t, C.work, C.forge); S.SEA.tide = lerp(0.55, 0.95, k); S.SEA.amp = 0.8; S.SEA.big = 0.45;
  const pth = [V(-10, 2.4, 15.5), V(-4, 2.4, 15.8)]; aim(cam, vlerp(pth[0], pth[1], ease(k)), vlerp(V(-4.5, 0.0, 6), V(1.5, 0.0, 6.2), ease(k))); cam.fov = 38; cam.updateProjectionMatrix();
  seaSet(t, -3, 8, 80); boats(t); surf.set(t, 0.9);
  const row = [[-7.8, 8.6], [-6.4, 8.9], [-5.0, 9.1], [-3.6, 9.25], [-2.2, 9.3], [-0.8, 9.2], [0.6, 9.0], [2.0, 8.6], [-6.8, 6.6], [-3.0, 6.9], [0.6, 6.7]];
  row.forEach(([x, z], i) => put(work[i], t, x, feet(x, z), z, { kneel: true, hammer: true, armR: 1.75 + 0.85 * Math.sin(t * 6.5 + i * 1.3), armL: 0.6, look: [0.2, 0.6], brow: 0.2 + 0.4 * k }, { sh: false }));
  for (let i = 0; i < 10; i++) { const s = spray[i], a = i / 10; const x = lerp(-8.5, 2.5, a), z = 9.6 + 0.4 * Math.sin(i * 1.7); const wv = Math.max(0, Math.sin(t * 1.9 + a * 4)); s.visible = wv > 0.05; s.position.set(x, feet(x, z) + 0.1 + 0.3 * wv, z); s.scale.set(1.3 + wv, 0.5 + 0.4 * wv, 1); s.material.opacity = 0.7 * wv; }
  shoot(); warm(0.6);
  const l = pop(t, T(5, 'water') - 0.1); if (l > 0) label('the water reaches the lowest workers', W / 2, 330, { size: 40, scale: l, bg: TEALC, fit: true });
}
// ---------------------------------------------------------------------  line 6: the sea puts out the forge
function sForge(t) {
  begin(t); mode('haze', 0, 0); S.SEA.tide = 1.0; S.SEA.amp = 0.85; S.SEA.big = 0.5; const k = seg(t, C.forge, C.hero);
  aim(cam, vlerp(V(FX - 2.6, feet(FX, FZ) + 2.2, FZ + 5.6), V(FX - 2.2, feet(FX, FZ) + 2.1, FZ + 5.0), k), V(FX + 0.4, feet(FX, FZ) + 0.2, FZ)); cam.fov = 44; cam.updateProjectionMatrix();
  seaSet(t, FX, FZ + 4, 70); surf.set(t, 0.9);
  const hit = T(6, 'forge') - 0.35, w = seg(t, hit - 0.5, hit + 0.4), out = ease(seg(t, hit, hit + 0.5));
  forge.set(t, 1 - out, out * (1 - seg(t, hit + 1.4, hit + 2.2)));
  spray.forEach((s, i) => { const a = i / 10; s.visible = w > 0 && w < 1; s.position.set(FX - 2.6 + a * 4.6, feet(FX, FZ) + 0.2 + 1.4 * Math.sin(Math.PI * w) * (0.6 + 0.4 * Math.sin(i * 2.1)), FZ + 1.6 - 1.4 * w); s.scale.set(1.4 + 1.2 * w, 1.0 + 1.4 * Math.sin(Math.PI * w), 1); s.material.opacity = 0.9 * Math.sin(Math.PI * w); });
  put(smith, t, FX + 1.3, feet(FX + 1.3, FZ + 0.9), FZ + 0.9, { armR: out > 0 ? 0.4 : 1.4 + 0.7 * Math.sin(t * 7), armL: out > 0 ? 1.2 : 0.5, hammer: true, look: [-0.6, 0.2], mouth: out > 0.3 ? 'o' : 'flat', brow: 0.4 + 0.5 * out });
  put(work[3], t, FX - 2.4, feet(FX - 2.4, FZ + 1.8), FZ + 1.8, { kneel: true, hammer: true, armR: 1.75 + 0.85 * Math.sin(t * 6.5 + 2), armL: 0.6, look: [0.6, 0.4] }, { sh: false });
  shoot(); warm(0.55 * (1 - 0.4 * out));
  const l = pop(t, hit + 0.45); if (l > 0) label('the forge goes out', W / 2, 330, { size: 48, scale: l, bg: TEALC });
}
// ---------------------------------------------------------------------  lines 7 and 8: HERO IMAGE, the shrinking reef from above, one continuous spiral down to the counting men
const HK = [V(10, 62, 46), V(-22, 44, 30), V(-24, 18, 22), V(-4, 5.5, 20), V(S.CREEK.x - 4.2, 2.6, 13.6)];
const HL = [V(0, 0, 0), V(0, 0, 1), V(2, 0.5, 5), V(S.CREEK.x - 1, 1.0, 7.5), V(S.CREEK.x + 1.2, 1.2, 6.2)];
const hc = new THREE.CatmullRomCurve3(HK, false, 'centripetal'), hl = new THREE.CatmullRomCurve3(HL, false, 'centripetal');
function sHero(t) {
  begin(t); mode('haze', 0, 0); const k = seg(t, C.hero, C.dry); S.SEA.tide = lerp(0.6, 1.05, k); S.SEA.amp = 0.8; S.SEA.big = 0.45;
  const u = ease(k); aim(cam, hc.getPoint(u), hl.getPoint(u), 0.15 * (1 - u)); cam.fov = lerp(40, 46, u); cam.updateProjectionMatrix();
  seaSet(t, 0, 6, 150); boats(t); surf.set(t, 0.9); forge.set(t, 0, 0);
  sloopAt(t, 110 + t * 0.9, -260 - t * 0.6, -0.4);
  const walk = ease(seg(t, C.hero + 0.6, T(7, 'jackets') + 0.2));
  for (let i = 0; i < 26; i++) { const r = rnd(i * 17 + 3); const [sx, sz] = SPOT[i]; const tx = S.CREEK.x - 3.6 + (i % 7) * 1.0 + (r() - 0.5) * 0.4, tz = 3.6 + Math.floor(i / 7) * 0.9 + (r() - 0.5) * 0.3; const x = lerp(sx, tx, walk), z = lerp(sz, tz, walk);
    const counting = seg(t, T(8, 'nobody') - 0.3, C.dry); put(work[i], t, x, feet(x, z), z, { kneel: walk < 0.05, hammer: walk < 0.05, armR: walk < 0.05 ? 1.75 + 0.85 * Math.sin(t * 6.5 + i) : 0.3 + 0.5 * counting * ((i % 3) === 0 ? 1 : 0), walk: walk > 0 && walk < 1 ? t * 10 + i : 0, look: [Math.sin(t * 1.3 + i) * counting, 0.2], mouth: 'flat', brow: 0.3 + 0.6 * counting }, { sh: false }); }
  put(smith, t, S.CREEK.x + 3.4, feet(S.CREEK.x + 3.4, 4.8), 4.8, { look: [-0.4, 0.2], brow: 0.7 }); put(eng, t, S.CREEK.x - 4.6, feet(S.CREEK.x - 4.6, 5.4), 5.4, { look: [0.6, 0.1], brow: 0.8 });
  put(master, t, S.CREEK.x + 2.6, feet(S.CREEK.x + 2.6, 6.4), 6.4, { look: [-0.3, 0.3], brow: 0.6 }); crew.forEach((c, i) => put(c, t, S.CREEK.x - 2.6 + i * 1.6, feet(S.CREEK.x - 2.6 + i * 1.6, 6.6), 6.6, { look: [0, 0.3], brow: 0.5 }, { sh: false }));
  put(trav, t, S.CREEK.x - 5.8, feet(S.CREEK.x - 5.8, 4.4), 4.4, { look: [0.8, 0.2], mouth: 'flat', brow: 0.6 });
  shoot(); warm(0.65);
  const l = pop(t, C.hero + 0.3); if (l > 0 && t < T(7, 'a')) label('about three hours later', W / 2, 330, { size: 46, scale: l, bg: TEALC });
  const bp = project(V(S.CREEK.x + 0.2, S.seaH(S.CREEK.x, 13, t), 13), cam); const l2 = pop(t, T(7, 'boat') - 0.1); if (l2 > 0 && t < T(8, 'nobody')) { ring(bp[0], bp[1], 70 * l2, t, '#FFFFFF'); label('three boats came. two are here.', W / 2, 420, { size: 40, scale: l2, bg: REDC, fit: true }); }
  const l3 = pop(t, T(8, 'nobody')); if (l3 > 0) label('not a word: his account', W / 2, 330, { size: 42, scale: l3, bg: 'rgba(16,22,48,0.86)' });
}
// ---------------------------------------------------------------------  line 9: too dry to speak; the plan sketch
function sDry(t) {
  begin(t); mode('haze', 0, 0); S.SEA.tide = 1.1; S.SEA.amp = 0.8; S.SEA.big = 0.45; const k = seg(t, C.dry, C.pool);
  const ex = S.CREEK.x - 4.6, ez = 5.4, ey = feet(ex, ez);
  aim(cam, vlerp(V(ex + 0.9, ey + 1.2, ez + 4.6), V(ex + 0.7, ey + 1.25, ez + 4.0), ease(k)), V(ex + 0.2, ey + 0.55, ez)); cam.fov = 42; cam.updateProjectionMatrix();
  seaSet(t, ex, ez + 4, 70); boats(t);
  const open = seg(t, T(9, 'opens') - 0.1, T(9, 'opens') + 0.3);
  put(eng, t, ex, ey, ez, { armL: 0.3, armR: lerp(0.3, 1.1, open), look: [0.5, 0.05], mouth: open > 0.5 && t < T(9, 'its') + 0.8 ? (Math.sin(t * 9) > 0 ? 'o' : 'flat') : 'flat', brow: 0.6 + 0.3 * seg(t, T(9, 'too'), T(9, 'dry')) });
  [[ex + 2.0, ez - 1.5], [ex + 3.2, ez - 0.8], [ex - 1.6, ez - 1.8], [ex + 4.1, ez + 0.6]].forEach(([x, z], i) => put(work[i], t, x, feet(x, z), z, { look: [-0.6, 0.1], brow: 0.6, mouth: 'flat' }, { sh: false }));
  shoot(); warm(0.6);
  // the plan, drawn on a paper card beside him: men in a boat, the rest hanging on its sides
  const pk = seg(t, T(9, 'give') - 0.1, T(9, 'plan') + 0.35); if (pk > 0) paperCard(W / 2, 1400, 820, 420, -0.03, 0.74 * eback(Math.min(1, pk * 1.4)), (g) => {
    g.strokeStyle = INK; g.lineWidth = 7; g.lineCap = g.lineJoin = 'round';
    g.beginPath(); g.moveTo(-300, 30); g.quadraticCurveTo(0, 120, 300, 30); g.lineTo(260, -10); g.lineTo(-260, -10); g.closePath(); g.fillStyle = '#C9A66A'; g.fill(); g.stroke();
    g.strokeStyle = '#2A7F88'; g.lineWidth = 5; g.beginPath(); for (let x = -380; x <= 380; x += 40) { g.moveTo(x, 60); g.quadraticCurveTo(x + 10, 52, x + 20, 60); g.quadraticCurveTo(x + 30, 68, x + 40, 60); } g.stroke();
    const d = Math.floor(clamp(pk * 1.3) * 16); for (let i = 0; i < Math.min(8, d); i++) { g.fillStyle = INK; g.beginPath(); g.arc(-210 + i * 60, -40, 18, 0, 7); g.fill(); g.fillRect(-222 + i * 60, -24, 24, 20); }
    for (let i = 8; i < d; i++) { const j = i - 8, s = j < 4 ? -1 : 1, q = j % 4; const x = -150 + q * 100 + (s > 0 ? 0 : 0); g.fillStyle = REDC; g.beginPath(); g.arc(x + (s > 0 ? 30 : -30), 92, 17, 0, 7); g.fill(); g.strokeStyle = REDC; g.lineWidth = 6; g.beginPath(); g.moveTo(x + (s > 0 ? 30 : -30), 76); g.lineTo(x, 40); g.stroke(); }
    g.fillStyle = INK; g.font = '800 40px Inter'; g.textAlign = 'center'; g.fillText('HIS PLAN', 0, -130); g.font = '700 30px Inter'; g.fillText('the rest hang on the sides, in the sea', 0, 160);
  });
  const l = pop(t, T(9, 'dry') - 0.1); if (l > 0) label('too dry to speak: his account', W / 2, 330, { size: 38, scale: l, bg: 'rgba(16,22,48,0.86)', fit: true });
}
// ---------------------------------------------------------------------  line 10: he drinks from a rock pool
function sPool(t) {
  begin(t); mode('haze', 0, 0); S.SEA.tide = 1.1; S.SEA.amp = 0.8; S.SEA.big = 0.45; const k = seg(t, C.pool, C.shout);
  const px = S.CREEK.x - 5.6, pz = 6.2, py = feet(px, pz);
  aim(cam, vlerp(V(px + 3.6, py + 1.7, pz + 4.4), V(px + 3.2, py + 1.6, pz + 4.0), k), V(px + 0.1, py + 0.5, pz + 0.2)); cam.fov = 42; cam.updateProjectionMatrix();
  seaSet(t, px, pz + 3, 60);
  const pool = mesh(new THREE.CircleGeometry(0.5, 24), flat(0xA9C9CC), { r: [-Math.PI / 2, 0, 0], p: [px + 0.6, py + 0.05, pz + 0.5], to: WD, cast: false });
  const kn = ease(seg(t, C.pool, C.pool + 0.5)); put(eng, t, px - 0.2, py, pz, { kneel: kn > 0.5, armL: lerp(0.3, 0.55, kn), armR: lerp(0.3, 0.7, kn), look: [0.6, 1], mouth: kn > 0.5 ? 'flat' : 'o', brow: 0.4, tilt: -0.35 * kn });
  shoot(); WD.remove(pool); pool.geometry.dispose(); warm(0.6);
  const l = pop(t, C.pool + 0.4); if (l > 0) label('a rock pool: his account', W / 2, 330, { size: 42, scale: l, bg: 'rgba(16,22,48,0.86)' });
}
// ---------------------------------------------------------------------  line 11: "A boat, a boat!"
const PBX = -26, PBZ = 30;     // the pilot boat's anchorage in the lee
function sShout(t) {
  begin(t); mode('haze', 0, 0); S.SEA.tide = 1.15; S.SEA.amp = 0.8; S.SEA.big = 0.45; const k = seg(t, C.shout, C.pilot);
  const yx = S.CREEK.x - 2.4, yz = 7.4, yy = feet(yx, yz);
  aim(cam, vlerp(V(yx - 2.2, yy + 1.3, yz - 2.6), V(yx - 2.0, yy + 1.35, yz - 2.2), k), V(yx + 5.0, yy + 0.4, yz + 7.9)); cam.fov = 46; cam.updateProjectionMatrix();
  seaSet(t, yx - 8, yz + 14, 120); boats(t); pb.visible = true; pb.setSail(1); S.floatOn(pb, yx + 13.8 - 3 * ease(k), 36 - 2 * ease(k), t, -0.4, 0.2);
  put(young, t, yx, yy, yz, { armR: 2.4 + 0.15 * Math.sin(t * 9), armL: 0.4, look: [0.8, -0.1], mouth: t > LT(11) && t < TM.lines[10].t1 + 0.1 ? 'o' : 'flat', brow: 0.9, blink: 0 });
  [[yx - 1.6, yz + 1.4], [yx - 2.8, yz + 0.6]].forEach(([x, z], i) => put(work[i], t, x, feet(x, z), z, { look: [-0.7, 0], mouth: 'o', brow: 0.8 }, { sh: false }));
  shoot(); warm(0.6);
  const sp = project(V(pb.position.x, pb.position.y + 3, pb.position.z), cam); const l = pop(t, C.shout + 0.5); if (l > 0) ring(sp[0], sp[1], 90 * l, t, GOLD);
  label('his words, as the engineer printed them', W / 2, 1345, { size: 34, weight: 700, bg: 'rgba(16,22,48,0.7)', fit: true });
}
// ---------------------------------------------------------------------  lines 12 and 13: REVERSAL, the pilot at anchor, fishing, with the mail beside him
function sPilot(t) {
  begin(t); mode('haze', PBX, PBZ); S.SEA.tide = 1.65; S.SEA.amp = 0.75; S.SEA.big = 0.4; const k = seg(t, C.pilot, C.off);
  pb.visible = true; pb.setSail(0.35); S.floatOn(pb, PBX, PBZ, t, -0.4, 0.2); pb.updateMatrixWorld();
  const seat = new THREE.Vector3(-1.2, 0.72, -0.2).applyMatrix4(pb.matrixWorld), bow = new THREE.Vector3(2.8, 0.72, 0.1).applyMatrix4(pb.matrixWorld);
  aim(cam, vlerp(V(PBX - 5.0, 3.0, PBZ + 6.8), V(PBX - 4.4, 3.0, PBZ + 6.0), ease(k)), V(PBX - 0.9, 3.1, PBZ)); cam.fov = 46; cam.updateProjectionMatrix();
  seaSet(t, PBX, PBZ, 80);
  const lift = seg(t, T(13, 'he') - 0.2, T(13, 'fish') + 0.4);
  put(pilot, t, seat.x, seat.y, seat.z, { armR: 1.0 + 0.4 * Math.sin(Math.PI * lift), armL: 0.5, look: [0.4, 0.3], mouth: 'smile', brow: -0.1 });
  put(trav, t, bow.x, bow.y, bow.z, { armL: 0.3, armR: 0.3, look: [-0.7, 0.2], mouth: 'o', brow: 0.4 });
  const hand = new THREE.Vector3(seat.x + 0.55, seat.y + 1.15, seat.z + 0.3), tip = V(seat.x + 2.6, seat.y + 2.2 + 0.4 * Math.sin(Math.PI * lift), seat.z + 1.8);
  rod.visible = line.visible = true; rod.position.copy(hand.clone().lerp(tip, 0.5)); rod.lookAt(tip); rod.rotateX(Math.PI / 2); S.setRope(line, tip, V(tip.x + 0.4, S.seaH(tip.x + 0.4, tip.z + 1.5, t), tip.z + 1.5), -0.1);
  shoot(); warm(0.6);
  const lp = project(pb.letters.getWorldPosition(new THREE.Vector3()), cam);
  const l = pop(t, C.pilot + 0.35); if (l > 0) label('the Bell Rock pilot, from Arbroath', W / 2, 330, { size: 40, scale: l, bg: TEALC, fit: true });
  const l2 = pop(t, T(12, 'mail') - 0.2); if (l2 > 0) { ring(lp[0], lp[1], 70 * l2, t, GOLD); label('he came with the letters', W / 2, 420, { size: 40, scale: l2, bg: 'rgba(16,22,48,0.86)' }); }
  const l3 = pop(t, LT(13) + 0.2); if (l3 > 0) label('he did not think they needed his boat: the engineer\'s account', W / 2, 1345, { size: 32, weight: 700, scale: l3, bg: 'rgba(16,22,48,0.8)', fit: true });
}
// ---------------------------------------------------------------------  line 14: every man got off
function sOff(t) {
  begin(t); mode('haze', 0, 0); const k = seg(t, C.off, C.rope); S.SEA.tide = lerp(1.7, 2.3, k); S.SEA.amp = 0.85; S.SEA.big = 0.5;
  aim(cam, vlerp(V(-2, 7, 38), V(-1, 6.5, 35), k), V(-4, 0.3, 16)); cam.fov = 44; cam.updateProjectionMatrix();
  seaSet(t, -6, 20, 120); surf.set(t, 1);
  const go = ease(k); const [ax, az] = BOATZ[0], [bx, bz] = BOATZ[1];
  S.floatOn(boatA, lerp(ax, ax - 3, go), lerp(az, az + 10, go), t, Math.PI / 2 + 0.3, 0.15); S.floatOn(boatB, lerp(bx, bx + 2, go), lerp(bz, bz + 9, go), t, Math.PI / 2 - 0.2, 0.15);
  S.setRope(creekRope, V(S.CREEK.x + 0.1, RY(S.CREEK.x + 0.1, 6.2) + 0.25, 6.2), V(S.CREEK.x + 0.2, S.seaH(S.CREEK.x, 14, t) - 0.05, 14), 0.25);
  pb.visible = true; pb.setSail(0.35); S.floatOn(pb, -9, 21, t, 0.2, 0.2); pb.updateMatrixWorld(); boatA.updateMatrixWorld(); boatB.updateMatrixWorld();
  const seatIn = (b, i, n) => new THREE.Vector3(-0.38 * b.L + (i % 4) * 0.25 * b.L * (b === pb ? 0.9 : 1), b === pb ? 0.72 : 0.6, (Math.floor(i / 4) % 2 ? 0.2 : -0.2) * b.W).applyMatrix4(b.matrixWorld);
  for (let i = 0; i < 8; i++) { const p = seatIn(boatA, i); put(work[i], t, p.x, p.y, p.z, { look: [0, 0.2], brow: 0.3, mouth: 'flat' }, { sh: false }); }
  for (let i = 0; i < 8; i++) { const p = seatIn(boatB, i); put(work[8 + i], t, p.x, p.y, p.z, { look: [0, 0.2], brow: 0.3, mouth: 'smile' }, { sh: false }); }
  for (let i = 0; i < 8; i++) { const p = seatIn(pb, i); put(work[16 + (i % 10)], t, p.x, p.y, p.z, { look: [0.3, 0.2], mouth: 'smile' }, { sh: false }); }
  { const p = seatIn(pb, 7); put(pilot, t, p.x + 0.6, p.y, p.z, { look: [-0.3, 0.1], mouth: 'smile' }, { sh: false }); }
  shoot(); warm(0.6);
  const l = pop(t, C.off + 0.3); if (l > 0) label('16 by the pilot boat, 16 in the two boats', W / 2, 330, { size: 38, scale: l, bg: TEALC, fit: true });
  const l2 = pop(t, C.off + 0.8); if (l2 > 0) label('off the rock by about 9 a.m.', W / 2, 420, { size: 38, scale: l2, bg: 'rgba(16,22,48,0.86)' });
}
// ---------------------------------------------------------------------  line 15: MECHANISM, the mooring rope chafes through on the cross-head
const BX = 120, BZ = -60;
function sRope(t) {
  begin(t); mode('grey', BX, BZ); reef.visible = false; forge.visible = false; boatA.visible = boatB.visible = creekRope.visible = false; S.SEA.tide = 0; S.SEA.amp = 1.0; S.SEA.big = 0.55;
  const k = seg(t, C.rope, C.rule), part = T(15, 'through') - 0.1, gone = ease(seg(t, part, part + 1.6));
  buoy.visible = moor.visible = true; S.floatOn(buoy, BX, BZ, t, 0, 0.1); buoy.updateMatrixWorld();
  const xh = new THREE.Vector3(0.45, 1.7, 0).applyMatrix4(buoy.matrixWorld);
  sloopAt(t, BX - 26 - 30 * gone, BZ + 2 + 6 * gone, 0.05 + 0.4 * gone); sl.updateMatrixWorld(); const bow = new THREE.Vector3(7.4, 1.6, 0).applyMatrix4(sl.matrixWorld);
  slBoat.visible = praam.visible = gone > 0.05;
  const rub = 0.12 * Math.sin(t * 5.5);
  if (t < part) { S.setRope(moor, xh.clone().add(V(rub, 0, 0)), bow, 1.6); }
  else { moor2.visible = true; S.setRope(moor, xh, xh.clone().add(V(-1.2, -0.9 - 0.6 * gone, 0.2)), 0.3); S.setRope(moor2, bow.clone().add(V(4 - 2 * gone, -1.5 - gone, 0)), bow, 0.5); }
  const fr = seg(t, C.rope + 0.3, part); fray.forEach((f, i) => { f.visible = fr > 0.1 && t < part + 0.6; const a = i / 10 * 6.283; f.position.copy(xh).add(V(-0.35 - 0.1 * fr, 0.05 * Math.sin(a), 0.08 * Math.cos(a))); f.rotation.set(0, a, 0.6 * fr * Math.sin(i * 2.3)); f.scale.set(0.6 + 0.8 * fr, 1, 1); });
  aim(cam, vlerp(V(BX - 3.4, 3.2, BZ + 4.4), V(BX - 3.0, 3.4, BZ + 5.6), ease(k)), vlerp(V(BX - 0.3, 1.7, BZ), V(BX - 3.5, 1.4, BZ + 0.5), 0.55 * gone)); cam.fov = 42; cam.updateProjectionMatrix();
  seaSet(t, BX - 10, BZ, 100);
  shoot();
  const xp = project(xh, cam); const l = pop(t, C.rope + 0.4); if (l > 0) { ring(xp[0], xp[1], 80 * l, t, GOLD); label('the mooring rope rubs on the buoy\'s cross-head', W / 2, 330, { size: 36, scale: l, bg: TEALC, fit: true }); }
  const l2 = pop(t, part); if (l2 > 0) label('chafed through: the master\'s account, 4 Sep 1807', W / 2, 420, { size: 34, scale: l2, bg: REDC, fit: true });
}
// ---------------------------------------------------------------------  line 16: the new order; then the finished tower, briefly
function sRule(t) {
  begin(t); mode('haze', 0, 0); S.SEA.tide = 0.3; S.SEA.amp = 0.75; S.SEA.big = 0.35; const k = seg(t, C.rule, C.tower);
  aim(cam, vlerp(V(S.CREEK.x + 6, 3.4, 20), V(S.CREEK.x + 5, 3.0, 18.5), k), V(S.CREEK.x, 0.8, 9.5)); cam.fov = 42; cam.updateProjectionMatrix();
  seaSet(t, S.CREEK.x, 12, 80); boats(t); creekRope.visible = false;
  boatA.updateMatrixWorld(); const step = ease(seg(t, C.rule + 0.2, C.tower - 0.2));
  for (let i = 0; i < 8; i++) { const p = new THREE.Vector3(-0.38 * boatA.L + (i % 4) * 0.25 * boatA.L, 0.6, (i < 4 ? -0.2 : 0.2) * boatA.W).applyMatrix4(boatA.matrixWorld); const on = i < Math.floor(step * 8.99); const sx = S.CREEK.x - 3.4 + i * 0.5, sz = 5.4; put(work[i], t, on ? p.x : sx, on ? p.y : feet(sx, sz), on ? p.z : sz, { look: [0.2, 0.2], brow: 0.2, walk: on ? 0 : t * 8 + i }, { sh: false }); }
  put(master, t, S.CREEK.x + 2.4, feet(S.CREEK.x + 2.4, 7.2), 7.2, { armR: 1.6, armL: 0.3, look: [-0.6, 0.2], mouth: 'flat', brow: -0.2 });
  shoot(); warm(0.6);
  const s = seg(t, T(16, 'no') - 0.15, T(16, 'no') + 0.15); if (s > 0) paperCard(W / 2, 470, 900, 300, -0.04, lerp(1.6, 1, eout(s)), (g) => {
    g.strokeStyle = REDC; g.lineWidth = 10; g.strokeRect(-410, -110, 820, 220); g.fillStyle = REDC; g.font = '900 52px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('NO BOAT LEAVES WITHOUT', 0, -46); g.fillText('THE MEN IT BROUGHT', 0, 16); g.font = '800 30px Inter'; g.fillStyle = INK; g.fillText('ORDER, 4 SEP 1807', 0, 78);
  }, Math.min(1, s * 3));
}
function sTower(t) {
  begin(t); mode('dusk', 0, 0); reef.visible = true; forge.visible = false; boatA.visible = boatB.visible = creekRope.visible = false; S.SEA.tide = 1.8; S.SEA.amp = 1.0; S.SEA.big = 0.6;
  const k = seg(t, C.tower, C.end); tw.visible = true; tw.position.set(1.5, 0.6, -0.5); tw.scale.setScalar(0.62);
  aim(cam, vlerp(V(-18, 4, 44), V(-15, 5.5, 40), ease(k)), V(1.5, 12, -0.5)); cam.fov = 44; cam.updateProjectionMatrix();
  seaSet(t, 0, 10, 160); surf.set(t, 1);
  const ang = t * 1.6; tw.light.material.opacity = 0.7 + 0.3 * Math.max(0, Math.cos(ang)); tw.halo.material.opacity = 0.25 + 0.25 * Math.max(0, Math.cos(ang));
  shoot();
  const l = pop(t, C.tower + 0.1); if (l > 0) { label('the lighthouse they were building', W / 2, 330, { size: 40, scale: l, bg: TEALC, fit: true }); label('lit 1811 · still working', W / 2, 420, { size: 40, scale: l, bg: 'rgba(16,22,48,0.86)' }); }
}
// ---------------------------------------------------------------------  line 17: the pilot fishing at anchor; the empty reef going under at the frame-0 angle (the loop)
function sEnd(t) {
  begin(t); mode('haze', 0, 0); const k = ease(seg(t, C.end, TM.dur)); S.SEA.tide = lerp(0.9, 1.6, k); S.SEA.amp = 0.75; S.SEA.big = 0.35; forge.visible = false;
  cam.fov = 44; cam.updateProjectionMatrix(); const pan = ease(seg(t, C.end + 0.6, LAST + 0.5)); aim(cam, vlerp(V(-21, 2.8, 15), OP.cam, pan), vlerp(V(-16.5, 2.3, 5), OP.look, pan), 0.008 * Math.sin(t * 0.9));
  seaSet(t, -3, 8, 90); surf.set(t, 0.9); boatA.visible = boatB.visible = creekRope.visible = false;
  pb.visible = true; pb.setSail(0.3); S.floatOn(pb, -17, 6, t, 0.9, 0.2); pb.updateMatrixWorld();
  const seat = new THREE.Vector3(-1.2, 0.72, -0.2).applyMatrix4(pb.matrixWorld), bow = new THREE.Vector3(2.4, 0.72, 0.1).applyMatrix4(pb.matrixWorld);
  put(pilot, t, seat.x, seat.y, seat.z, { armR: 1.1, armL: 0.5, look: [0.5, 0.2], mouth: 'smile' }, { sh: false }); put(trav, t, bow.x, bow.y, bow.z, { armR: 0.4, look: [0.6, 0.1], mouth: 'smile' }, { sh: false });
  const hand = V(seat.x + 0.55, seat.y + 1.15, seat.z + 0.3), tip = V(seat.x + 1.6, seat.y + 2.6, seat.z + 2.2); rod.visible = line.visible = true; rod.position.copy(hand.clone().lerp(tip, 0.5)); rod.lookAt(tip); rod.rotateX(Math.PI / 2); S.setRope(line, tip, V(tip.x + 0.3, S.seaH(tip.x, tip.z + 1, t), tip.z + 1.0), -0.1);
  const wv = Math.max(0, Math.sin(t * 1.6 - 0.4)); spray.forEach((s, i) => { s.visible = wv > 0.05; const a = i / 10; s.position.set(-6.8 + a * 3.2, feet(-5.2, 10) + 0.2 + 0.35 * wv * Math.sin(a * 3.1), 10.4 + 0.3 * Math.sin(i)); s.scale.set(1.0 + 0.8 * wv, 0.5 + 0.5 * wv, 1); s.material.opacity = 0.75 * wv; });
  shoot(); warm(0.7);
  postcard(t, T(17, 'had') - 0.2, 'BELL ROCK', 'Lifeboat: the morning post');
  const pl = pop(t, C.end + 0.2); if (pl > 0 && t < T(17, 'had') - 0.1) label('the boatman, fishing', W / 2, 330, { size: 44, scale: pl, bg: TEALC });
}

// ---------- end card: a postcard flips in over the upper part of the frame. "Greetings from <place>" plus one odd line, then the subscribe line once the last word has ended.
const PC = document.createElement('canvas'); PC.width = 880; PC.height = 580; const pg = PC.getContext('2d'); let pcKey = '';
function drawCard(place, line2) {
  const g = pg, cw = 820, ch = 520; g.clearRect(0, 0, 880, 580); g.save(); g.translate(440, 290);
  g.fillStyle = '#FFF1D6'; g.fillRect(-cw / 2, -ch / 2, cw, ch);
  g.globalCompositeOperation = 'destination-out';
  for (let i = -cw / 2 + 16; i <= cw / 2; i += 32) { g.beginPath(); g.arc(i, -ch / 2, 11, 0, 7); g.fill(); g.beginPath(); g.arc(i, ch / 2, 11, 0, 7); g.fill(); }
  for (let j = -ch / 2 + 16; j <= ch / 2; j += 32) { g.beginPath(); g.arc(-cw / 2, j, 11, 0, 7); g.fill(); g.beginPath(); g.arc(cw / 2, j, 11, 0, 7); g.fill(); }
  g.globalCompositeOperation = 'source-over';
  g.strokeStyle = '#DCC8A5'; g.lineWidth = 5; g.strokeRect(-cw / 2 + 26, -ch / 2 + 26, cw - 52, ch - 52);
  // stamp: a black reef in a teal sea with a bundle of letters
  g.save(); g.translate(cw / 2 - 118, -ch / 2 + 122); g.rotate(0.07); g.fillStyle = '#FFC83D'; g.fillRect(-66, -80, 132, 160);
  g.strokeStyle = '#1b1b2f'; g.lineWidth = 4; g.strokeRect(-54, -68, 108, 136); g.fillStyle = '#2A7F88'; g.fillRect(-52, -66, 104, 132); g.fillStyle = '#F2D3A0'; g.fillRect(-52, -66, 104, 52);
  g.fillStyle = '#23262A'; g.beginPath(); g.ellipse(0, 20, 40, 12, 0, 0, 7); g.fill(); g.strokeStyle = '#FFF1D6'; g.lineWidth = 3; g.beginPath(); g.moveTo(-48, 26); g.quadraticCurveTo(-36, 20, -24, 26); g.moveTo(24, 26); g.quadraticCurveTo(36, 20, 48, 26); g.stroke();
  g.fillStyle = '#EFE3C6'; g.fillRect(-20, -46, 40, 28); g.strokeStyle = '#8A6A48'; g.lineWidth = 3; g.strokeRect(-20, -46, 40, 28); g.beginPath(); g.moveTo(0, -46); g.lineTo(0, -18); g.moveTo(-20, -32); g.lineTo(20, -32); g.stroke(); g.restore();
  g.save(); g.translate(cw / 2 - 240, -ch / 2 + 200); g.rotate(-0.18); g.strokeStyle = 'rgba(40,60,120,0.6)'; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, 58, 0, 7); g.stroke(); g.beginPath(); g.arc(0, 0, 44, 0, 7); g.stroke();
  g.fillStyle = 'rgba(40,60,120,0.78)'; g.font = '900 18px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('BELL ROCK', 0, -11); g.font = '900 28px Inter'; g.fillText('1807', 0, 15); g.restore();
  g.textAlign = 'left'; g.textBaseline = 'alphabetic'; const x0 = -cw / 2 + 62, maxw = cw - 62 - 300;
  g.fillStyle = '#E8413A'; g.font = 'italic 700 58px "Crimson Text", Georgia, serif'; g.fillText('Greetings from', x0 + 2, -ch / 2 + 118);
  let fs = 104; g.font = `900 ${fs}px Inter`; while (g.measureText(place).width > maxw && fs > 52) { fs -= 2; g.font = `900 ${fs}px Inter`; }
  g.fillStyle = '#1b1b2f'; g.fillText(place, x0, -ch / 2 + 140 + fs * 0.86);
  let f2 = 60; g.font = `800 ${f2}px Inter`; while (g.measureText(line2).width > cw - 124 && f2 > 38) { f2 -= 2; g.font = `800 ${f2}px Inter`; }
  g.fillText(line2, x0 + 2, -ch / 2 + 330);
  g.fillStyle = '#2A7F88'; g.font = '800 34px Inter'; g.fillText('Scotland, 1807', x0 + 2, -ch / 2 + 386);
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
  const era = t < C.tide ? 'Bell Rock, Scotland · 2 Sep 1807' : t < C.rope ? 'Bell Rock · 2 Sep 1807' : t < C.tower ? 'Bell Rock · 4 Sep 1807' : t < C.end ? 'Bell Rock · today' : 'Bell Rock · 2 Sep 1807';
  const a = 1 - seg(t, T(17, 'hero') - 0.3, T(17, 'hero') - 0.1); if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; ctx.font = '800 38px Inter'; const w = ctx.measureText(era).width + 122;
  ctx.fillStyle = 'rgba(16,22,48,0.82)'; ctx.beginPath(); ctx.roundRect(48, 128, w, 76, 38); ctx.fill(); ctx.fillStyle = '#E8413A'; ctx.beginPath(); ctx.arc(92, 160, 17, 0, 7); ctx.fill(); ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(92, 177); ctx.lineTo(92, 192); ctx.stroke();
  ctx.fillStyle = '#FFFFFF'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillText(era, 126, 168); ctx.restore();
}
const CUTS = [C.tide, C.seats, C.eng, C.fear, C.work, C.forge, C.hero, C.dry, C.pool, C.shout, C.pilot, C.off, C.rope, C.rule, C.tower, C.end];
export function frame(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  if (t < C.tide) sOpen(t);
  else if (t < C.seats) sTide(t);
  else if (t < C.eng) sSeats(t);
  else if (t < C.fear) sEng(t);
  else if (t < C.work) sFear(t);
  else if (t < C.forge) sWork(t);
  else if (t < C.hero) sForge(t);
  else if (t < C.dry) sHero(t);
  else if (t < C.pool) sDry(t);
  else if (t < C.shout) sPool(t);
  else if (t < C.pilot) sShout(t);
  else if (t < C.off) sPilot(t);
  else if (t < C.rope) sOff(t);
  else if (t < C.rule) sRope(t);
  else if (t < C.tower) sRule(t);
  else if (t < C.end) sTower(t);
  else sEnd(t);
  chip(t);
  let fl = 0; for (const c of CUTS) if (t >= c && t < c + 0.1) fl = Math.max(fl, (1 - (t - c) / 0.1) * 0.25);
  finish(t, { flash: fl });
}
window.frame = frame; window.DUR = TM.dur; window.ready = true;
