// Odd Postcards: the false epidemic, near Rozwadow, occupied Poland, 1941 to 1944 (OP-E2).
// Timeline and shots. window.frame(t) paints one frame onto #out.
import { THREE, W, H, ctx, R, clamp, lerp, seg, ease, eout, ein, eback, V, vlerp, rnd, toon, mesh, box, cyl, sph, lights, skyDome, Toon, project, label, dashed, setCaptions, finish, paint, camera, aim } from './core.js';
import * as S from './sets.js';

const TM = await (await fetch('./timing.json')).json();
setCaptions(await (await fetch('./captions.json')).json());
const T = (l, w) => { const v = TM.w[`${l}:${w}`]; if (v === undefined) throw new Error(`no word ${l}:${w}`); return v; };
const LAST = TM.lines[TM.lines.length - 1].t1;
const LT = (i) => TM.lines[i - 1].t0, LE = (i) => TM.lines[i - 1].t1;
const cam = camera(40); cam.near = 0.05; cam.far = 1500; cam.updateProjectionMatrix();
const blink = (t, ph = 0) => (((t * 0.9 + Math.abs(ph) * 0.37 + 0.6) % 2.7) > 2.57 ? 1 : 0);
const pop = (t, t0, d = 0.22) => (t < t0 ? 0 : eback(seg(t, t0, t0 + d)));
const INK = '#101630', GOLD = '#FFD23F', PAPER = '#FFF1D6', TEALC = '#2A7F88', REDC = '#C8372F', NAVY = 'rgba(16,22,48,0.86)';
const C = { two: LT(2) - 0.12, inject: LT(3) - 0.12, six: LT(4) - 0.12, home: LT(5) - 0.12, secret: LT(6) - 0.12, vill: LT(7) - 0.12, lab: T(7, 'german') - 0.15, hero: LT(8) - 0.12, arrive: LT(10) - 0.12, inspect: LT(11) - 0.12, pos: LT(12) - 0.12, mech: LT(13) - 0.12, end: LT(14) - 0.12 };

// ---------- scenes
const ROOM = new THREE.Scene(); ROOM.background = new THREE.Color(0x20202c);
const RL = lights(ROOM, { span: 9, pos: [4, 9, 9], sunI: 1.9, hemi: 1.55, sky: 0xFFF6E4, ground: 0x9A8A70 });
const SG = S.surgery(ROOM);
const hs = S.syringe(0.9); ROOM.add(hs); const ht = S.tube(1.6); ROOM.add(ht);

const COT = new THREE.Scene(); COT.fog = new THREE.Fog(0xCFE0EA, 60, 300);
const domeA = skyDome(COT, [[0, '#6FA6CF'], [0.44, '#CDE4EE'], [0.5, '#F2E6CC'], [0.52, '#B8B27A'], [1, '#9AA070']], 500);
const domeW = skyDome(COT, [[0, '#9FB4C8'], [0.44, '#DCE6EE'], [0.5, '#F4F1EA'], [0.52, '#E6EEF6'], [1, '#D4E0EC']], 500);
const CL = lights(COT, { span: 24, pos: [9, 16, 14], sunI: 2.0, hemi: 1.35, sky: 0xE6F0F8, ground: 0x7A7A62 });
const CT = S.cottage(COT); const car = S.car(); COT.add(car);
const hs2 = S.syringe(0.85, 0xC8372F); hs2.rotation.y = Math.PI; COT.add(hs2);
function kerchief(p) { const q = project(p, cam), d = cam.position.distanceTo(p), u = 2637 / d * 0.3; ctx.save(); ctx.translate(q[0], q[1]); ctx.rotate(-0.08); ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = '#1b1b2f'; ctx.lineWidth = u * 0.06; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(-u * 0.62, -u * 0.3); ctx.lineTo(u * 0.6, -u * 0.36); ctx.lineTo(u * 0.66, u * 0.3); ctx.lineTo(u * 0.1, u * 0.52); ctx.lineTo(-u * 0.56, u * 0.34); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-u * 0.2, -u * 0.3); ctx.lineTo(-u * 0.05, u * 0.42); ctx.moveTo(u * 0.25, -u * 0.32); ctx.lineTo(u * 0.3, u * 0.4); ctx.lineWidth = u * 0.035; ctx.globalAlpha = 0.5; ctx.stroke(); ctx.restore(); }

const VAL = new THREE.Scene(); VAL.fog = new THREE.Fog(0xB7C4DE, 260, 900);
const domeV = skyDome(VAL, [[0, '#2B3A6B'], [0.3, '#6F7FB0'], [0.47, '#F2B98C'], [0.5, '#F8D8B0'], [0.52, '#C9D6E8'], [1, '#B7C4DE']], 1000);
const VL = lights(VAL, { span: 200, pos: [-120, 160, 80], sunI: 1.0, hemi: 1.7, sky: 0xAFC2F0, ground: 0x6A7A9A });
VL.sun.shadow.camera.far = 600; VL.sun.shadow.camera.updateProjectionMatrix();
const VA = S.valley(VAL);

const MAC = new THREE.Scene(); skyDome(MAC, [[0, '#0C3340'], [0.5, '#1F7480'], [1, '#0C3340']], 300);
lights(MAC, { span: 30, pos: [8, 14, 16], sunI: 2.0, hemi: 1.5, sky: 0xE8FFFA, ground: 0x2A6A70 });
const MA = S.macro(MAC);

