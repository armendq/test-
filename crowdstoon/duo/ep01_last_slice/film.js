// THE DUO, episode 1: THE LAST SLICE. Tam measures the last pizza slice and cuts it exactly in half; a string of cheese still joins the halves;
// Tam backs away with his half, the string stretches; Pilo slurps the string like a noodle and reels Tam's half straight into his own mouth.
// No narration. At most five words on screen: THE LAST SLICE (frame 0 to 2.7 s). Every time comes from timeline.json (shared with audio.py).
// Frame 0: both pull the whole slice across the table, glaring. The last frame: the same camera, both hands back at the plate, the slice gone.
import { THREE, W, H, ctx, project, clamp, lerp, seg, ease, eout, ein, V, vlerp, camera, aim, flat, tam, pilo, paintScene, plateProp, sliceProp, pizzaBox, cutterProp, cheeseString, topWords, blk, soft, PI } from '../kit/duo.js';
await document.fonts.load('900 100px "Inter"'); await document.fonts.ready;
const TLJ = await (await fetch('../ep01_last_slice/timeline.json', { cache: 'no-store' })).json(), EV = TLJ.ev, DUR = TLJ.dur, CUT = TLJ.cuts, NAMES = TLJ.names;
const shotOf = (t) => { let i = 0; for (let k = 0; k < CUT.length; k++) if (t >= CUT[k] - 1e-6) i = k; return NAMES[i]; };
const K = (t, a, b) => ease(seg(t, a, b)), pulse = (t, at, d = 0.3) => { const k = (t - at) / d; return k > 0 && k < 1 ? Math.sin(k * PI) : 0; };
const blinkAt = (t, list) => (list.some((a) => t > a && t < a + 0.12) ? 1 : null);

const SET = flat(), S = SET.scene, TY = SET.TY, T = tam(), P = pilo(); S.add(T.root, P.root);
const plate = plateProp(); plate.position.set(0, TY, 0.0); S.add(plate);
const box = pizzaBox(); box.position.set(0.78, 0, 0.42); box.rotation.y = -0.5; box.scale.setScalar(0.85); S.add(box);
const SL = sliceProp({ len: 0.42, w: 0.36 }); S.add(SL.L, SL.R); const BASE = V(0, TY + 0.023, 0.0);
const cutter = cutterProp(); S.add(cutter); const STR = cheeseString(); S.add(STR.g);
const cutLine = blk(0.006, 0.004, 0.01, soft(0x7A4A1A), { cast: false }); S.add(cutLine);
const ruler = T.props.ruler, pocket = T.props.pocket;
const cam = camera(34), fov = (f) => { if (cam.fov !== f) { cam.fov = f; cam.updateProjectionMatrix(); } };

// ---------- staging
const TAM0 = { x: -0.32, z: -0.32, ry: 0.45 }, PIL0 = { x: 0.33, z: -0.32, ry: -0.45 };
const fwd = (ry) => V(Math.sin(ry), 0, Math.cos(ry));
const holdL = (dx) => V(-0.105 + dx, TY + 0.05, BASE.z - 0.04);          // where Tam's fingers pinch the left half (frame 0)
const holdR = (dx) => V(0.105 + dx, TY + 0.05, BASE.z - 0.04);
const tug = (t) => (t < CUT[1] + 0.08 ? 0.045 * Math.sin(2 * PI * 1.45 * t) + 0.012 * Math.sin(2 * PI * 3.3 * t + 1.1) : 0);
const reparent = (o, p) => { if (o.parent !== p) { o.parent?.remove(o); p.add(o); } };
const walkLegs = (ph, amp) => ({ legL: { f: Math.sin(ph) * amp, k: Math.max(0, -Math.cos(ph)) * amp * 1.2 }, legR: { f: -Math.sin(ph) * amp, k: Math.max(0, Math.cos(ph)) * amp * 1.2 }, drop: -Math.abs(Math.cos(ph)) * 0.02 });

