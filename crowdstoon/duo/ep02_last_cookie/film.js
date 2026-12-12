// THE DUO, episode 2: THE LAST COOKIE. One cookie, both want it. Tam has laid his ruler under it like a seesaw over an eraser.
// Pilo winds up and makes a huge diving grab, eyes shut, mouth open. Tam presses the raised end with one finger: the cookie flips up,
// hangs in slow motion above Pilo, then drops into Tam's open mouth at the very moment Pilo bites the empty plate. Crumbs rain on Pilo.
// No narration. At most five words on screen: THE LAST COOKIE (frame 0 to 2.4 s, back for the loop). Every time comes from timeline.json.
// Frame 0: both glaring over the cookie, hands creeping. The last frame: the same camera and places, the cookie gone, the trap reset.
import { THREE, W, H, ctx, project, clamp, lerp, seg, ease, eout, ein, V, vlerp, camera, aim, flat, tam, pilo, paintScene, plateProp, topWords, blk, soft, cyl, grp, rnd, PI } from '../kit/duo.js';
await document.fonts.load('900 100px "Inter"'); await document.fonts.ready;
const TLJ = await (await fetch('../ep02_last_cookie/timeline.json', { cache: 'no-store' })).json(), EV = TLJ.ev, DUR = TLJ.dur, CUT = TLJ.cuts, NAMES = TLJ.names;
const shotOf = (t) => { let i = 0; for (let k = 0; k < CUT.length; k++) if (t >= CUT[k] - 1e-6) i = k; return NAMES[i]; };
const K = (t, a, b) => ease(seg(t, a, b)), pulse = (t, at, d = 0.3) => { const k = (t - at) / d; return k > 0 && k < 1 ? Math.sin(k * PI) : 0; };
const blinkAt = (t, list) => (list.some((a) => t > a && t < a + 0.12) ? 1 : null);
const reparent = (o, p) => { if (o.parent !== p) { o.parent?.remove(o); p.add(o); } };

const SET = flat(), S = SET.scene, TY = SET.TY, T = tam(), P = pilo(); S.add(T.root, P.root);
const cam = camera(37), fov = (f) => { if (cam.fov !== f) { cam.fov = f; cam.updateProjectionMatrix(); } };