// ---------- cast
function mk(scene, o = {}) {
  const c = new Toon(o); scene.add(c.mesh); c.mesh.visible = false;
  c.sh = mesh(new THREE.CircleGeometry(0.44 * (o.h ?? 2) / 2, 20), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.2, depthWrite: false }), { cast: false, recv: false, r: [-Math.PI / 2, 0, 0], to: scene }); c.sh.visible = false; return c;
}
function put(c, t, x, y, z, st = {}, o = {}) {
  c.mesh.visible = true; c.mesh.position.set(x, y, z); if (o.flat) c.mesh.rotation.y = 0; else c.face(cam);
  c.draw(t, Object.assign({ armL: 0.25, armR: 0.25, armLen: 1, look: [0, 0], mouth: 'flat', brow: 0, tilt: 0, walk: 0, cutY: 640, stepL: 0, stepR: 0, blink: blink(t, x + z), kneel: false, hammer: false, bag: false }, st));
  c.mesh.material.color.setScalar(Math.pow(o.tint ?? 1, 2.2)); c.sh.visible = y < 0.3 && o.sh !== false; c.sh.position.set(x, y + 0.02, z - 0.03);
}
const MAN = { kind: 'man', coat: '#7A6040', coatD: '#5A4428', cap: '#5A4A36', hair: '#3B2A20', face: '#FFE2C6', legs: '#4A4638', boots: '#2A2420', scarf: '#B84A3A', h: 2.0 };
const DOC = (i) => ({ kind: 'man', coat: '#F7F4EC', coatD: '#D9D4C6', hair: ['#3B2A20', '#8A6A48'][i], face: '#FFE4CC', legs: '#3A4660', boots: '#1b1b2f', stache: i === 0, h: 2.05 });
const GER = (i) => ({ kind: 'police', coat: '#6E7868', coatD: '#566050', belt: '#2E2A24', cap: '#5E6858', band: '#3A4238', hair: ['#5A4632', '#8A6A48', '#2A2420'][i % 3], face: '#FFE0C4', legs: '#4A5246', boots: '#1b1b2f', stache: i % 3 === 2, h: 2.0 });
const VILL = (i) => [{ kind: 'woman', coat: '#8E4A5A', coatD: '#5E2E3A', apron: '#C9B48A', hair: '#6B4226', legs: '#5A5560', boots: '#2A2A30', h: 1.85 }, { kind: 'man', coat: '#5A6A52', coatD: '#3A4636', cap: '#4A4438', hair: '#8A6A48', legs: '#3A3A44', boots: '#1b1b2f', stache: true, h: 1.95 }, { kind: 'woman', coat: '#3F6A8A', coatD: '#2A4A62', apron: '#E9DCC0', hair: '#C9C2B0', legs: '#5A5560', boots: '#2A2A30', h: 1.8 }][i];
const man = mk(ROOM, MAN), doc = mk(ROOM, DOC(0)), doc2 = mk(ROOM, DOC(1)), trav = mk(ROOM, { h: 1.95 }), vill = [0, 1, 2].map(i => mk(ROOM, VILL(i)));
const tech = mk(ROOM, { kind: 'man', coat: '#F4F4F0', coatD: '#CFCFC8', cap: '#5E6858', hair: '#8A6A48', face: '#FFE0C4', legs: '#4A5246', boots: '#1b1b2f', h: 2.0 }), inspR = mk(ROOM, GER(0));
const manC = mk(COT, MAN), gend = mk(COT, GER(1)), insp = [0, 1, 2].map(i => mk(COT, GER(i))), docC = mk(COT, DOC(0)), patient = mk(COT, VILL(2)), travC = mk(COT, { h: 1.95 });
const RCAST = [man, doc, doc2, trav, ...vill, tech, inspR], CCAST = [manC, gend, ...insp, docC, patient, travC];
const hide = (cs) => cs.forEach(c => { c.mesh.visible = false; c.sh.visible = false; });
const camR = (r, tg, az = 0, pitch = 0.1) => V(tg.x + r * Math.sin(az) * Math.cos(pitch), tg.y + r * Math.sin(pitch), tg.z + r * Math.cos(az) * Math.cos(pitch));

