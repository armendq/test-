// Dropped Pin, episode 1: Point Nemo. Timeline and shots. window.frame(t) paints one frame onto #out.
import { THREE, W, H, ctx, clamp, lerp, seg, ease, eout, ein, eback, V, vlerp, rnd, toon, flat, mesh, box, cyl, sph, lights, skyDome, glow, Toon, project, label, dashed, setCaptions, finish, paint, camera, aim } from './core.js';
import * as S from './sets.js';

const TM = await (await fetch('./timing.json')).json();
setCaptions(await (await fetch('./captions.json')).json());
const T = (l, w) => { const v = TM.w[`${l}:${w}`]; if (v === undefined) throw new Error(`no word ${l}:${w}`); return v; };
const cam = camera(38);
const blink = (t, ph = 0) => (((t * 0.9 + ph) % 2.7) < 0.13 ? 1 : 0);
const pop = (t, t0, d = 0.22) => (t < t0 ? 0 : eback(seg(t, t0, t0 + d)));

// =====================================================================================  GLOBE
const gtex = await S.globeTexture();
const G = new THREE.Scene(); skyDome(G, [[0, '#24357a'], [0.5, '#141d47'], [1, '#0a1026']], 300);
lights(G, { pos: [5, 8, 12], sunI: 2.1, hemi: 1.3, span: 9 });
const globe = S.makeGlobe(gtex, 5); G.add(globe);
{ // turn the globe so Point Nemo faces the camera with north up
  const n = S.ll(...S.NEMO, 1), e = V(0, 1, 0).cross(n).normalize(), nth = n.clone().cross(e);
  const d = V(0, 0.1, 1).normalize(), u = V(0, 1, 0).addScaledVector(d, -d.y).normalize(), r = u.clone().cross(d);
  const m1 = new THREE.Matrix4().makeBasis(e, nth, n), m2 = new THREE.Matrix4().makeBasis(r, u, d);
  globe.quaternion.setFromRotationMatrix(m2.multiply(m1.transpose()));
}
const gW = (lat, lon, r = 5) => S.ll(lat, lon, r).applyQuaternion(globe.quaternion);
const nemoW = gW(...S.NEMO), nrm = nemoW.clone().normalize();
mesh(new THREE.TorusGeometry(5.3, 0.1, 10, 96), toon(0xC9A24A), { to: G }); cyl(1.7, 2.3, 0.6, toon(0x8A5A3A), { p: [0, -6.5, 0], to: G }); cyl(0.22, 0.22, 1.3, toon(0xC9A24A), { p: [0, -5.75, 0], to: G });
const pin = S.makePin(1); G.add(pin);
const lean = nrm.clone().multiplyScalar(0.75).add(V(0.42, 0.72, 0)).normalize();
function pinAt(p, sc, dir = nrm) { pin.position.copy(p); pin.quaternion.setFromUnitVectors(V(0, 1, 0), dir); pin.scale.setScalar(sc); }
const isl = S.ISLES.map(([name, la, lo], i) => {
  const p = gW(la, lo), a = S.arc(nemoW, p, 5, 0.42, 0.04, 0xFFD23F); G.add(a);
  const dot = sph(0.085, flat(0x3FBF6A), { to: G, cast: false }); dot.position.copy(p.clone().multiplyScalar(1.004));
  return { name, p, a, dot };
});
const aimArc = (() => { const side = V(1, 0.25, 0).normalize(); const from = nemoW.clone().add(side.multiplyScalar(3.4)).add(nrm.clone().multiplyScalar(2.6)); const a = S.arc(from, nemoW, 5, 2.2, 0.045, 0xFF6B5A); G.add(a); return a; })();
const aimDot = sph(0.13, flat(0xFFE9A8), { to: G, cast: false });