function stage(t) {
  const shot = shotOf(t);
  // ---------------- Tam's place: frame 0 position; backs away in S4; dragged back in S6
  let tx = TAM0.x, tLean = 0, tLegs = {}, tz = TAM0.z;
  const back = K(t, EV.walk0, EV.walk1), drag = ein(seg(t, EV.drag0, EV.drag1)) * 0.6 + ease(seg(t, EV.drag0, EV.drag1)) * 0.4;
  const FAR = -1.0;
  if (t >= EV.walk0 && t < EV.drag0) tx = lerp(TAM0.x, FAR, back);
  if (t >= EV.drag0) tx = lerp(FAR, TAM0.x, drag);
  if (t > EV.walk0 && t < EV.walk1) tLegs = walkLegs(-((t - EV.walk0) / (EV.walk1 - EV.walk0)) * PI * 4, 0.42);
  const jerk = Math.max(pulse(t, EV.tug1, 0.32), pulse(t, EV.tug2, 0.32));
  if (t >= EV.walk1 && t < EV.drag0) { tx -= 0.05 * jerk; tLean = -0.22 * jerk; }
  if (t >= EV.drag0 && t < EV.drag1 + 0.3) { tLean = 0.38 * Math.sin(PI * seg(t, EV.drag0, EV.drag1 + 0.3)); tLegs = { legL: { f: -0.35, k: 0.1 }, legR: { f: 0.45, k: 0.25 } }; }
  // tug in S1: whoever the slice moves away from leans back
  const dx = tug(t);
  if (t < CUT[1]) tLean = 0.12 - 3.0 * Math.max(0, -dx);
  T.at(tx, 0, tz, TAM0.ry);
  // ---------------- Tam's face
  let tf = { look: [0.9, -0.05], browIn: 0.85, lid: 0.42, smile: -0.35 };
  if (t >= EV.stop - 0.05 && t < CUT[2]) tf = { look: [0.7, 0], browIn: 0.1, brow: 0.9, lid: 0.25, smile: 0.25 };                 // a finger up: one moment, please
  if (t >= EV.rulerOut && t < CUT[2]) tf = { look: t < EV.rulerDown ? [0.2, 0.3] : [0.6, -0.8], brow: 0.6, lid: 0.3, smile: 0.45 };   // the ruler: pleased with himself
  if (shot === 'S3') tf = { look: [0.6, -0.9], lid: 0.35, smile: 0.2, brow: 0.3 };
  if (shot === 'S4') { tf = { look: [0.9, 0], brow: 0.7, lid: 0.25, smile: 0.55 }; if (t > EV.tug1 - 0.05) tf = { look: [0.9, 0], browIn: 0.9 * clamp((t - EV.tug1) * 3), lid: 0.4, smile: -0.4, open: 0.3 * jerk }; }
  if (shot === 'S6' || (shot === 'S5' && t > EV.slurp0)) tf = { look: [0.9, 0], wide: 1, brow: 1.2, round: 0.9, open: 0.4 };
  if (shot === 'S7') { tf = { look: [0.9, 0], wide: 0.6, brow: 0.8, open: 0.3, round: 0.3 };
    if (t > EV.land) tf = { look: [0.9, -0.1], wide: 1, brow: 1.3, open: 0.65, round: 0.75 };
    if (t > 18.4) tf = { look: [0.35, -0.75], wide: 0.7, brow: 0.9, open: 0.2 };
    if (t > EV.mmm1) tf = { look: [0.9, 0], wide: 0.3, browIn: 0.75, lid: 0.35, smile: -0.4, twitch: t > EV.twitch && t < EV.twitch + 0.6 ? 1 : 0, t };
    if (t > EV.reach) tf = { look: [0.9, -0.05], browIn: lerp(0.75, 0.85, K(t, EV.reach, DUR)), lid: 0.42, smile: -0.35 }; }
  const tb = blinkAt(t, [6.2, 9.2, 12.1, 16.0]); if (tb && !tf.wide) tf.lid = 1;
  if (shot === 'S7') tLean = lerp(0, 0.12, K(t, EV.reach - 0.2, DUR - 0.05));
  tLean += 0.014 * Math.sin(2 * PI * (7 / DUR) * t);
  T.pose({ ...tf, lean: tLean, ...tLegs, armL: { f: 0.5, e: 0.4 }, armR: { f: 0.1, o: 0.12, e: 0.2 }, head: [shotOf(t) === 'S3' ? 0.1 : 0.28, -0.1 + 0.02 * Math.sin(2 * PI * (5 / DUR) * t)], t });
  // ---------------- Pilo
  let pLean = 0; if (t < CUT[1]) pLean = 0.1 - 3.0 * Math.max(0, dx);
  P.at(PIL0.x, 0, PIL0.z, PIL0.ry);
  let pf = { look: [-0.9, 0.1], browIn: 0.95, lid: 0.18, smile: -0.25 };
  if (t >= EV.stop && t < CUT[2]) pf = { look: [-0.9, 0.2], brow: 0.8, lid: 0.15, smile: -0.2 };
  if (t >= EV.eyeRoll && t < CUT[2]) { const k = seg(t, EV.eyeRoll, EV.eyeRoll + 0.6); pf = { look: [Math.cos(PI * k) * -0.9, 0.95 * Math.sin(PI * k)], lid: 0.35, smile: -0.35, browIn: 0.3 }; if (k >= 1) pf = { look: [-0.9, 0], lid: 0.45, smile: -0.35, browIn: 0.3 }; }
  if (shot === 'S3') pf = { look: [-0.6, -0.8], lid: 0.45, smile: -0.3 };
  if (shot === 'S4') pf = { look: [-1, 0.05], lid: 0.3, smile: -0.1, brow: 0.2 };
  if (shot === 'S5') { pf = { look: [-1, -0.1], lid: 0.25, smile: 0 }; if (t > EV.idea) pf = { look: [-0.6, 0.1], brow: 1.3 * (1 - 0.4 * K(t, EV.idea + 0.4, EV.popOwn)), lid: 0.1, smile: 0.85, wide: 0.3 * pulse(t, EV.idea, 0.5) }; if (t > EV.popOwn) pf = { look: [-0.9, 0], brow: 0.6, smile: 0.4, puff: 0.45 * K(t, EV.popOwn, EV.popOwn + 0.3), chew: Math.sin(t * 20) * 0.5 + 0.5 }; if (t > EV.slurp0 - 0.25) pf = { look: [-1, 0], brow: 0.9, round: 1, puff: 0.3, lid: 0.1 }; }
  if (shot === 'S6') pf = { look: [-1, 0], brow: 0.9, round: 1, puff: 0.25 + 0.2 * Math.sin(t * 30) * 0.5, lid: 0.1 };
  if (shot === 'S7') { const pk = K(t, EV.land, EV.land + 0.15) * (1 - 0.7 * K(t, EV.gulp - 0.1, EV.gulp + 0.25)) * (1 - K(t, EV.gulp + 0.2, DUR - 0.15)), ch = t > EV.land + 0.2 && t < EV.gulp ? Math.sin((t - EV.land) * 19) * 0.5 + 0.5 : 0;
    pf = { look: [-0.9, 0], wide: t < EV.land ? 0.4 : 0, round: t < EV.land ? 1 : 0, puff: pk, chew: ch, joy: t > EV.land + 0.25 && t < EV.gulp ? 1 : 0, smile: 0.7, brow: 0.5 };
    if (t > EV.gulp) pf = { look: [-0.9, 0], browIn: lerp(0.3, 0.95, K(t, EV.reach, DUR)), lid: lerp(0.35, 0.18, K(t, EV.reach, DUR)), smile: lerp(0.45, -0.25, K(t, EV.reach, DUR)), puff: pk }; }
  const pb = blinkAt(t, [3.25, 9.7, 11.2]); if (pb && !pf.joy && !pf.wide) pf.lid = 1;
  let pHead = [-0.28, -0.02]; if (shot === 'S4' || shot === 'S6') pHead = [-0.4, 0]; if (shot === 'S5') pHead = [-0.32, 0.02];
  if (shot === 'S7') pLean = lerp(0, 0.1, K(t, EV.reach - 0.2, DUR - 0.05));
  pLean += 0.018 * Math.sin(2 * PI * (9 / DUR) * t + 0.0);
  P.pose({ ...pf, lean: pLean, armL: { f: 0.25, o: 0.15, e: 0.4 }, armR: { f: 0.5, e: 0.4 }, head: pHead, t });
  // ---------------- the slice halves, the string, the ruler, the cutter
  const gap = 0.034 * K(t, EV.apart, EV.apart + 0.45), lPos = BASE.clone().add(V(dx - gap, 0, 0)), rPos = BASE.clone().add(V(dx + gap, 0, 0));
  SL.L.visible = SL.R.visible = true; SL.L.scale.setScalar(1); SL.R.scale.setScalar(1); SL.L.rotation.set(0, 0, 0); SL.R.rotation.set(0, 0, 0);
  let tHand = holdL(dx - gap), pHand = holdR(dx + gap);
  const tFwd = fwd(TAM0.ry), pFwd = fwd(PIL0.ry);
  // S4 on: Tam lifts his half to his chest and holds it out toward Pilo; Pilo holds his at his chest
  const liftT = K(t, EV.lift, EV.lift + 0.35), liftP = K(t, EV.lift + 0.15, EV.lift + 0.5);
  const tChest = V(tx, 1.18, tz).add(tFwd.clone().multiplyScalar(0.36)).add(V(0.05, 0, 0)), pChest = V(PIL0.x, 0.95, PIL0.z).add(pFwd.clone().multiplyScalar(0.33));
  if (t >= EV.lift) { tHand = vlerp(holdL(-gap), tChest, liftT); if (jerk > 0 && t < EV.drag0) tHand.add(V(-0.08 * jerk, 0.02 * jerk, 0)); if (t >= EV.drag0) tHand = tChest.clone().add(V(0.12 * Math.sin(PI * seg(t, EV.drag0, EV.drag1)), 0.05, 0)); }
  if (t >= EV.lift + 0.15) pHand = vlerp(holdR(gap), pChest, liftP);
  const halfAtHand = (hand, s) => hand.clone().add(V(s * (SL.w / 4 + 0.03), -0.03, 0));
  if (t >= EV.lift) { lPos.copy(vlerp(lPos, halfAtHand(tHand, 1), liftT)); SL.L.rotation.set(0.25 * liftT, 0, -0.35 * liftT); }
  if (t >= EV.lift + 0.15) { rPos.copy(vlerp(rPos, halfAtHand(pHand, -1), liftP)); SL.R.rotation.set(0.2 * liftP, 0, 0.3 * liftP); }
  // Pilo eats his own half (S5)
  const mouth = P.mouthPos();
  if (t >= EV.popOwn - 0.35) { const k = K(t, EV.popOwn - 0.35, EV.popOwn); pHand = vlerp(pChest, mouth.clone().add(V(0.02, -0.06, 0.05)), k); rPos.copy(vlerp(halfAtHand(pChest, -1), mouth, k)); SL.R.scale.setScalar(lerp(1, 0.25, K(t, EV.popOwn - 0.1, EV.popOwn + 0.08))); if (t > EV.popOwn + 0.08) SL.R.visible = false; }
  if (t > EV.popOwn + 0.3) pHand = vlerp(mouth.clone().add(V(0.02, -0.06, 0.05)), pChest.clone().add(V(0, -0.15, 0)), K(t, EV.popOwn + 0.3, EV.popOwn + 0.7));
  // the flight: Tam's half leaves his fingers and goes into Pilo's mouth
  if (t >= EV.release) { const k = seg(t, EV.release, EV.land), a = halfAtHand(tChest, 1), b = mouth.clone(), m = vlerp(a, b, 0.5).add(V(0, 0.12, 0)); const q = (1 - k) * (1 - k), w2 = 2 * k * (1 - k), w3 = k * k;
    lPos.set(a.x * q + m.x * w2 + b.x * w3, a.y * q + m.y * w2 + b.y * w3, a.z * q + m.z * w2 + b.z * w3); SL.L.rotation.set(0.25, 0, -0.35 - 2.5 * k); SL.L.scale.setScalar(lerp(1, 0.3, ein(k))); if (t >= EV.land) SL.L.visible = false;
    tHand = tChest.clone().add(V(0.02, 0.04, 0)); }
  // S7: Tam's fingers end where the slice was (the frame-0 pinch); Pilo pats his belly, then reaches back to the plate
  if (shot === 'S7') { const p0 = tChest.clone().add(V(0.02, 0.04, 0)), pf_ = V(tx + 0.16, 1.5, tz + 0.4); tHand = p0.clone(); if (t > 18.4) tHand = vlerp(p0, pf_, K(t, 18.4, 18.9)); if (t > 19.45) tHand = vlerp(pf_, holdL(0), K(t, 19.45, DUR - 0.1));
    const belly = V(PIL0.x, 0.78, PIL0.z).add(pFwd.clone().multiplyScalar(0.22)); pHand = vlerp(pChest.clone().add(V(0, -0.15, 0)), belly, K(t, EV.pat - 0.2, EV.pat)); pHand.y += 0.025 * Math.sin((t - EV.pat) * 18) * (t > EV.pat && t < EV.pat + 0.7 ? 1 : 0);
    if (t > EV.reach - 0.3) pHand = vlerp(belly, holdR(0), K(t, EV.reach - 0.3, DUR - 0.1)); }
  SL.L.position.copy(lPos); SL.R.position.copy(rPos);
  // hands: reach to the points (Tam's left is his inner hand, Pilo's right his inner hand)
  T.reach('L', tHand); P.reach('R', pHand);
  // Tam's outer hand: the finger up, the ruler, then rest; Pilo's outer hand drums the table in S2 and S3
  let tOut = null; const tShoulderFront = V(tx, 0, tz).add(tFwd.clone().multiplyScalar(0.3));
  if (t >= EV.stop && t < EV.rulerOut) tOut = V(tx - 0.1, 1.8, tz + 0.32);
  if (t >= EV.rulerOut - 0.25 && t < EV.rulerOut + 0.05) tOut = pocket.getWorldPosition(V(0, 0, 0)).add(V(0, 0.08, 0.06));
  if (t >= EV.rulerOut + 0.05 && t < EV.rulerDown - 0.35) tOut = vlerp(V(tx - 0.12, 1.4, tz + 0.42), V(tx - 0.16, 1.5, tz + 0.44), pulse(t, EV.rulerFlourish, 0.5));
  if (t >= EV.rulerDown - 0.35 && t < CUT[2] + 1.6) tOut = vlerp(V(tx - 0.12, 1.4, tz + 0.42), V(0.01, TY + 0.07, BASE.z + SL.len / 2 - 0.02), K(t, EV.rulerDown - 0.35, EV.rulerDown));
  if (t >= CUT[2] + 1.6 && t < CUT[3]) tOut = vlerp(V(0.01, TY + 0.07, BASE.z + SL.len / 2 - 0.02), V(tx + 0.1, 1.1, tz + 0.25), K(t, EV.apart - 0.2, EV.apart + 0.3));
  if (tOut) T.reach('R', tOut);
  let pOut = null; if (t >= EV.drum[0] - 0.3 && t < CUT[3]) { const di = EV.drum.findIndex((d) => t < d + 0.15); pOut = V(0.28, TY + 0.06 + (di >= 0 ? 0.05 * pulse(t, EV.drum[Math.max(0, di)] - 0.07, 0.15) : 0), 0.3); }
  if (pOut) P.reach('L', pOut);
  // the ruler: pocket, hand, on the slice (S2 end to S3), back in the hand, then the pocket from S4
  if (t >= EV.rulerOut && t < EV.rulerDown) { reparent(ruler, S); S.updateMatrixWorld(true); const hp = T.handPos('R'), k = pulse(t, EV.rulerFlourish, 0.5); ruler.position.copy(hp).add(V(-0.01, -0.06, 0.03)); ruler.rotation.set(0, TAM0.ry, 0.12 - 0.5 * k + (t > EV.rulerDown - 0.35 ? 1.2 * K(t, EV.rulerDown - 0.35, EV.rulerDown) : 0)); }
  else if (t >= EV.rulerDown && t < EV.apart - 0.2) { reparent(ruler, S); ruler.position.set(0.024, TY + 0.023 + SL.th + 0.012, BASE.z + SL.len / 2 + 0.03); ruler.rotation.set(-PI / 2, 0, 0); }
  else if (t >= EV.apart - 0.2 && t < CUT[3]) { reparent(ruler, S); S.updateMatrixWorld(true); ruler.position.copy(T.handPos('R')).add(V(0, -0.05, 0.02)); ruler.rotation.set(0.3, TAM0.ry, 0.4); }
  else { reparent(ruler, pocket); ruler.position.set(0.012, -0.22, -0.006); ruler.rotation.set(0, 0, 0.05); }
  // the cutter: on the table, then in Tam's inner hand for the cut (S3), then back on the table
  const cutK = K(t, EV.cutStart, EV.cutEnd), cz = lerp(BASE.z + SL.len / 2 + 0.02, BASE.z - SL.len / 2 - 0.02, cutK);
  if (shot === 'S3' && t < EV.cutEnd + 0.25) { cutter.position.set(-0.006, TY + 0.023 + 0.04 + 0.006, cz); cutter.rotation.set(-0.5, 0, 0); cutter.userData.wheel.rotation.x = -cutK * 18; T.reach('L', cutter.localToWorld(V(0, 0.13, 0))); }
  else { cutter.position.set(-0.3, TY + 0.03, 0.28); cutter.rotation.set(0, 0, PI / 2); }
  // the cut line: it grows behind the wheel
  const lineLen = (shot === 'S3' || t > CUT[3]) && t > EV.cutStart ? (t < EV.apart ? SL.len * cutK : 0) : 0; cutLine.visible = lineLen > 0.005;
  if (cutLine.visible) { cutLine.scale.set(1, 1, lineLen / 0.01); cutLine.position.set(dx, TY + 0.023 + SL.th + 0.01, BASE.z + SL.len / 2 - lineLen / 2); }
  // the cheese string: from the inner edge of Tam's half to the inner edge of Pilo's half, or to Pilo's mouth once he has eaten his half
  if (t >= EV.apart && t < EV.land) {
    S.updateMatrixWorld(true); const a = SL.L.localToWorld(V(-0.004, SL.th + 0.004, 0.03)); let b = SL.R.visible ? SL.R.localToWorld(V(0.004, SL.th + 0.004, 0.03)) : mouth.clone().add(V(-0.02, -0.005, 0.02));
    if (t >= EV.slurp0 && !SL.R.visible) b = mouth.clone().add(V(-0.02, -0.005, 0.02));
    const len = a.distanceTo(b), bounce = (t > EV.tug1 && t < EV.popOwn ? 0.035 * Math.exp(-3 * ((t - EV.tug1) % (EV.tug2 - EV.tug1))) * Math.sin(((t - EV.tug1) % (EV.tug2 - EV.tug1)) * 26) : 0);
    const sag = Math.min(0.16, 0.012 + 0.05 * len) * (1 - jerk * 0.85) + bounce, rad = 0.0135 * clamp(Math.sqrt(0.1 / Math.max(len, 0.02)), 0.5, 1.2), wob = t >= EV.slurp0 ? 0.02 * Math.sin(t * 40) : 0;
    STR.update(a, b, t >= EV.slurp0 ? sag * 0.3 : sag, rad, wob);
  } else STR.hide();
  return { shot, tx, mouth };
}