function roomBegin(t) {
  hide(RCAST); SG.night(0); SG.tint('#F3E6C8', '#2A7F88'); RL.sun.intensity = 1.9; RL.hemi.intensity = 1.55; SG.tro.position.set(0, 0, 0.8); SG.syr.visible = true; SG.rk.userData.tubes.forEach(tb => tb.userData.cloudy(0));
  SG.bag.visible = true; SG.bag.position.set(-0.78, 0, 1.6); SG.bag.rotation.y = 0.25; hs.visible = false; ht.visible = false; hs.userData.press(0); hs.rotation.set(0, 0, 0); cam.fov = 40; cam.updateProjectionMatrix();
}
function cotBegin(t, snow) { hide(CCAST); CT.fence.visible = true; CT.season(snow); domeA.visible = !snow; domeW.visible = snow; CT.notice.visible = false; car.visible = false; hs2.visible = false; COT.fog.color.set(snow ? 0xDCE6EE : 0xCFE0EA); CL.sun.intensity = snow ? 1.6 : 2.0; CT.puff(t); cam.fov = 40; cam.updateProjectionMatrix(); }
const shootRoom = () => paint(ROOM, cam);
const shootCot = () => { domeA.position.set(cam.position.x, 0, cam.position.z); domeW.position.copy(domeA.position); paint(COT, cam); };
function ring(x, y, r, t, col = '#FFFFFF') { ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 8; ctx.setLineDash([16, 11]); ctx.lineDashOffset = -t * 40; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke(); ctx.restore(); }
function pin(text, p, t0, t, o = {}) { const k = pop(t, t0); if (k <= 0) return; const q = project(p, cam); label(text, clamp(q[0] + (o.dx ?? 0), 60, W - 60), Math.max(250, q[1] + (o.dy ?? 0)), Object.assign({ size: 40, scale: k, bg: NAVY, fit: true }, o)); }
function top(text, y, t0, t, o = {}) { const k = pop(t, t0); if (k > 0) label(text, W / 2, y, Object.assign({ size: 44, scale: k, bg: NAVY, fit: true }, o)); }
function nightGrade(px, py, r = 1150) { ctx.save(); ctx.globalCompositeOperation = 'multiply'; const g = ctx.createRadialGradient(px, py, 120, px, py, r); g.addColorStop(0, '#FFF6E2'); g.addColorStop(0.5, '#DCCFDC'); g.addColorStop(1, '#7E88C2'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore(); }
function snowFall(t, a = 1) { ctx.save(); ctx.fillStyle = '#FFFFFF'; for (let i = 0; i < 70; i++) { const r = rnd(i * 91 + 7), x = (r() * W + 40 * Math.sin(t * (0.5 + r()) + i) + W) % W, sp = 120 + r() * 160, y = (r() * H + t * sp) % H, s = 2.5 + r() * 4; ctx.globalAlpha = a * (0.45 + 0.4 * r()); ctx.beginPath(); ctx.arc(x, y, s, 0, 7); ctx.fill(); } ctx.restore(); }
function heat(p, t) { const q = project(p, cam); ctx.save(); ctx.strokeStyle = '#E8413A'; ctx.lineWidth = 7; ctx.lineCap = 'round'; for (let i = -1; i <= 1; i++) { ctx.beginPath(); for (let j = 0; j <= 8; j++) { const y = q[1] - j * 7, x = q[0] + i * 26 + 7 * Math.sin(j * 1.1 + t * 7 + i); j ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); } ctx.restore(); }
function stamp(text, x, y, k, o = {}) { if (k > 0) label(text, x, y, Object.assign({ size: 66, weight: 900, rot: -0.1, bg: 'rgba(255,241,214,0.96)', color: REDC, border: REDC, scale: k, fit: true }, o)); }
const windowTrav = (t, up = 1) => put(trav, t, 0.5, lerp(-0.5, 0.72, up), -3.0, { look: [-0.2, -0.4], mouth: 'o', brow: 0.6 }, { sh: false });

const rc = (t, r, az, tx, ty, pitch = 0.09) => { const tg = V(tx, ty, 0.8); aim(cam, camR(r, tg, az, pitch), tg, 0.004 * Math.sin(t * 1.3)); };
const NEEDLE = V(0, 1.63, 0.92);

// ---------------------------------------------------------------------  line 1, FRAME 0 (the Hotel opening, no strip): a lit surgery, two large figures,
// the needle upright on the trolley between them. The labourer pleads, the doctor recoils; in motion from 0.0.
function sOpen(t) {
  roomBegin(t); const k = seg(t, 0, C.two), hit = seg(t, T(1, 'mutilate') - 0.1, T(1, 'mutilate') + 0.15);
  rc(t, lerp(5.9, 5.45, eout(k)) - 0.25 * eout(hit), 0, 0.02, 0.76, 0.1);
  const step = eout(seg(t, 0, 0.55)), rec = eout(seg(t, 0.2, 0.75));
  put(man, t, lerp(-0.84, -0.64, step), 0, 0.8, { armR: 1.85 + 0.16 * Math.sin(t * 10) + 0.3 * hit, armL: -2.25 + 0.1 * Math.sin(t * 10 + 1), armLen: 0.95, look: [0.9, 0.1], mouth: Math.sin(t * 7) > 0 ? 'o' : 'worry', brow: 0.95, tilt: 0.07 + 0.02 * Math.sin(t * 4), walk: step < 1 ? t * 14 : 0 });
  put(doc, t, lerp(0.58, 0.69, rec), 0, 0.8, { armL: lerp(0.4, 2.0, rec) + 0.07 * Math.sin(t * 6), armR: lerp(0.3, 1.4, hit), armLen: 0.95, look: [-0.9, 0.1], mouth: hit > 0.5 ? 'o' : 'flat', brow: 0.55 + 0.35 * hit, tilt: 0.05 * rec });
  windowTrav(t, eout(seg(t, 1.45, 1.85)));
  shootRoom();
  label('dramatized', W - 132, 250, { size: 30, weight: 700, bg: 'rgba(16,22,48,0.7)', a: 0.9 });
}

// ---------------------------------------------------------------------  line 2: the same two, closer (the first cut keeps both)
function sTwo(t) {
  roomBegin(t); const k = seg(t, C.two, C.inject), any = seg(t, T(2, 'anything') - 0.15, T(2, 'anything') + 0.2);
  rc(t, lerp(5.0, 4.65, k), lerp(0.36, 0.46, k), 0, 0.9, 0.08);
  const idea = seg(t, T(2, 'stay') - 0.1, C.inject);
  put(man, t, -0.67, 0, 0.8, { armR: lerp(1.55, 1.75, any) + 0.1 * Math.sin(t * 8), armL: -2.2, armLen: lerp(0.95, 1.3, any), look: [0.9, 0.1], mouth: Math.sin(t * 6) > 0 ? 'o' : 'worry', brow: 1, tilt: lerp(0.06, 0.1, any) });
  put(doc, t, 0.69, 0, 0.8, { armL: lerp(2.0, 0.55, any), armLen: 0.95, armR: 0.4, look: [lerp(-0.9, -0.45, idea), lerp(0.1, -0.1, idea)], mouth: 'flat', brow: lerp(0.6, -0.3, idea), tilt: 0.04 });
  windowTrav(t);
  shootRoom();
  top('home on leave from forced labour in Germany', 330, T(2, 'leave') - 0.2, t, { bg: TEALC, size: 36 });
  top('he asks for anything, even mutilation', 408, T(2, 'anything') - 0.15, t, { size: 38 });
  { const k2 = pop(t, T(2, 'labor')); if (k2 > 0) label('the village doctor, with his own small laboratory', W / 2, 1345, { size: 32, scale: k2, bg: NAVY, fit: true }); }
  if (idea > 0) { const sp = project(NEEDLE, cam); ring(sp[0], sp[1], 120 * pop(t, T(2, 'stay') - 0.1), t, GOLD); }
}

// ---------------------------------------------------------------------  line 3: the injection, closer still
function sInject(t) {
  roomBegin(t); SG.syr.visible = false; SG.tro.position.set(0.1, 0, -0.5); SG.bag.visible = false;
  const k = seg(t, C.inject, C.six); rc(t, lerp(4.6, 4.3, k), 0.22, -0.02, 0.98, 0.06);
  const go = eout(seg(t, C.inject + 0.05, T(3, 'injects') + 0.15)), pr = seg(t, T(3, 'dead') - 0.1, T(3, 'instead') + 0.1);
  put(man, t, -0.6, 0, 0.8, { armR: 0.12, armL: 0.3, look: [0.7, 0.5], mouth: go >= 1 ? 'worry' : 'flat', brow: 0.8, blink: pr > 0.05 && pr < 0.6 ? 1 : 0 });
  put(doc, t, 0.62, 0, 0.8, { armL: lerp(0.6, 1.45, go), armLen: 1.15, armR: 0.3, look: [-0.8, 0.4], mouth: 'flat', brow: -0.3 });
  hs.visible = true; hs.position.copy(vlerp(V(0.3, 1.5, 0.95), V(0.05, 1.0, 0.95), go)); hs.rotation.z = lerp(-1.2, 0.04, go); hs.userData.press(pr);
  windowTrav(t);
  shootRoom();
  top('killed Proteus bacteria', 330, T(3, 'dead') - 0.15, t, { bg: GOLD, color: INK, size: 44 });
  top('the reagent of the typhus test, used as an injection', 410, T(3, 'bacteria') + 0.1, t, { size: 30 });
}

// ---------------------------------------------------------------------  line 4: six days later he feels fine, and the blood test reads typhus
function sSix(t) {
  roomBegin(t); SG.syr.visible = false; SG.bag.visible = false; SG.tro.position.set(0, 0, -0.5);
  const but = T(4, 'but') - 0.15, k2 = ease(seg(t, but, but + 0.6));
  rc(t, lerp(5.0, 4.5, k2) - 0.2 * seg(t, C.six, C.home), lerp(-0.1, 0.1, k2), lerp(-0.05, 0.1, k2), lerp(0.95, 1.2, k2), 0.06);
  const hop = Math.abs(Math.sin((t - C.six) * 5.5)) * 0.09 * (1 - k2), up = eout(seg(t, but - 0.25, but + 0.3)), tk = seg(t, T(4, 'blood') - 0.1, T(4, 'typhus') + 0.15);
  put(man, t, -0.67, hop, 0.8, { armL: 2.45, armR: lerp(2.45, 0.4, k2), armLen: 0.9, look: [lerp(0.2, 0.8, k2), lerp(-0.2, -0.6, k2)], mouth: tk > 0.8 ? 'o' : 'grin', brow: 0.3 });
  put(doc, t, 0.67, 0, 0.8, { armL: lerp(0.5, 2.6, up), armLen: 1.6, armR: 0.3, look: [-0.6, -0.8 * up], mouth: tk > 0.7 ? 'o' : 'flat', brow: lerp(0, 0.9, tk) });
  ht.visible = up > 0.05; ht.position.set(0.11, lerp(0.9, 1.47, up), 0.95); ht.userData.cloudy(tk);
  windowTrav(t);
  shootRoom();
  top('no reaction: he feels fine', 330, T(4, 'feels') - 0.1, t, { bg: TEALC, size: 40, a: 1 - k2 });
  top('Weil-Felix test: POSITIVE', 318, T(4, 'says') - 0.05, t, { bg: REDC, size: 46 });
}

// ---------------------------------------------------------------------  line 5: a typhus case is isolated; the man stays home
function sHome(t) {
  cotBegin(t, false); CT.notice.visible = true; CT.fence.visible = false; const k = seg(t, C.home, C.secret);
  aim(cam, V(lerp(0.75, 0.6, k), 1.85, lerp(7.7, 7.0, k)), V(0.6, 1.28, 0), 0.003 * Math.sin(t * 1.4));
  const see = T(5, 'typhus') - 0.2, walkIn = seg(t, C.home, see), rec = eout(seg(t, see, see + 0.35)), leave = seg(t, T(5, 'spared') - 0.15, C.secret + 0.4);
  const gx = lerp(lerp(2.4, 0.2, eout(walkIn)), 0.75, rec) + 3.2 * ein(leave), gz = lerp(lerp(4.6, 1.3, eout(walkIn)), 2.2, rec) + 1.6 * leave;
  put(gend, t, gx, 0, gz, { walk: (walkIn < 1 || leave > 0) ? t * 13 : 0, armL: rec > 0 && leave <= 0 ? 1.9 : 0.3, armR: rec > 0 && leave <= 0 ? 1.9 : 0.3, look: leave > 0 ? [0.9, 0] : [-0.5, -0.3], mouth: rec > 0 ? 'o' : 'flat', brow: rec > 0 ? 0.9 : -0.6, tilt: rec > 0 && leave <= 0 ? 0.06 : 0 });
  put(manC, t, 1.63, 0.1, 0.02, { cutY: 350, look: [-0.8, -0.3], mouth: leave > 0.25 ? 'grin' : 'flat', brow: 0.4 }, { sh: false, flat: true });
  put(travC, t, -0.5, 0, 0.35, { look: [0.7, 0.1], mouth: 'o', brow: 0.6 });
  shootCot();
  const np = project(V(0.17, 1.72, 0.05), cam); ring(np[0], np[1], 120 * pop(t, see - 0.1), t, REDC);
  top('suspected typhus: strict isolation', 330, T(5, 'typhus') - 0.2, t, { size: 40, bg: REDC });
  top('registered cases were spared forced labour, the doctors said', 410, T(5, 'case'), t, { size: 30 });
}

// ---------------------------------------------------------------------  line 6: the two doctors start an epidemic, in secret
function sSecret(t) {
  roomBegin(t); SG.night(1); RL.sun.intensity = 0.5; RL.hemi.intensity = 1.0; SG.bag.visible = false; SG.syr.visible = false; SG.tro.position.set(0, 0, 1.0); SG.lamp.position.set(0.02, 1.2, 1.17);
  const k = seg(t, C.secret, C.vill); rc(t, lerp(5.4, 4.95, k), lerp(-0.14, -0.04, k), 0, 0.86, 0.09);
  const sh = seg(t, T(6, 'not') - 0.15, T(6, 'not') + 0.15), t0 = T(6, 'start') - 0.1;
  put(doc, t, 0.69, 0, 0.8, { armL: 1.1 + 0.05 * Math.sin(t * 3), armLen: 0.9, armR: 0.3, look: [-0.6, 0.6], mouth: 'flat', brow: -0.3 });
  put(doc2, t, -0.69, 0, 0.8, { armR: lerp(1.1, 0.4, sh), armLen: 0.9, armL: lerp(0.3, 2.3, sh), look: sh > 0.5 ? [0.5, 0] : [0.6, 0.6], mouth: 'flat', brow: sh > 0.5 ? 0.6 : -0.3 });
  SG.rk.userData.tubes.forEach((tb, i) => tb.userData.cloudy(seg(t, t0 + i * 0.45, t0 + i * 0.45 + 0.5)));
  shootRoom(); const lp = project(V(0.02, 1.6, 1.17), cam); nightGrade(lp[0], lp[1]);
  top('their own account: a 1977 article and a memoir', 330, T(6, 'account') - 0.3, t, { size: 30, bg: 'rgba(16,22,48,0.78)', a: 1 - seg(t, T(6, 'colleague') - 0.4, T(6, 'colleague') - 0.15) });
  top('a second doctor, from nearby', 330, T(6, 'colleague') - 0.1, t, { bg: TEALC, size: 38 });
  top('a strict secret, not even shared with their wives', 410, T(6, 'not') - 0.1, t, { size: 32 });
}

// ---------------------------------------------------------------------  line 7a: villagers who already have a fever get the injection
function sVill(t) {
  roomBegin(t); SG.syr.visible = false; SG.bag.visible = false; SG.tro.position.set(1.9, 0, -0.6);
  const k = seg(t, C.vill, C.lab); rc(t, lerp(6.5, 6.1, k), -0.5, -0.2, 0.86, 0.1);
  const q = [[-0.5, 0.9], [-0.62, -0.3], [-0.72, -1.5]];
  vill.forEach((c, i) => put(c, t, q[i][0] + 0.03 * Math.sin(t * 2 + i), 0, q[i][1], { look: [0.7, 0.1], mouth: 'worry', brow: 0.8, armR: i === 0 ? 0.12 : 0.3, tilt: 0.02 * Math.sin(t * 2.2 + i) }));
  const go = eout(seg(t, C.vill + 0.1, T(7, 'inject') + 0.2));
  put(doc, t, 0.55, 0, 0.9, { armL: lerp(0.6, 1.45, go), armLen: 1.15, look: [-0.8, 0.4], mouth: 'flat', brow: -0.2 });
  hs.visible = true; hs.position.copy(vlerp(V(0.5, 1.35, 1.02), V(0.13, 0.94, 1.02), go)); hs.rotation.z = lerp(-1.0, 0.04, go); hs.userData.press(seg(t, T(7, 'villagers'), T(7, 'fever')));
  shootRoom(); vill.forEach((c, i) => heat(V(q[i][0], [1.86, 1.96, 1.82][i], q[i][1]), t));
  top('already feverish from other causes', 330, C.vill + 0.3, t, { size: 38 }); top('told: "protein stimulation therapy"', 410, T(7, 'have') - 0.1, t, { size: 34, bg: TEALC });
}
// ---------------------------------------------------------------------  line 7b: a German laboratory reads the blood as typhus
function labRoom(t, who, t0, t1, cs) {
  roomBegin(t); SG.tint('#D9DDD3', '#5B664E'); SG.syr.visible = false; SG.bag.visible = false; SG.tro.position.set(-0.98, 0, 0.5); SG.rk.userData.tubes.forEach(tb => tb.userData.cloudy(1));
  const k = seg(t, t0, t1); rc(t, lerp(4.9, 4.5, k), cs, 0.05, 1.12, 0.06);
  const up = eout(seg(t, t0, t0 + 0.4));
  put(who, t, 0.42, 0, 0.8, { armL: lerp(1.2, 2.6, up), armLen: 1.6, armR: 0.3, look: [-0.6, -0.8], mouth: 'flat', brow: -0.3 });
  ht.visible = true; ht.position.set(-0.14, lerp(1.1, 1.47, up), 0.95);
}
function sLab(t) {
  labRoom(t, tech, C.lab, C.hero, -0.15); ht.userData.cloudy(seg(t, C.lab + 0.1, T(7, 'confirm') + 0.1));
  shootRoom();
  top('a German laboratory', 318, C.lab + 0.12, t, { bg: '#5B664E', size: 44 }); stamp('POSITIV', 250, 560, pop(t, T(7, 'confirm') + 0.05));
  label('the doctors\' account: no laboratory record survives', W / 2, 1345, { size: 28, bg: 'rgba(16,22,48,0.78)', a: seg(t, T(7, 'typhus') - 0.3, T(7, 'typhus') - 0.1), fit: true });
}

// ---------------------------------------------------------------------  lines 8 and 9: HERO IMAGE, THE PAPER EPIDEMIC, one continuous move:
// the rack of tubes on the doctor's lamp-lit windowsill, a red ring that spreads from it (the reviewer's shot), up over the valley through winter, summer
// and winter again, about a dozen rings, then down to the road where a truck stops at the ring and backs away.
const hy = VA.hy;
const HK = [C.hero, C.hero + 1.25, T(8, 'fewer') - 0.2, LT(9) + 0.1, T(9, 'declared') + 0.5, T(9, 'keep') - 0.1, C.arrive];
const HP = new THREE.CatmullRomCurve3([V(1.9, hy + 2.95, 11.4), V(5, hy + 9, 36), V(12, 72, 128), V(2, 128, 156), V(30, 92, 176), V(38, 21, 108), V(31, 14, 92)], false, 'centripetal');
const HLk = new THREE.CatmullRomCurve3([V(1.9, hy + 2.55, 3.6), V(1, hy + 3, 0), V(0, 0, -70), V(0, 0, -125), V(8, 0, -40), V(7, 3, 46), V(6.5, 3, 42)], false, 'centripetal');
const roadX = (z) => { const P = S.ROAD; for (let i = 0; i < P.length - 1; i++) if (z <= P[i][1] && z >= P[i + 1][1]) return lerp(P[i][0], P[i + 1][0], (P[i][1] - z) / (P[i][1] - P[i + 1][1])); return z > P[0][1] ? P[0][0] + (z - P[0][1]) * 0.15 : 0; };
function ringV(cx, cz, r, a, t) {
  if (a <= 0.01) return; ctx.save(); ctx.beginPath(); let ok = true;
  for (let j = 0; j <= 60; j++) { const an = j / 60 * 6.2832, x = cx + Math.cos(an) * r, z = cz + Math.sin(an) * r, p = project(V(x, S.vh(x, z) + 0.7, z), cam); if (p[2] > 1 || p[2] < -1) { ok = false; break; } j ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); }
  if (ok) { const d = cam.position.distanceTo(V(cx, S.vh(cx, cz), cz)), lw = clamp(2300 / d, 6.5, 16); ctx.globalAlpha = clamp(a * 1.4) * 0.2; ctx.fillStyle = '#E8312A'; ctx.fill(); ctx.globalAlpha = clamp(a * 1.4); ctx.strokeStyle = '#EE2E26'; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.setLineDash([lw * 2.4, lw * 1.9]); ctx.lineDashOffset = -t * 34; ctx.stroke(); }
  ctx.restore();
}
function sHero(t) {
  let i = 0; while (i < HK.length - 2 && t > HK[i + 1]) i++; const u = (i + seg(t, HK[i], HK[i + 1])) / (HK.length - 1);
  aim(cam, HP.getPoint(u), HLk.getPoint(u), 0.004 * Math.sin(t * 1.1)); cam.fov = 46; cam.updateProjectionMatrix();
  const s = ease(seg(t, T(8, 'fewer') - 0.15, T(8, 'fewer') + 0.55)) * (1 - ease(seg(t, T(8, 'like') - 0.15, T(8, 'like') + 0.6)));
  VA.season(s); VL.sun.intensity = lerp(1.0, 1.9, s); VL.hemi.intensity = lerp(1.7, 2.0, s);
  VA.rk.userData.tubes.forEach((tb, j) => tb.userData.cloudy(seg(t, C.hero + 0.1 + j * 0.16, C.hero + 0.45 + j * 0.16)));
  // the truck: up the road toward the doctor's village, a stop at the ring, then backwards
  const tr0 = LT(9) - 0.5, tr1 = T(9, 'the') - 0.15, bk = ease(seg(t, T(9, 'keep') - 0.15, C.arrive + 0.5)), tz = lerp(138, 41, eout(seg(t, tr0, tr1))) + 30 * bk, tx = roadX(tz), dx = roadX(tz - 2) - tx;
  VA.truck.position.set(tx, S.vh(tx, tz) + 0.15, tz); VA.truck.rotation.y = Math.atan2(-dx, 2); VA.sign.position.set(8.6, S.vh(8.6, 29), 29); VA.sign.rotation.y = 0.2;
  domeV.position.set(cam.position.x, 0, cam.position.z); VL.sun.target.position.set(cam.position.x * 0.4, 0, -60); paint(VAL, cam);
  // rings
  const k0 = ease(seg(t, C.hero + 0.45, C.hero + 1.9)); ringV(lerp(1.9, 0, k0), lerp(3.9, 0, k0), lerp(1.4, S.VIL[0][2], k0), seg(t, C.hero + 0.4, C.hero + 0.7), t);
  const tA = C.hero + 1.5, tB = LT(9) - 0.1;
  for (let v = 1; v < S.VIL.length; v++) { const base = v <= 5 ? Math.max(seg(t, tA + 0.2 * v, tA + 0.2 * v + 0.45) * (1 - 0.92 * s * (v >= 2 ? 1 : 0)), 0) : seg(t, tB + 0.14 * (v - 6), tB + 0.14 * (v - 6) + 0.45); ringV(S.VIL[v][0], S.VIL[v][1], S.VIL[v][2] * (0.4 + 0.6 * eout(base)), base, t); }
  if (s < 0.5) snowFall(t, 0.55 * (1 - 2 * s) * seg(t, C.hero + 0.9, C.hero + 1.6));
  top('each positive test: one more "case"', 330, C.hero + 0.55, t, { size: 36, a: 1 - seg(t, T(8, 'winter') + 0.3, T(8, 'winter') + 0.55) });
  top('winter: more cases', 330, T(8, 'winter') + 0.5, t, { bg: TEALC, a: 1 - seg(t, T(8, 'fewer') - 0.05, T(8, 'fewer') + 0.2) });
  top('summer: fewer', 330, T(8, 'fewer') + 0.2, t, { bg: '#5E8A3A', a: 1 - seg(t, T(8, 'like') - 0.1, T(8, 'like') + 0.2) });
  top('the curve of a real epidemic', 330, T(8, 'like') + 0.2, t, { size: 40, a: 1 - seg(t, LT(9) - 0.2, LT(9)) });
  top('about a dozen villages: declared "epidemic"', 330, T(9, 'dozen') - 0.1, t, { size: 38, bg: REDC, a: 1 - seg(t, T(9, 'the') - 0.2, T(9, 'the')) }); top('as the doctor stated it', 400, T(9, 'declared'), t, { size: 28, bg: 'rgba(16,22,48,0.72)', a: 1 - seg(t, T(9, 'the') - 0.2, T(9, 'the')) });
  top('the region was avoided', 330, T(9, 'keep') - 0.1, t, { size: 40 });
}