function sGlobeIntro(t, a) {          // 0 to 1.95: a toy globe, the pin drops on the emptiest spot, the camera dives at it
  isl.forEach(o => { o.a.visible = false; o.dot.visible = false; }); aimArc.visible = false; aimDot.visible = false;
  const hit = 1.22, fall = ein(seg(t, 0.0, hit)), wob = t > hit ? Math.exp(-(t - hit) * 8) * Math.sin((t - hit) * 36) * 0.22 : 0;
  pinAt(nemoW.clone().add(V(0.4, 3.7, 0).multiplyScalar(1 - fall)).addScaledVector(nrm, 5 * (1 - fall)), 2.7, lean.clone().add(V(wob, 0, 0)).normalize());
  const dive = ein(seg(t, 1.36, 1.95)), dist = lerp(lerp(31, 28.5, seg(t, 0, 1.36)), 5.7, dive);
  aim(cam, nrm.clone().multiplyScalar(dist).add(V(0, lerp(0.8, 0.2, dive), 0)), vlerp(V(0, -1.3, 0), nemoW, eout(seg(t, 1.3, 1.8))), lerp(-0.045, 0, seg(t, 0, 1.3)));
  cam.fov = 38; cam.updateProjectionMatrix(); paint(G, cam, a);
  if (t > hit && t < 1.62) { const [x, y] = project(nemoW, cam); const k = seg(t, hit, hit + 0.36); ctx.save(); ctx.globalAlpha = (1 - k) * 0.95; ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(x, y, 24 + k * 230, 0, 7); ctx.stroke(); ctx.restore(); }
}
function sGlobeMap(t, a) {            // line 3: three shores, all 2,688 km away, nobody on them
  aimArc.visible = false; aimDot.visible = false; pinAt(nemoW, 1.9, lean);
  const k = ease(seg(t, 8.5, 13.85)); aim(cam, nrm.clone().multiplyScalar(lerp(21.5, 19.6, k)).add(V(lerp(-0.5, 0.4, k), 0.9, 0)), V(0, 0.85, 3)); cam.fov = 38; cam.updateProjectionMatrix();
  isl.forEach((o, i) => { const g = ease(seg(t, T(3, 'closest') + i * 0.22, T(3, 'almost') + 0.35 + i * 0.22)); o.a.visible = g > 0; o.a.geometry.setDrawRange(0, Math.floor(o.a.userData.n * g / 48) * 48); o.dot.visible = true; o.dot.scale.setScalar(1 + 0.25 * Math.sin(t * 5 + i)); });
  paint(G, cam, a); if (a < 1) return;
  const side = [[-1, -0.1], [1, -0.25], [-1, -0.9]];
  isl.forEach((o, i) => {
    const [x, y] = project(o.p, cam), s = pop(t, T(3, 'closest') + 0.5 + i * 0.22); if (s <= 0) return;
    label(o.name, x + side[i][0] * 34, y + side[i][1] * 60, { size: 42, scale: s, align: side[i][0] < 0 ? 'right' : 'left', fit: true });
  });
  const z = pop(t, T(3, 'nobody')); if (z > 0) label('people living there: 0', W / 2, 445, { size: 52, scale: z, bg: '#FFD23F', color: '#101630' });
  const n = project(nemoW, cam), b = pop(t, T(3, 'almost'));
  if (b > 0) label('2,688 km to land', W / 2, 330, { size: 68, scale: b, bg: '#E8413A' });
  label('Point Nemo', n[0] + 60, n[1] + 64, { size: 42, align: 'left', a: seg(t, 8.5, 8.8) });
}
function sGlobeAim(t, a) {            // line 7: engineers aim it here
  isl.forEach(o => { o.a.visible = false; o.dot.visible = false; }); pinAt(nemoW, 1.25, lean);
  const k = ease(seg(t, 25.76, 27.4)); aim(cam, nrm.clone().multiplyScalar(lerp(12.8, 10.2, k)).add(V(lerp(1.6, 0.5, k), 0.5, 0)), nemoW.clone().multiplyScalar(0.94), lerp(0.06, 0, k)); cam.fov = 38; cam.updateProjectionMatrix();
  const g = ease(seg(t, 25.86, T(7, 'here') + 0.05)); aimArc.visible = true; aimArc.geometry.setDrawRange(0, Math.floor(aimArc.userData.n * g / 48) * 48);
  const pts = aimArc.userData.pts; aimDot.visible = g < 0.995; aimDot.position.copy(pts[Math.min(pts.length - 1, Math.floor(g * (pts.length - 1)))]);
  paint(G, cam, a); if (a < 1) return;
  const [x, y] = project(nemoW, cam), lock = T(7, 'here'), rr = lerp(330, 96, eout(seg(t, 25.9, lock)));
  ctx.save(); ctx.strokeStyle = t > lock ? '#FF4D4D' : '#FFFFFF'; ctx.lineWidth = 9; ctx.beginPath(); ctx.arc(x, y, rr, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.arc(x, y, rr * 0.55, 0, 7); ctx.stroke();
  for (let i = 0; i < 4; i++) { const an = i * Math.PI / 2 + t * (t > lock ? 0 : 1.6); ctx.beginPath(); ctx.moveTo(x + Math.cos(an) * rr * 0.75, y + Math.sin(an) * rr * 0.75); ctx.lineTo(x + Math.cos(an) * rr * 1.25, y + Math.sin(an) * rr * 1.25); ctx.stroke(); } ctx.restore();
  const s = pop(t, lock); if (s > 0) label('TARGET: POINT NEMO', W / 2, y + 250, { size: 56, scale: s, bg: '#E8413A' });
}

// =====================================================================================  OCEAN
const O = new THREE.Scene(); O.fog = new THREE.Fog(0x9fd0f5, 45, 300);
const skyDay = skyDome(O, [[0, '#2a78d2'], [0.42, '#79bdf1'], [0.497, '#d8efff'], [0.503, '#9fd0f5'], [1, '#9fd0f5']], 700);
const skyDusk = skyDome(O, [[0, '#141a45'], [0.3, '#3d3a7c'], [0.44, '#b65f7a'], [0.497, '#ffcf8f'], [0.503, '#4a4070'], [1, '#4a4070']], 690);
const oL = lights(O, { pos: [9, 15, 7], span: 12 });
const sea = S.makeOcean(O), boat = S.makeBoat(), ring = S.makeRing(), buoy = S.makeBuoy('POINT NEMO'); O.add(boat, ring, buoy);
const hero = new Toon({ h: 2.0 }); O.add(hero.mesh);
const clouds = [[-95, 30, -260, 4.2], [105, 40, -300, 5.0], [38, 22, -340, 3.2], [-170, 52, -320, 5.5]].map(([x, y, z, s], i) => { const c = S.makeCloud(40 + i); c.position.set(x, y, z); c.scale.setScalar(s); O.add(c); return c; });
const issMini = S.makeISS(); O.add(issMini); issMini.traverse(o => { if (o.material) o.material = o.material.clone(), o.material.fog = false; });
const astro = new Toon({ kind: 'astro', coat: '#F2F4F8', coatD: '#C7CEDB', legs: '#DDE3EE', boots: '#9AA6BD', h: 1.5, fog: false }); O.add(astro.mesh);
const target = new THREE.Group(); O.add(target);
{ const m = new THREE.MeshBasicMaterial({ color: 0xFF3B3B, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }); target.userData.m = m;
  for (const [r0, r1] of [[2.5, 2.85], [1.25, 1.5]]) mesh(new THREE.RingGeometry(r0, r1, 64), m, { r: [-Math.PI / 2, 0, 0], to: target, cast: false, recv: false });
  for (let i = 0; i < 4; i++) mesh(new THREE.PlaneGeometry(0.16, 1.5), m, { r: [-Math.PI / 2, 0, i * Math.PI / 2], p: [Math.sin(i * Math.PI / 2) * 3.1, 0, Math.cos(i * Math.PI / 2) * 3.1], to: target, cast: false, recv: false }); }
const drops = Array.from({ length: 30 }, () => sph(0.11, flat(0xEAF6FF), { to: O, cast: false, recv: false }, 8));
function splash(t, t0, at, power = 1, seed = 1) {
  const dt = t - t0, r = rnd(seed * 977 + 5);
  drops.forEach((d, i) => { const a = r() * 6.283, sp = (1.4 + r() * 2.6) * power, up = (3.2 + r() * 3.2) * power; d.visible = dt >= 0 && dt < 1.0; if (!d.visible) return; d.position.set(at.x + Math.cos(a) * sp * dt, at.y + up * dt - 6.5 * dt * dt, at.z + Math.sin(a) * sp * dt); d.scale.setScalar((1 - dt) * (0.7 + r()) * power); });
}
function makeFire(n = 30, nf = 12) {
  const F = { head: glow(0xFFF6D8, 1, { to: O }), core: glow(0xFFA53A, 1, { to: O }), trail: [], frag: [] };
  for (let i = 0; i < n; i++) F.trail.push(glow(new THREE.Color().setHSL(lerp(0.12, 0.02, i / n), 1, lerp(0.62, 0.45, i / n)), 1, { to: O }));
  for (let i = 0; i < nf; i++) F.frag.push(glow(0xFFC36A, 1, { to: O }));
  F.all = [F.head, F.core, ...F.trail, ...F.frag]; return F;
}
const fireA = makeFire(), fireB = makeFire(46, 22);
function fire(F, t, t0, t1, from, to, size, tb, seed) {
  const u = seg(t, t0, t1), vis = t >= t0 && t < t1; F.all.forEach(s => s.visible = false); if (!vis) return;
  const P = (uu) => vlerp(from, to, uu).add(V(0, -7 * uu * uu, 0)), fl = 1 + 0.16 * Math.sin(t * 47);
  F.head.visible = F.core.visible = true; F.head.position.copy(P(u)); F.head.scale.setScalar(size * fl); F.core.position.copy(P(u)); F.core.scale.setScalar(size * 2.3 * fl);
  F.trail.forEach((s, i) => { const uu = u - (i + 1) * 0.0125; if (uu < 0) return; s.visible = true; s.position.copy(P(uu)); const k = 1 - i / F.trail.length; s.scale.setScalar(size * (0.35 + 1.25 * k)); s.material.opacity = 0.2 + 0.7 * k; });
  const r = rnd(seed); F.frag.forEach((s, i) => { const dt = t - tb - r() * 0.5; const dir = V(r() - 0.5, r() * 0.5 - 0.6, r() - 0.5), lag = 0.02 + r() * 0.1; if (dt < 0) return; s.visible = true; s.position.copy(P(Math.max(0, u - lag))).addScaledVector(dir, dt * (5 + r() * 11)); s.scale.setScalar(size * (0.16 + 0.26 * r()) * (1 + 0.3 * Math.sin(t * 30 + i))); });
}
function ocean(t, dusk) {
  skyDay.visible = !dusk; skyDusk.visible = dusk; O.fog.color.set(dusk ? 0x4a4070 : 0x9fd0f5);
  oL.hemi.intensity = dusk ? 0.85 : 1.2; oL.hemi.color.set(dusk ? 0x9a8fd6 : 0xcfe3ff); oL.sun.color.set(dusk ? 0xffb07a : 0xfff1d0); oL.sun.intensity = dusk ? 1.5 : 2.3;
  sea.userData.tint(dusk ? 0x1a2d68 : 0x155fa3, dusk ? 0x6a66b8 : 0x49a9e8); sea.userData.far.material.color.set(dusk ? 0x243070 : 0x1c6fb5);
  sea.userData.update(t); clouds.forEach((c, i) => { c.visible = !dusk; c.position.x += 0; });
  target.userData.m.opacity = 0; issMini.visible = false; astro.mesh.visible = false; buoy.visible = true; boat.visible = true; ring.visible = true; hero.mesh.visible = true;
  [fireA, fireB].forEach(F => F.all.forEach(s => s.visible = false)); drops.forEach(d => d.visible = false);
  floatAt(boat, 0.4, -0.2, t, -0.12, 0.07); boat.rotation.y = 0.35; boat.userData.flag.rotation.y = 0.3 * Math.sin(t * 6);
  floatAt(buoy, 3.4, -3.2, t, 0, 0.09);
}
function floatAt(o, x, z, t, y0 = 0, rock = 0.06) { o.position.set(x, S.wave(x, z, t) + y0, z); o.rotation.z = rock * Math.sin(t * 1.7 + x); o.rotation.x = rock * Math.sin(t * 1.3 + z); }
function heroFloat(t, x, z, st) {
  const y = S.wave(x, z, t); hero.mesh.position.set(x, y - 0.66, z); ring.position.set(x, y + 0.08, z); ring.rotation.z = 0.08 * Math.sin(t * 1.4);
  hero.draw(t, Object.assign({ cutY: 436, walk: 0, tilt: 0.05 * Math.sin(t * 1.6), blink: blink(t), dive: false, headset: false }, st)); hero.face(cam);
}
function issFly(t, t0, t1, from, to, sc) { const k = seg(t, t0, t1); issMini.visible = t >= t0 && t <= t1; issMini.position.copy(vlerp(from, to, k)); issMini.scale.setScalar(sc); issMini.rotation.set(0.5, 0.4 + k * 0.5, 0.25); }

function sFall(t, a) {                // line 1 after the dive: off the boat, into the water, look up
  ocean(t, false); const t0 = 1.9, tip = 2.06, hitW = 2.5, up = 2.86;
  const k = eout(seg(t, 1.7, 2.75)), k2 = ease(seg(t, 2.95, 3.6));
  aim(cam, vlerp(vlerp(V(-1.4, 30, 5), V(-1.3, 2.3, 9.0), k), V(-1.9, 1.2, 9.6), k2), vlerp(V(-2.0, 0.7, 0.3), V(-2.3, 2.95, -5.6), k2)); cam.fov = 38; cam.updateProjectionMatrix();
  const wx = -2.7, wz = 0.7;
  if (t < hitW) {                      // on the deck, then tumbling over the side
    const f = seg(t, tip, hitW), by = S.wave(0.4, -0.2, t) + 0.78;
    hero.mesh.position.set(lerp(-1.1, wx, f), lerp(by, S.wave(wx, wz, t) - 0.9, f * f) + Math.sin(f * Math.PI) * 1.1, lerp(0.15, wz, f)); ring.visible = false;
    hero.draw(t, { cutY: 640, armL: 2.3 + Math.sin(t * 34) * 0.7, armR: 2.3 + Math.cos(t * 31) * 0.7, mouth: 'o', brow: -1, look: [-0.6, 0.6], tilt: -1.5 * f, blink: 0, walk: t * 30, dive: false, headset: false }); hero.face(cam);
  } else if (t < up) { hero.mesh.visible = false; ring.visible = false; }
  else { const r = eback(seg(t, up, up + 0.35)); heroFloat(t, wx, wz, { armL: 1.2, armR: 1.2, mouth: t < 3.2 ? 'o' : 'smile', brow: t < 3.2 ? -0.6 : 0.4, look: t < 3.15 ? [0.3, 0.2] : [0.5, -0.9] }); hero.mesh.position.y += (1 - r) * -1.4; ring.position.y += (1 - r) * -0.6; }
  splash(t, hitW, V(wx, 0.1, wz), 1.25, 3);
  issFly(t, 2.9, 4.6, V(3.2, 8.4, -16), V(-6.6, 8.8, -16), 0.56);
  paint(O, cam, a); if (a < 1) return;
  if (issMini.visible) { const [x, y] = project(issMini.position, cam), s = pop(t, T(1, 'astronauts')); if (s > 0) label('astronauts', x, y - 120, { size: 46, scale: s, bg: '#FFD23F', color: '#101630' }); }
}
function sNemo(t, a) {                // line 2: this is Point Nemo
  ocean(t, false); const k = ease(seg(t, 4.35, 8.5));
  aim(cam, vlerp(V(-0.9, 1.5, 7.0), V(9.5, 11, 25), k), vlerp(V(-2.5, 0.25, 0.7), V(0.4, 0.2, -1.5), k)); cam.fov = 38; cam.updateProjectionMatrix();
  heroFloat(t, -2.7, 0.7, { armL: 0.9, armR: t < 5.8 ? 2.5 + 0.35 * Math.sin(t * 12) : 0.9, mouth: 'smile', brow: 0.3, look: [0.4, -0.1] });
  paint(O, cam, a); if (a < 1) return;
  const s = pop(t, T(2, 'point')); if (s > 0) { label('POINT NEMO', W / 2, 400, { size: 104, weight: 900, scale: s, bg: null, color: '#FFFFFF' }); label('48°52.6′ S   123°23.6′ W', W / 2, 505, { size: 44, a: seg(t, T(2, 'point') + 0.3, T(2, 'point') + 0.6) }); }
  const f = pop(t, T(2, 'farthest')); if (f > 0) label('farthest point from land', W / 2, 600, { size: 50, scale: f, bg: '#FFD23F', color: '#101630' });
}
function sOverhead(t, a) {            // line 4: the station flies overhead, its crew is closer than anyone on land
  ocean(t, false); const k = seg(t, 13.85, 19.45);
  aim(cam, V(lerp(2.5, 2.0, k), 1.3, 10.6), V(0.2, 2.8, -4)); cam.fov = 38; cam.updateProjectionMatrix();
  boat.visible = false; buoy.visible = false;
  heroFloat(t, 0.6, 0.9, { armL: 0.8, armR: t > T(4, 'overhead') ? 2.6 + 0.35 * Math.sin(t * 11) : 0.8, mouth: t > T(4, 'overhead') ? 'grin' : 'smile', brow: 0.5, look: [0.3 - k * 0.6, -1] });
  issFly(t, 13.85, 19.6, V(4.6, 7.3, -12), V(-4.4, 7.8, -12), 0.56);
  astro.mesh.visible = true; astro.mesh.position.copy(issMini.position).add(V(0.3, -1.25, 1.6)); astro.draw(t, { armL: 0.5, armR: 2.6 + 0.4 * Math.sin(t * 10), mouth: 'grin', look: [0, 1], blink: blink(t, 1) }); astro.face(cam);
  paint(O, cam, a); if (a < 1) return;
  const hp = project(hero.mesh.position.clone().add(V(0, 2.0, 0)), cam), ip = project(issMini.position.clone().add(V(0, -1.0, 0)), cam), g = ease(seg(t, T(4, 'overhead'), T(4, 'overhead') + 0.5));
  if (g > 0) { dashed(hp[0], hp[1], ip[0], ip[1], g, { color: '#FFD23F', w: 9 }); const s = pop(t, T(4, 'overhead') + 0.3); if (s > 0) label('about 400 km', lerp(hp[0], ip[0], 0.5) + 205, lerp(hp[1], ip[1], 0.62), { size: 50, scale: s, bg: '#FFD23F', color: '#101630' }); }
  const c = pop(t, T(4, 'closer')); if (c > 0) label('closest people', clamp(ip[0], 260, W - 260), ip[1] - 230, { size: 48, scale: c });
  const l = pop(t, T(4, 'anyone')); if (l > 0) label('land: 2,688 km  →', W - 60, 1330, { size: 44, scale: l, align: 'right', bg: '#E8413A' });
}
function sUseful(t, a) {              // line 5: that emptiness makes this place useful
  ocean(t, false); const k = ease(seg(t, 19.45, 21.62));
  aim(cam, vlerp(V(1.6, 2.6, 6.4), V(1.2, 3.3, 5.7), k), V(-0.6, 0.05, 0.6)); cam.fov = 38; cam.updateProjectionMatrix(); boat.visible = false; buoy.visible = false;
  const on = T(5, 'place') - 0.15, w = t > on + 0.25;
  heroFloat(t, -0.7, 0.9, { armL: 0.7, armR: 0.7, mouth: w ? 'worry' : 'flat', brow: w ? -1 : 0.2, look: w ? [0, 1] : [-0.6, -0.7] });
  target.position.set(-0.7, 0.34, 0.9); target.rotation.y = t * 0.8; target.userData.m.opacity = 0.9 * seg(t, on, on + 0.3) * (0.75 + 0.25 * Math.sin(t * 16)); target.scale.setScalar(lerp(1.6, 1, eout(seg(t, on, on + 0.4))));
  paint(O, cam, a);
}
function sReentry(t, a) {             // line 8: most of it burns up, the heavy pieces sink
  ocean(t, true); boat.visible = false; buoy.visible = false;
  const dv = ease(seg(t, 29.15, 30.3));
  aim(cam, vlerp(V(-0.2, 1.25, 8.6), V(-5.5, -1.3, 0.5), dv), vlerp(V(-2.6, 2.75, -9), V(-8, -6, -7), dv)); cam.fov = 38; cam.updateProjectionMatrix();
  heroFloat(t, -0.3, 1.4, { armL: 0.8, armR: 0.8, mouth: 'o', brow: 0.6, look: [lerp(0.6, -0.9, seg(t, 27.45, 29.2)), -0.9] });
  fire(fireA, t, 27.42, 29.25, V(5, 29, -52), V(-19, 12, -60), 5.2, T(8, 'burns') + 0.12, 17);
  splash(t, 29.2, V(-5.5, 0.1, -5.5), 2.2, 9);
  paint(O, cam, a); if (a < 1) return;
  if (dv > 0.5) { const w = clamp((dv - 0.5) / 0.3); const gr = ctx.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, `rgba(40,120,170,${w * 0.92})`); gr.addColorStop(1, `rgba(12,60,96,${w * 0.95})`); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
    const br = rnd(77); for (let i = 0; i < 26; i++) { const x = br() * W, sp = 500 + br() * 900, y = H + 100 - ((t - 29.4) * sp + br() * 1600) % (H + 300), rr = 8 + br() * 22; ctx.beginPath(); ctx.arc(x + Math.sin(t * 5 + i) * 14, y, rr, 0, 7); ctx.fillStyle = `rgba(220,245,255,${0.5 * w})`; ctx.fill(); } }
}
function sFinale(t, a) {              // line 12: the loneliest place swallows its only neighbor
  ocean(t, true); boat.visible = false; buoy.visible = false; const k = ease(seg(t, 49.35, 55.5));
  aim(cam, vlerp(V(0.6, 1.25, 8.4), V(0.9, 1.5, 9.6), k), V(-0.6, 2.5, -9)); cam.fov = 38; cam.updateProjectionMatrix();
  const end = 53.5, fu = seg(t, 49.5, end);
  heroFloat(t, -0.5, 1.0, { armL: 0.7, armR: t > end + 0.25 ? 2.75 : 0.7, mouth: t > end + 0.2 ? 'flat' : 'o', brow: 0.7, look: [lerp(0.9, -0.5, fu), lerp(-1, -0.45, fu)], blink: t > end ? blink(t) : 0 });
  const from = V(12, 38, -70), to = V(-14, 7.5, -96);
  fire(fireB, t, 49.5, end, from, to, 6.4, 50.5, 23);
  const gl2 = sFinale.g || (sFinale.g = glow(0xFFD9A0, 1, { to: O })); const dt = t - end; gl2.visible = dt > -0.05 && dt < 1.7; gl2.position.copy(to).add(V(0, -6.5, 0)); gl2.scale.setScalar(30 + 62 * eout(seg(dt, 0, 0.5))); gl2.material.opacity = clamp(1 - dt / 1.6) * 0.85;
  paint(O, cam, a); if (a < 1) return;
  postcard(t, 53.6, 'POINT NEMO', 'Population: 0');
}

