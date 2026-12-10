// Odd Postcards episode 18: the sisters at the flower pots, Haskell Free Library (Derby Line VT and Stanstead QC), late September 2018.
// Timeline and shots. window.frame(t) paints one frame onto #out. Every shot is keyed to LINE starts LT(i) / LE(i) / LF(i, fraction) and to single words TW(line, word).
// GEOGRAPHY (schematic): the border runs along z at x = 0 as a row of flower pots up to the library front at z = -14. USA is -x (screen left from +z), CANADA is +x.
import { THREE, W, H, ctx, R, clamp, lerp, seg, ease, eout, ein, eback, V, vlerp, rnd, toon, flat, mesh, box, cyl, sph, lights, skyDome, glow, Toon, project, label, dashed, setCaptions, finish, camera, aim, canvasTex } from './core.js';
import * as S from './sets.js';

const TM = await (await fetch('./timing.json')).json();
setCaptions(await (await fetch('./captions.json')).json());
const LAST = TM.lines[TM.lines.length - 1].t1;
const LT = (i) => TM.lines[i - 1].t0, LE = (i) => TM.lines[i - 1].t1, LF = (i, f) => lerp(LT(i), LE(i), f);
const TW = (l, w, f) => { const v = TM.w[`${l}:${w}`]; if (v === undefined) console.warn(`TW fallback ${l}:${w}`); return v === undefined ? LF(l, f) : v; };
const cam = camera(38); cam.near = 0.03; cam.far = 3000; cam.updateProjectionMatrix();
const blink = (t, ph = 0) => (((t * 0.9 + Math.abs(ph) * 0.37 + 0.6) % 2.7) > 2.57 ? 1 : 0);
const pop = (t, t0, d = 0.22) => (t < t0 ? 0 : eback(seg(t, t0, t0 + d)));
const talk = (t, a, b) => (t > a && t < b && Math.sin(t * 23) + 0.6 * Math.sin(t * 37) > 0.1 ? 'o' : 'flat');
const INK = '#1b1b2f', GOLD = '#FFD23F', PAPER = 'rgba(255,241,214,0.96)', TEALC = '#2A7F88', NAVY = 'rgba(16,22,48,0.88)', USB = 'rgba(46,63,122,0.94)', CAR = 'rgba(190,40,34,0.94)';
const C = { b: LT(2) - 0.12, c: LT(3) - 0.12, d: LT(4) - 0.12, e: LT(5) - 0.12, f: LT(6) - 0.12, g: LT(8) - 0.25, h: LT(11) - 0.12, i: LT(12) - 0.12, j: LT(13) - 0.12, k: LT(15) - 0.12 };

// ---------- the one scene: late-afternoon gold light, low sun from behind the camera's left, long shadows across the lawn
const SC = new THREE.Scene(); SC.fog = new THREE.Fog(0xF2DDB8, 70, 600);
const dome = skyDome(SC, [[0, '#5E93C4'], [0.28, '#9DC0DC'], [0.44, '#F6DDB2'], [0.5, '#FBE7C4'], [0.52, '#B9A27A'], [1, '#8A7A5A']], 1400);
const LG = lights(SC, { span: 20, sunI: 2.5, hemi: 0.95, sky: 0xFFE9CC, ground: 0x5E6E44, sun: 0xFFCF8E });
LG.sun.shadow.camera.far = 400; LG.sun.shadow.camera.updateProjectionMatrix(); LG.sun.shadow.bias = -0.0012;
const SUN = V(-0.62, 0.36, 0.7).normalize();
function sunAt(x, y, z, span = 20) { LG.sun.target.position.set(x, y, z); LG.sun.position.set(x + SUN.x * 160, y + SUN.y * 160, z + SUN.z * 160); const c = LG.sun.shadow.camera; if (c.right !== span) { c.left = c.bottom = -span; c.right = c.top = span; c.updateProjectionMatrix(); } }
const WD = S.world(SC);
const RM = S.room(SC);
const WB = S.watchBox(SC); WB.g.scale.setScalar(3.4); WB.g.position.set(0.78, 0, 1.0); WB.g.rotation.y = -0.5;
const gradeC = (() => { const c = document.createElement('canvas'); c.width = 64; c.height = 64; const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 64, 64); gr.addColorStop(0, '#FFE8C8'); gr.addColorStop(0.5, '#FFF4E2'); gr.addColorStop(1, '#E8EEF0'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return c; })();
function shoot(o = {}) {
  dome.position.set(cam.position.x, 0, cam.position.z); R.render(SC, cam); ctx.drawImage(document.getElementById('gl'), 0, 0);
  const gr = o.grade ?? 0.34; if (gr > 0) { ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = gr; ctx.drawImage(gradeC, 0, 0, W, H); ctx.restore(); }
  if (o.sun !== false) { ctx.save(); ctx.globalCompositeOperation = 'screen'; const g2 = ctx.createRadialGradient(-80, 260, 40, -80, 260, 1300); g2.addColorStop(0, `rgba(255,196,120,${0.42 * (o.sunA ?? 1)})`); g2.addColorStop(0.5, `rgba(255,170,90,${0.12 * (o.sunA ?? 1)})`); g2.addColorStop(1, 'rgba(255,160,80,0)'); ctx.fillStyle = g2; ctx.fillRect(0, 0, W, H); ctx.restore(); }
}