// ---------------------------------------------------------------------  line 10: 1944, a German commission arrives
function sArrive(t) {
  cotBegin(t, true); const k = seg(t, C.arrive, C.inspect); aim(cam, V(2.5, 2.1, lerp(13.2, 12.4, k)), V(2.5, 1.2, 4.5));
  const stop = T(10, 'inspectors') + 0.05, cx = lerp(11, 5.2, eout(seg(t, C.arrive - 0.2, stop))); car.visible = true; car.scale.setScalar(0.85); car.rotation.y = Math.PI; car.position.set(cx, 0, 5.6);
  [[1.95, 4.7], [2.75, 4.95], [3.5, 4.6]].forEach(([x, z], i) => { const a = eout(seg(t, stop + 0.08 * i, stop + 0.3 + 0.08 * i)); if (a > 0) put(insp[i], t, lerp(4.2, x, a), 0.25 * Math.sin(a * Math.PI), z, { walk: a < 1 ? t * 14 : 0, look: [-0.7, 0], mouth: 'flat', brow: -0.7 }); });
  put(docC, t, 1.15, 0, 4.2, { look: [0.8, 0], mouth: 'flat', brow: 0.7, armL: 0.5, armR: 0.5 }); put(travC, t, 1.5, 0, 1.9, { look: [0.5, 0.1], mouth: 'o', brow: 0.6 });
  shootCot(); snowFall(t, 0.8);
  top('a German commission', 318, C.arrive + 0.2, t, { bg: '#5B664E', size: 44 }); top('sent to check the epidemic', 400, T(10, 'inspectors'), t, { size: 34 });
}