// =====================================================================================  ORBIT
const B = new THREE.Scene(); B.background = new THREE.Color(0x050814); S.starfield(B);
lights(B, { pos: [-9, 7, 11], sunI: 2.7, hemi: 0.6, sky: 0x9fb8ff, ground: 0x1a2a55, span: 13 });
const EC = V(0, -66, 0), earth = S.makeGlobe(gtex, 60); earth.position.copy(EC); B.add(earth); earth.userData.ball.castShadow = false; earth.userData.ball.receiveShadow = false; earth.userData.ball.material = new THREE.MeshBasicMaterial({ map: gtex, color: 0xd9e2f2 });
earth.quaternion.setFromUnitVectors(S.ll(...S.NEMO, 1), V(0.03, 1, 0.062).normalize());
mesh(new THREE.SphereGeometry(61.6, 64, 40), new THREE.MeshBasicMaterial({ color: 0x7fc4ff, transparent: true, opacity: 0.2, side: THREE.BackSide, depthWrite: false }), { p: [0, -66, 0], to: B, cast: false, recv: false });
const eN = S.ll(...S.NEMO, 60).applyQuaternion(earth.quaternion).add(EC), pinBig = S.makePin(3.0); B.add(pinBig); S.stand(pinBig, eN.clone().sub(EC)); pinBig.position.copy(eN);
const iss = S.makeISS(); B.add(iss);
const field = mesh(new THREE.PlaneGeometry(11, 4.9), new THREE.MeshBasicMaterial({ map: S.canvasTexField(), transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }), { r: [-Math.PI / 2, 0, 0], p: [0, -2.2, 0.4], to: iss, cast: false, recv: false });
const tug = S.makeTug(); iss.add(tug);
const craft = S.makeCraft(); B.add(craft);
const cityDir = V(0.075, 1, 0.065).normalize(), cityP = EC.clone().addScaledVector(cityDir, 60), city = S.makeCity(); B.add(city); S.stand(city, cityDir.clone().multiplyScalar(60)); city.position.copy(cityP); city.scale.setScalar(0.95);
function sDead(t, a) {                // line 6: it cannot stay in orbit, it cannot fall on a city
  iss.visible = false; pinBig.visible = false; craft.visible = true; city.visible = true;
  const k = ease(seg(t, T(6, 'and') - 0.15, T(6, 'city'))), d = seg(t, 21.62, 25.76);
  craft.position.copy(vlerp(V(-0.3, 2.5 - d * 0.5, 0), cityP.clone().addScaledVector(cityDir, 5.4), k * 0.72)); craft.rotation.set(0.75 + 0.25 * Math.sin(t * 1.1), -1.15 + 0.3 * Math.sin(t * 0.9) + k * 0.5, 0.3 * Math.sin(t * 1.4) - k * 0.7);
  aim(cam, vlerp(V(3.0, 1.9, 9.6), V(5.2, -0.6, 14.5), k), vlerp(V(-0.3, 0.75, 0), cityP.clone().add(V(0, 2.0, 0)), k), 0.04); cam.fov = 38; cam.updateProjectionMatrix();
  paint(B, cam, a); if (a < 1) return;
  const [x, y] = project(cityP.clone().addScaledVector(cityDir, 0.9), cam), s = pop(t, T(6, 'city') - 0.05, 0.25);
  if (s > 0) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.strokeStyle = '#FF3B3B'; ctx.lineWidth = 30; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, 0, 170, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-120, -120); ctx.lineTo(120, 120); ctx.stroke(); ctx.restore(); }
  const o = pop(t, T(6, 'orbit') - 0.5); if (o > 0 && k < 0.2) { const c = project(craft.position, cam); label('out of fuel', c[0], c[1] - 290, { size: 46, scale: o * (1 - k * 5) }); }
}
function sStation(t, a) {             // lines 10 and 11: the biggest is still flying, after 2030 it is steered down
  craft.visible = false; city.visible = false; iss.visible = true;
  const k = seg(t, 39.75, 49.35), an = -0.42 + 0.62 * ease(k), inn = eout(seg(t, 39.75, 41.2)), go = ease(seg(t, T(11, 'toward') - 0.2, 49.35));
  iss.rotation.set(0.22, 0.55, 0.8); iss.position.set(-0.6 * go, 0.3 - 1.7 * go, -2.2 * go);
  aim(cam, V(Math.sin(an) * 26, lerp(-12, 4.6, inn), Math.cos(an) * 26), V(0, lerp(0.6, -1.9, ease(seg(t, 46.9, 48.3))), 0)); cam.fov = 38; cam.updateProjectionMatrix();
  field.material.opacity = 0.92 * ease(seg(t, T(11, 'big'), T(11, 'big') + 0.4)) * (1 - seg(t, T(11, 'toward') - 0.35, T(11, 'toward')));
  const dk = eout(seg(t, T(11, 'nasa'), T(11, 'steer') + 0.3)); tug.visible = t > T(11, 'nasa') - 0.05; tug.position.set(0, -0.5, lerp(11, 3.55, dk));
  const burn = seg(t, T(11, 'toward') - 0.2, T(11, 'toward') + 0.2); tug.userData.fire.scale.setScalar(0.1 + burn * (2.6 + 0.5 * Math.sin(t * 50)));
  const ps = pop(t, T(11, 'toward') - 0.1, 0.3); pinBig.visible = ps > 0; pinBig.scale.setScalar(Math.max(0.001, ps));
  paint(B, cam, a); if (a < 1) return;
  const c1 = pop(t, T(11, 'after')), c2 = 1 - seg(t, T(11, 'big') - 0.4, T(11, 'big') - 0.2); if (c1 > 0 && c2 > 0) label('after 2030', W / 2, 395, { size: 84, weight: 900, scale: c1, a: c2, bg: '#FFD23F', color: '#101630' });
  const f1 = pop(t, T(11, 'football')), f2 = 1 - seg(t, T(11, 'toward') - 0.35, T(11, 'toward') - 0.15); if (f1 > 0 && f2 > 0) label('as long as a football field', W / 2, 395, { size: 56, scale: f1, a: f2, bg: '#2E9E5B' });
  const g = ease(seg(t, T(11, 'toward'), T(11, 'ocean')));
  if (g > 0) { const p0 = project(iss.position, cam), p1 = project(pinBig.position.clone().add(V(0, 3.1, 0)), cam); ctx.save(); ctx.setLineDash([24, 18]); ctx.lineCap = 'round'; ctx.lineWidth = 10; ctx.strokeStyle = '#FF6B5A'; ctx.beginPath(); const n = 40; for (let i = 0; i <= n * g; i++) { const u = i / n, x = lerp(p0[0], p1[0], u) + Math.sin(u * Math.PI) * 150, y = lerp(p0[1], p1[1], u * u); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); ctx.restore();
    const s = pop(t, T(11, 'empty')); if (s > 0) label('Point Nemo', p1[0] + 200, p1[1] + 40, { size: 48, scale: s, bg: '#E8413A', fit: true }); }
  const b = pop(t, T(10, 'biggest')), b2 = 1 - seg(t, 40.7, 40.9); if (b > 0 && b2 > 0) label('International Space Station', W / 2, 395, { size: 52, scale: b, a: b2 });
}