// ---------- props: a small plate on Pilo's side, a pink eraser as the pivot, Tam's ruler across it, the cookie on the low end
const PLATE_C = V(0.13, TY, 0.03), PLATE_TOP = TY + 0.023;
const plate = plateProp(); plate.position.copy(PLATE_C); plate.scale.set(0.58, 1, 0.58); S.add(plate);
blk(0.075, 0.055, 0.045, 0xF28DA9, { p: [-0.06, TY + 0.0275, 0.03], rad: 0.01, to: S });
const PV = V(-0.06, TY + 0.055 + 0.0035, 0.03), D1 = 0.22, D2 = 0.18;
const PHI0 = Math.asin((PV.y - (PLATE_TOP + 0.0035)) / D1), PHI1 = -Math.asin((PV.y - (TY + 0.0035)) / D2), PHIT = Math.asin((PV.y - (TY + 0.0035)) / D1);
const ruler = T.props.ruler; reparent(ruler, S);
function setRuler(phi) {
  const c = Math.cos(phi), s = Math.sin(phi), C = PV.clone().add(V(D1 * c, -D1 * s, 0));
  ruler.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(0, 0, -1), V(-c, s, 0), V(s, c, 0))); ruler.position.copy(C);
  return { C, Rr: PV.clone().add(V(-D2 * c, D2 * s, 0)), n: V(s, c, 0), u: V(-c, s, 0) };
}
function phiAt(t) {
  if (t < EV.press0) return PHI0;
  if (t < EV.press1) return lerp(PHI0, PHI1, ein(seg(t, EV.press0, EV.press1)));
  if (t < EV.release) return PHI1;
  if (t < EV.settle) return lerp(PHI1, PHI0, ein(seg(t, EV.release, EV.settle)));
  if (t >= EV.reset0) return lerp(PHIT, PHI0, K(t, EV.reset0, EV.reset1));
  if (t >= EV.lift0) return lerp(PHI0, PHIT, ein(seg(t, EV.lift0, EV.lift0 + 0.12))) - 0.03 * Math.exp(-(t - EV.lift0 - 0.12) * 9) * Math.abs(Math.sin((t - EV.lift0) * 30)) * (t > EV.lift0 + 0.12 ? 1 : 0);
  return PHI0 - 0.05 * Math.exp(-(t - EV.settle) * 9) * Math.abs(Math.sin((t - EV.settle) * 30));
}
function cookieProp() {
  const g = grp(), r = 0.074, h = 0.024, rr = rnd(5);
  cyl(r, r * 0.96, h, soft(0xD3974E, { roughness: 0.85 }), { p: [0, h / 2, 0], to: g }, 36);
  cyl(r * 0.86, r * 0.86, 0.004, soft(0xE6B36C, { roughness: 0.9 }), { p: [0, h + 0.001, 0], to: g, cast: false }, 36);
  for (let i = 0; i < 10; i++) { const a = rr() * PI * 2, d = Math.sqrt(rr()) * r * 0.74; blk(0.018, 0.011, 0.015, 0x4A2716, { p: [Math.cos(a) * d, h + 0.004, Math.sin(a) * d], r: [0, rr() * 3, 0], rad: 0.004, to: g, cast: false }); }
  for (let i = 0; i < 5; i++) { const a = rr() * PI * 2, d = Math.sqrt(rr()) * r * 0.7; blk(0.016, 0.01, 0.013, 0x4A2716, { p: [Math.cos(a) * d, 0.0, Math.sin(a) * d], r: [0, rr() * 3, 0], rad: 0.004, to: g, cast: false }); }
  return g;
}
const CK = grp({ to: S }), ck = cookieProp(); ck.position.y = -0.012; CK.add(ck);
// crumbs: a fixed pool, thrown from Tam's mouth at the crunch toward Pilo
const NCR = 46, crumbs = [], cr = rnd(41), crumbM = [soft(0xD3974E), soft(0xE6B36C), soft(0x4A2716)];
for (let i = 0; i < NCR; i++) { const s = 0.012 + cr() * 0.012; const m = blk(s, s * 0.7, s * 0.9, crumbM[i % 7 === 0 ? 2 : i % 2], { rad: s * 0.2, cast: false }); m.visible = false; S.add(m);
  crumbs.push({ m, v: V(0.3 + cr() * 0.5, 0.2 + cr() * 0.55, -0.02 + cr() * 0.24), d: cr() * 0.14, spin: V(cr() * 9, cr() * 9, cr() * 9) }); }
// the sweat drop on Pilo's temple (S3)
const drop = new THREE.Mesh(new THREE.SphereGeometry(0.016, 14, 10), soft(0x8FD3FF, { roughness: 0.15, transparent: true, opacity: 0.9 })); drop.scale.set(0.8, 1.25, 0.6); P.head.add(drop); drop.visible = false;

// ---------- staging
const TAM0 = { x: -0.32, z: -0.32, ry: 0.45 }, PIL0 = { x: 0.34, z: -0.3, ry: -0.55 };
const fwd = (ry) => V(Math.sin(ry), 0, Math.cos(ry));
const PF = fwd(PIL0.ry);
const TAMFACE = { look: [0.9, -0.05], browIn: 0.85, lid: 0.42, smile: -0.35 }, PILFACE = { look: [-0.9, 0.1], browIn: 0.95, lid: 0.18, smile: -0.25 };
// Pilo's finger walk toward the cookie (frame 0 to S2): the inner hand hops a step at each beat
const WALK0 = V(0.33, TY + 0.06, 0.24), WALK1 = V(0.235, TY + 0.055, 0.1);
function walkHand(t) { const st = EV.fingerStep, N = st.length; let k = 0, hop = 0;
  for (const s of st) { k += ease(clamp((t - (s - 0.25)) / 0.25)) / N; hop += 0.03 * pulse(t, s - 0.25, 0.25); }
  return vlerp(WALK0, WALK1, k).add(V(0, hop + 0.004 * Math.sin(t * 7), 0)); }