// ---------------------------------------------------------------------  line 11: they will not examine anyone; they draw blood and leave
function sInspect(t) {
  cotBegin(t, true); CT.fence.visible = false; const k = seg(t, C.inspect, C.pos); aim(cam, V(0.8, 1.7, lerp(8.0, 7.4, k)), V(0.8, 1.0, 1.0), 0.003 * Math.sin(t * 1.3));
  const inn = eout(seg(t, C.inspect, C.inspect + 0.9)), reach = eout(seg(t, T(11, 'fear') - 0.2, T(11, 'infection'))), draw = seg(t, T(11, 'draw') - 0.1, T(11, 'blood') + 0.35), lv = ease(seg(t, T(11, 'leave') - 0.25, C.pos + 0.5));
  const ax = lerp(-0.7, 0.5, inn) - 3.2 * lv, bx = lerp(-1.6, -0.3, inn) - 3.0 * lv;
  put(patient, t, 1.95, 0.11, 0.8, { kneel: true, armL: lerp(0.4, 1.45, reach), armLen: 1.2, look: [-0.8, 0.1], mouth: 'worry', brow: 0.9 }, { sh: false });
  put(insp[1], t, bx, 0, 0.5, { walk: (inn < 1 || lv > 0) ? t * 13 : 0, armL: -2.4, look: [-0.9, 0], mouth: 'flat', brow: -0.6, tilt: -0.05 });
  put(insp[0], t, ax, 0, 1.3, { walk: (inn < 1 || lv > 0) ? t * 13 : 0, armR: lv > 0 ? 0.9 : lerp(0.3, 1.5, reach), armLen: 1.2, armL: -2.4, look: lv > 0 ? [-0.9, 0] : [-0.6, -0.2], mouth: 'flat', brow: -0.7, tilt: lv > 0 ? 0 : -0.07 });
  put(docC, t, 2.5, 0, 0.2, { look: [-0.8, 0.1], mouth: 'flat', brow: 0.8, armL: 0.5, armR: 0.5, tilt: 0.01 * Math.sin(t * 5) });
  hs2.visible = reach > 0.3 && lv < 0.05; hs2.position.set(ax + lerp(0.0, 0.3, reach), 1.02, 1.25); hs2.userData.press(1 - draw);
  shootCot(); kerchief(V(bx - 0.07, 1.13, 0.5)); if (lv < 0.02) kerchief(V(ax - 0.1, 1.13, 1.3)); snowFall(t, 0.8);
  top('as the two doctors told it', 318, C.inspect + 0.15, t, { size: 34, bg: 'rgba(16,22,48,0.78)' });
  top('no examination, for fear of infection', 400, T(11, 'examine') - 0.3, t, { size: 36, bg: REDC, a: 1 - seg(t, T(11, 'they') - 0.2, T(11, 'they')) });
  top('blood samples only', 400, T(11, 'draw') - 0.1, t, { size: 40, bg: TEALC });
}