// ---------- the signs (English line readable, the French line not in the record, so drawn as unreadable bars)
const signTex = canvasTex(390, 500, (g, w, h) => {
  g.fillStyle = '#FBF6EA'; g.fillRect(0, 0, w, h); g.strokeStyle = '#1b1b2f'; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6);
  g.fillStyle = '#1b1b2f'; g.textAlign = 'center'; g.font = '900 44px Inter'; ['FAMILY', 'GATHERINGS', 'ARE NOT', 'PERMITTED'].forEach((s, i) => g.fillText(s, w / 2, 78 + i * 56));
  g.fillStyle = 'rgba(27,27,47,0.28)'; [[60, 330, 270], [80, 372, 230], [60, 414, 270]].forEach(([x, y, ww]) => { g.beginPath(); g.roundRect(x, y, ww, 22, 8); g.fill(); });
  g.fillStyle = '#B8402E'; g.beginPath(); g.arc(w / 2, 24, 9, 0, 7); g.fill();
});
WD.lib.sign.material = new THREE.MeshBasicMaterial({ map: signTex }); RM.sign.material = new THREE.MeshBasicMaterial({ map: signTex });

// ---------- cast
const ALL = [];
function mk(o = {}) {
  const c = new Toon(o); SC.add(c.mesh); c.mesh.visible = false;
  c.sh = mesh(new THREE.CircleGeometry(0.44 * (o.h ?? 2) / 2, 20), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.22, depthWrite: false }), { cast: false, recv: false, r: [-Math.PI / 2, 0, 0], to: SC }); c.sh.visible = false; ALL.push(c); return c;
}
function put(c, t, x, y, z, st = {}, o = {}) {
  c.mesh.visible = true; c.mesh.position.set(x, y, z); if (o.flat !== undefined) c.mesh.rotation.y = o.flat === true ? 0 : o.flat; else c.face(cam);
  c.draw(t, Object.assign({ armL: 0.25, armR: 0.25, armLen: 1, look: [0, 0], mouth: 'flat', brow: 0, tilt: 0, walk: 0, cutY: 640, stepL: 0, stepR: 0, blink: blink(t, x + z), kneel: false, hammer: false, bag: false }, st));
  c.sh.visible = o.sh !== false; c.sh.position.set(x, y + 0.02, z - 0.03); c.mesh.renderOrder = o.ro ?? 5; c.mesh.scale.x = o.sx ?? 1;
}
const hideAll = () => ALL.forEach(c => { c.mesh.visible = false; c.sh.visible = false; });
function cardPt(c, px, py) { const s = c.state, h = c.h, dx = px - 256, dy = py - 610, ct = Math.cos(s.tilt), sn = Math.sin(s.tilt), qx = 256 + dx * ct - dy * sn, qy = 610 + dx * sn + dy * ct, lx = (qx - 256) / 512 * 0.8 * h * c.mesh.scale.x, ly = (640 - qy) / 640 * h, ry = c.mesh.rotation.y; return V(c.mesh.position.x + lx * Math.cos(ry), c.mesh.position.y + ly, c.mesh.position.z - lx * Math.sin(ry)); }
// the older sister (US side, a teal jacket), the younger sister (Canada side, a red jacket), the agent (Border Patrol green), families, the traveler
const sisA = mk({ kind: 'woman', coat: '#2F7F8E', coatD: '#22646F', apron: '#F2E6D0', hair: '#2A1A12', face: '#EBC39F', legs: '#2E3448', boots: '#6A3A2A', h: 2.0 });
const sisB = mk({ kind: 'woman', coat: '#C8504A', coatD: '#A23A36', apron: '#F7DFC8', hair: '#3A2418', face: '#F0CBA8', legs: '#3A3A4A', boots: '#2A2A30', h: 1.94 });
const AG = (o = {}) => Object.assign({ kind: 'police', coat: '#55663F', coatD: '#3E4C2E', belt: '#2A2A22', cap: '#55663F', band: '#2E3622', hair: '#5A4632', face: '#F2CCA8', legs: '#4E5C3A', boots: '#1b1b2f', h: 2.04 }, o);
const ag = mk(AG()), agB = mk(AG({ back: true }));
const SHIRT = ['#E07A5F', '#81B29A', '#F2CC8F', '#9C89B8', '#5FA8D3', '#E9C46A', '#F4A261', '#90BE6D', '#D17A9A', '#7AA6C2'];
const r0 = rnd(2018);
const FOLK = Array.from({ length: 10 }, (_, i) => { const woman = i % 2 === 0; return mk(woman ? { kind: 'woman', coat: SHIRT[i % 10], coatD: SHIRT[(i + 5) % 10], apron: SHIRT[(i + 3) % 10], hair: ['#2E2018', '#5A3A22', '#8A8A8A'][i % 3], face: ['#E9BE96', '#F2CCA8', '#D9A982'][i % 3], legs: '#3A4458', boots: '#4A3428', h: 1.86 + 0.06 * r0() } : { kind: 'man', coat: SHIRT[i % 10], coatD: SHIRT[(i + 7) % 10], hair: ['#231812', '#3B2A20', '#9A9A9A'][i % 3], face: ['#DDAE86', '#F2CCA8', '#C99A74'][i % 3], legs: ['#3A4E7A', '#4A4A52', '#6A5A48'][i % 3], boots: '#2A2A30', h: 1.94 + 0.1 * r0() }); });
const walker = mk({ kind: 'woman', coat: '#7A5AA8', coatD: '#5E4488', apron: '#E8DCF0', hair: '#2E2018', face: '#E9BE96', legs: '#2E3448', boots: '#2A2A30', h: 2.0 });
const trav = mk({ h: 1.95 });