// Tam's inner hand: hovering over the raised end of the ruler, pressing it at the launch
function tamHand(t, rr) {
  const hover = rr.Rr.clone().add(V(0.01, 0.06 + 0.008 * Math.sin(t * 3.1), 0.01));
  const tapAir = 0.025 * (pulse(t, 3.7, 0.22) + pulse(t, 4.05, 0.22));
  let p = hover.clone().add(V(0, -tapAir, 0));
  if (t >= EV.press0 - 0.18 && t < EV.release + 0.25) { const k = K(t, EV.press0 - 0.18, EV.press1), up = K(t, EV.release, EV.release + 0.25); p = vlerp(hover, rr.Rr.clone().add(V(0.012, 0.045, 0)), k * (1 - up)); }
  if (t >= EV.release + 0.25 && t < EV.reset0) p = hover.clone().add(V(-0.02, 0.05, 0.03));
  if (t >= EV.reset0) p = vlerp(hover.clone().add(V(-0.02, 0.05, 0.03)), hover, K(t, EV.reset0, EV.reset1));
  return p;
}

// Pilo's body through the leap: the root is placed so the mouth meets a target (the plate at the landing, above it for the bite)
const LEAN_AIR = 0.82;
function piloAt(x, y, z, ry, pose) { P.at(x, y, z, ry); P.pose(pose); P.root.updateMatrixWorld(true); }
const POSE_LAND = { lean: 1.12, legL: { f: -0.7, k: 0.5 }, legR: { f: -0.5, k: 0.8 }, head: [0.15, 0.3] };
const POSE_BITE = { lean: 0.06, legL: { f: 0.05, k: 0.05 }, legR: { f: -0.05, k: 0.05 }, head: [0.42, 0.22] };
const ROOTS = {};
function placeMouth(key, pose, target) { if (ROOTS[key]) return ROOTS[key]; const base = target.clone().sub(PF.clone().multiplyScalar(0.5));
  piloAt(base.x, 0.3, base.z, PIL0.ry, pose); const m = P.mouthPos(); return (ROOTS[key] = V(base.x + target.x - m.x, 0.3 + target.y - m.y, base.z + target.z - m.z)); }
const landRoot = () => placeMouth('land', POSE_LAND, V(PLATE_C.x - 0.01, PLATE_TOP + 0.025, PLATE_C.z + 0.05));
const biteRoot = () => { const r = placeMouth('bite', POSE_BITE, V(PLATE_C.x + 0.06, TY + 0.29, PLATE_C.z - 0.08)); r.y = Math.max(0, Math.min(r.y, 0.06)); return r; };
const mixPose = (a, b, k) => ({ lean: lerp(a.lean, b.lean, k), legL: { f: lerp(a.legL.f, b.legL.f, k), k: lerp(a.legL.k, b.legL.k, k) }, legR: { f: lerp(a.legR.f, b.legR.f, k), k: lerp(a.legR.k, b.legR.k, k) }, head: [lerp(a.head[0], b.head[0], k), lerp(a.head[1], b.head[1], k)] });
const AIR_ROOT = PLATE_C.clone().sub(PF.clone().multiplyScalar(0.47)).add(V(0.02, 0, -0.02));

