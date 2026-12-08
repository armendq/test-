// Odd Postcards episode 14: the gate near Sopron, Hungarian-Austrian border, 19 August 1989.
// Timeline and shots. window.frame(t) paints one frame onto #out. Every shot is keyed to LINE starts LT(i) / LE(i) / LF(i, fraction) and to single words TW(line, word).
// GEOGRAPHY: HUNGARY is -x and on the screen left for the side views; AUSTRIA is +x. The fence runs along z at x = 0, the road along x at z = 0.
import { THREE, W, H, ctx, R, clamp, lerp, seg, ease, eout, ein, eback, V, vlerp, rnd, toon, mesh, box, cyl, sph, lights, skyDome, Toon, project, label, dashed, setCaptions, finish, paint, camera, aim } from './core.js';
import * as S from './sets.js';

const TM = await (await fetch('./timing.json')).json();
setCaptions(await (await fetch('./captions.json')).json());
const LAST = TM.lines[TM.lines.length - 1].t1;
const LT = (i) => TM.lines[i - 1].t0, LE = (i) => TM.lines[i - 1].t1, LF = (i, f) => lerp(LT(i), LE(i), f);
const TW = (l, w, f) => { const v = TM.w[`${l}:${w}`]; if (v === undefined) console.warn(`TW fallback ${l}:${w}`); return v === undefined ? LF(l, f) : v; };
const cam = camera(40); cam.near = 0.1; cam.far = 3000; cam.updateProjectionMatrix();
const blink = (t, ph = 0) => (((t * 0.9 + Math.abs(ph) * 0.37 + 0.6) % 2.7) > 2.57 ? 1 : 0);
const pop = (t, t0, d = 0.22) => (t < t0 ? 0 : eback(seg(t, t0, t0 + d)));
const INK = '#1b1b2f', GOLD = '#FFD23F', PAPER = 'rgba(255,241,214,0.96)', TEALC = '#2A7F88', REDC = '#B8402E', NAVY = 'rgba(16,22,48,0.88)';
const { GH } = S.K;
// cut points
const C = { b: LT(2) - 0.12, b2: TW(2, 'rule', 0.5) - 0.35, c: LT(3) - 0.12, d: LT(4) - 0.12, d2: TW(4, 'lock', 0.3) + 0.75, e: LT(5) - 0.12, f: LT(6) - 0.12, g: LT(7) - 0.12, h: TW(7, 'stamp', 0.75) - 0.3, i: LT(11) - 0.12, k: LT(13) - 0.12 };

// ---------- the one scene
const SC = new THREE.Scene(); SC.fog = new THREE.Fog(0xE4E8DE, 260, 1500);
const dome = skyDome(SC, [[0, '#4A8CCB'], [0.3, '#86BCE4'], [0.46, '#D8EAF2'], [0.5, '#F2F0E2'], [0.52, '#C9C79E'], [1, '#B9B98C']], 1400);
const dusk = skyDome(SC, [[0, '#5D7FB8'], [0.3, '#C9A2A6'], [0.44, '#F4C58A'], [0.5, '#FBE3B0'], [0.52, '#C2A874'], [1, '#A89A70']], 1390); dusk.visible = false;
const LG = lights(SC, { span: 26, pos: [50, 40, 65], sunI: 2.2, hemi: 1.3, sky: 0xE8F0FF, ground: 0xB0A884, sun: 0xFFF0D6 });
LG.sun.shadow.camera.far = 400; LG.sun.shadow.camera.updateProjectionMatrix(); LG.sun.shadow.bias = -0.0012;
const SUN = V(0.36, 0.72, 0.6).normalize();
function sunAt(x, y, z, span = 24) { LG.sun.target.position.set(x, y, z); LG.sun.position.set(x + SUN.x * 160, y + SUN.y * 160, z + SUN.z * 160); const c = LG.sun.shadow.camera; if (c.right !== span) { c.left = c.bottom = -span; c.right = c.top = span; c.updateProjectionMatrix(); } }
function light(ev = 0) {      // 0 afternoon, 1 evening
  LG.sun.color.setRGB(1, lerp(0.94, 0.74, ev), lerp(0.84, 0.48, ev)); LG.sun.intensity = lerp(2.2, 1.9, ev); LG.hemi.intensity = lerp(1.3, 0.95, ev); LG.hemi.color.setRGB(lerp(0.91, 0.98, ev), lerp(0.94, 0.82, ev), lerp(1, 0.74, ev));
  SUN.set(0.36, lerp(0.72, 0.3, ev), 0.6).normalize(); dome.visible = ev < 0.5; dusk.visible = ev >= 0.5; SC.fog.color.setRGB(lerp(0.9, 0.96, ev), lerp(0.91, 0.84, ev), lerp(0.87, 0.7, ev));
}
const WD = S.world(SC);
const gradeC = (() => { const c = document.createElement('canvas'); c.width = 64; c.height = 64; const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 64, 64); gr.addColorStop(0, '#FFF4DE'); gr.addColorStop(0.5, '#FBF8EE'); gr.addColorStop(1, '#E6ECF4'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return c; })();
const warmC = (() => { const c = document.createElement('canvas'); c.width = 64; c.height = 64; const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 64); gr.addColorStop(0, '#FFD9A8'); gr.addColorStop(1, '#F4C79A'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return c; })();
function shoot(o = {}) {
  [dome, dusk].forEach(d => d.position.set(cam.position.x, 0, cam.position.z)); R.render(SC, cam);
  if (o.blur) { ctx.fillStyle = '#C9D2C0'; ctx.fillRect(0, 0, W, H); ctx.filter = `blur(${o.blur}px)`; ctx.drawImage(document.getElementById('gl'), 0, 0); ctx.filter = 'none'; } else ctx.drawImage(document.getElementById('gl'), 0, 0);
  const gr = o.grade ?? 0.4; if (gr > 0) { ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = gr; ctx.drawImage(gradeC, 0, 0, W, H); ctx.restore(); }
  if (o.warm) { ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = o.warm; ctx.drawImage(warmC, 0, 0, W, H); ctx.restore(); }
}
const camR = (r, tg, az = 0, pitch = 0.1) => V(tg.x + r * Math.sin(az) * Math.cos(pitch), tg.y + r * Math.sin(pitch), tg.z + r * Math.cos(az) * Math.cos(pitch));