// ---------- screen-space helpers
const ppm = (p) => 960 / Math.tan(cam.fov * Math.PI / 360) / Math.max(0.3, cam.position.distanceTo(p));
function ring(x, y, r, t, col = '#FFFFFF', lw = 8) { ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.setLineDash([16, 11]); ctx.lineDashOffset = -t * 40; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke(); ctx.restore(); }
function ringAt(p, rm, t, k, col = GOLD, minR = 34) { if (k <= 0) return; const q = project(p, cam); if (q[2] > 1) return; const r = Math.max(minR, ppm(p) * rm) * eback(clamp(k)); ctx.save(); ctx.globalAlpha = 0.2; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(q[0], q[1], r, 0, 7); ctx.fill(); ctx.restore(); ring(q[0], q[1], r, t, INK, 13); ring(q[0], q[1], r, t, col, 8); }
function fitSize(text, size, weight, maxw = W - 100) { ctx.font = `${weight} ${size}px Inter`; while (ctx.measureText(text).width + size * 0.9 > maxw && size > 22) { size--; ctx.font = `${weight} ${size}px Inter`; } return size; }
function top(text, y, t0, t, o = {}) { const k = pop(t, t0); if (k <= 0) return; const size = fitSize(text, o.size ?? 40, o.weight ?? 800, o.maxw); label(text, o.x ?? W / 2, y, Object.assign({ bg: NAVY, fit: true }, o, { size, scale: k })); }
function plate(lines, y, t0, t, o = {}) {
  const k = pop(t, t0); if (k <= 0) return; let size = o.size ?? 34; const wt = o.weight ?? 700, mw = () => { ctx.font = `${wt} ${size}px Inter`; return Math.max(...lines.map(l => ctx.measureText(l).width)); }; let w = mw(); while (w + size * 1.3 > (o.maxw ?? W - 84) && size > 22) { size--; w = mw(); }
  const lh = size * 1.34, hh = lh * lines.length + size * 0.62; ctx.save(); ctx.globalAlpha = o.a ?? 1; ctx.translate(o.x ?? W / 2, y); ctx.rotate(o.rot ?? 0); ctx.scale(k, k);
  ctx.fillStyle = o.bg ?? PAPER; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.roundRect(-w / 2 - size * 0.65, -hh / 2, w + size * 1.3, hh, size * 0.45); ctx.fill(); ctx.stroke();
  ctx.fillStyle = o.color ?? INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = `${wt} ${size}px Inter`; lines.forEach((l, i) => ctx.fillText(l, 0, (i - (lines.length - 1) / 2) * lh + 2)); ctx.restore();
}
function sides(a = 1, y = 360) { label('USA', 150, y, { size: 48, bg: USB, a }); label('CANADA', W - 175, y, { size: 48, bg: CAR, a }); }
function potLine(k = 1, z0 = 7.8, z1 = -13.8, o = {}) {      // the dashed border line on the grass along the pots (x = 0)
  if (k <= 0) return; const n = 24; ctx.save(); ctx.setLineDash(o.dash ?? [20, 16]); ctx.lineCap = 'round'; ctx.lineWidth = o.w ?? 7; ctx.strokeStyle = o.color ?? 'rgba(255,255,255,0.92)'; ctx.beginPath(); let started = false;
  for (let i = 0; i <= n * k; i++) { const z = lerp(z0, z1, i / n), q = project(V(0, 0.03, z), cam); if (q[2] > 1) { started = false; continue; } if (!started) { ctx.moveTo(q[0], q[1]); started = true; } else ctx.lineTo(q[0], q[1]); }
  ctx.stroke(); ctx.restore();
}
function hand(c, px, py) { return cardPt(c, px, py); }

// ---------- resets
function begin(t, o = {}) {
  hideAll(); WD.wave(t); WB.tick(t); WB.g.visible = o.watch ?? true; WD.lib.sign.visible = o.sign ?? false; WD.suv.door.rotation.y = o.door ?? 0.9;
  cam.fov = o.fov ?? 38; cam.updateProjectionMatrix();
}
// the three at the line: the older sister (US) and the younger (Canada) step toward each other, the agent steps in between, palms up
const A0 = V(-1.1, 0, 0.45), B0 = V(0.85, 0, 0.1), G0 = V(-0.4, 0, 1.3);
function three(t, o = {}) {
  const st = ease(seg(t, 0, 1.2)), stop = ease(seg(t, 0.0, 0.7));
  put(sisA, t, A0.x + 0.08 * (1 - st) * -1, 0, A0.z, Object.assign({ walk: t < 1.2 ? t * 5 : 0, armL: 0.3, armR: lerp(0.9, 0.55, stop), look: [0.6, 0], mouth: 'o', brow: 0.6, tilt: 0.03 }, o.a));
  put(sisB, t, B0.x + 0.08 * (1 - st), 0, B0.z, Object.assign({ walk: t < 1.2 ? t * 5 : 0, armL: lerp(0.9, 0.5, stop), armR: 0.35, look: [-0.6, 0], mouth: 'o', brow: 0.6, tilt: -0.03 }, o.b));
  put(ag, t, G0.x - 0.25 * (1 - stop), 0, G0.z, Object.assign({ armL: lerp(1.25, 1.85, eback(stop)), armR: lerp(1.25, 1.85, eback(stop)), armLen: 0.95, look: [0.15, 0.05], mouth: 'flat', brow: -0.25 }, o.g));
}