// the cookie's flight: rides the ruler, launch, the slow-motion hang above Pilo, the drift to Tam, the snap into his mouth
const APEX = V(0.03, 1.93, 0.14);
let CATCH = null;
function catchPoint() {   // Tam's mouth in the catch pose (head back, mouth open)
  if (CATCH) return CATCH; T.at(TAM0.x, 0, TAM0.z, TAM0.ry); T.pose({ head: [0.28, 0.42], open: 0.9, round: 0.4 }); T.root.updateMatrixWorld(true);
  CATCH = T.head.localToWorld(V(0, T.HY + T.def.style.my, T.HD / 2 + 0.05)); return CATCH;
}
function bez(a, b, c, k) { const q = 1 - k; return a.clone().multiplyScalar(q * q).add(b.clone().multiplyScalar(2 * q * k)).add(c.clone().multiplyScalar(k * k)); }
const LAUNCH = EV.press0 + 0.05;
function cookieAt(t, rr) {
  const onRuler = rr.C.clone().add(rr.u.clone().multiplyScalar(0.075)).add(rr.n.clone().multiplyScalar(0.0035 + 0.012));
  if (t < LAUNCH) return { p: onRuler, q: new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0.3, -phiAt(t), 'ZYX')), on: true };
  const spinA = 2 * PI * 2.6 * eout(seg(t, LAUNCH, EV.apex)) + 1.4 * Math.max(0, t - EV.apex);
  let p;
  if (t < EV.apex) { const k = eout(seg(t, LAUNCH, EV.apex)), start = onRuler; p = bez(start, V(start.x + 0.02, APEX.y + 0.05, start.z + 0.02), APEX, k); }
  else if (t < EV.drift0) { const h = t - EV.apex; p = APEX.clone().add(V(-0.012 * h, 0.012 * Math.sin(h * 2.2), 0.004 * h)); }
  else {
    const a = APEX.clone().add(V(-0.012 * (EV.drift0 - EV.apex), 0.012 * Math.sin((EV.drift0 - EV.apex) * 2.2), 0.004 * (EV.drift0 - EV.apex)));
    const k = t < EV.snap0 ? 0.6 * ease(seg(t, EV.drift0, EV.snap0)) : 0.6 + 0.4 * ein(seg(t, EV.snap0, EV.land)), c = catchPoint();
    p = bez(a, V((a.x + c.x) / 2, Math.max(a.y, c.y) + 0.1, (a.z + c.z) / 2), c, k);
  }
  const spin = new THREE.Quaternion().setFromEuler(new THREE.Euler(spinA, 0.3 + spinA * 0.37, spinA * 0.6));
  if (t > EV.snap0) { T.root.updateMatrixWorld(true); const hq = T.head.getWorldQuaternion(new THREE.Quaternion()).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(PI / 2, 0, 0.15))); spin.slerp(hq, ease(seg(t, EV.snap0, EV.land))); }
  return { p, q: spin, on: false };
}

