// Odd Postcards episode 19: the farmer who hauled bombers into Canada (Pembina, North Dakota and Emerson, Manitoba, winter 1940).
// Timeline and shots. window.frame(t) paints one frame onto #out. Every shot is keyed to LINE starts LT(i) / LE(i) / LF(i, fraction) and to single words TW(line, word).
// GEOGRAPHY (schematic): the border runs along z at x = 0. USA is -x (screen left from +z), CANADA is +x. North is +x; the bombers face north.
import { THREE, W, H, ctx, R, clamp, lerp, seg, ease, eout, ein, eback, V, vlerp, rnd, toon, flat, mesh, box, cyl, sph, lights, skyDome, glow, Toon, project, label, dashed, setCaptions, finish, camera, aim, canvasTex } from './core.js';
import * as S from './sets.js';

const TM = await (await fetch('./timing.json')).json();
setCaptions(await (await fetch('./captions.json')).json());
const LAST = TM.lines[TM.lines.length - 1].t1;
const LT = (i) => TM.lines[i - 1].t0, LE = (i) => TM.lines[i - 1].t1, LF = (i, f) => lerp(LT(i), LE(i), f);
const TW = (l, w, f) => { const v = TM.w[`${l}:${w}`]; if (v === undefined) console.warn(`TW fallback ${l}:${w}`); return v === undefined ? LF(l, f) : v; };
const cam = camera(38); cam.near = 0.05; cam.far = 3000; cam.updateProjectionMatrix();
const blink = (t, ph = 0) => (((t * 0.9 + Math.abs(ph) * 0.37 + 0.6) % 2.7) > 2.57 ? 1 : 0);
const pop = (t, t0, d = 0.22) => (t < t0 ? 0 : eback(seg(t, t0, t0 + d)));
const talk = (t, a, b) => (t > a && t < b && Math.sin(t * 23) + 0.6 * Math.sin(t * 37) > 0.1 ? 'o' : 'flat');
const INK = '#1b1b2f', GOLD = '#FFD23F', PAPER = 'rgba(255,241,214,0.96)', NAVY = 'rgba(16,22,48,0.88)', USB = 'rgba(46,63,122,0.94)', CAR = 'rgba(190,40,34,0.94)';
const C = { b: LT(2) - 0.12, c: LT(3) - 0.12, a4: LT(4) - 0.12, d: LT(5) - 0.12, t6: LT(6) - 0.12, e: LT(7) - 0.12, f: LT(8) - 0.12, g: LT(10) - 0.12, o11: LT(11) - 0.12, l12: LT(12) - 0.2, m13: LT(13) - 0.12, h: LT(15) - 0.25 };

// ---------- the one scene: winter daylight, low sun from the south (-x), blue snow shadows
const SC = new THREE.Scene(); SC.fog = new THREE.Fog(0xE4ECF3, 70, 760);
const dome = skyDome(SC, [[0, '#5F8FC2'], [0.3, '#9DBEDF'], [0.47, '#E3ECF4'], [0.5, '#F2F5F8'], [0.53, '#D9E3EC'], [1, '#C9D5E0']], 1400);
const LG = lights(SC, { span: 20, sunI: 2.35, hemi: 1.05, sky: 0xDCE9F8, ground: 0x9AA8B8, sun: 0xFFE6C4 });
LG.sun.shadow.camera.far = 400; LG.sun.shadow.camera.updateProjectionMatrix(); LG.sun.shadow.bias = -0.0012;
const SUN = V(-0.72, 0.36, 0.6).normalize();
function sunAt(x, y, z, span = 20) { LG.sun.target.position.set(x, y, z); LG.sun.position.set(x + SUN.x * 160, y + SUN.y * 160, z + SUN.z * 160); const c = LG.sun.shadow.camera; if (c.right !== span) { c.left = c.bottom = -span; c.right = c.top = span; c.updateProjectionMatrix(); } }
const FD = S.field(SC);
const BA = S.bomber(SC);
const HA = S.horse(SC, { c: 0x7A4A2C, m: 0x2A1A12 }), HB = S.horse(SC, { c: 0x5E3A24, m: 0x1E140E });
const RA = S.rope(SC), RB = S.rope(SC);
const WS = new THREE.Group(); SC.add(WS); cyl(0.06, 0.06, 4.4, 0xB8BEC6, { p: [0, 2.2, 0], to: WS }, 8); const SOCK = new THREE.Group(); SOCK.position.set(0, 4.25, 0); WS.add(SOCK);
for (let i = 0; i < 4; i++) cyl(0.34 - 0.06 * i, 0.28 - 0.06 * i, 0.46, i % 2 ? 0xF4F4F0 : 0xE8622A, { p: [0.26 + 0.46 * i, 0, 0], r: [0, 0, Math.PI / 2], to: SOCK }, 12);
const LAD = new THREE.Group(); SC.add(LAD); [-0.28, 0.28].forEach(dz => cyl(0.04, 0.04, 2.1, 0x8A6A4A, { p: [0.18, 1.0, dz], r: [0, 0, 0.18], to: LAD }, 6)); for (let i = 0; i < 5; i++) box(0.05, 0.05, 0.6, 0x8A6A4A, { p: [0.36 - i * 0.07, 0.25 + i * 0.4, 0], to: LAD });
const gradeC = (() => { const c = document.createElement('canvas'); c.width = 64; c.height = 64; const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 64, 64); gr.addColorStop(0, '#FFF0DC'); gr.addColorStop(0.5, '#F6F8FB'); gr.addColorStop(1, '#DDE8F4'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return c; })();
function shoot(o = {}) {
  dome.position.set(cam.position.x, 0, cam.position.z); R.render(SC, cam); ctx.drawImage(document.getElementById('gl'), 0, 0);
  const gr = o.grade ?? 0.3; if (gr > 0) { ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = gr; ctx.drawImage(gradeC, 0, 0, W, H); ctx.restore(); }
  if (o.sun !== false) { ctx.save(); ctx.globalCompositeOperation = 'screen'; const g2 = ctx.createRadialGradient(-60, 300, 40, -60, 300, 1250); g2.addColorStop(0, `rgba(255,214,160,${0.36 * (o.sunA ?? 1)})`); g2.addColorStop(0.5, `rgba(255,200,140,${0.1 * (o.sunA ?? 1)})`); g2.addColorStop(1, 'rgba(255,200,140,0)'); ctx.fillStyle = g2; ctx.fillRect(0, 0, W, H); ctx.restore(); }
}