// =====================================================================================  SEABED
const D = new THREE.Scene(); D.background = new THREE.Color(0x0f4b72); D.fog = new THREE.Fog(0x0f4b72, 13, 64);
lights(D, { pos: [4, 16, 6], sun: 0xc8ecff, sunI: 2.0, sky: 0x8fd6ff, ground: 0x0b2740, hemi: 1.05, span: 24 });
S.makeSeabed(D); const wrecks = S.makeWrecks(D);
const shafts = Array.from({ length: 7 }, (_, i) => mesh(new THREE.PlaneGeometry(1.6 + (i % 3) * 0.8, 30), new THREE.MeshBasicMaterial({ color: 0xbfeaff, transparent: true, opacity: 0.085, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }), { p: [-15 + i * 4.6, 12, -5 + (i % 2) * 2.5], r: [0, 0, 0.22], to: D, cast: false, recv: false }));
const bub = Array.from({ length: 34 }, () => sph(0.07, new THREE.MeshBasicMaterial({ color: 0xdff6ff, transparent: true, opacity: 0.7 }), { to: D, cast: false, recv: false }, 8));
const fishes = [S.makeFish('#FF9F45'), S.makeFish('#7BD3F7'), S.makeFish('#FFD23F')]; fishes.forEach(f => D.add(f));
const diver = new Toon({ h: 2.0 }); D.add(diver.mesh);
const chunks = [0, 1, 2].map(i => { const g = new THREE.Group(); mesh(new THREE.DodecahedronGeometry(0.42 - i * 0.07, 0), toon(0x8E99AD), { to: g }); g.userData.hot = glow(0xFF8A3A, 1.5, { to: g }); D.add(g); return g; });
const puff = Array.from({ length: 18 }, () => sph(0.16, new THREE.MeshBasicMaterial({ color: 0xE3D7B0, transparent: true, opacity: 0.6 }), { to: D, cast: false, recv: false }, 8));
function sSeabed(t, a) {              // lines 8 end, 9 and 10 start: the graveyard on the seabed, then the look up
  const land = 31.05, tr = ease(seg(t, 31.2, 38.7)), cx = lerp(-13.5, 5.2, tr), upk = ease(seg(t, 39.0, 40.1));
  aim(cam, V(cx, lerp(lerp(8.5, 1.9, eout(seg(t, 30.0, 31.3))), 4.5, upk), 9.2), V(cx + 2.4, lerp(lerp(3.5, 1.35, eout(seg(t, 30.0, 31.3))), 34, upk), lerp(-2.4, -6, upk))); cam.fov = 40; cam.updateProjectionMatrix();
  chunks.forEach((c, i) => { const f = ein(seg(t, 30.0 + i * 0.12, land + i * 0.1)); const x = -12.6 + i * 1.7, z = -1.5 - i * 1.2; c.position.set(x, lerp(12, 0.3, f), z); c.rotation.set(t * 2 + i, t * 1.4, 0); c.userData.hot.material.opacity = 1 - seg(t, land - 0.3, land + 1.2); });
  const pr = rnd(4); puff.forEach((p, i) => { const j = i % 3, dt = t - (land + j * 0.1), an = pr() * 6.28, sp = 0.6 + pr() * 1.6; p.visible = dt > 0 && dt < 1.6; if (!p.visible) return; p.position.set(-12.6 + j * 1.7 + Math.cos(an) * sp * dt, 0.25 + 0.7 * dt * (0.6 + pr()), -1.5 - j * 1.2 + Math.sin(an) * sp * dt); p.scale.setScalar(1 + dt * 2.2); p.material.opacity = 0.55 * (1 - dt / 1.6); });
  const hx = lerp(-11.2, 5.6, ease(seg(t, 31.3, 38.2))), walking = t > 31.3 && t < 38.2, wow = t > T(9, 'russian') - 0.2;
  diver.mesh.position.set(hx, 0.12 + (walking ? Math.abs(Math.sin(t * 7)) * 0.07 : 0), 2.6);
  diver.draw(t, { cutY: 640, dive: true, headset: false, walk: walking ? t * 7 : 0, armL: walking ? 0.5 + 0.4 * Math.sin(t * 7) : 0.6, armR: wow ? 2.5 : (walking ? 0.5 - 0.4 * Math.sin(t * 7) : 0.6), mouth: wow ? 'o' : 'smile', brow: wow ? 0.8 : 0.2, look: wow ? [0.9, -0.7] : [0.7, 0.1 + 0.3 * Math.sin(t * 1.3)], tilt: 0.03 * Math.sin(t * 7), blink: blink(t) }); diver.face(cam);
  const br = rnd(8); bub.forEach((b, i) => { const ph = (t * (0.35 + br() * 0.4) + br()) % 1, own = i < 10; b.position.set(own ? hx + 0.25 + (br() - 0.5) * 0.4 + Math.sin(ph * 9 + i) * 0.12 : -16 + br() * 36, own ? 2.0 + ph * 5 : ph * 11, own ? 2.6 : -6 + br() * 8); b.scale.setScalar(0.6 + br() * 1.2); b.material.opacity = 0.7 * (1 - ph); });
  fishes.forEach((f, i) => { const u = ((t - 30) * (0.07 + i * 0.02) + i * 0.37) % 1; f.position.set(lerp(12, -18, u) + cx * 0.6, 2.6 + i * 1.3 + 0.3 * Math.sin(t * 2 + i), -2.5 - i * 1.6); f.rotation.y = 0; f.rotation.z = 0.08 * Math.sin(t * 6 + i); });
  shafts.forEach((s, i) => { s.material.opacity = 0.07 + 0.035 * Math.sin(t * 0.9 + i * 1.7); });
  paint(D, cam, a); if (a < 1 || t > 39.2) return;
  const s1 = pop(t, T(9, 'since')); if (s1 > 0) label('since 1971', W / 2, 330, { size: 60, scale: s1, bg: '#FFD23F', color: '#101630' });
  const c0 = T(9, 'more'), s2 = pop(t, c0); if (s2 > 0) { const n = Math.round(260 * eout(seg(t, c0 + 0.1, T(9, 'spacecraft') + 0.5))); label(n >= 260 ? '260+' : String(n), W / 2, 470, { size: 150, weight: 900, scale: s2, bg: null }); label('spacecraft sunk here', W / 2, 585, { size: 46, a: seg(t, c0 + 0.2, c0 + 0.5) }); }
  const s3 = pop(t, T(9, 'russian') - 0.1); if (s3 > 0) { const [x, y] = project(wrecks.mir.position.clone().add(V(0, 4.3, 0)), cam); label('Mir  ·  sunk 2001', clamp(x, 300, W - 300), Math.max(760, y), { size: 54, scale: s3, bg: '#E8413A' }); }
}