// ---------------------------------------------------------------------  line 12: and the blood says typhus
function sPositive(t) {
  labRoom(t, inspR, C.pos, C.mech, 0.15); ht.userData.cloudy(seg(t, C.pos + 0.15, T(12, 'typhus')));
  shootRoom();
  top('the commission\'s own test', 318, C.pos + 0.12, t, { bg: '#5B664E', size: 42 }); stamp('POSITIV', 250, 560, pop(t, T(12, 'typhus') - 0.1));
  label('suspicion lifted', W / 2, 1345, { size: 40, bg: TEALC, scale: pop(t, T(12, 'typhus') + 0.25) || 0.001, a: t > T(12, 'typhus') + 0.25 ? 1 : 0, fit: true });
}

// ---------------------------------------------------------------------  line 13, the mechanism: inside the test tube
function sMech(t) {
  const a = T(13, 'never') - 0.2, dIn = ease(seg(t, C.mech, T(13, 'typhus') + 0.2)), pan = ease(seg(t, T(13, 'shot') - 0.55, T(13, 'shot') + 0.25));
  const pos = vlerp(vlerp(V(0, 3, 30), V(0, 0.4, 10.2), dIn), V(7.2, -1.2, 27), pan), lk = vlerp(V(0, lerp(1.5, -0.2, dIn), 0), V(7.2, -2.2, 0), pan); MA.sy.visible = pan > 0.01;
  aim(cam, pos, lk, 0.01 * Math.sin(t * 0.9)); cam.fov = 40; cam.updateProjectionMatrix();
  const kDrop = seg(t, T(13, 'it') - 0.25, T(13, 'it') + 0.35), kAb = seg(t, T(13, 'it') + 0.3, T(13, 'antibodies') + 0.5), kCl = seg(t, T(13, 'stick') - 0.25, T(13, 'bacterium') + 0.55);
  MA.pose(t, kDrop, kAb, kCl); MA.forks.forEach((g) => { const k = eback(seg(t, T(13, 'made') - 0.1 + g.userData.d * 0.6, T(13, 'made') + 0.25 + g.userData.d * 0.6)); g.visible = k > 0.01; g.scale.setScalar(2.1 * Math.max(0.01, k)); g.position.copy(g.userData.p); g.rotation.set(0, 0, g.userData.rot + t * 0.6); });
  paint(MAC, cam);
  const o1 = 1 - pan, f = (a0, a1) => o1 * (1 - seg(t, a0, a1));
  top('the Weil-Felix test', 318, C.mech + 0.2, t, { bg: TEALC, size: 46, a: o1 });
  top('in the tube: Proteus bacteria, not typhus', 400, a + 0.25, t, { size: 34, a: f(T(13, 'it') - 0.1, T(13, 'it') + 0.15) });
  top('antibodies from the patient\'s blood', 400, T(13, 'antibodies') - 0.25, t, { size: 36, bg: GOLD, color: INK, a: f(T(13, 'another') - 0.3, T(13, 'another') - 0.1) });
  top('they clump: read as "typhus"', 400, T(13, 'another') - 0.1, t, { size: 40, bg: REDC, a: o1 });
  if (pan > 0.5) { top('the shot: the same bacteria, killed', 318, T(13, 'shot') + 0.05, t, { size: 38, bg: GOLD, color: INK }); label('the body makes antibodies that stick to them', W / 2, 1345, { size: 32, a: seg(t, T(13, 'made') + 0.1, T(13, 'made') + 0.3), fit: true }); }
}