function stage(t) {
  const shot = shotOf(t), rr = setRuler(phiAt(t));
  // ================= PILO
  let px = PIL0.x, py = 0, pz = PIL0.z, pLean = 0.04, pLegs = {}, pTilt = 0, pTwist = 0, pDrop = 0, pHead = [-0.3, -0.06];
  let pf = { ...PILFACE };
  if (t >= EV.narrow && t < EV.launch) { pf = { look: [-0.45, -0.7], browIn: 1.1, lid: 0.5, smile: -0.45 }; pHead = [-0.2, -0.2]; }
  if (t >= EV.crouch && t < EV.launch) { const k = K(t, EV.crouch, EV.crouch + 0.35); pDrop = -0.07 * k; pLean = 0.04 + 0.12 * k; pLegs = { legL: { f: 0.35 * k, k: 0.7 * k }, legR: { f: 0.35 * k, k: 0.7 * k } };
    const w = t > EV.wiggle0 && t < EV.wiggle1 ? Math.sin((t - EV.wiggle0) * 2 * PI * 4.5) : 0; pTilt = 0.1 * w; pTwist = 0.06 * w; }
  if (t >= EV.wiggle1 && t < EV.launch) pf = { look: [-0.45, -0.75], wide: 0.6, brow: 1.1, smile: 0.5, lid: 0.05 };
  // the leap: up and forward, eyes shut, mouth wide open; slow motion from slow0; the drop and the bite at land
  if (t >= EV.launch) {
    const up = eout(seg(t, EV.launch, EV.slow0)), hover = seg(t, EV.slow0, EV.snap0), fall = ein(seg(t, EV.snap0, EV.land));
    const air = V(lerp(PIL0.x, AIR_ROOT.x, up), 0.36 * up + 0.07 * Math.sin(PI * hover * 0.8), lerp(PIL0.z, AIR_ROOT.z, up)), L = landRoot(), B = biteRoot();
    const r = vlerp(air, L, fall); px = r.x; py = r.y; pz = r.z;
    const fl = Math.sin(t * 3.2) * (1 - fall);
    const airPose = { lean: lerp(0.34, LEAN_AIR, up) + 0.06 * hover, legL: { f: lerp(0.35, -0.75, up) + 0.12 * fl, k: lerp(0.7, 0.5, up) }, legR: { f: lerp(0.35, -0.5, up) - 0.12 * fl, k: lerp(0.7, 0.85, up) }, head: [0, 0.15] };
    let ps = mixPose(airPose, POSE_LAND, fall);
    pf = { lid: 1, open: 1, smile: 0.35, brow: 0.9, look: [0, 0] };
    if (t >= EV.land) { const k = seg(t, EV.land, EV.land + 0.06); pf = { lid: 1, open: 1 - k, smile: -0.2, brow: 1.2, browIn: 0.5 }; py += -0.02 * pulse(t, EV.land, 0.18); }
    // the bite: he lifts his face and the empty plate comes up in his teeth; eyes pop, then a glare at Tam; crumbs rain on him
    if (t >= EV.lift0) { const k = eout(seg(t, EV.lift0, EV.bite)), q = vlerp(L, B, k); px = q.x; py = q.y; pz = q.z; ps = mixPose(POSE_LAND, POSE_BITE, k);
      pf = { wide: k, brow: 1.4 * k, open: 0.22, smile: -0.3, look: [-0.2, 0.2], lid: k < 0.3 ? 1 : 0 }; }
    if (t >= EV.bite) { pf = { wide: 1, brow: 1.4, open: 0.22, smile: -0.3, look: [-0.95, 0.35] }; py += 0.006 * Math.sin((t - EV.bite) * 5); }
    if (t >= EV.lift) { pf = { browIn: 1.1, lid: 0.35, open: 0.22, smile: -0.5, look: [-0.95, 0.3] }; ps.head = [lerp(0.42, 0.25, K(t, EV.lift, EV.lift + 0.3)), 0.22]; }
    // back to the frame-0 place for the loop
    if (t >= EV.reset0) { const k = K(t, EV.reset0, EV.reset1); px = lerp(B.x, PIL0.x, k); py = lerp(B.y, 0, k); pz = lerp(B.z, PIL0.z, k);
      ps = mixPose(POSE_BITE, { lean: 0.04, legL: { f: 0, k: 0 }, legR: { f: 0, k: 0 }, head: [-0.3, -0.06] }, k); pf = k < 0.4 ? { browIn: 1.1, lid: 0.3, open: 0.22 * (1 - k * 2.5), smile: -0.5, look: [-0.95, 0.2] } : { ...PILFACE }; }
    pLean = ps.lean; pLegs = { legL: ps.legL, legR: ps.legR }; pHead = ps.head;
  }
  const pb = blinkAt(t, [1.35, 4.2]); if (pb && !pf.wide && pf.lid < 0.9) pf.lid = 1;
  pLean += 0.016 * Math.sin(2 * PI * (9 / DUR) * t);
  const pFacing = PIL0.ry;
  P.at(px, py, pz, pFacing); P.pose({ ...pf, lean: pLean, tilt: pTilt, twist: pTwist, drop: pDrop, ...pLegs, armL: { f: 0.2, o: 0.15, e: 0.35 }, armR: { f: 0.4, e: 0.4 }, head: pHead, t });
  // Pilo's hands
  P.root.updateMatrixWorld(true);
  const ph = P.headPos(), side = V(PF.z, 0, -PF.x);    // side: Pilo's left in world terms
  if (t < EV.narrow) P.reach('R', walkHand(t));
  else if (t < EV.launch) { const k = K(t, EV.narrow, EV.narrow + 0.4); P.reach('R', vlerp(WALK1, WALK1.clone().add(V(0.02, 0.02, 0.03)), k)); }
  else if (t < EV.land) { const reachK = eout(seg(t, EV.launch, EV.slow0)); const a = ph.clone().add(PF.clone().multiplyScalar(0.3)).add(V(0, -0.12, 0)); const grabL = a.clone().add(side.clone().multiplyScalar(0.13)), grabR = a.clone().add(side.clone().multiplyScalar(-0.13));
    const flex = 0.02 * Math.sin(t * 5); P.reach('R', vlerp(WALK1, grabR.add(V(0, flex, 0)), reachK)); P.reach('L', vlerp(ph.clone().add(V(0, -0.5, 0)), grabL.add(V(0, -flex, 0)), reachK)); }
  else if (t < EV.reset0) { const flatR = V(PLATE_C.x - 0.2, TY + 0.04, PLATE_C.z + 0.13), flatL = V(PLATE_C.x + 0.13, TY + 0.04, PLATE_C.z - 0.1); P.reach('R', flatR); P.reach('L', flatL); }
  else { const k = K(t, EV.reset0, EV.reset1); P.reach('R', vlerp(V(PLATE_C.x - 0.2, TY + 0.04, PLATE_C.z + 0.13), walkHand(0), k)); }
  // the plate
  const pTab = PLATE_C.clone(), qTab = new THREE.Quaternion();
  if (t >= EV.lift0 && t < EV.reset1) { P.root.updateMatrixWorld(true);
    const pm = P.head.localToWorld(V(0, P.HY + P.def.style.my - 0.13, P.HD / 2 + 0.035)), qm = P.head.getWorldQuaternion(new THREE.Quaternion()).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(PI / 2, 0, 0)));
    const kin = ease(seg(t, EV.lift0, EV.lift0 + 0.2)), kout = K(t, EV.reset0, EV.reset1);
    plate.position.copy(vlerp(vlerp(pTab, pm, kin), pTab, kout)); plate.quaternion.copy(qTab.clone().slerp(qm, kin * (1 - kout)));
  } else { plate.position.copy(pTab); plate.quaternion.copy(qTab); }
  // the sweat drop
  drop.visible = t > EV.sweat && t < EV.wiggle1; if (drop.visible) { const k = seg(t, EV.sweat, EV.wiggle1); drop.position.set(-P.HW * 0.43, P.HY + 0.1 - 0.17 * ein(k), P.HD / 2 + 0.006); }

  // ================= TAM
  let tf = { ...TAMFACE }, tHead = [0.28, -0.1], tLean = 0.03;
  if (t >= 5.9 && t < EV.launch) tf = { look: [0.75, -0.7], lid: 0.5, smile: 0.2, browIn: 0.2 };
  if (t >= EV.launch) tf = { look: [0.9, -0.1], lid: 0.55, smile: 0.12, brow: 0.2 };
  if (t >= EV.press1) { const k = K(t, EV.press1, EV.apex); tf = { look: [0.5, lerp(0.2, 0.95, k)], lid: 0.3, smile: 0.25, brow: 0.5 }; tHead = [lerp(0.28, 0.3, k), lerp(-0.1, 0.22, k)]; }
  if (t >= EV.drift0) { const k = K(t, EV.drift0, EV.snap0); tf = { look: [0.35, 0.95], lid: 0.15, open: 0.9 * K(t, EV.drift0 + 0.6, EV.drift0 + 1.6), round: 0.4, brow: 0.9 }; tHead = [lerp(0.3, 0.28, k), lerp(0.22, 0.42, k)]; }
  if (t >= EV.land) { const k = K(t, EV.land + 0.25, EV.crunch + 0.4); tf = { joy: t > EV.crunch ? 1 : 0, lid: t > EV.crunch ? 1 : 0.2, open: t < EV.crunch ? 0.35 : 0, smile: 0.7, puff: t > EV.crunch ? 0.55 * K(t, EV.crunch, EV.crunch + 0.12) : 0,
    chew: t > EV.crunch + 0.15 ? Math.sin((t - EV.crunch) * 17) * 0.5 + 0.5 : 0, brow: 0.6 }; tHead = [0.28, lerp(0.42, 0.0, k)]; }
  if (t >= EV.mmm1) tf = { look: [0.9, -0.15], lid: 0.45, smile: 0.75, puff: 0.25 * (1 - K(t, EV.mmm1, EV.reset0)), chew: Math.sin((t - EV.crunch) * 17) * 0.5 + 0.5, brow: 0.7, browIn: 0 };
  if (t >= EV.reset0) { const k = K(t, EV.reset0, EV.reset1); tf = k < 0.5 ? { look: [0.9, -0.1], lid: 0.42, smile: 0.4 } : { ...TAMFACE }; tHead = [0.28, lerp(0.0, -0.1, k)]; }
  const tb = blinkAt(t, [1.9, 5.2, 9.9]); if (tb && !tf.joy && !(tf.open > 0.3)) tf.lid = 1;
  tLean += 0.014 * Math.sin(2 * PI * (7 / DUR) * t);
  T.at(TAM0.x, 0, TAM0.z, TAM0.ry); T.pose({ ...tf, lean: tLean, armL: { f: 0.5, e: 0.4 }, armR: { f: 0.08, o: 0.12, e: 0.2 }, head: [tHead[0], tHead[1] + 0.02 * Math.sin(2 * PI * (5 / DUR) * t)], t });
  T.reach('L', tamHand(t, rr));
  // Tam's outer hand: a pat on the vest while he chews (16.2 to 17.0), else at rest
  if (t > EV.crunch + 0.6 && t < EV.reset0) { const b = V(TAM0.x, 1.12, TAM0.z).add(fwd(TAM0.ry).multiplyScalar(0.2)).add(V(-0.06, 0, 0)); T.reach('R', b.add(V(0, 0.02 * Math.sin((t - EV.crunch) * 16) * (t < EV.mmm1 ? 1 : 0), 0))); }

  // ================= the cookie
  const c = cookieAt(t, rr); CK.visible = t < EV.crunch; if (CK.visible) {
    if (t >= EV.land) { T.root.updateMatrixWorld(true); const m = T.head.localToWorld(V(0, T.HY + T.def.style.my, T.HD / 2 + 0.05)); CK.position.copy(m); CK.quaternion.copy(T.head.getWorldQuaternion(new THREE.Quaternion()).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(PI / 2, 0, 0.15)))); }
    else { CK.position.copy(c.p); CK.quaternion.copy(c.q); }
  }
  // ================= the crumbs: thrown from Tam's mouth at the crunch, they rain on Pilo and the table, then vanish for the loop
  const mouthT = T.head.localToWorld(V(0, T.HY + T.def.style.my, T.HD / 2 + 0.05));
  P.root.updateMatrixWorld(true); const hc = P.headPos().add(V(0, 0.1, 0)), HR = 0.27;
  for (const k of crumbs) {
    const dt = t - EV.crunch - k.d; k.m.visible = dt > 0 && t < EV.reset1; if (!k.m.visible) continue;
    const p0 = CRUMB0 ?? (CRUMB0 = mouthT.clone()), g = 2.4, h = 1 / 60; let p = p0.clone(), v = k.v.clone(), tt = 0, stop = -1;
    while (tt < dt) { const st = Math.min(h, dt - tt); p.addScaledVector(v, st); v.y -= g * st; tt += st;
      const onTable = Math.hypot(p.x, p.z) < 0.3, floorY = onTable ? TY + 0.008 : 0.008; if (p.y < floorY) { p.y = floorY; stop = tt; break; }
      const dx = p.x - hc.x, dz = p.z - hc.z, rr2 = dx * dx + dz * dz; if (t > EV.lift0 && rr2 < HR * HR && p.y < hc.y + Math.sqrt(HR * HR - rr2) && p.y > hc.y) { p.y = hc.y + Math.sqrt(HR * HR - rr2); stop = tt; break; } }
    const s = 1 - K(t, EV.reset0, EV.reset1 - 0.1); k.m.scale.setScalar(Math.max(0.001, s)); k.m.position.copy(p);
    const ta = stop >= 0 ? stop : dt; k.m.rotation.set(k.spin.x * ta, k.spin.y * ta, k.spin.z * ta);
  }
  return { shot, rr, ph };
}
let CRUMB0 = null;