// =====================================================================  lines 1 to 3: FRAME 0 and two cuts closer. Late-afternoon light on the lawn,
// the row of pots running away to the library; the agent steps in between the two sisters, both palms up, no contact; USA left, CANADA right.
function sA(t) {
  begin(t, { fov: 38 }); const k = ease(seg(t, 0, C.b)); sunAt(0, 1, -2, 14);
  aim(cam, V(lerp(0.0, -0.08, k), 1.42, lerp(8.2, 7.9, k)), V(-0.15, 1.12, 0.3)); cam.updateMatrixWorld();
  three(t);
  FOLK.slice(0, 4).forEach((c, i) => put(c, t, [-1.6, 1.7, -2.4, 2.2][i], 0, [-6, -7.5, -9.5, -10.5][i], { look: [i % 2 ? -0.6 : 0.6, 0], mouth: 'smile' }));
  shoot(); potLine();
  sides();
  label('dramatized', W - 132, 250, { size: 30, weight: 700, bg: 'rgba(16,22,48,0.7)', a: 0.9 });
}
function sB(t) {
  begin(t, { fov: 42 }); const k = ease(seg(t, C.b, C.c)); sunAt(0, 1, 0, 10);
  aim(cam, V(lerp(-0.05, -0.1, k), 1.48, lerp(6.9, 6.7, k)), V(-0.15, 1.3, 0.3), 0.003 * Math.sin(t * 1.6)); cam.updateMatrixWorld();
  three(t + 2, { a: { mouth: 'worry', brow: 0.7, armR: 0.5 }, b: { mouth: 'worry', brow: 0.7, armL: 0.5 } });
  shoot(); potLine();
  sides();
  { const a = project(cardPt(sisA, 256, 40), cam), b = project(cardPt(sisB, 256, 40), cam); top('7 years apart', clamp(Math.min(a[1], b[1]) - 80, 450, 900), TW(2, 'seven', 0.6) - 0.15, t, { size: 44, bg: TEALC }); }
}
function sC(t) {
  begin(t); const k = ease(seg(t, C.c, C.d)); sunAt(0, 0.5, 0, 8);
  aim(cam, V(lerp(1.3, 1.15, k), 1.1, lerp(5.8, 5.6, k)), V(-0.1, 1.2, 0.2)); cam.updateMatrixWorld();
  three(t + 3, { a: { mouth: 'flat', brow: 0.6, armR: 0.5 }, b: { mouth: 'flat', brow: 0.6, armL: 0.5 } });
  shoot(); potLine(1, 4.5, -6);
  sides();
  ringAt(V(0, 0.55, 0), 0.6, t, seg(t, TW(3, 'pots', 0.1) - 0.1, TW(3, 'pots', 0.1) + 0.25));
  top('the border: a row of flower pots', 1345, TW(3, 'border', 0.4) - 0.1, t, { size: 40, bg: 'rgba(16,22,48,0.9)' });
}

// =====================================================================  line 4, FIRST WIDE VIEW (after second 10): the lawn, the pot line up to the library, the flags, families on both sides
function sD(t) {
  begin(t, { fov: 44 }); const k = ease(seg(t, C.d, C.e)); sunAt(0, 0, -6, 26);
  aim(cam, vlerp(V(7.5, 5.2, 13.5), V(6.2, 4.6, 11.8), k), vlerp(V(-0.5, 2.2, -7), V(-0.4, 2.0, -6), k)); cam.updateMatrixWorld();
  three(t + 4);
  FOLK.forEach((c, i) => { const x = [-1.3, 1.4, -2.2, 2.0, -1.0, 1.1, -3.0, 2.8, -1.8, 1.9][i], z = [-5.6, -5.4, -7.8, -8.2, -9.6, -9.4, -4.0, -3.6, -11.2, -11.6][i]; put(c, t, x, 0, z, { look: [x < 0 ? 0.6 : -0.6, 0], mouth: i % 3 ? 'smile' : 'grin', armL: i % 4 === 0 ? 1.2 : 0.3, armR: i % 4 === 1 ? 1.2 : 0.3 }); });
  shoot(); potLine();
  { const u = project(V(-6, 2.5, -4), cam), c = project(V(6, 2.5, -4), cam); top('USA', clamp(u[1], 380, 1250), C.d + 0.15, t, { size: 44, x: clamp(u[0], 120, W - 120), bg: USB }); top('CANADA', clamp(c[1], 380, 1250), C.d + 0.15, t, { size: 44, x: clamp(c[0], 160, W - 160), bg: CAR }); }
  { const q = project(V(0, 10.5, -19), cam); top('a library built across the border', clamp(q[1] - 40, 300, 900), TW(4, 'meeting', 0.5) - 0.4, t, { size: 36, x: clamp(q[0], 300, W - 300), bg: TEALC }); }
  plate(['families split by a travel ban met here', '(Reuters, 28 Nov 2018)'], 1345, TW(4, 'families', 0.2), t, { size: 34 });
}