// ---------- cast
const ALL = [];
function mk(o = {}) {
  const c = new Toon(o); SC.add(c.mesh); c.mesh.visible = false;
  c.sh = mesh(new THREE.CircleGeometry(0.44 * (o.h ?? 2) / 2, 20), new THREE.MeshBasicMaterial({ color: 0x3A4A66, transparent: true, opacity: 0.22, depthWrite: false }), { cast: false, recv: false, r: [-Math.PI / 2, 0, 0], to: SC }); c.sh.visible = false; ALL.push(c); return c;
}
function put(c, t, x, y, z, st = {}, o = {}) {
  c.mesh.visible = true; c.mesh.position.set(x, y, z); if (o.flat !== undefined) c.mesh.rotation.y = o.flat === true ? 0 : o.flat; else c.face(cam);
  c.draw(t, Object.assign({ armL: 0.25, armR: 0.25, armLen: 1, look: [0, 0], mouth: 'flat', brow: 0, tilt: 0, walk: 0, cutY: 640, stepL: 0, stepR: 0, blink: blink(t, x + z), kneel: false, hammer: false, bag: false, glove: null }, st));
  c.sh.visible = o.sh !== false && y < 0.1; c.sh.position.set(x, 0.02, z - 0.03); c.mesh.renderOrder = o.ro ?? 5; c.mesh.scale.x = o.sx ?? 1;
}
const hideAll = () => { ALL.forEach(c => { c.mesh.visible = false; c.sh.visible = false; }); RA.m.visible = RB.m.visible = false; HA.root.visible = HB.root.visible = false; HA.root.rotation.y = HB.root.rotation.y = 0; BA.root.visible = false; LAD.visible = false; WS.visible = false; };
// the Canadian customs agent (navy greatcoat, peaked cap), the American pilot (leather jacket, leather helmet, goggles, white scarf),
// the farmer (red wool coat, cap with ear flaps), the Canadian pilot (grey flying coat), the crowd, the traveler
const agent = mk({ kind: 'police', coat: '#2C3A5E', coatD: '#1F2A46', belt: '#1b1b2f', cap: '#25314F', band: '#B88A2E', hair: '#4A3628', face: '#F0C9A4', legs: '#26304A', boots: '#1b1b2f', h: 2.04 });
const pilot = mk({ kind: 'man', coat: '#8A5532', coatD: '#6A3E22', cap: '#6E4628', earflaps: true, goggles: true, scarf: '#F4EFE4', hair: '#3B2A20', face: '#F2CCA8', legs: '#4A4038', boots: '#2A1E16', h: 2.0 });
const farmer = mk({ kind: 'man', coat: '#A8382E', coatD: '#86281F', cap: '#4A3A2A', earflaps: true, hair: '#5A4632', face: '#E8B990', legs: '#3E3A44', boots: '#2A1E16', gloveC: '#6A4A30', stache: true, h: 1.98 });
const farmerB = mk({ kind: 'man', coat: '#A8382E', coatD: '#86281F', cap: '#4A3A2A', hair: '#5A4632', face: '#E8B990', legs: '#3E3A44', boots: '#2A1E16', back: true, h: 1.98 });
const caPilot = mk({ kind: 'man', coat: '#55606C', coatD: '#3F4852', cap: '#3A3A3A', earflaps: true, goggles: true, hair: '#2E2018', face: '#F0C9A4', legs: '#3A4048', boots: '#1b1b2f', h: 1.98 });
const COATS = ['#3E5A7A', '#7A5A3A', '#5A6A4A', '#8A3A3A', '#4A4A5A', '#6A4A6A', '#3A5A5A', '#7A6A4A'];
const r0 = rnd(1940);
const FOLK = Array.from({ length: 8 }, (_, i) => i % 2 ? mk({ kind: 'woman', coat: COATS[i], coatD: COATS[(i + 3) % 8], apron: COATS[(i + 5) % 8], kerchief: ['#C8504A', '#E9C46A', '#5FA8D3', '#81B29A'][i % 4], face: ['#F2CCA8', '#E9BE96', '#D9A982'][i % 3], legs: '#3A4458', boots: '#2A1E16', h: 1.86 + 0.06 * r0() }) : mk({ kind: 'man', coat: COATS[i], coatD: COATS[(i + 3) % 8], cap: ['#3A3A3A', '#5A4632', '#2E3A4A'][i % 3], earflaps: i % 4 === 0, hair: '#3B2A20', face: ['#DDAE86', '#F2CCA8', '#C99A74'][i % 3], legs: '#3A4048', boots: '#1b1b2f', h: 1.9 + 0.08 * r0() }));
const trav = mk({ h: 1.95 });
const caAgent = mk({ kind: 'man', coat: '#4A5646', coatD: '#38422F', cap: '#5A4632', earflaps: true, hair: '#4A3628', face: '#EFC6A0', legs: '#3A4048', boots: '#1b1b2f', stache: true, h: 1.96 });