// ---------- cameras (one per shot; slow moves only)
function shoot(t, st) {
  const sh = st.shot;
  if (sh === 'S1') { fov(37); aim(cam, V(0.0, 1.8, 2.95 - 0.06 * seg(t, 0, CUT[1])), V(0.0, 1.32, -0.15)); return; }
  if (sh === 'S7') { fov(37); aim(cam, V(0.0, 1.8, lerp(3.1, 2.95, ease(seg(t, CUT[6], DUR)))), V(0.0, 1.32, -0.15)); return; }
  if (sh === 'S2') { fov(37); const k = ease(seg(t, CUT[1], CUT[2])); aim(cam, V(lerp(0.0, -0.05, k), lerp(1.8, 1.76, k), lerp(2.89, 2.62, k)), V(lerp(0.0, -0.05, k), lerp(1.32, 1.3, k), -0.15)); return; }
  if (sh === 'S3') { fov(40); const k = ease(seg(t, CUT[2], CUT[3])); aim(cam, V(lerp(0.02, -0.02, k), TY + 0.62, BASE.z + lerp(0.8, 0.74, k)), V(0, TY + 0.02, BASE.z - 0.04)); return; }
  if (sh === 'S4' || sh === 'S6') { fov(37); const k = sh === 'S4' ? ease(seg(t, CUT[3], EV.walk1 + 0.2)) : 1; const dr = sh === 'S4' ? seg(t, EV.walk1 + 0.2, CUT[4]) : 1, cx = lerp(0.0, -0.3, k) - 0.05 * dr; aim(cam, V(cx, 1.62, lerp(3.6, 5.0, k) + 0.12 * dr), V(cx, 1.15, -0.15)); return; }
  if (sh === 'S5') { fov(34); const k = ease(seg(t, CUT[4], CUT[5])); const hp = P.headPos(); aim(cam, hp.clone().add(V(lerp(-0.5, -0.44, k), 0.08, lerp(1.5, 1.36, k))), hp.clone().add(V(-0.14, -0.12, 0))); return; }
}