// ---------- end card: a postcard flips in. "Greetings from <place>" plus one closing number.
const PC = document.createElement('canvas'); PC.width = 880; PC.height = 580; const pg = PC.getContext('2d'); let pcKey = '';
function drawCard(place, line2) {
  const g = pg, cw = 820, ch = 520; g.clearRect(0, 0, 880, 580); g.save(); g.translate(440, 290);
  g.fillStyle = '#FFF1D6'; g.fillRect(-cw / 2, -ch / 2, cw, ch);
  g.globalCompositeOperation = 'destination-out';
  for (let i = -cw / 2 + 16; i <= cw / 2; i += 32) { g.beginPath(); g.arc(i, -ch / 2, 11, 0, 7); g.fill(); g.beginPath(); g.arc(i, ch / 2, 11, 0, 7); g.fill(); }
  for (let j = -ch / 2 + 16; j <= ch / 2; j += 32) { g.beginPath(); g.arc(-cw / 2, j, 11, 0, 7); g.fill(); g.beginPath(); g.arc(cw / 2, j, 11, 0, 7); g.fill(); }
  g.globalCompositeOperation = 'source-over';
  g.strokeStyle = '#DCC8A5'; g.lineWidth = 5; g.strokeRect(-cw / 2 + 26, -ch / 2 + 26, cw - 52, ch - 52);
  g.save(); g.translate(cw / 2 - 118, -ch / 2 + 122); g.rotate(0.07); g.fillStyle = '#FFC83D'; g.fillRect(-66, -80, 132, 160);
  g.strokeStyle = '#1b1b2f'; g.lineWidth = 4; g.strokeRect(-54, -68, 108, 136);
  g.fillStyle = '#3f9fe0'; g.beginPath(); g.arc(0, 10, 38, 0, 7); g.fill(); g.stroke();
  g.strokeStyle = '#C9D1E0'; g.lineWidth = 5; g.beginPath(); g.moveTo(4, 8); g.lineTo(22, -36); g.stroke();
  g.fillStyle = '#E8413A'; g.beginPath(); g.arc(24, -42, 13, 0, 7); g.fill(); g.restore();
  g.strokeStyle = 'rgba(40,60,120,0.5)'; g.lineWidth = 5; g.beginPath(); g.arc(cw / 2 - 200, -ch / 2 + 205, 46, 0, 7); g.stroke();
  g.textAlign = 'left'; g.textBaseline = 'alphabetic'; const x0 = -cw / 2 + 62, maxw = cw - 62 - 250;
  g.fillStyle = '#E8413A'; g.font = 'italic 700 58px "Crimson Text", Georgia, serif'; g.fillText('Greetings from', x0 + 2, -ch / 2 + 118);
  let fs = 104; g.font = `900 ${fs}px Inter`; while (g.measureText(place).width > maxw && fs > 52) { fs -= 2; g.font = `900 ${fs}px Inter`; }
  g.fillStyle = '#1b1b2f'; g.fillText(place, x0, -ch / 2 + 140 + fs * 0.86);
  g.font = '800 64px Inter'; g.fillText(line2, x0 + 2, -ch / 2 + 340);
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
function chip(t) { const a = seg(t, 5.6, 6.0) * (1 - seg(t, 53.3, 53.6)); if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(16,22,48,0.82)'; ctx.beginPath(); ctx.roundRect(48, 128, 356, 76, 38); ctx.fill(); ctx.fillStyle = '#E8413A'; ctx.beginPath(); ctx.arc(92, 160, 17, 0, 7); ctx.fill(); ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(92, 177); ctx.lineTo(92, 192); ctx.stroke(); ctx.font = '800 38px Inter'; ctx.fillStyle = '#FFFFFF'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillText('Point Nemo', 126, 168); ctx.restore(); }
const CUTS = [4.35, 8.5, 13.85, 19.45, 21.62, 25.76, 27.4, 49.35];
export function frame(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  if (t < 1.7) sGlobeIntro(t, 1);
  else if (t < 1.95) { sGlobeIntro(t, 1); sFall(t, ease(seg(t, 1.7, 1.95))); }
  else if (t < 4.35) sFall(t, 1);
  else if (t < 8.5) sNemo(t, 1);
  else if (t < 13.85) sGlobeMap(t, 1);
  else if (t < 19.45) sOverhead(t, 1);
  else if (t < 21.62) sUseful(t, 1);
  else if (t < 25.76) sDead(t, 1);
  else if (t < 27.4) sGlobeAim(t, 1);
  else if (t < 30.0) sReentry(t, 1);
  else if (t < 30.4) { sReentry(t, 1); sSeabed(t, ease(seg(t, 30.0, 30.4))); }
  else if (t < 39.75) sSeabed(t, 1);
  else if (t < 40.15) { sSeabed(t, 1); sStation(t, ease(seg(t, 39.75, 40.15))); }
  else if (t < 49.35) sStation(t, 1);
  else sFinale(t, 1);
  chip(t);
  let fl = 0; for (const c of CUTS) if (t >= c && t < c + 0.1) fl = Math.max(fl, (1 - (t - c) / 0.1) * 0.3);
  finish(t, { flash: fl });
}
window.frame = frame; window.DUR = TM.dur; window.ready = true;