// =====================================================================  line 5: the agent, close; his words
function sE(t) {
  begin(t, { fov: 34 }); const k = ease(seg(t, C.e, C.f)); sunAt(0, 1, 0, 8);
  aim(cam, V(lerp(-0.15, -0.25, k), 1.5, lerp(4.9, 4.6, k)), V(-0.4, 1.15, 1.2)); cam.updateMatrixWorld();
  put(sisA, t, A0.x, 0, A0.z, { look: [0.7, 0], mouth: 'worry', brow: 0.7, armR: 0.5 }); put(sisB, t, B0.x, 0, B0.z, { look: [-0.7, 0], mouth: 'worry', brow: 0.7, armL: 0.5 });
  put(ag, t, G0.x, 0, G0.z, { armL: 1.8, armR: 1.75 + 0.05 * Math.sin(t * 2), armLen: 0.95, look: [0.2, 0.05], mouth: talk(t, LT(5), LE(5)), brow: -0.3 });
  shoot();
  plate(['his words (Reuters, 28 Nov 2018)'], 1345, C.e + 0.3, t, { size: 34 });
}

// =====================================================================  lines 6 and 7: the older sister, close; her words. SHARE MOMENT.
function sF(t) {
  begin(t, { fov: 34 }); const k = ease(seg(t, C.f, C.g)); sunAt(0, 1, 0, 8);
  aim(cam, V(lerp(-2.1, -1.95, k), 1.58, lerp(3.8, 3.5, k)), V(-1.1, 1.42, 0.45)); cam.updateMatrixWorld();
  put(ag, t, G0.x + 0.25, 0, G0.z, { armL: 1.2, armR: 0.9, armLen: 0.95, look: [-0.6, 0.05], mouth: 'flat', brow: 0.1 });
  put(sisB, t, B0.x, 0, B0.z, { look: [-0.7, 0], mouth: 'flat', brow: 0.6, armL: 0.5 });
  put(sisA, t, A0.x, 0, A0.z, { look: [0.6, -0.05], mouth: talk(t, LT(7), LE(7)), brow: 0.85, armR: t > LT(7) ? 0.9 + 0.1 * Math.sin(t * 3) : 0.4, armL: 0.3, tilt: 0.03 });
  shoot();
  plate(['her words (Reuters, 28 Nov 2018)'], 1345, LT(7) - 0.05, t, { size: 34 });
}

// =====================================================================  THE HERO, lines 8 to 10, ONE continuous camera move (THE WATCH STAYS).
// The sisters embrace over the pots in low gold light; the camera slides down to the gifts set down on the Canadian side, the watch ticking in
// its open box, the embrace above it with the pots between (ChatGPT's never-seen shot); then cranes up and back over the agent's cap as he
// watches, until all of them are small on the lawn under the tall library, long shadows of the pots across the grass.
const tHug = LT(8) - 0.1, tW1 = LT(9) - 0.1, tWatch = TW(9, 'watch', 0.9), tRise = LT(10) - 0.35;
const CP = new THREE.CatmullRomCurve3([V(1.7, 1.55, 4.0), V(1.95, 1.05, 4.3), V(2.0, 0.85, 4.5), V(0.4, 2.8, 5.2), V(-2.6, 6.6, 9.4)], false, 'centripetal');
const CL = new THREE.CatmullRomCurve3([V(0.0, 1.35, 0.15), V(0.3, 0.95, 0.55), V(0.4, 0.8, 0.6), V(-0.3, 1.0, 0.4), V(0.0, 0.9, -5.5)], false, 'centripetal');
function heroU(t) {
  if (t < tW1) return 0.04 * ease(seg(t, C.g, tW1));
  if (t < tWatch) return lerp(0.04, 0.47, ease(seg(t, tW1, tWatch)));
  if (t < tRise) return lerp(0.47, 0.5, seg(t, tWatch, tRise));
  return lerp(0.5, 1.0, ease(seg(t, tRise, C.h - 0.05)));
}
function sG(t) {
  begin(t, { fov: lerp(36, 44, ease(seg(t, tRise, C.h))) }); const u = heroU(t); sunAt(0, 0, -3, lerp(8, 26, seg(t, tRise, C.h)));
  aim(cam, CP.getPoint(u), CL.getPoint(u), 0.002 * Math.sin(t * 1.4)); cam.updateMatrixWorld();
  const hg = ease(seg(t, C.g, tHug + 0.5));
  put(sisB, t, lerp(B0.x, 0.36, hg), 0, 0.05, { look: [-0.8, 0.1], mouth: 'smile', brow: 0.4, armL: lerp(0.5, 2.55, hg), armR: lerp(0.4, 0.7, hg), armLen: 1.05, tilt: -0.13 * hg, blink: hg > 0.9 ? 1 : 0 });
  put(sisA, t, lerp(A0.x, -0.34, hg), 0, 0.28, { look: [0.8, 0.1], mouth: 'smile', brow: 0.4, armR: lerp(0.4, 2.5, hg), armL: lerp(0.3, 0.7, hg), armLen: 1.05, tilt: 0.13 * hg, blink: hg > 0.9 ? 1 : 0 });
  if (t > tRise - 0.6) put(agB, t, -0.75, 0, 1.7, { armL: 0.2, armR: 0.2 }); else put(ag, t, -0.75, 0, 1.7, { look: [0.7, 0], mouth: 'flat', brow: 0.1, armL: 0.2, armR: 0.25 });
  FOLK.slice(0, 6).forEach((c, i) => put(c, t, [-1.3, 1.4, -2.2, 2.0, -1.0, 1.1][i], 0, [-5.6, -5.4, -7.8, -8.2, -9.6, -9.4][i], { look: [i % 2 ? -0.6 : 0.6, 0], mouth: 'smile' }));
  shoot({ grade: 0.3 });
  potLine(seg(t, tRise, tRise + 1.5), 7.8, -13.8, { color: 'rgba(255,255,255,0.8)' });
  ringAt(WB.g.position.clone().add(V(0, 0.2, 0)), 0.22, t, seg(t, tWatch - 0.35, tWatch) * (1 - seg(t, tRise, tRise + 0.4)));
  if (t > tWatch - 0.35 && t < tRise + 0.3) top('the gifts stay on the Canadian side', 440, tWatch - 0.3, t, { size: 40, bg: CAR });
  if (t > tRise + 0.4) { const u2 = project(V(-5, 1, -2), cam), c2 = project(V(5, 1, -2), cam); top('USA', clamp(u2[1], 380, 1250), tRise + 0.5, t, { size: 40, x: clamp(u2[0], 120, W - 120), bg: USB }); top('CANADA', clamp(c2[1], 380, 1250), tRise + 0.5, t, { size: 40, x: clamp(c2[0], 160, W - 160), bg: CAR }); }
  plate(['he allowed the hug, not the gifts', '(Reuters, 28 Nov 2018)'], 540, LT(9) + 0.2, t, { size: 34, a: 1 - seg(t, tRise - 0.2, tRise + 0.2) });
  plate(['he watched closely as they talked across the pots'], 1345, tRise + 0.3, t, { size: 32 });
}