window.frame = (t) => {
  const st = stage(t); shoot(t, st); paintScene(S, cam);
  const ta = Math.max(1 - seg(t, EV.titleOut, EV.titleOut + 0.4), seg(t, DUR - 0.35, DUR - 1 / 30)); topWords('THE LAST SLICE', ta, { y: H * 0.125 });
  const gk = pulse(t, EV.rulerFlourish + 0.05, 0.4); if (gk > 0) { ruler.updateMatrixWorld(true); const p = project(ruler.localToWorld(V(0, 0.38, 0)), cam); star(p[0], p[1], 70 * gk); }
};
function star(x, y, r) { ctx.save(); ctx.translate(x, y); ctx.fillStyle = 'rgba(255,255,240,0.95)'; ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = i * PI / 4, rr = i % 2 ? r * 0.22 : r; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } ctx.closePath(); ctx.fill(); ctx.restore(); }
window.probe = (t) => { const st = stage(t); return JSON.stringify({ shot: st.shot, tx: +st.tx.toFixed(3), tam: T.headPos().toArray().map((v) => +v.toFixed(2)), pilo: P.headPos().toArray().map((v) => +v.toFixed(2)), mouth: st.mouth.toArray().map((v) => +v.toFixed(2)) }); };
window.DUR = DUR; window.ready = true;