// ---------- cast
const ALL = [];
function mk(o = {}) {
  const c = new Toon(o); SC.add(c.mesh); c.mesh.visible = false;
  c.sh = mesh(new THREE.CircleGeometry(0.44 * (o.h ?? 2) / 2, 20), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.2, depthWrite: false }), { cast: false, recv: false, r: [-Math.PI / 2, 0, 0], to: SC }); c.sh.visible = false; ALL.push(c); return c;
}
function put(c, t, x, y, z, st = {}, o = {}) {
  c.mesh.visible = true; c.mesh.position.set(x, y, z); if (o.flat !== undefined) c.mesh.rotation.y = o.flat === true ? 0 : o.flat; else c.face(cam);
  c.draw(t, Object.assign({ armL: 0.25, armR: 0.25, armLen: 1, look: [0, 0], mouth: 'flat', brow: 0, tilt: 0, walk: 0, cutY: 640, stepL: 0, stepR: 0, blink: blink(t, x + z), kneel: false, hammer: false, bag: false }, st));
  c.sh.visible = o.sh !== false; c.sh.position.set(x, y + 0.03, z - 0.03); c.mesh.renderOrder = o.ro ?? 5; c.mesh.scale.x = o.sx ?? 1;
}
const hideAll = () => ALL.forEach(c => { c.mesh.visible = false; c.sh.visible = false; });
function cardPt(c, px, py) { const s = c.state, h = c.h, dx = px - 256, dy = py - 610, ct = Math.cos(s.tilt), sn = Math.sin(s.tilt), qx = 256 + dx * ct - dy * sn, qy = 610 + dx * sn + dy * ct, lx = (qx - 256) / 512 * 0.8 * h * c.mesh.scale.x, ly = (640 - qy) / 640 * h, ry = c.mesh.rotation.y; return V(c.mesh.position.x + lx * Math.cos(ry), c.mesh.position.y + ly, c.mesh.position.z - lx * Math.sin(ry)); }
function hand(c, sx, ext = 0) { const s = c.state, L = 108 * (s.armLen ?? 1) + ext, a = sx < 0 ? s.armL : s.armR; return cardPt(c, 256 + sx * (86 + Math.sin(a) * L), 320 + Math.cos(a) * L); }
// Hungarian border guards: olive uniform, peaked cap. The Austrian colonel: grey-green, a darker band.
const GUARD = (o = {}) => Object.assign({ kind: 'police', coat: '#6B7442', coatD: '#4E5530', belt: '#2E2E22', cap: '#6B7442', band: '#3C4226', hair: '#5A4632', face: '#F6D2B0', legs: '#59603A', boots: '#1b1b2f', h: 2.04 }, o);
const off = mk(GUARD({ stache: true, h: 2.08 })), offB = mk(GUARD({ back: true, h: 2.08 }));
const gdF = [mk(GUARD({ hair: '#3B2A20' })), mk(GUARD({ face: '#FFE0C4', hair: '#7A5A3A' })), mk(GUARD({ hair: '#2A2420', stache: true }))];
const gdB = gdF.map((g, i) => mk(Object.assign({}, g.o, { back: true })));
const col = mk({ kind: 'police', coat: '#7E8474', coatD: '#5E6456', belt: '#2E302A', cap: '#7E8474', band: '#3E4238', hair: '#B9B2A0', face: '#F6D2B0', legs: '#5C6254', boots: '#1b1b2f', stache: true, h: 2.04 });
// the father with the pram in frame 0: summer shirt, jeans, white trainers, a rucksack
const dad = mk({ kind: 'man', coat: '#8DB3D9', coatD: '#6A90B6', hair: '#7A5230', face: '#FFE2C6', legs: '#3A4E7A', boots: '#ECE8DC', pack: '#C2873E', packD: '#A06A2A', h: 2.0 });
const visM = mk({ kind: 'man', coat: '#B9B3A6', coatD: '#99938A', hair: '#5A4632', face: '#F8D8B8', legs: '#6E6A62', boots: '#3A2E26', h: 2.0, back: true }), visW = mk({ kind: 'woman', coat: '#3E7F86', coatD: '#2E5F66', apron: '#4E8F96', hair: '#3B2A20', face: '#FFE2C6', legs: '#E2C4A8', boots: '#5A3A2A', h: 1.9, back: true });
const DEL = [0, 1, 2, 3].map(i => mk([{ kind: 'man', coat: '#5A6478', coatD: '#424A5A', hair: '#B9B2A0', face: '#F8D8B8', legs: '#3E4450', boots: '#1b1b2f', h: 2.0 }, { kind: 'woman', coat: '#9A4E5E', coatD: '#7A3A48', apron: '#AA5E6E', hair: '#C9A060', face: '#FFE2C6', legs: '#E2C4A8', boots: '#3A2A26', h: 1.9 }, { kind: 'man', coat: '#6E6A5E', coatD: '#4E4A42', hair: '#3B2A20', face: '#FFE0C4', legs: '#3E3E46', boots: '#1b1b2f', stache: true, h: 2.0 }, { kind: 'man', coat: '#4E5E6E', coatD: '#3A4652', hair: '#6A4A2C', face: '#F6D2B0', legs: '#3A3A44', boots: '#1b1b2f', h: 1.98 }][i]));
const trav = mk({ h: 1.95 });
// the crowd: East Germans in summer clothes, many with rucksacks; two push prams, one carries a child on his shoulders
const SHIRT = ['#E07A5F', '#81B29A', '#F2CC8F', '#9C89B8', '#5FA8D3', '#E9C46A', '#F4A261', '#90BE6D', '#D17A9A', '#7AA6C2', '#C9B79C', '#EF8354'];
const r0 = rnd(1989);
const CROWD = Array.from({ length: 26 }, (_, i) => {
  const woman = i % 3 === 1, kid = i === 9;
  const o = woman ? { kind: 'woman', coat: SHIRT[i % 12], coatD: SHIRT[(i + 5) % 12], apron: SHIRT[(i + 3) % 12], hair: ['#C9A060', '#5A3A22', '#8A5A3A', '#2A2420'][i % 4], face: '#FFE2C6', legs: '#E2C4A8', boots: '#ECE8DC', h: 1.86 + 0.06 * r0() }
    : { kind: 'man', coat: SHIRT[i % 12], coatD: SHIRT[(i + 7) % 12], hair: ['#7A5230', '#3B2A20', '#C9A060', '#5A4632'][i % 4], face: '#FFE2C6', legs: ['#3A4E7A', '#4A4A52', '#6A5A48'][i % 3], boots: '#ECE8DC', h: 1.94 + 0.1 * r0() };
  if (i % 2 === 0 || i % 5 === 0) { o.pack = ['#C2873E', '#4E7A5A', '#A44A3A', '#3E5A8A'][i % 4]; o.packD = '#5A4030'; }
  const c = mk(o), b = mk(Object.assign({}, o, { back: true }));
  const pr = (i === 4 || i === 13 || i === 22) ? S.pram(SC) : null; if (pr) { pr.visible = false; }
  return { c, b, pr, kid: kid ? mk({ kind: 'child', coat: '#F2CC8F', coatD: '#D2AC6F', hair: '#C9A060', face: '#FFE6CC', legs: '#5FA8D3', boots: '#ECE8DC', h: 1.15 }) : null,
    zs: -14 + 28 * r0(), xs: -36 - 6 * r0(), zg: -0.05 + 1.45 * r0(), ze: -6 + 12 * r0(), xe: 24 + 5 * r0(), v: 2.6 + 1.0 * r0(), s0: (i * 0.618 + 0.13 * r0()) % 1, ph: r0() * 6 };
});
const pramA = S.pram(SC); pramA.visible = false;