// =====================================================================  line 11, TIME JUMP: the library door; a sign goes up: FAMILY GATHERINGS ARE NOT PERMITTED
function sH(t) {
  const tS = TW(11, 'signs', 0.4) - 0.25;
  begin(t, { fov: 36, sign: t > tS }); const k = ease(seg(t, C.h, C.i)); sunAt(-3, 1.5, -13, 6);
  aim(cam, vlerp(V(-0.9, 1.8, -8.6), V(-1.5, 1.75, -9.6), k), V(-3.2, 1.6, -13.7)); cam.updateMatrixWorld();
  const sg = WD.lib.sign; const s = t > tS ? eback(seg(t, tS, tS + 0.3)) : 0; sg.scale.setScalar(Math.max(0.001, s)); sg.rotation.z = 0.04 * (1 - s);
  shoot();
  plate(['signs in English and French,', 'by order of the library board (Reuters)'], 1345, TW(11, 'family', 0.2) - 0.2, t, { size: 34 });
}

// =====================================================================  line 12: early November, inside a reading room: two families meet across the thin black floor line; the sign on the wall unnoticed
function sI(t) {
  begin(t, { fov: 40, watch: false }); const k = ease(seg(t, C.i, C.j)); sunAt(300, 1, 0, 8);
  aim(cam, vlerp(V(301.2, 1.75, 6.2), V(300.6, 1.7, 5.4), k), V(299.6, 1.2, 0.6)); cam.updateMatrixWorld();
  const m = ease(seg(t, C.i, C.i + 1.6));
  put(FOLK[0], t, lerp(299.0, 299.62, m), 0, 1.0, { look: [0.8, 0], mouth: 'grin', armR: lerp(0.4, 2.4, m), tilt: 0.1 * m, walk: m < 1 ? t * 5 : 0 });
  put(FOLK[1], t, lerp(301.0, 300.38, m), 0, 0.85, { look: [-0.8, 0], mouth: 'grin', armL: lerp(0.4, 2.4, m), tilt: -0.1 * m, walk: m < 1 ? t * 5 : 0 });
  put(FOLK[2], t, 298.6, 0, -0.6, { look: [0.7, 0], mouth: 'smile', armR: 1.3, armL: 0.3 }); put(FOLK[5], t, 301.4, 0, -0.8, { look: [-0.7, 0], mouth: 'smile', armL: 1.3 });
  put(FOLK[8], t, 298.2, 0, 2.6, { look: [0.6, 0], mouth: 'smile' });
  shoot({ grade: 0.22, sun: false });
  label('USA', 150, 360, { size: 44, bg: USB }); label('CANADA', W - 175, 360, { size: 44, bg: CAR });
  ringAt(RM.group.position.clone().add(V(-6.88, 1.7, 3.2)), 0.5, t, seg(t, TW(12, 'missed', 0.75) - 0.2, TW(12, 'missed', 0.75) + 0.2), GOLD, 40);
  top('the border: a thin black line on the floor', 1300, C.i + 0.5, t, { size: 36, bg: 'rgba(16,22,48,0.85)' });
  plate(['(Reuters, 28 Nov 2018; Connecticut Public, 14 Dec 2018)'], 1400, C.i + 0.4, t, { size: 26 });
}