// ---------- cameras (one per shot; slow moves only)
let HP0 = null, TH0 = null;
function shoot(t, st) {
  const sh = st.shot;
  if (sh === 'S1') { fov(37); aim(cam, V(0.0, 1.8, 2.95 - 0.06 * seg(t, 0, CUT[1])), V(0.0, 1.32, -0.15)); return; }
  if (sh === 'S7') { fov(37); aim(cam, V(0.0, 1.8, lerp(3.12, 2.95, ease(seg(t, CUT[6], DUR)))), V(0.0, 1.32, -0.15)); return; }
  if (sh === 'S2') { fov(42); const k = ease(seg(t, CUT[1], CUT[2])); aim(cam, V(lerp(-0.03, -0.06, k), TY + lerp(0.5, 0.44, k), lerp(1.2, 1.06, k)), V(lerp(-0.04, -0.05, k), TY + 0.07, 0.04)); return; }
  if (sh === 'S3') { fov(34); const k = ease(seg(t, CUT[2], CUT[3])); const hp = HP0; aim(cam, hp.clone().add(V(lerp(-0.6, -0.52, k), lerp(0.0, -0.08, k), lerp(1.75, 1.58, k))), hp.clone().add(V(-0.14, -0.24, 0))); return; }
  if (sh === 'S4') { fov(37); const k = ease(seg(t, CUT[3], CUT[4])); aim(cam, V(lerp(0.05, -0.05, k), 1.5, lerp(3.55, 3.4, k)), V(lerp(0.02, -0.02, k), 1.24, -0.1)); return; }
  if (sh === 'S5') { fov(46); const k = seg(t, CUT[4], CUT[5]); aim(cam, V(lerp(0.66, 0.54, k), lerp(1.0, 1.05, k), lerp(1.6, 1.48, k)), V(lerp(0.1, 0.06, k), lerp(1.6, 1.66, k), 0.06)); return; }
  if (sh === 'S6') { fov(36); const k = seg(t, CUT[5], CUT[6]); const th = TH0; aim(cam, th.clone().add(V(lerp(-0.44, -0.36, k), lerp(0.0, 0.05, k), lerp(1.45, 1.33, k))), th.clone().add(V(0.17, 0.2, 0.04))); return; }
}