// a member's path: meadow, the gate (x = 0 at z = zg), into Austria. Returns position and heading.
function pathPts(m) { return [[m.xs, m.zs], [-6, m.zg * 0.8], [0, m.zg], [5, m.zg], [m.xe, m.ze]]; }
function along(m, s) {
  const P = pathPts(m); let L = 0; const seglen = []; for (let i = 0; i < P.length - 1; i++) { const d = Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]); seglen.push(d); L += d; }
  s = ((s % L) + L) % L; let i = 0; while (i < seglen.length - 1 && s > seglen[i]) { s -= seglen[i]; i++; } const k = Math.min(1, s / seglen[i]);
  const x = lerp(P[i][0], P[i + 1][0], k), z = lerp(P[i][1], P[i + 1][1], k); return { x, z, dx: (P[i + 1][0] - P[i][0]) / seglen[i], dz: (P[i + 1][1] - P[i][1]) / seglen[i], L };
}
// draw the crowd. mode 'approach': each member is short of the gate (s grows from s0 toward the gate); 'stream': a loop through the gate.
// back: true when the camera looks along +x (members walk away... ) is never needed: they always face the camera or walk across it.
function crowd(t, mode, o = {}) {
  CROWD.forEach((m, i) => {
    if (o.only && !o.only(i)) return;
    let p;
    if (mode === 'approach') { const P = pathPts(m), d0 = Math.hypot(P[1][0] - P[0][0], P[1][1] - P[0][1]); p = along(m, Math.min(d0 + (o.cap ?? -4), d0 * (0.08 + 0.6 * m.s0) + m.v * 0.6 * (t - C.e))); }
    else { const L = along(m, 0).L; p = along(m, m.s0 * L + m.v * (t - (o.t0 ?? 0))); }
    if (o.clipX && (p.x < o.clipX[0] || p.x > o.clipX[1])) return;
    const run = t * (6.5 + m.v) + m.ph, card = (o.backward ? m.b : m.c);
    if (m.pr) { const hx = p.x - p.dx * 0.15, hz = p.z - p.dz * 0.15; put(card, t, hx, 0, hz, { walk: run * 0.8, armL: 0.55, armR: 0.55, armLen: 0.9, look: [Math.sign(p.dx) * 0.6, 0.1], mouth: 'flat', brow: 0.3 }); m.pr.visible = true; m.pr.position.set(p.x + p.dx * 0.95, 0, p.z + p.dz * 0.95); m.pr.rotation.y = Math.atan2(-p.dz, p.dx); }
    else put(card, t, p.x, 0, p.z, { walk: run, armL: 0.35 + 0.35 * Math.sin(run), armR: 0.35 - 0.35 * Math.sin(run), look: [Math.sign(p.dx) * 0.5, 0.05], mouth: i % 4 === 0 ? 'smile' : 'flat', brow: 0.3, tilt: 0.05 * Math.sign(p.dx) });
    if (m.kid) { put(m.kid, t, p.x, card.h * 0.66, p.z + 0.02, { armL: 1.2, armR: 1.2, look: [0.6, -0.2], mouth: 'smile' }, { sh: false, ro: 6 }); }
  });
}
const hidePrams = () => { CROWD.forEach(m => { if (m.pr) m.pr.visible = false; }); pramA.visible = false; };

// ---------- screen-space labels and props
const ppm = (p) => 960 / Math.tan(cam.fov * Math.PI / 360) / Math.max(0.5, cam.position.distanceTo(p));
function ring(x, y, r, t, col = '#FFFFFF', lw = 8) { ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.setLineDash([16, 11]); ctx.lineDashOffset = -t * 40; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke(); ctx.restore(); }
function ringAt(p, rm, t, k, col = GOLD, minR = 34) { if (k <= 0) return; const q = project(p, cam), r = Math.max(minR, ppm(p) * rm) * eback(clamp(k)); ctx.save(); ctx.globalAlpha = 0.2; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(q[0], q[1], r, 0, 7); ctx.fill(); ctx.restore(); ring(q[0], q[1], r, t, INK, 13); ring(q[0], q[1], r, t, col, 8); }
function fitSize(text, size, weight, maxw = W - 100) { ctx.font = `${weight} ${size}px Inter`; while (ctx.measureText(text).width + size * 0.9 > maxw && size > 22) { size--; ctx.font = `${weight} ${size}px Inter`; } return size; }
function top(text, y, t0, t, o = {}) { const k = pop(t, t0); if (k <= 0) return; const size = fitSize(text, o.size ?? 40, o.weight ?? 800, o.maxw); label(text, o.x ?? W / 2, y, Object.assign({ bg: NAVY, fit: true }, o, { size, scale: k })); }
const paper = (o = {}) => Object.assign({ bg: PAPER, color: INK, border: INK, weight: 700 }, o);
function plate(lines, y, t0, t, o = {}) {
  const k = pop(t, t0); if (k <= 0) return; let size = o.size ?? 34; const wt = o.weight ?? 700, mw = () => { ctx.font = `${wt} ${size}px Inter`; return Math.max(...lines.map(l => ctx.measureText(l).width)); }; let w = mw(); while (w + size * 1.3 > W - 84 && size > 22) { size--; w = mw(); }
  const lh = size * 1.34, hh = lh * lines.length + size * 0.62; ctx.save(); ctx.globalAlpha = o.a ?? 1; ctx.translate(o.x ?? W / 2, y); ctx.rotate(o.rot ?? 0); ctx.scale(k, k);
  ctx.fillStyle = o.bg ?? PAPER; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.roundRect(-w / 2 - size * 0.65, -hh / 2, w + size * 1.3, hh, size * 0.45); ctx.fill(); ctx.stroke();
  ctx.fillStyle = o.color ?? INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = `${wt} ${size}px Inter`; lines.forEach((l, i) => ctx.fillText(l, 0, (i - (lines.length - 1) / 2) * lh + 2)); ctx.restore();
}
function prop(p, fn, rot = 0, sc = 1) { const q = project(p, cam); if (q[2] > 1) return; const u = ppm(p) * sc; ctx.save(); ctx.translate(q[0], q[1]); ctx.rotate(rot); ctx.lineJoin = ctx.lineCap = 'round'; ctx.strokeStyle = INK; fn(u); ctx.restore(); }
// an open palm held up: "stop". It never touches anyone.
const palmProp = (p, flip = 1) => prop(p, (u) => { ctx.scale(flip, 1); ctx.lineWidth = u * 0.03; ctx.fillStyle = '#F6D2B0'; ctx.beginPath(); ctx.roundRect(-u * 0.068, -u * 0.14, u * 0.136, u * 0.25, u * 0.05); ctx.fill(); ctx.stroke(); ctx.beginPath(); [-0.034, 0, 0.034].forEach(x => { ctx.moveTo(u * x, -u * 0.14); ctx.lineTo(u * x, -u * 0.035); }); ctx.lineWidth = u * 0.015; ctx.stroke(); ctx.lineWidth = u * 0.03; ctx.beginPath(); ctx.ellipse(u * 0.088, u * 0.03, u * 0.03, u * 0.058, -0.5, 0, 7); ctx.fill(); ctx.stroke(); });
function tick(c, dir, t) { const m = cardPt(c, 256 + dir * 112, 258), q = project(m, cam), u = ppm(m) * (c.h / 2), ph = Math.floor(t * 9) % 2; ctx.save(); ctx.lineCap = 'round'; [-0.55, 0, 0.55].forEach((a, i) => { const r0 = u * (0.03 + 0.012 * ph), r1 = u * (0.105 + 0.03 * ((i + ph) % 2)); ctx.beginPath(); ctx.moveTo(q[0] + dir * Math.cos(a) * r0, q[1] + Math.sin(a) * r0); ctx.lineTo(q[0] + dir * Math.cos(a) * r1, q[1] + Math.sin(a) * r1); ctx.strokeStyle = INK; ctx.lineWidth = u * 0.042; ctx.stroke(); ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = u * 0.02; ctx.stroke(); }); ctx.restore(); }
function leader(x0, y0, p, a = 1) { const q = Array.isArray(p) ? p : project(p, cam); ctx.save(); ctx.globalAlpha = a; ctx.lineCap = 'round'; ctx.setLineDash([4, 12]); ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(q[0], q[1]); ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.stroke(); ctx.strokeStyle = '#FFF1D6'; ctx.lineWidth = 5; ctx.stroke(); ctx.restore(); }
function names(a = 1, y = 318) { const x = clamp(project(V(0, 2.6, -1.8), cam)[0], 420, 660); label('HUNGARY', x - 22, y, { size: 42, align: 'right', bg: 'rgba(16,22,48,0.9)', a }); label('AUSTRIA', x + 22, y, { size: 42, align: 'left', bg: 'rgba(16,22,48,0.9)', a }); }

// ---------- resets
function begin(t, o = {}) {
  hideAll(); hidePrams(); WD.near(o.near ?? true); WD.nearPost.visible = o.nearPost ?? true; WD.dash.visible = o.dash ?? true; WD.gate.open(o.gate ?? 1.55); WD.gate.lock.visible = o.lock ?? false; light(o.ev ?? 0); WD.wave(t);
  cam.fov = o.fov ?? 40; cam.updateProjectionMatrix();
}