// =====================================================================  lines 13 and 14, THE MECHANISM: the library from above at about 45 degrees; the border runs through it;
// its entrance sits on the US side; a Canadian walks from her car up the sidewalk to the entrance, and back the same way.
const PATH = [V(9.0, 0, -11.6), V(4.0, 0, -12.2), V(-2.2, 0, -12.3), V(-3.2, 0, -13.0)];
function along(p, k) { const n = p.length - 1, f = clamp(k) * n, i = Math.min(n - 1, Math.floor(f)); return vlerp(p[i], p[i + 1], f - i); }
function sJ(t) {
  begin(t, { fov: 46 }); const k = ease(seg(t, C.j, C.k)); sunAt(0, 0, -14, 30);
  aim(cam, vlerp(V(17, 25, 10), V(15, 23, 8.5), k), vlerp(V(-1.0, 1.0, -17), V(-1.2, 1.0, -16.5), k)); cam.updateMatrixWorld();
  const tUp = TW(14, 'walk', 0.6) - 0.6, tBack = TW(14, 'walked', 0.9) - 0.25;
  const kw = ease(seg(t, tUp, tUp + 1.3)), kb = ease(seg(t, tBack, LE(14) + 0.25)); const p = kb > 0 ? along(PATH, 1 - kb) : along(PATH, kw);
  put(walker, t, p.x, 0, p.z, { walk: (kw > 0 && kw < 1) || (kb > 0 && kb < 1) ? t * 7 : 0, look: [kb > 0 ? 0.7 : -0.7, 0], mouth: 'smile' });
  shoot();
  // the border through the building: along the pots on the lawn, then up over the roof
  const kl = ease(seg(t, TW(13, 'across', 0.5) - 0.3, TW(13, 'purpose', 0.8)));
  if (kl > 0) { ctx.save(); ctx.setLineDash([22, 14]); ctx.lineDashOffset = -t * 30; ctx.lineCap = 'round'; ctx.lineWidth = 9; ctx.strokeStyle = GOLD; ctx.beginPath(); const pts = [V(0, 0.05, 7.8), V(0, 0.05, -13.9), V(0, 8.0, -13.9), V(0, 8.0, -24.1), V(0, 0.05, -24.1), V(0, 0.05, -34)]; let tot = 0; const L2 = []; for (let i = 0; i < pts.length - 1; i++) { const d = pts[i].distanceTo(pts[i + 1]); L2.push(d); tot += d; } let left = kl * tot; let q = project(pts[0], cam); ctx.moveTo(q[0], q[1]); for (let i = 0; i < pts.length - 1 && left > 0; i++) { const f = Math.min(1, left / L2[i]); const e = project(vlerp(pts[i], pts[i + 1], f), cam); ctx.lineTo(e[0], e[1]); left -= L2[i]; } ctx.strokeStyle = INK; ctx.lineWidth = 15; ctx.stroke(); ctx.strokeStyle = GOLD; ctx.lineWidth = 8; ctx.stroke(); ctx.restore(); }
  { const u = project(V(-7, 9, -18), cam), c = project(V(7, 9, -18), cam); top('USA', clamp(u[1], 360, 1250), C.j + 0.2, t, { size: 44, x: clamp(u[0], 120, W - 120), bg: USB }); top('CANADA', clamp(c[1], 360, 1250), C.j + 0.2, t, { size: 44, x: clamp(c[0], 160, W - 160), bg: CAR }); }
  { const te = TW(14, 'entrance', 0.3) - 0.1; ringAt(V(S.K.DOORX, 1.3, -13.7), 1.3, t, seg(t, te, te + 0.3)); const q = project(V(S.K.DOORX, 3.4, -13.7), cam); top('the entrance', clamp(q[1] - 60, 380, 1250), te, t, { size: 38, x: clamp(q[0], 200, W - 200), bg: USB }); }
  // the walk: a dotted path, there and back
  if (kw > 0) { ctx.save(); ctx.setLineDash([4, 14]); ctx.lineCap = 'round'; ctx.lineWidth = 10; ctx.strokeStyle = '#FFFFFF'; ctx.beginPath(); for (let i = 0; i <= 30; i++) { const q = project(along(PATH, Math.min(kw, kb > 0 ? 1 : kw) * i / 30).add(V(0, 0.06, 0)), cam); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); } ctx.stroke(); ctx.restore(); }
  if (kb > 0) top('and back the same way', 470, tBack, t, { size: 40, bg: CAR });
  plate(['(SAH Archipedia; Connecticut Public, 14 Dec 2018)'], 1400, C.j + 0.4, t, { size: 26 });
}