// ---------------------------------------------------------------------  line 14, the last line: the frame-0 camera on the same surgery, the next patient at the needle (the loop)
function sEnd(t) {
  roomBegin(t); SG.bag.visible = false; SG.syr.visible = false; const k = seg(t, C.end, TM.dur); rc(t, lerp(5.5, 5.8, k), 0, 0, 0.76, 0.1);
  const inn = eout(seg(t, C.end - 0.1, C.end + 0.9));
  put(vill[1], t, lerp(-2.0, -0.67, inn), 0, 0.8, { walk: inn < 1 ? t * 13 : 0, armR: lerp(0.3, 1.35, inn), armLen: 0.95, look: [0.8, 0.1], mouth: 'worry', brow: 0.8 });
  put(doc, t, 0.69, 0, 0.8, { armL: 2.75, armLen: 1.3, armR: 0.3, look: [-0.7, -0.2], mouth: 'flat', brow: 0.2 });
  hs.visible = true; hs.position.set(0.23, 1.62, 0.95); hs.rotation.z = -1.3;
  windowTrav(t);
  shootRoom();
  postcard(t, T(14, 'was') - 0.3, 'ROZWADÓW', 'Epidemic: by prescription');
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
  // stamp: a test tube with cloudy liquid inside a red dashed ring, on teal
  g.save(); g.translate(cw / 2 - 118, -ch / 2 + 122); g.rotate(0.07); g.fillStyle = '#FFC83D'; g.fillRect(-66, -80, 132, 160);
  g.strokeStyle = '#1b1b2f'; g.lineWidth = 4; g.strokeRect(-54, -68, 108, 136); g.fillStyle = '#2A7F88'; g.fillRect(-52, -66, 104, 132);
  g.fillStyle = '#EAF8F4'; g.beginPath(); g.roundRect(-13, -46, 26, 90, 13); g.fill(); g.fillStyle = '#F6E7A8'; g.beginPath(); g.roundRect(-9, -8, 18, 48, 9); g.fill(); g.strokeStyle = '#1b1b2f'; g.lineWidth = 4; g.beginPath(); g.roundRect(-13, -46, 26, 90, 13); g.stroke();
  g.strokeStyle = '#F0463E'; g.lineWidth = 5; g.setLineDash([9, 7]); g.beginPath(); g.arc(0, 0, 44, 0, 7); g.stroke(); g.setLineDash([]); g.restore();
  g.save(); g.translate(cw / 2 - 240, -ch / 2 + 200); g.rotate(-0.18); g.strokeStyle = 'rgba(40,60,120,0.6)'; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, 58, 0, 7); g.stroke(); g.beginPath(); g.arc(0, 0, 44, 0, 7); g.stroke();
  g.fillStyle = 'rgba(40,60,120,0.78)'; g.font = '900 13px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('ROZWADÓW', 0, -11); g.font = '900 28px Inter'; g.fillText('1941', 0, 15); g.restore();
  g.textAlign = 'left'; g.textBaseline = 'alphabetic'; const x0 = -cw / 2 + 62, maxw = cw - 62 - 300;
  g.fillStyle = '#E8413A'; g.font = 'italic 700 58px "Crimson Text", Georgia, serif'; g.fillText('Greetings from', x0 + 2, -ch / 2 + 118);
  let fs = 104; g.font = `900 ${fs}px Inter`; while (g.measureText(place).width > maxw + 40 && fs > 52) { fs -= 2; g.font = `900 ${fs}px Inter`; }
  g.fillStyle = '#1b1b2f'; g.fillText(place, x0, -ch / 2 + 140 + fs * 0.86);
  let f2 = 60; g.font = `800 ${f2}px Inter`; while (g.measureText(line2).width > cw - 124 && f2 > 38) { f2 -= 2; g.font = `800 ${f2}px Inter`; }
  g.fillText(line2, x0 + 2, -ch / 2 + 330);
  g.fillStyle = '#2A7F88'; g.font = '800 34px Inter'; g.fillText('occupied Poland, 1941', x0 + 2, -ch / 2 + 386);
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
  const s = ease(seg(t, LAST + 0.02, LAST + 0.4)); if (s > 0) { const sub = 'NEXT POSTCARD TOMORROW · SUBSCRIBE'; ctx.globalAlpha = s; ctx.font = '800 36px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const tw = ctx.measureText(sub).width + 76; ctx.fillStyle = '#17525A'; ctx.strokeStyle = '#FFF1D6'; ctx.lineWidth = 5; ctx.beginPath(); ctx.roundRect(-tw / 2, 268, tw, 76, 38); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#FFF1D6'; ctx.fillText(sub, 0, 307); ctx.globalAlpha = 1; }
  ctx.restore();
}