// =====================================================================  lines 1 and 2, FRAME 0: the gate from the side.
// Left (Hungary): a father in a summer shirt with a rucksack pushes a pram at the line. Right (Austria side of the line): the officer, palm raised, no contact.
// The dashed line under the pram's nose. The fence runs away from us in the middle of the frame; the open gate leaf lies behind the officer.
const DX = -0.98, OX = 0.5;
function pair(t, o = {}) {
  const push = o.push ?? 1, up = o.up ?? 1, k = o.k ?? 0;
  const dx = DX + 0.05 * Math.sin(t * 2.3) * push + (o.dx ?? 0);
  put(dad, t, dx, 0, 0.1, Object.assign({ armR: 0.95, armL: 0.75, armLen: 0.95, look: [0.9, -0.05], mouth: o.dm ?? 'flat', brow: 0.55, tilt: 0.07, stepR: 0.25 + 0.15 * Math.sin(t * 4.6), walk: t * 3 }, o.d));
  pramA.visible = true; pramA.position.set(dx + 0.86, 0, 0.12); pramA.rotation.y = 0;
  put(off, t, OX + (o.ox ?? 0), 0, 0.0, Object.assign({ armL: lerp(0.4, 1.45, up) + 0.015 * Math.sin(t * 5), armLen: 0.88, armR: 0.2, look: [-0.9, 0.05], mouth: 'flat', brow: -0.45, tilt: -0.04 }, o.p));
}
function bgFolk(t) {      // far behind in Hungary: a few more people hurrying toward the gate across the meadow
  [[2, -4.8, -9.5], [5, -3.6, -13], [7, -6.2, -16], [11, -2.4, -19]].forEach(([i, x, z], k) => { const m = CROWD[i]; put(m.c, t, x + 0.6 * (t % 9), 0, z, { walk: t * 9 + k, armL: 0.35 + 0.3 * Math.sin(t * 9 + k), armR: 0.35 - 0.3 * Math.sin(t * 9 + k), look: [0.6, 0] }); });
}
function camA(k) { const tg = V(-0.24, 0.68, 0); cam.fov = 44; cam.updateProjectionMatrix(); aim(cam, camR(lerp(5.75, 5.45, k), tg, 0, 0.12), tg); }
function sA(t) {
  begin(t, { near: false, nearPost: false }); const k = seg(t, 0, C.b); sunAt(0, 1, 0, 14);
  camA(ease(k)); cam.updateMatrixWorld();
  pair(t, { up: eout(seg(t, -0.3, 0.45)) }); bgFolk(t);
  shoot();
  palmProp(hand(off, -1), -1);
  names();
  label('dramatized', W - 132, 250, { size: 30, weight: 700, bg: 'rgba(16,22,48,0.7)', a: 0.9 });
}
// line 2a: the same two, closer; "Behind him is Austria, and the West."
function sB(t) {
  begin(t, { near: false, nearPost: false }); const k = seg(t, C.b, C.b2); sunAt(0, 1, 0, 14);
  const tg = V(-0.2, 0.85, 0); aim(cam, camR(lerp(5.7, 5.4, ease(k)), tg, 0.04, 0.14), tg, 0.003 * Math.sin(t * 1.6)); cam.updateMatrixWorld();
  pair(t, { d: { brow: 0.7, mouth: 'o' }, p: { brow: -0.3 } }); bgFolk(t);
  shoot();
  palmProp(hand(off, -1), -1);
  names(1, 318);
  { const tw = TW(2, 'west', 0.4), kk = pop(t, tw - 0.1), q = project(V(2.4, 1.6, -3), cam); if (kk > 0) { ctx.save(); ctx.globalAlpha = clamp(kk); ctx.lineCap = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(W - 330, 560); ctx.lineTo(W - 150, 560); ctx.stroke(); ctx.strokeStyle = GOLD; ctx.lineWidth = 9; ctx.stroke(); ctx.fillStyle = GOLD; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(W - 120, 560); ctx.lineTo(W - 158, 536); ctx.lineTo(W - 158, 584); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); top('to the West', 470, tw - 0.1, t, { size: 36, x: W - 220, bg: TEALC }); } }
}
// line 2b: closer on the officer, the father at the frame edge; the rule as he gave it
function sB2(t) {
  begin(t, { near: false, nearPost: false }); const k = seg(t, C.b2, C.c); sunAt(0, 1, 0, 12);
  const tg = V(-0.12, 1.12, 0); aim(cam, camR(lerp(4.4, 4.15, ease(k)), tg, -0.12, 0.08), tg, 0.003 * Math.sin(t * 1.9)); cam.updateMatrixWorld();
  pair(t, { d: { brow: 0.7, mouth: 'flat' }, p: { brow: lerp(-0.45, 0.2, seg(t, TW(2, 'warning', 0.8), TW(2, 'warning', 0.8) + 0.6)), look: [-0.9, 0.15] } });
  shoot();
  palmProp(hand(off, -1), -1);
  plate(['the rule: a shout, then a warning shot', '(his own account, 2019)'], 1345, TW(2, 'shout', 0.62) - 0.15, t, { size: 36 });
}