function init() { if (HP0) return; landRoot(); biteRoot(); catchPoint(); stage(4.79); HP0 = P.headPos(); TH0 = T.headPos(); CRUMB0 = null; }
window.frame = (t) => {
  init();
  if (t < EV.crunch) CRUMB0 = null; else if (!CRUMB0) { stage(EV.crunch); T.root.updateMatrixWorld(true); CRUMB0 = T.head.localToWorld(V(0, T.HY + T.def.style.my, T.HD / 2 + 0.05)); }
  const st = stage(t); shoot(t, st); paintScene(S, cam);
  const ta = Math.max(1 - seg(t, EV.titleOut, EV.titleOut + 0.4), seg(t, DUR - 0.35, DUR - 1 / 30)); topWords('THE LAST COOKIE', ta, { y: H * 0.125 });
  const gk = pulse(t, EV.glint, 0.45); if (gk > 0) { const p = project(st.rr.Rr.clone().add(V(0, 0.01, 0)), cam); star(p[0], p[1], 80 * gk); }
};
function star(x, y, r) { ctx.save(); ctx.translate(x, y); ctx.fillStyle = 'rgba(255,255,240,0.95)'; ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = i * PI / 4, rr = i % 2 ? r * 0.22 : r; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } ctx.closePath(); ctx.fill(); ctx.restore(); }
window.probe = (t) => { init(); const st = stage(t); const f = (v) => v.toArray().map((x) => +x.toFixed(3)); return JSON.stringify({ shot: st.shot, pilo: f(P.headPos()), pmouth: f(P.mouthPos()), proot: f(P.root.position), tam: f(T.headPos()), tmouth: f(T.mouthPos()), cookie: f(CK.position), Rr: f(st.rr.Rr), catch: f(catchPoint()) }); };
window.DUR = DUR; window.ready = true;