// =====================================================================================  TIMELINE
function chip(t) {
  const era = t < C.six ? 'near Rozwadów, occupied Poland · 1941' : t < C.home ? 'six days later' : t < C.secret ? 'near Rozwadów · 1941' : t < C.hero ? 'near Rozwadów · from 1941' : t < C.arrive ? 'near Rozwadów · 1942 and 1943' : t < C.mech ? 'near Rozwadów · 1944' : t < C.end ? 'inside the test tube' : 'near Rozwadów, occupied Poland · 1941';
  const a = 1 - seg(t, T(14, 'was') - 0.35, T(14, 'was') - 0.15); if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; ctx.font = '800 38px Inter'; const w = ctx.measureText(era).width + 122;
  ctx.fillStyle = 'rgba(16,22,48,0.82)'; ctx.beginPath(); ctx.roundRect(48, 128, w, 76, 38); ctx.fill(); ctx.fillStyle = '#E8413A'; ctx.beginPath(); ctx.arc(92, 160, 17, 0, 7); ctx.fill(); ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(92, 177); ctx.lineTo(92, 192); ctx.stroke();
  ctx.fillStyle = '#FFFFFF'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillText(era, 126, 168); ctx.restore();
  if (t >= C.two) label('dramatized', 150, 242, { size: 28, weight: 700, bg: 'rgba(16,22,48,0.7)', a: 0.9 * a });
}
const CUTS = [C.two, C.inject, C.six, C.home, C.secret, C.vill, C.lab, C.hero, C.arrive, C.inspect, C.pos, C.mech, C.end];
export function frame(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  if (t < C.two) sOpen(t);
  else if (t < C.inject) sTwo(t);
  else if (t < C.six) sInject(t);
  else if (t < C.home) sSix(t);
  else if (t < C.secret) sHome(t);
  else if (t < C.vill) sSecret(t);
  else if (t < C.lab) sVill(t);
  else if (t < C.hero) sLab(t);
  else if (t < C.arrive) sHero(t);
  else if (t < C.inspect) sArrive(t);
  else if (t < C.pos) sInspect(t);
  else if (t < C.mech) sPositive(t);
  else if (t < C.end) sMech(t);
  else sEnd(t);
  chip(t);
  let fl = 0; for (const c of CUTS) if (t >= c && t < c + 0.1) fl = Math.max(fl, (1 - (t - c) / 0.1) * 0.25);
  finish(t, { flash: fl });
}
window.frame = frame; window.DUR = TM.dur; window.ready = true;