// =====================================================================  line 3 and the start of 4: close on the old padlock; bolt cutters close on its shackle (the preparations)
function blurBack(t, tint = 'rgba(236,232,214,0.42)') { [dome, dusk].forEach(d => d.position.set(cam.position.x, 0, cam.position.z)); R.render(SC, cam); ctx.filter = 'blur(18px)'; ctx.drawImage(document.getElementById('gl'), -30, -30, W + 60, H + 60); ctx.filter = 'none'; ctx.fillStyle = tint; ctx.fillRect(0, 0, W, H); }
function padlock(x, y, sc, cut, rust = 1, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc); ctx.lineJoin = ctx.lineCap = 'round';
  // shackle (cut: the right leg is severed and the shackle swings)
  ctx.strokeStyle = INK; ctx.lineWidth = 46; ctx.beginPath(); ctx.moveTo(-70, 0); ctx.lineTo(-70, -120); ctx.arc(0, -120, 70, Math.PI, cut > 0 ? Math.PI * (2 - 0.18 * cut) : 2 * Math.PI); if (!cut) ctx.lineTo(70, 0); ctx.stroke();
  ctx.strokeStyle = rust ? '#8A7A66' : '#C9CCD0'; ctx.lineWidth = 30; ctx.stroke();
  // body
  ctx.fillStyle = rust ? '#7A5E3E' : '#B89A4A'; ctx.strokeStyle = INK; ctx.lineWidth = 12; ctx.beginPath(); ctx.roundRect(-118, -20, 236, 200, 26); ctx.fill(); ctx.stroke();
  if (rust) { const r = rnd(4); for (let i = 0; i < 40; i++) { ctx.fillStyle = `rgba(${r() < 0.5 ? '150,70,30' : '60,40,20'},${0.25 + r() * 0.3})`; ctx.beginPath(); ctx.arc(-100 + r() * 200, r() * 170, 4 + r() * 12, 0, 7); ctx.fill(); } }
  ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(0, 70, 18, 0, 7); ctx.fill(); ctx.fillRect(-7, 70, 14, 46);
  ctx.restore();
}
function cutters(x, y, sc, close, rot = -0.5) {      // long-handled bolt cutters, jaws at (x, y); close 0 open, 1 shut
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc); ctx.lineJoin = ctx.lineCap = 'round'; const a = lerp(0.32, 0.04, close);
  [-1, 1].forEach(s => { ctx.save(); ctx.rotate(s * a); ctx.strokeStyle = INK; ctx.lineWidth = 34; ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(700, 0); ctx.stroke(); ctx.strokeStyle = '#3E5A8A'; ctx.lineWidth = 20; ctx.beginPath(); ctx.moveTo(330, 0); ctx.lineTo(700, 0); ctx.stroke(); ctx.strokeStyle = '#9AA0A4'; ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(330, 0); ctx.stroke(); ctx.fillStyle = '#9AA0A4'; ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(-90, -s * 6); ctx.lineTo(0, -s * 34); ctx.lineTo(30, 0); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); });
  ctx.fillStyle = '#6E6A5E'; ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(60, 0, 26, 0, 7); ctx.fill(); ctx.stroke();
  // two hands on the handles
  [-1, 1].forEach(s => { const hx = 610 * Math.cos(s * a), hy = 610 * Math.sin(s * a); ctx.fillStyle = '#F6D2B0'; ctx.beginPath(); ctx.ellipse(hx, hy, 70, 56, s * a, 0, 7); ctx.fill(); ctx.stroke(); ctx.strokeStyle = '#6B7442'; ctx.lineWidth = 70; ctx.beginPath(); ctx.moveTo(hx + 70, hy); ctx.lineTo(hx + 260, hy + s * 30); ctx.stroke(); ctx.strokeStyle = INK; ctx.lineWidth = 10; });
  ctx.restore();
}
function sC(t) {
  begin(t, { fov: 30, gate: 0, lock: true }); sunAt(0, 1, 0, 12);
  aim(cam, V(3.2, 1.3, 3.2), V(0, 1.0, 0.4)); cam.updateMatrixWorld(); blurBack(t);
  // the gate's steel bar and latch, big, across the frame
  ctx.save(); ctx.fillStyle = '#4A5446'; ctx.strokeStyle = INK; ctx.lineWidth = 12; ctx.beginPath(); ctx.roundRect(-40, 600, W + 80, 90, 10); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.roundRect(300, 560, 120, 170, 14); ctx.fill(); ctx.stroke(); ctx.restore();
  const tk = TW(3, 'key', 0.85), lx = 520 + 6 * Math.sin(t * 1.3); padlock(lx, 760, 1.05, 0, 1, 0.06 * Math.sin(t * 2));
  const ap = ease(seg(t, C.c + 0.4, LE(3))); cutters(lerp(1200, lx + 70, ap), lerp(500, 660, ap), 1.0, 0, -0.62);
  plate(['the key could not be found', '(Austrian interior ministry, 2014)'], 1345, tk - 0.3, t, { size: 36 });
}
// line 4a: the jaws close, the old lock drops; a new padlock is hung in its place
function sD(t) {
  begin(t, { fov: 30, gate: 0, lock: true }); sunAt(0, 1, 0, 12);
  aim(cam, V(3.2, 1.3, 3.2), V(0, 1.0, 0.4)); cam.updateMatrixWorld(); blurBack(t);
  ctx.save(); ctx.fillStyle = '#4A5446'; ctx.strokeStyle = INK; ctx.lineWidth = 12; ctx.beginPath(); ctx.roundRect(-40, 600, W + 80, 90, 10); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.roundRect(300, 560, 120, 170, 14); ctx.fill(); ctx.stroke(); ctx.restore();
  const tl = TW(4, 'lock', 0.3), cl = ease(seg(t, tl - 0.25, tl + 0.05)), fall = ein(seg(t, tl + 0.1, tl + 0.55)), nw = eout(seg(t, tl + 0.4, C.d2 - 0.05));
  if (fall < 1) padlock(520 + 80 * fall, 760 + 900 * fall, 1.05, cl > 0.95 ? 1 : 0, 1, 0.9 * fall);
  if (nw > 0) padlock(520, lerp(-300, 760, nw), 1.05, 0, 0, 0);
  cutters(lerp(590, 1150, ein(seg(t, tl + 0.15, tl + 0.6))), lerp(660, 420, ein(seg(t, tl + 0.15, tl + 0.6))), 1.0, cl, -0.62);
  if (nw > 0.3) plate(['the old lock cut off, a new one hung', '(Austrian interior ministry, 2014)'], 1345, tl + 0.45, t, { size: 36 });
}
// line 4b, FIRST WIDE VIEW: the gate from above on the Austrian side; the picnic far off in Hungary; a delegation walks up the road from Austria
function sD2(t) {
  begin(t, { fov: 44, gate: 1.55, lock: false }); const k = ease(seg(t, C.d2, C.e)); sunAt(-10, 0, -6, 60);
  aim(cam, vlerp(V(15, 8.5, 13), V(14, 10.5, 16), k), vlerp(V(-12, 0, -7), V(-14, 0, -8), k)); cam.updateMatrixWorld();
  put(off, t, -0.7, 0, -0.9, { look: [0.6, 0] }); gdF.forEach((g, i) => put(g, t, -1.2 - 0.7 * i, 0, -1.6 + 0.4 * i, { look: [0.7, 0] }));
  DEL.forEach((d, i) => put(d, t, 5.2 + 1.1 * i - 0.9 * (t - C.d2), 0, -0.5 + (i % 2) * 0.9, { walk: t * 7 + i, look: [-0.7, 0], mouth: 'smile' }));
  shoot();
  { const g = project(V(0, 0.2, 0), cam); ringAt(V(0, 1.0, 0), 1.6, t, seg(t, C.d2 + 0.15, C.d2 + 0.4)); }
  top('3 p.m.: the gate opens for a delegation', 330, C.d2 + 0.25, t, { size: 38 });
  plate(['permit: up to 100 people', '(his own account)'], 1345, TW(4, 'hundred', 0.5) - 0.2, t, { size: 38 });
  { const q = project(V(-70, 3, -40), cam); top('the picnic', clamp(q[1] - 60, 420, 1200), C.d2 + 0.8, t, { size: 34, x: clamp(q[0], 140, W - 140), bg: TEALC }); }
}