// ---------- screen-space helpers
const ppm = (p) => 960 / Math.tan(cam.fov * Math.PI / 360) / Math.max(0.3, cam.position.distanceTo(p));
function fitSize(text, size, weight, maxw = W - 100) { ctx.font = `${weight} ${size}px Inter`; while (ctx.measureText(text).width + size * 0.9 > maxw && size > 22) { size--; ctx.font = `${weight} ${size}px Inter`; } return size; }
function plate(lines, y, t0, t, o = {}) {
  const k = pop(t, t0); if (k <= 0) return; let size = o.size ?? 34; const wt = o.weight ?? 700, mw = () => { ctx.font = `${wt} ${size}px Inter`; return Math.max(...lines.map(l => ctx.measureText(l).width)); }; let w = mw(); while (w + size * 1.3 > (o.maxw ?? W - 84) && size > 22) { size--; w = mw(); }
  const lh = size * 1.34, hh = lh * lines.length + size * 0.62; ctx.save(); ctx.globalAlpha = o.a ?? 1; ctx.translate(o.x ?? W / 2, y); ctx.rotate(o.rot ?? 0); ctx.scale(k, k);
  ctx.fillStyle = o.bg ?? PAPER; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.roundRect(-w / 2 - size * 0.65, -hh / 2, w + size * 1.3, hh, size * 0.45); ctx.fill(); ctx.stroke();
  ctx.fillStyle = o.color ?? INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; lines.forEach((l, i) => { ctx.font = `${i === 0 && o.head ? 900 : wt} ${size}px Inter`; ctx.fillStyle = i === 0 && o.head ? (o.headC ?? '#B8402E') : (o.color ?? INK); ctx.fillText(l, 0, (i - (lines.length - 1) / 2) * lh + 2); }); ctx.restore();
}
function sides(t, war = 0, a = 1, y = 330) {
  const k = clamp(war); label(k > 0.5 ? 'USA · NEUTRAL' : 'USA', k > 0.5 ? 205 : 150, y, { size: 46, bg: USB, a, scale: k > 0.5 ? eback(seg(k, 0.5, 1)) * 0.2 + 0.8 : 1 });
  label(k > 0.5 ? 'CANADA · AT WAR' : 'CANADA', k > 0.5 ? W - 235 : W - 175, y, { size: 46, bg: CAR, a, scale: k > 0.5 ? eback(seg(k, 0.5, 1)) * 0.2 + 0.8 : 1 });
}
function line0(k = 1, z0 = 14, z1 = -90, o = {}) {      // the dashed border line on the snow (x = 0)
  if (k <= 0) return; const n = 40; ctx.save(); ctx.setLineDash(o.dash ?? [22, 16]); ctx.lineCap = 'round'; ctx.lineWidth = o.w ?? 8; ctx.strokeStyle = o.color ?? 'rgba(46,63,122,0.85)'; ctx.beginPath(); let started = false;
  for (let i = 0; i <= n * k; i++) { const z = lerp(z0, z1, i / n), q = project(V(0, 0.03, z), cam); if (q[2] > 1 || q[2] < -1) { started = false; continue; } if (!started) { ctx.moveTo(q[0], q[1]); started = true; } else ctx.lineTo(q[0], q[1]); }
  ctx.stroke(); ctx.restore();
}
function pathDraw(pts, k, o = {}) {         // a dotted flight path through world points, drawn up to fraction k, with a small plane at its head
  if (k <= 0) return; const n = pts.length - 1, f = clamp(k) * n; const P = []; for (let i = 0; i <= Math.floor(f); i++) P.push(pts[i]); if (f < n) P.push(vlerp(pts[Math.floor(f)], pts[Math.floor(f) + 1], f - Math.floor(f)));
  const Q = P.map(p => project(p, cam)); ctx.save(); ctx.globalAlpha = o.a ?? 1; ctx.setLineDash([4, 22]); ctx.lineCap = 'round'; ctx.lineWidth = 14; ctx.strokeStyle = INK; ctx.beginPath(); Q.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.stroke();
  ctx.lineWidth = 8; ctx.strokeStyle = o.color ?? '#FFFFFF'; ctx.stroke(); ctx.setLineDash([]);
  if (o.plane !== false && Q.length > 1) { const a = Q[Q.length - 1], b = Q[Q.length - 2], ang = Math.atan2(a[1] - b[1], a[0] - b[0]); ctx.translate(a[0], a[1]); ctx.rotate(ang); const s = o.ps ?? 1; ctx.scale(s, s);
    ctx.fillStyle = 'rgba(35,38,44,0.9)'; ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(34, 0); ctx.lineTo(10, -7); ctx.lineTo(4, -40); ctx.lineTo(-8, -40); ctx.lineTo(-6, -7); ctx.lineTo(-28, -6); ctx.lineTo(-34, -18); ctx.lineTo(-40, -18); ctx.lineTo(-38, 0); ctx.lineTo(-40, 18); ctx.lineTo(-34, 18); ctx.lineTo(-28, 6); ctx.lineTo(-6, 7); ctx.lineTo(-8, 40); ctx.lineTo(4, 40); ctx.lineTo(10, 7); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  ctx.restore();
}
function skyLine(a = 1) {            // the border carried up into the sky: a dashed vertical line over x = 0 far north-south
  ctx.save(); ctx.globalAlpha = a; ctx.setLineDash([20, 16]); ctx.lineWidth = 7; ctx.strokeStyle = 'rgba(46,63,122,0.7)'; ctx.beginPath(); let st = false;
  for (let i = 0; i <= 30; i++) { const q = project(V(0, i * 3, -40), cam); if (q[2] > 1) continue; if (!st) { ctx.moveTo(q[0], q[1]); st = true; } else ctx.lineTo(q[0], q[1]); } ctx.stroke(); ctx.restore();
}
// the one accidental crossing: in from the south over the US side, a wind shift carries it over the line into Canada, it comes round and lands short of the line
const CROSS = [V(-15, 6.0, -40), V(-7, 6.4, -41), V(-0.5, 7.0, -42), V(4.2, 7.9, -41.5), V(6.8, 8.9, -40), V(7.1, 9.9, -38), V(5, 10.5, -36), V(1, 10.7, -35), V(-4, 10.5, -35.5), V(-10.5, 10.1, -37)];

// ---------- the bomber at the line (frame 0 and the last shot): nose a few yards short of the line, turned a little toward the camera
const B0 = { x: -7.8, z: -13.5, yaw: -0.45 }, BW = { x: -9.8, z: -7.0 };
function bomberAt(t, x, z, yaw, o = {}) { BA.root.visible = true; BA.root.position.set(x, o.y ?? 0, z); BA.root.rotation.y = yaw; BA.g.rotation.z = o.pitch ?? 0.12; BA.tick(t, o); }
// the stop at the line: the agent (Canada side) raises a palm to the pilot and points at the sky; the pilot (US side) spreads his arms
const PA = V(-0.6, 0, 0.75), AA = V(1.25, 0, 0.25);
function waiting(t) {       // the farmer and his two horses wait just short of the line, heads toward Canada (he crossed with them to hook up)
  HA.root.visible = HB.root.visible = true; HA.root.position.set(-1.25, 0, -9.0); HB.root.position.set(-1.45, 0, -10.3);
  HA.pose(t, { walk: 0 }); HB.pose(t + 0.4, { walk: 0, ph: 0.5 });
  put(farmer, t, -0.15, 0, -8.0, { look: [-0.4, 0], armL: 0.3, armR: 0.9, mouth: 'flat' });
}
function two(t, o = {}) {
  const s = ease(seg(t, 0, 0.5)), w = Math.sin(t * 5.2);
  put(pilot, t, PA.x - 0.06 * (1 - s), 0, PA.z, Object.assign({ armL: 1.2 + 0.12 * w, armR: 1.35 - 0.12 * w, look: [0.65, -0.05], mouth: talk(t, 0.15, 3.6), brow: 0.55, tilt: 0.04 }, o.p));
  put(agent, t, AA.x, 0, AA.z, Object.assign({ armL: lerp(1.2, 1.7, eback(s)), armR: lerp(2.2, 2.85, s), armLen: 0.98, look: [-0.65, -0.05], mouth: t < 3.8 && t > 0.3 ? 'o' : 'flat', brow: -0.5, tilt: -0.02 }, o.a));
}

// =====================================================================  lines 1 to 3: FRAME 0 and two cuts closer. Winter daylight, the dashed line in the snow,
// the agent on the Canada side with a raised palm, the pilot on the US side with spread arms, the bomber idling behind the pilot, snow blowing.
const F0 = { p0: V(1.35, 1.5, 8.1), p1: V(1.2, 1.46, 7.5), look: V(0.25, 1.5, 0.2) };
function sA(t) {
  hideAll(); cam.fov = 40; cam.updateProjectionMatrix(); const k = ease(seg(t, 0, C.b)); sunAt(-2, 1, -2, 16);
  aim(cam, vlerp(F0.p0, F0.p1, k), F0.look); cam.updateMatrixWorld();
  bomberAt(t, B0.x, B0.z, B0.yaw, { rpm: 1, wash: 0.9 });
  two(t); waiting(t);
  shoot(); line0(1, 14, -7.5);
  sides(t, 0);
}
function sB(t) {
  hideAll(); cam.fov = 38; cam.updateProjectionMatrix(); const k = ease(seg(t, C.b, C.c)); sunAt(-2, 1, -2, 16);
  aim(cam, V(lerp(1.75, 1.6, k), 1.42, lerp(6.6, 6.2, k)), V(0.35, 1.2, 0.4)); cam.updateMatrixWorld();
  bomberAt(t, B0.x, B0.z, B0.yaw, { rpm: 1, wash: 0.9 });
  two(t, { p: { mouth: 'flat', look: [0.6, 0], armL: 0.9, armR: 0.8, brow: 0.7 }, a: { armL: 1.55, armR: 0.35, mouth: talk(t, C.b + 0.2, LE(2)), look: [-0.6, 0] } });
  shoot(); line0(1, 14, -7.5);
  sides(t, seg(t, TW(2, 'war', 0.3) - 0.1, TW(2, 'war', 0.3) + 0.25));
  plate(['U.S. NEUTRALITY ACT · 4 NOV 1939', 'no delivery by air by U.S. pilots'], 470, TW(2, 'neutral', 0.5) - 0.05, t, { size: 36, head: true });
}
function sC(t) {
  hideAll(); cam.fov = 40; cam.updateProjectionMatrix(); const k = ease(seg(t, C.c, C.a4)); sunAt(-2, 1, -2, 16);
  aim(cam, V(0.05, lerp(1.25, 0.95, k), lerp(5.6, 5.3, k)), vlerp(V(0.0, 1.3, 0.3), V(0.5, 9.6, -38), ease(seg(t, C.c, C.c + 1.2)))); cam.updateMatrixWorld();
  bomberAt(t, B0.x, B0.z, B0.yaw, { rpm: 1, wash: 0.9 });
  two(t, { p: { mouth: 'o', look: [0.2, -0.9], armL: 0.6, armR: 2.6, brow: 0.6 }, a: { armL: 0.5, armR: 2.85, look: [-0.2, -0.9], mouth: 'flat' } });
  shoot(); line0(1, 14, -7.5); skyLine(seg(t, C.c + 0.9, C.c + 1.4));
  pathDraw(CROSS, ease(seg(t, C.c + 1.0, LE(3) + 0.1)), { ps: 0.9 });
  sides(t, 1, 1);
}
// =====================================================================  line 4: the first wide view, from above: the bomber parked a few yards short of the line, the crowd
const CROWD = [[-15, 9], [-13.6, 10.4], [-12, 8.6], [-10.4, 9.8], [-8.8, 8.8], [-7.4, 10.2], [-17, 10.6], [-5.8, 9.4]];
function crowd(t, o = {}) { FOLK.forEach((c, i) => put(c, t, CROWD[i][0], 0, CROWD[i][1], { look: [0.4, -0.3], mouth: i % 3 ? 'o' : 'smile', armR: i === 3 ? 2.4 : 0.3 })); put(trav, t, o.tx ?? -11.2, 0, o.tz ?? 11.4, { look: [0.4, -0.2], mouth: 'smile' }); }
function sD(t) {
  hideAll(); cam.fov = 40; cam.updateProjectionMatrix(); const k = ease(seg(t, C.d, C.t6)); sunAt(-6, 0, -2, 30);
  aim(cam, V(lerp(-26, -22, k), lerp(26, 24, k), lerp(26, 25, k)), V(-5.5, 0, -4)); cam.updateMatrixWorld();
  bomberAt(t, BW.x, BW.z, 0, { rpm: 1, wash: 0.9 });
  two(t, { p: { mouth: 'flat' }, a: { armL: 0.4, armR: 0.3, mouth: 'flat' } });
  crowd(t);
  shoot({ sunA: 0.6 }); line0(1, 30, -90, { w: 10 });
  const nose = V(BW.x + 6.75, 0.2, BW.z), ln = V(0, 0.2, nose.z), a = project(nose, cam), b = project(ln, cam), kk = ease(seg(t, TW(5, 'few', 0.5) - 0.1, TW(5, 'few', 0.5) + 0.4));
  if (kk > 0) { ctx.save(); ctx.strokeStyle = GOLD; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(a[0], a[1] - 30); ctx.lineTo(a[0], a[1] + 30); ctx.moveTo(a[0], a[1]); ctx.lineTo(lerp(a[0], b[0], kk), lerp(a[1], b[1], kk)); ctx.moveTo(b[0], b[1] - 30 * kk); ctx.lineTo(b[0], b[1] + 30 * kk); ctx.stroke(); ctx.restore(); label('a few yards', (a[0] + b[0]) / 2, Math.min(a[1], b[1]) - 70, { size: 40, bg: NAVY, scale: eback(kk) }); }
  sides(t, 1, 1);
}
// =====================================================================  line 5: HERO, THE HAUL, one continuous move
const HZ = -2.0;                                  // the bomber's track (z), the horses ahead of it
const bxAt = (t) => lerp(-8.2, 1.6, ease(seg(t, C.e + 0.7, C.f + 0.1)));
function haul(t, o = {}) {
  const bx = o.bx ?? bxAt(t), mv = o.mv ?? clamp((bxAt(t + 0.05) - bxAt(t)) * 12), hx = bx + 6.6 + 4.2;
  bomberAt(t, bx, HZ, 0, { rpm: o.rpm ?? 0.9, wash: 0.5 });
  HA.root.visible = HB.root.visible = true; HA.root.position.set(hx, 0, HZ - 0.8); HB.root.position.set(hx + 0.1, 0, HZ + 0.8);
  const lean = o.lean ?? clamp(seg(t, C.e + 0.3, C.e + 0.9) * (1 - seg(t, C.f - 0.4, C.f + 0.2)));
  HA.pose(t, { walk: mv * 1.4, lean }); HB.pose(t + 0.17, { walk: mv * 1.4, lean, ph: 0.5 });
  if (o.ropes !== false) { const wp = BA.wheelPts(); RA.set(wp[1], HA.hitch()); RB.set(wp[0], HB.hitch()); }
  return { bx, hx };
}
function bez(a, b, c, d, k) { const u = 1 - k; return a.clone().multiplyScalar(u * u * u).add(b.clone().multiplyScalar(3 * u * u * k)).add(c.clone().multiplyScalar(3 * u * k * k)).add(d.clone().multiplyScalar(k * k * k)); }
function sE(t) {
  hideAll(); cam.fov = 40; cam.updateProjectionMatrix(); const k = ease(seg(t, C.e, C.f)); sunAt(0, 1, -2, 22);
  const { bx, hx } = haul(t);
  const pos = bez(V(hx + 7.6, 1.0, HZ + 1.0), V(hx + 9.2, 4.2, HZ + 4.2), V(hx + 12, 10.5, HZ + 6.6), V(hx + 13.2, 16.5, HZ + 7.2), k);
  const look = vlerp(V(hx - 2.4, 1.7, HZ), V(bx + 5.2, 0.2, HZ), ease(seg(k, 0.1, 0.9)));
  aim(cam, pos, look); cam.updateMatrixWorld();
  put(farmer, t, hx + 1.0, 0, HZ + 2.3, { look: [-0.5, 0], walk: clamp((bxAt(t + 0.05) - bxAt(t)) * 12) * t * 6, armL: 1.25, armR: 0.4, mouth: 'flat', brow: 0.2 });
  shoot(); line0(1, 30, -90, { w: 9 });
  sides(t, 1, 1);
}
// =====================================================================  line 6: the Canada side: a Canadian pilot climbs in, the farmer holds out his mitten, three dollars
function sF(t) {
  hideAll(); cam.fov = 38; cam.updateProjectionMatrix(); const k = ease(seg(t, C.f, C.g)); sunAt(2, 1, -2, 18);
  const bx = 1.2, rpm = lerp(0.9, 1.6, seg(t, LT(9) + 0.6, C.g));
  bomberAt(t, bx, HZ, 0, { rpm, wash: 0.7 });
  HA.root.visible = HB.root.visible = true; HA.root.position.set(bx + 10.8, 0, HZ - 0.8); HB.root.position.set(bx + 10.9, 0, HZ + 0.8); HA.pose(t, { walk: 0 }); HB.pose(t + 0.3, { walk: 0, ph: 0.5 });
  aim(cam, V(lerp(1.0, 0.8, k), 1.45, lerp(10.4, 9.9, k)), V(lerp(-0.55, -0.4, k), 1.05, 0.4)); cam.updateMatrixWorld(); LAD.visible = true; LAD.position.set(bx - 2.2, 0, HZ + 1.05);
  const cl = seg(t, C.f + 0.1, LT(8) + 1.6);
  put(caPilot, t, bx - 2.2, lerp(0.0, 0.85, ease(cl)), HZ + 1.45, { armL: 2.4 + 0.2 * Math.sin(t * 6), armR: 2.6 - 0.2 * Math.sin(t * 6), look: [-0.6, -0.4], mouth: 'flat', stepL: cl > 0 && cl < 1 ? 0.5 + 0.5 * Math.sin(t * 9) : 0 }, { sh: false });
  put(farmer, t, 0.75, 0, 5.6, { look: [0.5, 0], armL: 0.3, armR: lerp(0.3, 1.2, eback(seg(t, TW(9, 'three', 0.6) - 0.3, TW(9, 'three', 0.6)))), glove: seg(t, TW(9, 'three', 0.6) - 0.3, TW(9, 'three', 0.6)) > 0.6 ? [400, 330] : null, mouth: 'smile', brow: 0.1, look: [-0.4, 0] });
  shoot(); line0(1, 30, -90);
  const f = project(V(0.75, 2.3, 5.6), cam); const kk = pop(t, TW(9, 'three', 0.6) - 0.05);
  if (kk > 0) label('$3 a plane', f[0] - 40, Math.max(f[1] - 70, 480), { size: 54, bg: 'rgba(40,96,70,0.95)', scale: kk });
  sides(t, 1, 1);
}
// =====================================================================  line 7: the bomber lifts off north; Washington's words
function sG(t) {
  hideAll(); cam.fov = 40; cam.updateProjectionMatrix(); const k = seg(t, C.g, C.o11); sunAt(14, 1, 0, 24);
  const bx = lerp(15, 125, ein(k) * 0.5 + k * 0.5), lift = clamp((bx - 26) / 80);
  bomberAt(t, bx, 0.5, 0, { rpm: 2.2, wash: 0.6 * (1 - lift), y: lift * 16, pitch: 0.12 - lift * 0.1 });
  HA.root.visible = HB.root.visible = true; HA.root.position.set(11.5, 0, 3.6); HB.root.position.set(11.6, 0, 5.0); HA.pose(t, { walk: 0 }); HB.pose(t + 0.3, { walk: 0, ph: 0.5 });
  aim(cam, V(lerp(1.2, 1.8, k), 2.3, 2.0), V(lerp(36, 48, k), lerp(4.0, 7.0, k), 0.5)); cam.updateMatrixWorld();
  put(farmerB, t, 10.0, 0, 2.6, { armL: 0.3, armR: lerp(0.4, 2.2, ease(seg(t, C.g + 1.2, C.g + 1.8))) }, {});
  put(trav, t, 13.0, 0, -0.4, { look: [0.6, -0.4], mouth: 'o' });
  shoot(); line0(1, 30, -90);
  plate(['WASHINGTON · 26 JAN 1940', '"No American planes have been', 'flown across the border."'], 470, TW(10, 'washington', 0.05) - 0.05, t, { size: 40, head: true });
}
// =====================================================================  line 8 and the postcard: back to the frame-0 camera; the one crossing glows over the line
function sH(t) {
  hideAll(); cam.fov = 40; cam.updateProjectionMatrix(); const k = ease(seg(t, C.h, TM.dur)); sunAt(-2, 1, -2, 16);
  aim(cam, vlerp(F0.p1, F0.p0, k), F0.look); cam.updateMatrixWorld();
  bomberAt(t, B0.x, B0.z, B0.yaw, { rpm: 1, wash: 0.9 });
  two(t - C.h + 0.6, { p: { mouth: 'flat' }, a: { mouth: 'flat' } }); waiting(t);
  shoot(); line0(1, 14, -7.5);
  pathDraw(CROSS, 1, { color: GOLD, a: 0.9 * (1 - seg(t, TM.dur - 0.5, TM.dur)) * ease(seg(t, C.h, C.h + 0.5)), ps: 0.8 });
  sides(t, 0);
  postcard(t, TW(15, 'wind', 0.6) - 0.15, 'PEMBINA', 'Air route to Canada: by horse');
}

// =====================================================================  line 4: the same two, closer; a gust throws snow between them, both look up at the windsock
function gust(t, k) {          // wind streaks and blown snow, left (USA) to right (CANADA)
  if (k <= 0) return; const r = rnd(77); ctx.save(); ctx.lineCap = 'round';
  for (let i = 0; i < 16; i++) { const y = 300 + r() * 1100, sp = 900 + r() * 700, x = ((t * sp + r() * 2000) % 1900) - 400, L = 160 + r() * 220;
    ctx.globalAlpha = 0.55 * k; ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 5 + r() * 4; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + L * 0.5, y - 18, x + L, y + 6); ctx.stroke(); }
  for (let i = 0; i < 90; i++) { const y = 200 + r() * 1500 + Math.sin(t * 3 + i) * 20, sp = 700 + r() * 600, x = ((t * sp + r() * 2400) % 1500) - 200; ctx.globalAlpha = 0.85 * k; ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(x, y, 4 + r() * 6, 0, 7); ctx.fill(); }
  ctx.restore();
}
function sArg(t) {
  hideAll(); cam.fov = 40; cam.updateProjectionMatrix(); const k = ease(seg(t, C.a4, C.d)); sunAt(-2, 1, -2, 16);
  aim(cam, V(lerp(0.75, 0.6, k), 1.5, lerp(6.0, 5.6, k)), V(0.25, 1.45, 0.3)); cam.updateMatrixWorld();
  bomberAt(t, B0.x, B0.z, B0.yaw, { rpm: 1, wash: 0.9 });
  const up = ease(seg(t, TW(4, 'weather', 0.4) - 0.25, TW(4, 'weather', 0.4) + 0.25)), w = Math.sin(t * 7);
  two(t, { p: { mouth: up > 0.5 ? 'flat' : talk(t, C.a4 + 0.1, LT(4) + 0.9), look: [lerp(0.6, -0.1, up), lerp(0, -0.95, up)], armL: lerp(1.0 + 0.2 * w, 0.4, up), armR: lerp(1.1 - 0.2 * w, 0.4, up), brow: 0.6 },
           a: { mouth: up > 0.5 ? 'flat' : talk(t, C.a4 + 0.5, LT(4) + 1.0), look: [lerp(-0.6, -0.2, up), lerp(0, -0.95, up)], armL: lerp(2.6, 0.4, up), armR: lerp(0.4, 0.3, up), brow: -0.5 } });
  WS.visible = true; WS.position.set(-2.4, 0, -5.0); SOCK.rotation.y = 0.15 * Math.sin(t * 6); SOCK.rotation.z = lerp(-0.5, -0.05, up) + 0.06 * Math.sin(t * 9);
  shoot(); line0(1, 14, -7.5);
  gust(t, 0.35 + 0.65 * up);
  sides(t, 1, 1);
  plate(['the argument ended on the weather'], 470, TW(4, 'weather', 0.4) + 0.1, t, { size: 36 });
}
// =====================================================================  line 6: at the bomber's nose on the US side, the pilot hands the title to a Canadian agent
function sT(t) {
  hideAll(); cam.fov = 38; cam.updateProjectionMatrix(); const k = ease(seg(t, C.t6, C.e)); sunAt(-3, 1, -5, 18);
  aim(cam, V(lerp(-0.4, -0.7, k), 1.55, lerp(1.6, 1.1, k)), V(-1.9, 1.35, -5.2)); cam.updateMatrixWorld();
  bomberAt(t, BW.x, BW.z, 0, { rpm: 1, wash: 0.6 });
  const g = ease(seg(t, TW(6, 'hands', 0.3) - 0.2, TW(6, 'canadian', 0.6) + 0.1));
  put(pilot, t, -2.6, 0, -4.6, { look: [0.6, -0.1], armL: 0.3, armR: lerp(0.3, 1.25, ease(seg(t, C.t6, C.t6 + 0.5))), mouth: 'flat', brow: 0.2 }, { flat: 0.55 });
  put(caAgent, t, -1.05, 0, -4.4, { look: [-0.6, -0.1], armL: lerp(0.3, 1.2, g), armR: 0.3, mouth: g > 0.9 ? 'smile' : 'flat', brow: 0.1 }, { flat: -0.55 });
  shoot(); line0(1, 14, -40);
  const a = project(V(-2.15, 1.5, -4.5), cam), b = project(V(-1.45, 1.5, -4.45), cam), px = lerp(a[0], b[0], g), py = lerp(a[1], b[1], g) - 55;
  ctx.save(); ctx.translate(px, py); ctx.rotate(-0.12 + 0.1 * g); ctx.fillStyle = '#FFF6E2'; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.roundRect(-62, -44, 124, 88, 6); ctx.fill(); ctx.stroke();
  ctx.fillStyle = INK; ctx.font = '900 30px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('TITLE', 0, -12); ctx.fillStyle = 'rgba(27,27,47,0.45)'; ctx.fillRect(-42, 10, 84, 5); ctx.fillRect(-42, 22, 60, 5); ctx.restore();
  sides(t, 1, 1);
  plate(['ownership passes on U.S. soil'], 470, TW(6, 'ownership', 0.3) - 0.05, t, { size: 36 });
}
// =====================================================================  line 11: the one crossing, gold in the sky over the line
function sOne(t) {
  hideAll(); cam.fov = 42; cam.updateProjectionMatrix(); const k = ease(seg(t, C.o11, C.l12)); sunAt(-4, 0, -10, 30);
  aim(cam, V(lerp(-6, -4.5, k), lerp(3.5, 4.2, k), lerp(16, 14, k)), V(-0.5, 7.5, -30)); cam.updateMatrixWorld();
  bomberAt(t, BW.x, BW.z, 0, { rpm: 1, wash: 0.6 });
  two(t, { p: { mouth: 'flat', look: [0.2, -0.9], armL: 0.4, armR: 0.4 }, a: { mouth: 'flat', look: [-0.2, -0.9], armL: 0.4, armR: 2.85 } });
  shoot(); line0(1, 14, -90); skyLine(1);
  pathDraw(CROSS, ease(seg(t, C.o11, LT(11) + 1.0)), { color: GOLD, ps: 1.0 });
  const q = project(V(4.2, 7.9, -41.5), cam), kk = pop(t, TW(11, 'accident', 0.3) - 0.1);
  if (kk > 0) label('one had: by accident', clamp(q[0], 300, W - 300), q[1] - 120, { size: 44, bg: NAVY, scale: kk, border: GOLD });
  sides(t, 1, 1);
}
// =====================================================================  line 12: TIME JUMP, the farmer's ledger on a lamp-lit table, a tally to 33
function sLed(t) {
  hideAll(); ctx.save(); const bg = ctx.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#2B1D14'); bg.addColorStop(1, '#5B3D27'); ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
  const lg = ctx.createRadialGradient(760, 260, 30, 760, 260, 1300); lg.addColorStop(0, 'rgba(255,214,150,0.55)'); lg.addColorStop(1, 'rgba(255,214,150,0)'); ctx.fillStyle = lg; ctx.fillRect(0, 0, W, H);
  const k = ease(seg(t, C.l12, C.l12 + 0.5)), z = lerp(1.06, 1.0, ease(seg(t, C.l12, C.m13)));
  ctx.translate(W / 2, 1000); ctx.rotate(-0.035); ctx.scale(z, z); ctx.globalAlpha = k;
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(-440, -560, 900, 1180); ctx.fillStyle = '#F6EBCF'; ctx.fillRect(-460, -590, 900, 1180);
  ctx.strokeStyle = 'rgba(90,120,170,0.35)'; ctx.lineWidth = 3; for (let y = -470; y < 580; y += 62) { ctx.beginPath(); ctx.moveTo(-430, y); ctx.lineTo(410, y); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(200,70,60,0.5)'; ctx.beginPath(); ctx.moveTo(-330, -590); ctx.lineTo(-330, 590); ctx.stroke();
  ctx.fillStyle = '#2A2440'; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.font = 'italic 700 50px "Crimson Text", Georgia, serif'; ctx.fillText('hauling planes across the border', -310, -500);
  const n = Math.floor(33 * ease(seg(t, LT(12) + 0.3, TW(12, 'thirty-three', 0.5) + 0.25)));
  ctx.strokeStyle = '#2A2440'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) { const grp = Math.floor(i / 5), j = i % 5, gx = -300 + (grp % 4) * 175, gy = -420 + Math.floor(grp / 4) * 125;
    ctx.beginPath(); if (j < 4) { ctx.moveTo(gx + j * 30, gy); ctx.lineTo(gx + j * 30 + 4, gy + 80); } else { ctx.moveTo(gx - 14, gy + 70); ctx.lineTo(gx + 112, gy + 10); } ctx.stroke(); }
  const tk = pop(t, TW(12, 'thirty-three', 0.5) + 0.2);
  if (tk > 0) { ctx.save(); ctx.translate(-20, 360); ctx.scale(tk, tk); ctx.font = 'italic 700 92px "Crimson Text", Georgia, serif'; ctx.fillStyle = '#B8402E'; ctx.textAlign = 'center'; ctx.fillText('33 planes', 0, 0); ctx.font = 'italic 700 64px "Crimson Text", Georgia, serif'; ctx.fillStyle = '#2A2440'; ctx.fillText('at $3 = $99', 0, 90); ctx.restore(); }
  ctx.restore();
  label('months later', 210, 166, { size: 40, bg: 'rgba(16,22,48,0.82)' });
}
// =====================================================================  lines 13 and 14: MECHANISM in one frame (ChatGPT's never-seen shot): the banned crossing in the air, the hauled crossing on the ground, under one line
function sMech(t) {
  hideAll(); cam.fov = 44; cam.updateProjectionMatrix(); const k = ease(seg(t, C.m13, C.h)); sunAt(0, 1, -2, 30);
  aim(cam, V(0, lerp(10.5, 9.5, k), lerp(40, 36, k)), V(0, 5.2, -14)); cam.updateMatrixWorld();
  const bx = lerp(-12.5, -0.5, ease(seg(t, LT(14) - 0.6, TW(14, 'ground', 0.5) + 0.2))), mv = seg(t, LT(14) - 0.6, TW(14, 'ground', 0.5) + 0.2) > 0 && seg(t, LT(14) - 0.6, TW(14, 'ground', 0.5) + 0.2) < 1 ? 1 : 0;
  const { hx } = haul(t, { bx, mv, lean: mv ? 1 : 0.2 });
  put(farmer, t, hx + 1.0, 0, HZ + 2.3, { look: [-0.5, 0], walk: mv * t * 6, armL: 1.25, armR: 0.4, mouth: 'flat' });
  shoot({ sunA: 0.5 }); line0(1, 40, -120, { w: 9 });
  ctx.save(); ctx.globalAlpha = 0.9; ctx.setLineDash([20, 16]); ctx.lineWidth = 7; ctx.strokeStyle = 'rgba(46,63,122,0.75)'; ctx.beginPath(); let st = false;
  for (let i = 0; i <= 30; i++) { const q = project(V(0, i * 0.6, -40), cam); if (q[2] > 1) continue; if (!st) { ctx.moveTo(q[0], q[1]); st = true; } else ctx.lineTo(q[0], q[1]); } ctx.stroke(); ctx.restore();
  pathDraw(CROSS, 1, { color: GOLD, ps: 0.9, a: 0.95 });
  const xa = pop(t, TW(13, 'air', 0.3) - 0.1, 0.3); if (xa > 0) { const q = project(V(-0.4, 7.0, -42), cam); ctx.save(); ctx.translate(q[0], q[1]); ctx.scale(xa, xa); ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 30; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-60, -60); ctx.lineTo(60, 60); ctx.moveTo(60, -60); ctx.lineTo(-60, 60); ctx.stroke(); ctx.strokeStyle = '#D6362E'; ctx.lineWidth = 18; ctx.stroke(); ctx.restore(); }
  plate(['BANNED', 'delivery by air, by U.S. pilots'], 460, TW(13, 'ban', 0.3) - 0.05, t, { size: 38, head: true });
  const ck = pop(t, TW(14, 'ground', 0.5) + 0.1, 0.3); if (ck > 0) { const q = project(V(0, 0.3, HZ + 3.5), cam); ctx.save(); ctx.translate(q[0], q[1] + 140); ctx.scale(ck, ck); ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 30; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(-56, 0); ctx.lineTo(-14, 44); ctx.lineTo(64, -46); ctx.stroke(); ctx.strokeStyle = '#2E8B57'; ctx.lineWidth = 18; ctx.stroke(); ctx.restore(); }
  plate(['ALLOWED', 'hauled on the ground'], 1520, TW(14, 'horses', 0.3) - 0.05, t, { size: 38, head: true, headC: '#1F7A47', bg: 'rgba(225,244,228,0.96)' });
  sides(t, 1, 1);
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
  // stamp: a horse pulling a small black plane over a dashed line, on teal and snow
  g.save(); g.translate(cw / 2 - 118, -ch / 2 + 122); g.rotate(0.07); g.fillStyle = '#FFC83D'; g.fillRect(-66, -80, 132, 160);
  g.strokeStyle = '#1b1b2f'; g.lineWidth = 4; g.strokeRect(-54, -68, 108, 136); g.fillStyle = '#2A7F88'; g.fillRect(-52, -66, 104, 132); g.fillStyle = '#F4F8FC'; g.fillRect(-52, 22, 104, 44);
  g.strokeStyle = '#2E3F7A'; g.lineWidth = 3; g.setLineDash([6, 5]); g.beginPath(); g.moveTo(4, -64); g.lineTo(4, 64); g.stroke(); g.setLineDash([]);
  g.fillStyle = '#23262C'; g.beginPath(); g.ellipse(-22, 10, 26, 7, -0.1, 0, 7); g.fill(); g.fillRect(-30, 4, 12, -12); g.fillRect(-46, 0, 8, -14); g.fillRect(-26, 8, 22, 4);
  g.fillStyle = '#7A4A2C'; g.beginPath(); g.ellipse(30, 14, 12, 7, 0, 0, 7); g.fill(); g.fillRect(38, 2, 6, 12); g.fillRect(40, 0, 10, 5); g.fillRect(22, 18, 3, 10); g.fillRect(36, 18, 3, 10);
  g.strokeStyle = '#C9A66B'; g.lineWidth = 2; g.beginPath(); g.moveTo(18, 14); g.lineTo(0, 12); g.stroke();
  g.restore();
  g.save(); g.translate(cw / 2 - 240, -ch / 2 + 200); g.rotate(-0.18); g.strokeStyle = 'rgba(40,60,120,0.6)'; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, 58, 0, 7); g.stroke(); g.beginPath(); g.arc(0, 0, 44, 0, 7); g.stroke();
  g.fillStyle = 'rgba(40,60,120,0.78)'; g.font = '900 15px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('PEMBINA', 0, -13); g.font = '900 28px Inter'; g.fillText('1940', 0, 15); g.restore();
  g.textAlign = 'left'; g.textBaseline = 'alphabetic'; const x0 = -cw / 2 + 62, maxw = cw - 62 - 300;
  g.fillStyle = '#E8413A'; g.font = 'italic 700 58px "Crimson Text", Georgia, serif'; g.fillText('Greetings from', x0 + 2, -ch / 2 + 118);
  let fs = 104; g.font = `900 ${fs}px Inter`; while (g.measureText(place).width > maxw - 30 && fs > 52) { fs -= 2; g.font = `900 ${fs}px Inter`; }
  g.fillStyle = '#1b1b2f'; g.fillText(place, x0, -ch / 2 + 140 + fs * 0.86);
  let f2 = 56; g.font = `800 ${f2}px Inter`; while (g.measureText(line2).width > cw - 124 && f2 > 34) { f2 -= 2; g.font = `800 ${f2}px Inter`; }
  g.fillText(line2, x0 + 2, -ch / 2 + 330);
  g.fillStyle = '#2A7F88'; g.font = '800 32px Inter'; g.fillText('Pembina ND - Emerson MB, winter 1940', x0 + 2, -ch / 2 + 386);
  g.strokeStyle = '#DCC8A5'; g.lineWidth = 4; g.beginPath(); g.moveTo(x0 + 2, ch / 2 - 110); g.lineTo(cw / 2 - 62, ch / 2 - 110); g.stroke();
  g.fillStyle = '#1b1b2f'; g.font = '900 46px Inter'; g.fillText('ODD POSTCARDS', x0 + 2, ch / 2 - 56);
  g.textAlign = 'right'; g.fillStyle = '#7a6a55'; g.font = '700 36px Inter'; g.fillText('@oddpostcards', cw / 2 - 62, ch / 2 - 58);
  g.restore();
}
function postcard(t, t0, place, line2) {
  const k = seg(t, t0, t0 + 0.45); if (k <= 0) return;
  if (pcKey !== place + line2) { drawCard(place, line2); pcKey = place + line2; }
  const e = eback(k); ctx.save(); ctx.translate(W / 2 - 96, 540 - (1 - e) * 1080); ctx.rotate(lerp(0.5, -0.045, e)); ctx.scale(0.92, 0.92);
  ctx.globalAlpha = 0.3; ctx.filter = 'blur(8px)'; ctx.fillStyle = '#000'; ctx.fillRect(-396, -240, 820, 520); ctx.filter = 'none'; ctx.globalAlpha = 1;
  ctx.drawImage(PC, -440, -290);
  const s = ease(seg(t, LAST + 0.02, LAST + 0.4)); if (s > 0) { const sub = 'NEXT POSTCARD TOMORROW · SUBSCRIBE'; ctx.globalAlpha = s; ctx.font = '800 36px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const tw = ctx.measureText(sub).width + 76; ctx.fillStyle = '#17525A'; ctx.strokeStyle = '#FFF1D6'; ctx.lineWidth = 5; ctx.beginPath(); ctx.roundRect(-tw / 2, 268, tw, 76, 38); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#FFF1D6'; ctx.fillText(sub, 0, 307); ctx.globalAlpha = 1; }
  ctx.restore();
}

// =====================================================================================  TIMELINE
function chip(t) {
  const era = 'Pembina, North Dakota · winter 1940';
  const tp = TW(15, 'wind', 0.6) - 0.15, a = (1 - seg(t, tp - 0.35, tp - 0.15)) * ((t >= C.g && t < C.o11) || (t >= C.l12 && t < C.m13) ? 0 : 1); if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; let fs = 38; ctx.font = `800 ${fs}px Inter`; while (ctx.measureText(era).width + 122 > W - 80 && fs > 26) { fs--; ctx.font = `800 ${fs}px Inter`; } const w = ctx.measureText(era).width + 122;
  ctx.fillStyle = 'rgba(16,22,48,0.82)'; ctx.beginPath(); ctx.roundRect(48, 128, w, 76, 38); ctx.fill(); ctx.fillStyle = '#E8413A'; ctx.beginPath(); ctx.arc(92, 160, 17, 0, 7); ctx.fill(); ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(92, 177); ctx.lineTo(92, 192); ctx.stroke();
  ctx.fillStyle = '#FFFFFF'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillText(era, 126, 168); ctx.restore();
  if (t >= C.b && t < C.h) label('dramatized', W - 132, 236, { size: 28, weight: 700, bg: 'rgba(16,22,48,0.7)', a: 0.9 * a });
}
const SHOTS = [[0, sA], [C.b, sB], [C.c, sC], [C.a4, sArg], [C.d, sD], [C.t6, sT], [C.e, sE], [C.f, sF], [C.g, sG], [C.o11, sOne], [C.l12, sLed], [C.m13, sMech], [C.h, sH]];
const CUTS = SHOTS.slice(1).map(s => s[0]);
export function frame(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none'; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  let fn = sA; for (const [t0, f] of SHOTS) if (t >= t0) fn = f;
  fn(t);
  chip(t);
  let fl = 0; for (const c of CUTS) if (t >= c && t < c + 0.1) fl = Math.max(fl, (1 - (t - c) / 0.1) * 0.2);
  finish(t, { flash: fl });
}
window.frame = frame; window.DUR = TM.dur; window.CUT = C; window.ready = true;