// =====================================================================  line 15, the last shot: the frame-0 place again, the gifts by the pot on the Canadian side,
// the agent stepping in; the traveler in the yellow raincoat at the left edge. The postcard over the last words.
function sK(t) {
  begin(t, { fov: 38 }); const k = ease(seg(t, C.k, TM.dur)); sunAt(0, 1, -2, 14);
  aim(cam, V(lerp(-0.08, 0.0, k), 1.42, lerp(7.9, 8.2, k)), V(-0.15, 1.12, 0.3)); cam.updateMatrixWorld();
  three(1.3 + (t - C.k) * 0.25);
  put(trav, t, -1.85, 0, -0.7, { look: [0.6, 0], mouth: 'flat', brow: 0.3 });
  shoot(); potLine();
  sides();
  postcard(t, TW(15, 'trusted', 0.3) - 0.2, 'DERBY LINE', 'Border: a row of flower pots');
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
  // stamp: a row of three flower pots on teal, a dashed line through them
  g.save(); g.translate(cw / 2 - 118, -ch / 2 + 122); g.rotate(0.07); g.fillStyle = '#FFC83D'; g.fillRect(-66, -80, 132, 160);
  g.strokeStyle = '#1b1b2f'; g.lineWidth = 4; g.strokeRect(-54, -68, 108, 136); g.fillStyle = '#2A7F88'; g.fillRect(-52, -66, 104, 132); g.fillStyle = '#7FA45A'; g.fillRect(-52, 20, 104, 46);
  [-30, 0, 30].forEach((x, i) => { g.fillStyle = '#B9B2A4'; g.beginPath(); g.moveTo(x - 12, 4 + i * 6); g.lineTo(x + 12, 4 + i * 6); g.lineTo(x + 9, 24 + i * 6); g.lineTo(x - 9, 24 + i * 6); g.closePath(); g.fill(); g.fillStyle = ['#D8433A', '#F2C14E', '#E88AA0'][i]; g.beginPath(); g.arc(x, 0 + i * 6, 9, 0, 7); g.fill(); });
  g.strokeStyle = '#FFF1D6'; g.lineWidth = 3; g.setLineDash([6, 5]); g.beginPath(); g.moveTo(-50, 46); g.lineTo(50, 30); g.stroke(); g.setLineDash([]);
  g.restore();
  g.save(); g.translate(cw / 2 - 240, -ch / 2 + 200); g.rotate(-0.18); g.strokeStyle = 'rgba(40,60,120,0.6)'; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, 58, 0, 7); g.stroke(); g.beginPath(); g.arc(0, 0, 44, 0, 7); g.stroke();
  g.fillStyle = 'rgba(40,60,120,0.78)'; g.font = '900 14px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('DERBY LINE', 0, -13); g.font = '900 28px Inter'; g.fillText('2018', 0, 15); g.restore();
  g.textAlign = 'left'; g.textBaseline = 'alphabetic'; const x0 = -cw / 2 + 62, maxw = cw - 62 - 300;
  g.fillStyle = '#E8413A'; g.font = 'italic 700 58px "Crimson Text", Georgia, serif'; g.fillText('Greetings from', x0 + 2, -ch / 2 + 118);
  let fs = 104; g.font = `900 ${fs}px Inter`; while (g.measureText(place).width > maxw - 30 && fs > 52) { fs -= 2; g.font = `900 ${fs}px Inter`; }
  g.fillStyle = '#1b1b2f'; g.fillText(place, x0, -ch / 2 + 140 + fs * 0.86);
  let f2 = 56; g.font = `800 ${f2}px Inter`; while (g.measureText(line2).width > cw - 124 && f2 > 34) { f2 -= 2; g.font = `800 ${f2}px Inter`; }
  g.fillText(line2, x0 + 2, -ch / 2 + 330);
  g.fillStyle = '#2A7F88'; g.font = '800 32px Inter'; g.fillText('Derby Line VT - Stanstead QC, Sept 2018', x0 + 2, -ch / 2 + 386);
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
  const A = 'Haskell Free Library · Vermont-Quebec · Sept 2018', era = t < C.h ? A : t < C.i ? 'weeks later · late October 2018' : t < C.j ? 'early November 2018' : t < C.k ? 'the library, built 1901 to 1904' : A;
  const tp = TW(15, 'trusted', 0.3) - 0.2, a = 1 - seg(t, tp - 0.35, tp - 0.15); if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; let fs = 38; ctx.font = `800 ${fs}px Inter`; while (ctx.measureText(era).width + 122 > W - 80 && fs > 26) { fs--; ctx.font = `800 ${fs}px Inter`; } const w = ctx.measureText(era).width + 122;
  ctx.fillStyle = 'rgba(16,22,48,0.82)'; ctx.beginPath(); ctx.roundRect(48, 128, w, 76, 38); ctx.fill(); ctx.fillStyle = '#E8413A'; ctx.beginPath(); ctx.arc(92, 160, 17, 0, 7); ctx.fill(); ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(92, 177); ctx.lineTo(92, 192); ctx.stroke();
  ctx.fillStyle = '#FFFFFF'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillText(era, 126, 168); ctx.restore();
  if (t >= C.b && t < C.k) label('dramatized', W - 132, 250, { size: 28, weight: 700, bg: 'rgba(16,22,48,0.7)', a: 0.9 * a });
}
const SHOTS = [[0, sA], [C.b, sB], [C.c, sC], [C.d, sD], [C.e, sE], [C.f, sF], [C.g, sG], [C.h, sH], [C.i, sI], [C.j, sJ], [C.k, sK]];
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