// =====================================================================  line 5: over the officer's shoulder toward Hungary. The road and the meadow fill with people running at the gate.
function sE(t) {
  begin(t, { fov: 38, gate: 1.55 }); const k = seg(t, C.e, C.f); sunAt(-14, 0, 0, 40);
  const tg = V(-24, 1.05, 0.95); aim(cam, vlerp(V(3.6, 1.85, 0.98), V(3.3, 1.82, 0.97), ease(k)), tg); cam.updateMatrixWorld();
  put(offB, t, 0.3, 0, 0.5, { armL: 0.3, armR: 0.25 });
  crowd(t, 'approach', { cap: -4, clipX: [-90, -1.2] });
  shoot();
  plate(['about 150 in the first wave', '(Austrian interior ministry)'], 1345, TW(5, 'crowd', 0.2) + 0.1, t, { size: 36 });
  { const kk = pop(t, TW(5, 'prams', 0.8) - 0.1); if (kk > 0) { const m = CROWD[4]; ringAt(m.pr.position.clone().add(V(0, 0.6, 0)), 0.9, t, kk, GOLD, 40); } }
}
// line 6: close on the officer's face and raised hand; the crowd a blur behind him (a soft sharp patch around him); the hand sinks at the end of the line
const OFFC = document.createElement('canvas'); OFFC.width = W; OFFC.height = H; const og = OFFC.getContext('2d');
function sharpPatch(c) {      // after a blurred draw: the sharp render, masked softly around card c, on top
  og.globalCompositeOperation = 'source-over'; og.clearRect(0, 0, W, H); og.drawImage(document.getElementById('gl'), 0, 0);
  const tp = project(cardPt(c, 256, 40), cam), bt = project(cardPt(c, 256, 600), cam), cx = (tp[0] + bt[0]) / 2, cy = (tp[1] + bt[1]) / 2, hh = Math.abs(bt[1] - tp[1]);
  og.globalCompositeOperation = 'destination-in'; og.save(); og.translate(cx, cy); og.scale(0.62, 1); const gr = og.createRadialGradient(0, 0, hh * 0.36, 0, 0, hh * 0.66); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); og.fillStyle = gr; og.fillRect(-W * 2, -H, W * 4, H * 2); og.restore(); og.globalCompositeOperation = 'source-over';
  ctx.drawImage(OFFC, 0, 0);
}
function sFfull(t) {
  begin(t, { fov: 26, gate: 1.55 }); const k = seg(t, C.f, C.g); sunAt(0, 1, 0, 12);
  cam.fov = 34; cam.updateProjectionMatrix(); aim(cam, V(lerp(5.4, 5.0, ease(k)), 1.5, 0.95), V(-20, 1.15, 0.1), 0.004 * Math.sin(t * 1.4)); cam.updateMatrixWorld();
  const sink = ease(seg(t, TW(6, 'stop', 0.9) - 0.6, LE(6) + 0.2));
  crowd(t, 'approach', { cap: -1, clipX: [-70, -0.8] });
  put(off, t, 0.0, 0, 0.45, { armL: lerp(1.45, 0.3, sink), armLen: 0.88, armR: 0.2, look: [-0.6, lerp(0.05, 0.3, sink)], mouth: 'flat', brow: lerp(-0.45, 0.55, sink), tilt: -0.02 * sink });
  shoot({ blur: 10, grade: 0 }); sharpPatch(off);
  { ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = 0.35; ctx.drawImage(gradeC, 0, 0, W, H); ctx.restore(); }
  palmProp(hand(off, -1), -1);
  plate(['a panic would have meant violence nobody could stop', '(his own account, 2019)'], 1345, TW(6, 'panic', 0.6) - 0.2, t, { size: 34 });
}

// =====================================================================  line 7a: the turn. From the Austrian side: the guards watch the crowd (backs to us); he sweeps his arm toward Austria; they turn round.
const GZ = [-1.45, -0.95, -0.45];
function sG(t) {
  begin(t, { fov: 40, gate: 1.55 }); const k = seg(t, C.g, C.h); sunAt(0, 1, 0, 16);
  const tg = V(-2.4, 0.95, -0.5); aim(cam, vlerp(V(6.2, 3.2, 3.5), V(5.7, 3.0, 3.2), ease(k)), tg); cam.updateMatrixWorld();
  const tor = TW(7, 'order', 0.3), sw = ease(seg(t, tor - 0.1, tor + 0.5)), tt = TW(7, 'turn', 0.6), flip = seg(t, tt - 0.15, tt + 0.3);
  put(off, t, 0.35, 0, 0.55, { armR: lerp(0.3, 1.65, sw) - 0.4 * ease(seg(t, tor + 0.6, tor + 1.2)), armL: 0.25, look: [lerp(-0.8, 0.8, sw), 0], mouth: sw > 0.2 && sw < 1 ? 'o' : 'flat', brow: 0.3 });
  GZ.forEach((z, i) => { const f = clamp(flip * 3 - i * 0.6), sq = Math.abs(Math.cos(Math.PI * f)), front = f >= 0.5; put(front ? gdF[i] : gdB[i], t, -0.75 - 0.35 * i, 0, z, { look: [0.3, 0.1], armL: 0.3, armR: 0.3 }, { sx: Math.max(0.05, sq) }); });
  crowd(t, 'approach', { cap: 1.5, clipX: [-70, -1.6] });
  shoot();
  top('he told his men to turn around', 330, tor + 0.2, t, { size: 38 });
  plate(['(his own account, 2019)'], 1345, tor + 0.3, t, { size: 34 });
}

// =====================================================================  THE HERO: lines 7b to 10, ONE continuous camera move.
// Start: a passport in the extreme foreground, the stamp comes down (ChatGPT's never-seen shot), the guards behind it face us, the crowd blurred;
// the focus pulls to the crowd pouring past the guards' backs; the camera rises over their caps, turns with the stream across the line into Austria,
// passes the colonel who runs after them and calls, then rises high over the fence across the fields; the light turns to evening.
const tStamp = TW(7, 'stamp', 0.75) + 0.05, tPull = tStamp + 0.55, tRise = LT(8) + 0.2, tTurn = LT(8) + 1.3, tCol = LT(9) - 0.4, tHigh = LE(9) + 0.1, tTop = LT(11) + 0.6;
function heroCam(t) {
  const p0 = V(3.3, 1.35, -0.95), l0 = V(-0.4, 1.35, -0.95);                         // low, behind a visitor's passport, looking at the guards
  const p1 = V(3.6, 3.6, -2.4), l1 = V(-6, 0.9, 0.4);                                // over the guards' caps, the stream pouring at us
  const p2 = V(1.2, 2.5, 7.2), l2 = V(9.5, 1.0, 1.2);                                // turned round: travelling with the stream into Austria
  const p3 = V(-14, 70, 78), l3 = V(2, 0, -8);                                       // high, the fence across the fields
  const a = ease(seg(t, tRise, tTurn)), b = ease(seg(t, tTurn, tTurn + 2.0)), c = ease(seg(t, tHigh - 0.3, tTop + 1.2)), d = seg(t, tTop + 1.2, C.k);
  let p = vlerp(p0, p1, a), l = vlerp(l0, l1, a);
  if (b > 0) {      // the turn: the camera crosses over the road from the south side to the north side; the target runs along the stream through the gate
    const bz = (A, B, Cc, u) => vlerp(vlerp(A, B, u), vlerp(B, Cc, u), u);
    p = bz(p1, V(8.0, 7.5, 5.0), p2, b); l = bz(l1, V(2.0, 0.8, 0.4), l2, b);
  }
  if (t > tCol) p = p.add(V(1.6 * seg(t, tCol, tHigh), 0, -0.4 * seg(t, tCol, tHigh)));
  if (c > 0) { p = vlerp(p, p3, c); l = vlerp(l, l3, c); }
  p = p.add(V(0, 6 * d, 6 * d));
  aim(cam, p, l);
}
function stampHand(t) {      // the foreground: an open passport held out, a hand brings the stamp down
  const k = seg(t, tStamp - 0.45, tStamp), up = t < tStamp ? 1 - ease(k) : ease(seg(t, tStamp + 0.12, tStamp + 0.5)), out = ease(seg(t, tRise - 0.3, tRise + 0.7));
  const px = 330, py = 1500 + 900 * out; if (py > H + 400) return;
  ctx.save(); ctx.translate(px, py); ctx.rotate(-0.12); ctx.lineJoin = 'round';
  ctx.fillStyle = '#7A2430'; ctx.strokeStyle = INK; ctx.lineWidth = 12; ctx.beginPath(); ctx.roundRect(-300, -190, 600, 380, 26); ctx.fill(); ctx.stroke();       // cover
  ctx.fillStyle = '#F7F0DC'; ctx.beginPath(); ctx.roundRect(-280, -172, 560, 344, 14); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, -172); ctx.lineTo(0, 172); ctx.lineWidth = 6; ctx.stroke();
  ctx.strokeStyle = '#B8B0A0'; ctx.lineWidth = 6; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(-250, -110 + i * 50); ctx.lineTo(-40, -110 + i * 50); ctx.stroke(); }
  if (t >= tStamp) { ctx.save(); ctx.translate(140, 20); ctx.rotate(0.12); ctx.globalAlpha = 0.85; ctx.strokeStyle = '#C8372D'; ctx.lineWidth = 9; ctx.beginPath(); ctx.roundRect(-95, -62, 190, 124, 18); ctx.stroke(); ctx.beginPath(); ctx.roundRect(-78, -46, 156, 92, 12); ctx.stroke(); ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-50, -10); ctx.lineTo(50, -10); ctx.moveTo(-50, 16); ctx.lineTo(20, 16); ctx.stroke(); ctx.restore(); }
  // the holder's hand at the left edge, the guard's hand with the stamp from above
  ctx.fillStyle = '#F8D8B8'; ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.beginPath(); ctx.ellipse(-300, 40, 70, 110, 0.2, 0, 7); ctx.fill(); ctx.stroke();
  const sy = lerp(-30, -620, up); ctx.fillStyle = '#5A3A26'; ctx.beginPath(); ctx.roundRect(90, sy - 260, 100, 170, 30); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#2E2E22'; ctx.beginPath(); ctx.roundRect(55, sy - 100, 170, 70, 10); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.lineWidth = 132; ctx.beginPath(); ctx.moveTo(170, sy - 330); ctx.lineTo(700, sy - 760); ctx.stroke(); ctx.strokeStyle = '#6B7442'; ctx.lineWidth = 112; ctx.stroke(); ctx.lineCap = 'butt'; ctx.fillStyle = '#F6D2B0'; ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.beginPath(); ctx.ellipse(140, sy - 300, 92, 76, -0.6, 0, 7); ctx.fill(); ctx.stroke();
  ctx.restore();
}
function sH(t) {
  const ev = ease(seg(t, LT(10) - 0.5, tTop + 1.0));
  begin(t, { fov: t < tHigh ? lerp(34, 44, seg(t, tRise, tTurn)) : 44, gate: 1.55, ev: 0 }); light(ev); heroCam(t); cam.updateMatrixWorld(); sunAt(cam.position.y > 20 ? 0 : 2, 0, cam.position.y > 20 ? -4 : 0, cam.position.y > 20 ? 90 : 20);
  // the three guards, facing Austria, stamping; two visitors with passports; the officer beside them
  GZ.forEach((z, i) => put(gdF[i], t, -0.75 - 0.35 * i + 0.25 * i, 0, z, { armR: 0.75 + 0.25 * Math.max(0, Math.sin(t * 7 + i * 2)), armL: 0.55, armLen: 0.85, look: [0.3, 0.45], mouth: 'flat', brow: 0.15 }));
  put(off, t, -0.2, 0, -2.0, { look: [0.2, 0.3], armL: 0.25, armR: 0.25, brow: 0.3 });
  crowd(t, 'stream', { t0: tStamp - 7, clipX: [-60, 50] });
  // the colonel: runs after the stream on the Austrian side, calling
  { const cx = 5.4 + 0.9 * Math.max(0, t - tCol), talk = t > LT(9) && t < LE(9) + 0.05; if (t > tTurn - 0.5) put(col, t, cx, 0, 2.9, { walk: t * 9, armR: talk ? 1.4 + 0.15 * Math.sin(t * 9) : 0.6, armL: 0.4, look: [0.8, -0.1], mouth: talk && Math.sin(t * 15) > -0.2 ? 'o' : 'smile', brow: 0.5 }); }
  const pull = 1 - ease(seg(t, tPull, tPull + 0.9));
  shoot({ blur: 12 * pull * (t < tRise + 0.5 ? 1 : 0), warm: 0.2 * ev });
  stampHand(t);
  // labels
  if (t > tRise && t < tTurn + 0.3) plate(['his guards stamp Austrian passports', '(his own account, 2019)'], 330, tRise + 0.1, t, { size: 34, a: 1 - seg(t, tTurn, tTurn + 0.3) });
  if (t > LT(9) - 0.2 && t < LE(9) + 0.6) { if (col.mesh.visible) tick(col, 1, t); plate(['an Austrian colonel, from his own notes', '(Austrian interior ministry, our translation)'], 330, LT(9) - 0.2, t, { size: 32, a: 1 - seg(t, LE(9) + 0.3, LE(9) + 0.6) }); }
  if (t > tHigh) { const q = project(V(0, 0.5, 0), cam); ringAt(V(0, 1.0, 0), 3.0, t, seg(t, tTop, tTop + 0.4), GOLD, 30); top('one gate', clamp(q[1] + 80, 600, 1250), tTop + 0.1, t, { size: 36, x: clamp(q[0] + 150, 200, W - 160), bg: TEALC }); }
  top('by evening: more than 600', 330, TW(10, 'six', 0.6) - 0.1, t, { size: 52, bg: REDC });
}

// =====================================================================  lines 11 and 12, the mechanism, the same high camera (no cut): the fence as a red line, the gate ringed; then the line breaks
function fenceLine(t, k, broken = 0) {
  if (k <= 0) return; const n = 60, pts = []; for (let i = 0; i <= n; i++) { const z = lerp(-320, 320, i / n), q = project(V(0, 0.3, z), cam); if (q[2] < 1) pts.push([q, z]); }
  ctx.save(); ctx.globalAlpha = k; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // solid red where not yet broken; dashed white where broken (from the gate outward)
  const reach = 320 * broken;
  [[false, '#B8402E', 14], [true, '#FFFFFF', 9]].forEach(([dashedPart, col, lw]) => { ctx.beginPath(); let pen = false; pts.forEach(([q, z]) => { const isB = Math.abs(z) <= reach; if (isB !== dashedPart) { pen = false; return; } pen ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); pen = true; }); if (dashedPart) { ctx.setLineDash([26, 18]); ctx.lineDashOffset = -t * 60; } ctx.strokeStyle = INK; ctx.lineWidth = lw + 6; ctx.stroke(); ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.stroke(); ctx.setLineDash([]); });
  ctx.restore();
}
function sI(t) {
  begin(t, { fov: 44, gate: 1.55 }); light(1); const k = seg(t, C.i, TM.dur); sunAt(0, 0, -4, 90);
  const p3 = V(-14, 70, 78), l3 = V(2, 0, -8); aim(cam, vlerp(p3.clone().add(V(0, 6, 6)), V(-30, 150, 160), ease(k)), vlerp(l3, V(0, 0, -20), ease(k))); cam.updateMatrixWorld();
  crowd(t, 'stream', { t0: tStamp - 7, clipX: [-60, 50] }); put(off, t, -0.2, 0, -2.0, {});
  shoot({ warm: 0.2 });
  const tg = TW(11, 'government', 0.3), tf = TW(11, 'force', 0.9), tw = TW(12, 'whole', 0.3);
  fenceLine(t, ease(seg(t, C.i, C.i + 0.5)), ease(seg(t, tw - 0.3, tw + 1.6)));
  const g = project(V(0, 0.5, 0), cam); ringAt(V(0, 1.0, 0), 3.0, t, 1, GOLD, 30);
  if (t < tw - 0.3) { if (t > tg - 0.2) { leader(clamp(g[0] + 40, 200, W - 200), 420, [g[0], g[1] - 30], clamp(pop(t, tg - 0.2))); top('the opening: allowed by the government', 390, tg - 0.2, t, { size: 36 }); }
    if (t > tf - 0.9) { leader(clamp(g[0] - 20, 200, W - 200), 1300, [g[0], g[1] + 30], clamp(pop(t, tf - 0.9))); top('his choice: no force', 1330, tf - 0.9, t, { size: 40, bg: TEALC }); } }
  else plate(['10 to 11 Sep 1989: Hungary opens its border', 'to East Germans (German federal government)'], 1345, tw, t, { size: 34 });
}

// =====================================================================  line 13, the last shot: the frame-0 camera at the same gate that evening. The gate is shut with its new lock; nobody but the traveler.
function sK(t) {
  begin(t, { near: false, nearPost: false, gate: 0, lock: true }); light(1); const k = seg(t, C.k, TM.dur); sunAt(0, 1, 0, 14);
  camA(1 - ease(k)); cam.updateMatrixWorld();
  put(trav, t, OX, 0, 0.0, { look: [-0.7, -0.05], mouth: 'flat', brow: 0.35, armL: 0.25, armR: 0.25 });
  shoot({ warm: 0.3 });
  names(1);
  top('the same gate, closed at about 6 p.m.', 1345, C.k + 0.3, t, { size: 38, bg: TEALC });
  postcard(t, TW(13, 'look', 0.7) - 0.4, 'SOPRON', 'Border gate: guards facing the wrong way');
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
  // stamp: a lattice gate on teal
  g.save(); g.translate(cw / 2 - 118, -ch / 2 + 122); g.rotate(0.07); g.fillStyle = '#FFC83D'; g.fillRect(-66, -80, 132, 160);
  g.strokeStyle = '#1b1b2f'; g.lineWidth = 4; g.strokeRect(-54, -68, 108, 136); g.fillStyle = '#2A7F88'; g.fillRect(-52, -66, 104, 132); g.fillStyle = '#1F5F66'; g.fillRect(-52, 44, 104, 22);
  g.strokeStyle = '#FFF1D6'; g.lineWidth = 5; g.strokeRect(-34, -34, 68, 74); g.lineWidth = 2.5; g.beginPath(); for (let i = -34; i <= 34; i += 11) { g.moveTo(i, -34); g.lineTo(i + 30 > 34 ? 34 : i + 30, Math.min(40, -34 + (34 - i))); } g.stroke(); g.lineWidth = 5; g.beginPath(); g.moveTo(-46, -40); g.lineTo(-46, 44); g.moveTo(46, -40); g.lineTo(46, 44); g.stroke();
  g.restore();
  g.save(); g.translate(cw / 2 - 240, -ch / 2 + 200); g.rotate(-0.18); g.strokeStyle = 'rgba(40,60,120,0.6)'; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, 58, 0, 7); g.stroke(); g.beginPath(); g.arc(0, 0, 44, 0, 7); g.stroke();
  g.fillStyle = 'rgba(40,60,120,0.78)'; g.font = '900 17px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('SOPRON', 0, -13); g.font = '900 28px Inter'; g.fillText('1989', 0, 15); g.restore();
  g.textAlign = 'left'; g.textBaseline = 'alphabetic'; const x0 = -cw / 2 + 62, maxw = cw - 62 - 300;
  g.fillStyle = '#E8413A'; g.font = 'italic 700 58px "Crimson Text", Georgia, serif'; g.fillText('Greetings from', x0 + 2, -ch / 2 + 118);
  let fs = 104; g.font = `900 ${fs}px Inter`; while (g.measureText(place).width > maxw - 30 && fs > 52) { fs -= 2; g.font = `900 ${fs}px Inter`; }
  g.fillStyle = '#1b1b2f'; g.fillText(place, x0, -ch / 2 + 140 + fs * 0.86);
  let f2 = 56; g.font = `800 ${f2}px Inter`; while (g.measureText(line2).width > cw - 124 && f2 > 34) { f2 -= 2; g.font = `800 ${f2}px Inter`; }
  g.fillText(line2, x0 + 2, -ch / 2 + 330);
  g.fillStyle = '#2A7F88'; g.font = '800 34px Inter'; g.fillText('Hungary-Austria, 19 Aug 1989', x0 + 2, -ch / 2 + 386);
  g.strokeStyle = '#DCC8A5'; g.lineWidth = 4; g.beginPath(); g.moveTo(x0 + 2, ch / 2 - 110); g.lineTo(cw / 2 - 62, ch / 2 - 110); g.stroke();
  g.fillStyle = '#1b1b2f'; g.font = '900 46px Inter'; g.fillText('ODD POSTCARDS', x0 + 2, ch / 2 - 56);
  g.textAlign = 'right'; g.fillStyle = '#7a6a55'; g.font = '700 36px Inter'; g.fillText('@oddpostcards', cw / 2 - 62, ch / 2 - 58);
  g.restore();
}
function postcard(t, t0, place, line2) {
  const k = seg(t, t0, t0 + 0.45); if (k <= 0) return;
  if (pcKey !== place + line2) { drawCard(place, line2); pcKey = place + line2; }
  const e = eback(k); ctx.save(); ctx.translate(W / 2 - 96, 690 - (1 - e) * 1080); ctx.rotate(lerp(0.5, -0.045, e)); ctx.scale(0.92, 0.92);
  ctx.globalAlpha = 0.3; ctx.filter = 'blur(8px)'; ctx.fillStyle = '#000'; ctx.fillRect(-396, -240, 820, 520); ctx.filter = 'none'; ctx.globalAlpha = 1;
  ctx.drawImage(PC, -440, -290);
  const s = ease(seg(t, LAST + 0.02, LAST + 0.4)); if (s > 0) { const sub = 'NEXT POSTCARD TOMORROW · SUBSCRIBE'; ctx.globalAlpha = s; ctx.font = '800 36px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const tw = ctx.measureText(sub).width + 76; ctx.fillStyle = '#17525A'; ctx.strokeStyle = '#FFF1D6'; ctx.lineWidth = 5; ctx.beginPath(); ctx.roundRect(-tw / 2, 268, tw, 76, 38); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#FFF1D6'; ctx.fillText(sub, 0, 307); ctx.globalAlpha = 1; }
  ctx.restore();
}

// =====================================================================================  TIMELINE
function chip(t) {
  const A = 'Sopron · Hungary-Austria border · 19 Aug 1989', era = t < C.c ? A : t < C.d2 ? 'the gate · during the preparations' : t < C.k ? A : 'the same gate · that evening';
  const tp = TW(13, 'look', 0.7) - 0.4, a = 1 - seg(t, tp - 0.35, tp - 0.15); if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; let fs = 38; ctx.font = `800 ${fs}px Inter`; while (ctx.measureText(era).width + 122 > W - 80 && fs > 28) { fs--; ctx.font = `800 ${fs}px Inter`; } const w = ctx.measureText(era).width + 122;
  ctx.fillStyle = 'rgba(16,22,48,0.82)'; ctx.beginPath(); ctx.roundRect(48, 128, w, 76, 38); ctx.fill(); ctx.fillStyle = '#E8413A'; ctx.beginPath(); ctx.arc(92, 160, 17, 0, 7); ctx.fill(); ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(92, 177); ctx.lineTo(92, 192); ctx.stroke();
  ctx.fillStyle = '#FFFFFF'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillText(era, 126, 168); ctx.restore();
  if (t >= C.b && t < C.k) label('dramatized', 150, 242, { size: 28, weight: 700, bg: 'rgba(16,22,48,0.7)', a: 0.9 * a });
}
const SHOTS = [[0, sA], [C.b, sB], [C.b2, sB2], [C.c, sC], [C.d, sD], [C.d2, sD2], [C.e, sE], [C.f, sFfull], [C.g, sG], [C.h, sH], [C.i, sI], [C.k, sK]];
const CUTS = SHOTS.slice(1).map(s => s[0]).filter(c => c !== C.d);
export function frame(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none'; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  let fn = sA; for (const [t0, f] of SHOTS) if (t >= t0) fn = f;
  fn(t);
  chip(t);
  let fl = 0; for (const c of CUTS) if (t >= c && t < c + 0.1) fl = Math.max(fl, (1 - (t - c) / 0.1) * 0.22);
  finish(t, { flash: fl });
}
window.frame = frame; window.DUR = TM.dur; window.CUT = C; window.ready = true;
