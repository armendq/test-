// THE DUO (Crowdstoon): the kit. Our own two characters, TAM and PILO, and their own small set, THE FLAT (crowdstoon/duo/CONCEPT.md).
// Built with the block technology of talewend/house_pilot/kit_block (bevelled blocks, a face painted on the head's front, the same pose idea),
// but with their own proportions, colours, hair, clothes and faces. Nothing here comes from another channel, a game, a toy or a known character:
// no studs, no game look, no unibrow, no striped shirts, no yellow or orange skin, no logos, no brand on any box.
// ../../../talewend/house_pilot/kit/core.js is only imported (renderer, maths, materials); it is never changed by this kit.
import { THREE, RoundedBoxGeometry, W, H, ctx, R, gl, clamp, lerp, seg, ease, eout, ein, V, vlerp, rnd, soft, basic, mesh, box, rbox, cyl, sph, grp, canvasTex, camera, aim, project, glow } from '../../../talewend/house_pilot/kit/core.js';
export { THREE, W, H, ctx, R, gl, clamp, lerp, seg, ease, eout, ein, V, vlerp, rnd, soft, basic, mesh, box, rbox, cyl, sph, grp, canvasTex, camera, aim, project, glow };
export const PI = Math.PI, SANS = 'Inter';
R.toneMappingExposure = 1.0;

// ---------- palette (THE DUO's own; change it here, never per episode)
export const D = {
  tamWall: 0xBFE3D0, tamWallD: 0x9CCDB5, piloWall: 0xFFC94D, piloWallD: 0xF0AE2E, floor: 0xC98E5A, floorD: 0xA8703F, tape: 0x3D7FE0,
  tamShirt: 0xF7F6F0, tamVest: 0x24385F, tamTie: 0xE2343C, tamPants: 0x6D7380, tamShoe: 0x1E1E24, tamSkin: 0xE6B892, tamHair: 0x3A271C,
  piloHood: 0xE23C82, piloHoodD: 0xB82D68, piloString: 0xFFE14A, piloPants: 0x2FB3A6, piloShoe: 0xFFFFFF, piloSole: 0xFF7A3D, piloSkin: 0x8E5A3A, piloHair: 0x17130F,
  sockL: 0xFF7A3D, sockR: 0x3D7FE0, ruler: 0xF2C14E, rulerD: 0xB98A22, table: 0xE9E2D6, tableLeg: 0x2F2F38, sky: ['#8FD3FF', '#E8F7FF'],
};
const css = (hex) => '#' + new THREE.Color(hex).getHexString();
const dark = (hex, k) => new THREE.Color(hex).multiplyScalar(k).getHex();
const M = (c) => (typeof c === 'object' ? c : soft(c));
function blkGeo(w, h, d, rad, taper = 0) {
  const g = new RoundedBoxGeometry(w, h, d, 3, Math.min(rad, Math.min(w, h, d) * 0.49));
  if (taper) { const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) * (1 + taper * (p.getY(i) / h))); p.needsUpdate = true; }
  return g;
}
export const blk = (w, h, d, c, o = {}) => mesh(blkGeo(w, h, d, o.rad ?? Math.min(w, h, d) * 0.16, o.taper ?? 0), M(c), o);

// ---------- the painted faces. Canvas units: the face plane is FW x FH metres, painted at PX pixels a metre. x right, y up, origin the middle.
function paintFace(g, F, st) {
  const S = F.PX, CW = F.FW * S, CH = F.FH * S, X = (x) => CW / 2 + x * S, Y = (y) => CH / 2 - y * S, L = (v) => v * S;
  const ell = (x, y, rx, ry, rot = 0) => { g.beginPath(); g.ellipse(X(x), Y(y), Math.max(0.5, L(rx)), Math.max(0.5, L(ry)), rot, 0, 7); };
  const rr = (x, y, w, h, r) => { g.beginPath(); g.roundRect(X(x - w / 2), Y(y + h / 2), L(w), L(h), L(Math.min(r, w / 2, h / 2))); };
  const c = F.col, s = F.style, { look, lid, wd, joy, sm, op, rd, bl, bi, sq, puffL, puffR, chew, twitch } = st;
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.lineCap = 'round'; g.lineJoin = 'round'; g.fillStyle = c.skin; g.fillRect(0, 0, CW, CH);
  if (s.freckles) { g.fillStyle = c.freckle; const r = rnd(5); for (const sd of [-1, 1]) for (let i = 0; i < 5; i++) { ell(sd * (s.ex + 0.005 + (r() - 0.5) * 0.05), s.ey - s.eh * 0.62 - 0.012 - r() * 0.03, 0.0055, 0.0055); g.fill(); } }
  const blush = Math.max(0, (sm - 0.35) * 0.7) + 0.35 * Math.max(puffL, puffR); if (blush > 0.01) for (const sd of [-1, 1]) { g.fillStyle = `rgba(232,96,96,${clamp(blush * 0.6, 0, 0.55)})`; ell(sd * (s.ex + 0.03), s.ey - s.eh * 0.75 - 0.02, 0.04, 0.024); g.fill(); }
  // eyes
  for (const sd of [-1, 1]) {
    const cx = sd * s.ex + (sd < 0 ? twitch * 0.002 * Math.sin(st.t * 90) : 0), cy = s.ey, ew = s.ew * (1 + 0.15 * wd), eh = s.eh * (1 + 0.3 * wd);
    if (joy > 0.5) { g.strokeStyle = c.line; g.lineWidth = L(s.lw * 1.4); g.beginPath(); g.moveTo(X(cx - ew * 0.5), Y(cy - eh * 0.1)); g.quadraticCurveTo(X(cx), Y(cy + eh * 0.42), X(cx + ew * 0.5), Y(cy - eh * 0.1)); g.stroke(); continue; }
    const cover = clamp(lid); if (cover > 0.93) { g.strokeStyle = c.line; g.lineWidth = L(s.lw * 1.2); g.beginPath(); g.moveTo(X(cx - ew * 0.48), Y(cy - eh * 0.05)); g.quadraticCurveTo(X(cx), Y(cy - eh * 0.25), X(cx + ew * 0.48), Y(cy - eh * 0.05)); g.stroke(); continue; }
    g.save(); if (s.eye === 'round') ell(cx, cy, ew / 2, eh / 2); else rr(cx, cy, ew, eh, Math.min(ew, eh) * 0.42); g.clip(); g.fillStyle = '#FBF8F1'; g.fillRect(0, 0, CW, CH);
    const ir = s.ir * (1 - 0.15 * wd), ix = cx + (ew * 0.5 - ir * 0.9) * clamp(look[0], -1, 1), iy = cy + (eh * 0.5 - ir * 0.95) * clamp(look[1], -1, 1);
    g.fillStyle = c.iris; ell(ix, iy, ir, ir); g.fill(); g.fillStyle = '#120C0A'; ell(ix, iy, ir * s.pupil, ir * s.pupil); g.fill();
    g.fillStyle = '#FFFFFF'; ell(ix + ir * 0.38, iy + ir * 0.4, ir * 0.3, ir * 0.3); g.fill(); ell(ix - ir * 0.4, iy - ir * 0.38, ir * 0.12, ir * 0.12); g.fill();
    const ly = cy + eh / 2 - cover * eh; g.fillStyle = c.lid; g.fillRect(X(cx - ew), Y(cy + eh), L(ew * 2), Y(ly) - Y(cy + eh));
    g.strokeStyle = c.line; g.lineWidth = L(s.lw); g.beginPath(); g.moveTo(X(cx - ew), Y(ly)); g.lineTo(X(cx + ew), Y(ly)); g.stroke();
    if (sq > 0.02) { const sy = cy - eh / 2 + sq * 0.4 * eh; g.fillStyle = c.lid; g.fillRect(X(cx - ew), Y(sy), L(ew * 2), L(eh)); }
    g.restore(); g.strokeStyle = c.line; g.lineWidth = L(s.lw * 0.7); if (s.eye === 'round') ell(cx, cy, ew / 2, eh / 2); else rr(cx, cy, ew, eh, Math.min(ew, eh) * 0.42); g.stroke();
  }
  // brows: Tam thin and straight, Pilo short and thick
  g.strokeStyle = c.brow; g.lineWidth = L(s.bw);
  for (const sd of [-1, 1]) { const by = s.ey + s.eh * 0.5 * (1 + 0.3 * wd) + s.bgap + 0.022 * bl; g.save(); g.translate(X(sd * s.ex), Y(by)); g.rotate(-sd * bi * 0.38); g.beginPath(); g.moveTo(-L(s.bl), 0); g.lineTo(L(s.bl), 0); g.stroke(); g.restore(); }
  // puffed cheeks (a full mouth): two round cheeks with a light top, a blush and a soft shade line under them
  const pf = Math.max(puffL, puffR);
  if (pf > 0.04) for (const sd of [-1, 1]) { const k = sd < 0 ? puffL : puffR, cx = sd * (s.ex + 0.012), cy = s.my + 0.01, rx = 0.03 + 0.05 * k, ry = 0.026 + 0.04 * k;
    const gr = g.createRadialGradient(X(cx - sd * rx * 0.25), Y(cy + ry * 0.35), L(rx * 0.1), X(cx), Y(cy), L(rx * 1.05)); gr.addColorStop(0, `rgba(255,236,220,${0.35 * k})`); gr.addColorStop(0.6, `rgba(232,110,100,${0.42 * k})`); gr.addColorStop(1, 'rgba(232,110,100,0)');
    g.fillStyle = gr; ell(cx, cy, rx * 1.05, ry * 1.05); g.fill(); g.strokeStyle = `rgba(80,30,20,${0.5 * k})`; g.lineWidth = L(s.lw * 0.8); g.beginPath(); g.ellipse(X(cx), Y(cy), L(rx), L(ry), 0, sd < 0 ? 1.9 : 0.25, sd < 0 ? 2.9 : 1.25); g.stroke(); }
  // the mouth
  const my = s.my - 0.006 * chew, mw = s.mw * (1 + 0.25 * Math.max(0, sm) - 0.45 * rd) * (1 - 0.55 * pf);
  if (rd > 0.35) {        // a round "oo": the slurp, a gasp
    g.fillStyle = '#3A0E14'; ell(0, my - 0.004, 0.016 + 0.018 * rd + 0.02 * op, 0.016 + 0.016 * rd + 0.03 * op); g.fill(); g.strokeStyle = c.mouth; g.lineWidth = L(s.lw * 1.2); g.stroke();
  } else if (op > 0.06) {  // open: a laugh when smiling, else a gape
    const hh = 0.075 * op, top = my + 0.01; g.save(); g.beginPath();
    if (sm > 0.2) { g.moveTo(X(-mw / 2), Y(top)); g.quadraticCurveTo(X(0), Y(top - 0.012), X(mw / 2), Y(top)); g.bezierCurveTo(X(mw / 2), Y(top - hh * 1.4), X(-mw / 2), Y(top - hh * 1.4), X(-mw / 2), Y(top)); g.closePath(); }
    else { g.roundRect(X(-mw * 0.4), Y(top), L(mw * 0.8), L(hh), L(Math.min(mw * 0.4, hh / 2))); }
    g.clip(); g.fillStyle = '#3A0E14'; g.fillRect(0, 0, CW, CH); g.fillStyle = '#D46A72'; ell(0, top - hh * 1.0, mw * 0.25, hh * 0.35); g.fill();
    g.fillStyle = '#FAF6EE'; g.fillRect(X(-mw), Y(top + 0.01), L(mw * 2), L(0.012 + Math.min(0.012, hh * 0.25))); if (s.gap) { g.fillStyle = '#3A0E14'; g.fillRect(X(-0.006), Y(top + 0.01), L(0.012), L(0.03)); }
    g.restore(); g.strokeStyle = c.mouth; g.lineWidth = L(s.lw); g.stroke();
  } else {
    const lift = 0.03 * sm; g.strokeStyle = c.mouth; g.lineWidth = L(s.lw * 1.3); g.beginPath(); g.moveTo(X(-mw / 2), Y(my + lift)); g.quadraticCurveTo(X(0), Y(my - lift * 1.3 - 0.004 * chew), X(mw / 2), Y(my + lift + (s.smirk ? 0.008 * Math.max(0, sm) : 0))); g.stroke();
  }
}

// ---------- a duo figure (origin at the feet, facing +z)
// def: h, legLen, torsoH, torsoW, torsoD, neck, head [w, h, d], arm [w, upper, fore], legW, colours, face style, build(F) for hair and clothes.
export function figure(def) {
  const [HW, HH, HD] = def.head, [AW, UA, FA] = def.arm, LW = def.legW, legLen = def.legLen, TH = def.torsoH, TW = def.torsoW, TD = def.torsoD;
  const skin = soft(def.skin), top = soft(def.sleeve ?? def.top), shoeM = soft(def.shoe), pants = soft(def.pants);
  const root = grp(), body = grp({ p: [0, legLen, 0], to: root });
  blk(TW, TH, TD, def.top, { p: [0, TH / 2, 0], rad: Math.min(TW, TD) * 0.22, taper: def.taper ?? -0.08, to: body });
  blk(TW * 1.02, 0.1, TD * 1.02, pants, { p: [0, 0.03, 0], rad: 0.03, to: body });
  const arm = (s) => {
    const sh = grp({ p: [s * (TW / 2 + AW * 0.48), TH * 0.88, 0], to: body });
    blk(AW, UA + AW * 0.3, AW, top, { p: [0, -UA / 2 + AW * 0.15, 0], rad: AW * 0.3, to: sh });
    const el = grp({ p: [0, -UA, 0], to: sh }); sph(AW * 0.5, top, { to: el }, 12);
    blk(AW * 0.94, FA, AW * 0.94, top, { p: [0, -FA / 2, 0], rad: AW * 0.28, to: el });
    if (def.cuff) blk(AW * 1.04, AW * 0.4, AW * 1.04, def.cuff, { p: [0, -FA + AW * 0.18, 0], rad: AW * 0.15, to: el });
    const hand = grp({ p: [0, -FA - AW * 0.42, 0], to: el }); blk(AW * 1.02, AW * 1.05, AW * 0.8, skin, { rad: AW * 0.32, to: hand });
    const thumb = blk(AW * 0.34, AW * 0.55, AW * 0.34, skin, { p: [-s * AW * 0.55, AW * 0.1, AW * 0.18], rad: AW * 0.14, to: hand });
    return { sh, el, hand, thumb, s };
  };
  const aL = arm(1), aR = arm(-1);
  const leg = (s) => {
    const hp = grp({ p: [s * TW * 0.24, legLen, 0], to: root }), th = legLen * 0.5, sl = legLen * 0.5 - 0.07;
    blk(LW, th + 0.03, LW * 1.05, pants, { p: [0, -th / 2 + 0.015, 0], rad: LW * 0.25, to: hp });
    const kn = grp({ p: [0, -th, 0], to: hp }); blk(LW * 0.94, sl, LW, pants, { p: [0, -sl / 2, 0], rad: LW * 0.22, to: kn });
    if (def.sock) blk(LW * 0.86, 0.06, LW * 0.9, s > 0 ? def.sock[0] : def.sock[1], { p: [0, -sl - 0.015, 0], rad: 0.02, to: kn });
    const foot = blk(LW * 1.12, 0.07, LW * 1.75, shoeM, { p: [0, -sl - 0.035, LW * 0.32], rad: 0.03, to: kn });
    if (def.sole) blk(LW * 1.16, 0.022, LW * 1.8, def.sole, { p: [0, -sl - 0.07, LW * 0.32], rad: 0.008, to: kn });
    return { hp, kn, foot, s };
  };
  const lL = leg(1), lR = leg(-1);
  const neck = grp({ p: [0, TH, 0], to: body }); blk(HW * 0.36, def.neck + 0.04, HD * 0.4, soft(dark(def.skin, 0.9)), { p: [0, def.neck / 2, 0], rad: 0.02, to: neck });
  const head = grp({ p: [0, def.neck, 0], to: neck }), HY = HH / 2;
  blk(HW, HH, HD, skin, { p: [0, HY, 0], rad: Math.min(HW, HH) * 0.2, to: head });
  blk(HW * 0.13, HH * 0.13, HD * 0.1, soft(dark(def.skin, 0.92)), { p: [0, HY + def.nose, HD / 2 + HD * 0.035], rad: 0.012, to: head, cast: false });
  for (const s of [-1, 1]) blk(HD * 0.07, HH * 0.2, HD * 0.2, skin, { p: [s * (HW / 2 + HD * 0.02), HY + 0.0, 0], rad: 0.012, to: head });
  // cheeks that puff (full mouth): two soft blocks under the face plane's sides
  const cheeks = [-1, 1].map((s) => { const c = blk(HW * 0.22, HH * 0.34, HD * 0.5, skin, { p: [s * HW * 0.42, HY - HH * 0.2, HD * 0.18], rad: HH * 0.12, to: head }); c.visible = false; return c; });
  const st = def.style, FW = HW * 0.94, FH = HH * 0.9, PX = 1400, col = { skin: css(def.skin), lid: css(dark(def.skin, 0.93)), line: css(dark(def.hair, 0.5)), iris: css(def.eye), brow: css(def.brow ?? def.hair), mouth: css(def.mouth ?? 0x6E2F2C), freckle: css(dark(def.skin, 0.72)) };
  const FACE = { FW, FH, PX, col, style: st };
  const faceTex = canvasTex(Math.round(FW * PX), Math.round(FH * PX), (g) => { g.fillStyle = col.skin; g.fillRect(0, 0, FW * PX, FH * PX); });
  mesh(new THREE.PlaneGeometry(FW, FH), new THREE.MeshStandardMaterial({ map: faceTex, roughness: 0.9, metalness: 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), { p: [0, HY, HD / 2 + 0.002], to: head, cast: false });
  const F = { root, body, neck, head, aL, aR, lL, lR, cheeks, def, legLen, TH, HY, HW, HH, HD, h: def.h, props: {} };
  if (def.build) def.build(F, { blk, soft, head, body, HW, HH, HD, HY, TW, TH, TD });
  let faceKey = '';
  F.pose = (p = {}) => {
    const A = (a, v = {}) => { a.sh.rotation.set(-(v.f ?? 0.05), v.t ?? 0, a.s * (v.o ?? 0.08)); a.el.rotation.set(-(v.e ?? 0.15), 0, a.s * (v.eo ?? 0)); a.hand.rotation.set(v.w ?? 0, 0, 0); };
    A(aL, p.armL); A(aR, p.armR);
    const Lg = (l, v = {}) => { l.hp.rotation.set(-(v.f ?? 0), 0, l.s * (v.o ?? 0)); l.kn.rotation.set(v.k ?? 0, 0, 0); };
    Lg(lL, p.legL); Lg(lR, p.legR);
    body.rotation.set(p.lean ?? 0, p.twist ?? 0, p.tilt ?? 0); body.position.y = legLen + (p.drop ?? 0); lL.hp.position.y = lR.hp.position.y = legLen + (p.drop ?? 0);
    const hd = p.head ?? [0, 0, 0]; head.rotation.set(-hd[1], hd[0], hd[2] ?? 0);
    const pl = clamp(p.puffL ?? p.puff ?? 0), pr = clamp(p.puffR ?? p.puff ?? 0);
    cheeks.forEach((c, i) => { const k = i === 0 ? pl : pr; c.visible = k > 0.02; c.scale.set(0.4 + 0.6 * k, 0.6 + 0.3 * k, 0.7 + 0.3 * k); c.position.x = (i === 0 ? -1 : 1) * F.HW * (0.42 + 0.1 * k); });
    const s = { look: p.look ?? [0, 0], lid: clamp(p.lid ?? st.lid0, -0.5, 1), wd: clamp(p.wide ?? 0), joy: p.joy ?? 0, sm: clamp(p.smile ?? 0, -1, 1), op: clamp(p.open ?? 0), rd: clamp(p.round ?? 0), bl: p.brow ?? 0, bi: p.browIn ?? 0,
      sq: p.squint ?? 0, puffL: pl, puffR: pr, chew: p.chew ?? 0, twitch: p.twitch ?? 0, t: p.t ?? 0 };
    const key = JSON.stringify(s); if (key !== faceKey) { faceKey = key; paintFace(faceTex.userData.g, FACE, s); faceTex.needsUpdate = true; }
    return F;
  };
  F.at = (x, y, z, ry = 0) => { root.position.set(x, y, z); root.rotation.set(0, ry, 0); return F; };
  // reach(which, worldPoint): after pose(), bend that arm so the hand's centre lies on the point (as far as the arm is long)
  F.reach = (which, target) => { const a = which === 'R' ? aR : aL; root.updateMatrixWorld(true); const tl = body.worldToLocal(target.clone()).sub(a.sh.position), L1 = UA, L2 = FA + AW * 0.42;
    const dd = Math.min(tl.length(), (L1 + L2) * 0.999), e = Math.PI - Math.acos(clamp((L1 * L1 + L2 * L2 - dd * dd) / (2 * L1 * L2), -1, 1)); a.el.rotation.set(-e, 0, 0);
    const h0 = new THREE.Vector3(0, -L1 - L2 * Math.cos(e), L2 * Math.sin(e)).normalize(), q = new THREE.Quaternion().setFromUnitVectors(h0, tl.clone().normalize()); a.sh.quaternion.copy(q); root.updateMatrixWorld(true); return F; };
  F.headPos = () => head.localToWorld(new THREE.Vector3(0, HY, 0));
  F.mouthPos = () => head.localToWorld(new THREE.Vector3(0, HY + st.my * 1.0 * (HH / HH), HD / 2 + 0.02));
  F.handPos = (which = 'R') => (which === 'R' ? aR : aL).hand.getWorldPosition(new THREE.Vector3());
  F.pose(); return F;
}

// ---------- TAM: the planner. Tall and narrow, a tall head, neat flat hair with a side part, narrow eyes under a level lid, thin straight brows,
// a white shirt, a navy vest, a red bow tie, grey trousers, black shoes. His running prop: the yellow wooden ruler in his vest pocket.
export function tam() {
  return figure({ name: 'Tam', h: 1.9, legLen: 0.9, torsoH: 0.56, torsoW: 0.36, torsoD: 0.22, neck: 0.05, head: [0.3, 0.38, 0.3], arm: [0.08, 0.31, 0.28], legW: 0.135,
    skin: D.tamSkin, hair: D.tamHair, eye: 0x3B5B3A, top: D.tamShirt, sleeve: D.tamShirt, pants: D.tamPants, shoe: D.tamShoe, cuff: 0xE9E6DC, nose: -0.02,
    style: { eye: 'rect', ex: 0.062, ey: 0.035, ew: 0.05, eh: 0.072, ir: 0.019, pupil: 0.55, lid0: 0.3, lw: 0.006, bw: 0.008, bl: 0.03, bgap: 0.016, my: -0.088, mw: 0.075, smirk: true },
    build(F, k) {
      const { blk, head, body, HW, HH, HD, HY, TW, TH, TD } = k, hm = soft(D.tamHair, { roughness: 0.55 });
      blk(HW * 1.06, HH * 0.16, HD * 1.06, hm, { p: [0, HH * 1.02, -HD * 0.01], rad: 0.02, to: head });                 // the flat top
      blk(HW * 0.66, HH * 0.1, HD * 0.18, hm, { p: [HW * 0.17, HH * 0.9, HD * 0.47], rad: 0.015, to: head });          // the fringe, combed to one side
      blk(HW * 0.26, HH * 0.06, HD * 0.16, hm, { p: [-HW * 0.37, HH * 0.92, HD * 0.47], rad: 0.012, to: head });     // the part leaves a gap between them
      blk(HW * 1.06, HH * 0.55, HD * 0.16, hm, { p: [0, HH * 0.72, -HD * 0.47], rad: 0.02, to: head });                // the back
      for (const s of [-1, 1]) blk(HW * 0.08, HH * 0.42, HD * 0.8, hm, { p: [s * HW * 0.52, HH * 0.75, -HD * 0.06], rad: 0.012, to: head });
      const vest = soft(D.tamVest);
      blk(TW * 1.06, TH * 0.82, TD * 1.1, vest, { p: [0, TH * 0.43, 0], rad: 0.03, taper: -0.08, to: body });
      for (let i = 0; i < 3; i++) blk(0.022, 0.022, 0.012, soft(0xE8E2D0), { p: [0, TH * (0.18 + 0.15 * i), TD * 0.56], rad: 0.006, to: body, cast: false });
      const tie = soft(D.tamTie); blk(0.035, 0.035, 0.03, tie, { p: [0, TH + 0.012, TD * 0.42], rad: 0.008, to: body }); for (const s of [-1, 1]) blk(0.06, 0.05, 0.025, tie, { p: [s * 0.04, TH + 0.012, TD * 0.42], r: [0, 0, s * 0.25], rad: 0.01, to: body });
      blk(TW * 0.5, 0.03, TD * 0.9, soft(D.tamShirt), { p: [0, TH + 0.01, 0], rad: 0.01, to: body });                    // the collar
      // the ruler in the vest pocket (F.props.ruler; a film moves it to his hand)
      const pocket = grp({ p: [-TW * 0.26, TH * 0.62, TD * 0.56], to: body }); blk(0.09, 0.075, 0.012, soft(dark(D.tamVest, 0.8)), { to: pocket, rad: 0.004, cast: false });
      const ruler = rulerProp(0.4); ruler.position.set(0.012, -0.22, -0.006); ruler.rotation.set(0, 0, 0.05); pocket.add(ruler); F.props.ruler = ruler; F.props.pocket = pocket;
    } }).pose();
}
// ---------- PILO: the improviser. Short and wide, a wide head, a wild heap of black hair blocks, big round eyes, short thick brows, freckles,
// a wide grin with a gap in the teeth, a magenta hoodie with yellow strings, teal trousers, odd socks (orange and blue), white sneakers on orange soles.
export function pilo() {
  return figure({ name: 'Pilo', h: 1.45, legLen: 0.52, torsoH: 0.46, torsoW: 0.5, torsoD: 0.34, neck: 0.03, head: [0.46, 0.38, 0.4], arm: [0.1, 0.22, 0.2], legW: 0.17, taper: -0.16,
    skin: D.piloSkin, hair: D.piloHair, eye: 0x5A3416, top: D.piloHood, pants: D.piloPants, shoe: D.piloShoe, sole: D.piloSole, sock: [D.sockL, D.sockR], cuff: D.piloHoodD, nose: -0.035,
    style: { eye: 'round', ex: 0.105, ey: 0.04, ew: 0.11, eh: 0.115, ir: 0.034, pupil: 0.6, lid0: 0.05, lw: 0.0065, bw: 0.016, bl: 0.033, bgap: 0.018, my: -0.105, mw: 0.15, gap: true, freckles: true },
    build(F, k) {
      const { blk, head, body, HW, HH, HD, HY, TW, TH, TD } = k, hm = soft(D.piloHair, { roughness: 0.95 }), r = rnd(23);
      blk(HW * 1.04, HH * 0.22, HD * 1.04, hm, { p: [0, HH * 0.98, 0], rad: 0.03, to: head });
      blk(HW * 1.04, HH * 0.5, HD * 0.18, hm, { p: [0, HH * 0.72, -HD * 0.45], rad: 0.03, to: head });
      for (const s of [-1, 1]) blk(HW * 0.08, HH * 0.32, HD * 0.7, hm, { p: [s * HW * 0.52, HH * 0.82, -HD * 0.1], rad: 0.02, to: head });
      // the wild heap: chunky blocks at odd angles, a few sticking far out (the silhouette of chaos)
      const tufts = [[0, 1.2, 0.05, 0.42, 0.34, 0.2], [-0.32, 1.12, 0.1, 0.36, 0.28, -0.5], [0.34, 1.14, -0.05, 0.38, 0.3, 0.6], [-0.1, 1.34, -0.15, 0.3, 0.3, 0.3], [0.2, 1.3, 0.2, 0.26, 0.24, -0.4],
        [-0.42, 0.98, 0.32, 0.22, 0.2, 0.9], [0.44, 1.0, 0.3, 0.24, 0.2, -0.8], [0.06, 1.12, 0.42, 0.3, 0.16, 0.15], [-0.22, 1.18, -0.38, 0.3, 0.26, -0.2], [0.5, 1.22, -0.25, 0.22, 0.22, 0.9]];
      for (const [x, y, z, w, h, rz] of tufts) blk(HW * w, HH * h, HD * w * 0.9, hm, { p: [HW * x, HH * y, HD * z * 0.5], r: [r() * 0.5 - 0.25, r() * 0.8, rz], rad: 0.02, to: head });
      // the hood behind the neck, the pocket, the strings
      blk(TW * 0.76, TH * 0.34, TD * 0.5, soft(D.piloHood), { p: [0, TH * 0.98, -TD * 0.42], rad: 0.05, to: body });
      blk(TW * 0.62, TH * 0.26, 0.03, soft(D.piloHoodD), { p: [0, TH * 0.24, TD / 2 + 0.004], rad: 0.012, to: body, cast: false });
      for (const s of [-1, 1]) blk(0.016, TH * 0.3, 0.014, soft(D.piloString), { p: [s * TW * 0.12, TH * 0.78, TD / 2 + 0.01], rad: 0.005, to: body, cast: false });
      blk(TW * 1.02, 0.06, TD * 1.02, soft(D.piloHoodD), { p: [0, 0.03, 0], rad: 0.02, to: body });
    } }).pose();
}

// ---------- props
export function rulerProp(len = 0.4) {      // a yellow wooden ruler, built along +y from its lower end; black ticks on its face (+z)
  const g = grp(), w = 0.046, th = 0.007;
  const tx = canvasTex(64, 512, (q, cw, ch) => { q.fillStyle = css(D.ruler); q.fillRect(0, 0, cw, ch); q.fillStyle = '#2A2016'; for (let i = 0; i <= 32; i++) { const y = ch - (i / 32) * ch; q.fillRect(0, y - 1, i % 4 === 0 ? 30 : 16, 3); } });
  const m = [soft(D.rulerD), soft(D.rulerD), soft(D.rulerD), soft(D.rulerD), new THREE.MeshStandardMaterial({ map: tx, roughness: 0.6 }), soft(D.ruler)];
  mesh(new THREE.BoxGeometry(w, len, th), m, { p: [0, len / 2, 0], to: g }); g.userData.len = len; return g;
}
export function cutterProp() {               // a pizza wheel: a red handle and a steel disc; built with the handle along +y, the wheel at the origin
  const g = grp(); blk(0.03, 0.13, 0.03, 0xE2343C, { p: [0, 0.09, 0], rad: 0.01, to: g }); cyl(0.008, 0.008, 0.05, soft(0x9AA0A8, { metalness: 0.6, roughness: 0.35 }), { p: [0, 0.02, 0], to: g }, 8);
  const wheel = cyl(0.04, 0.04, 0.006, soft(0xD8DCE2, { metalness: 0.75, roughness: 0.25 }), { r: [0, 0, PI / 2], to: g }, 28); g.userData.wheel = wheel; return g;
}
// the slice: two halves along its axis (x = 0 splits them). Tip toward -z, crust at +z (toward the camera). Each half is a group with its own origin on the cut line.
export function sliceProp(o = {}) {
  const Lz = o.len ?? 0.36, Wc = o.w ?? 0.28, th = 0.022, crustR = 0.032, cheese = soft(0xFFD04A, { roughness: 0.55 }), crustM = soft(0xD9933F, { roughness: 0.85 }), base = soft(0xF0C27A, { roughness: 0.8 }), pep = soft(0xC2352B, { roughness: 0.6 });
  const half = (s) => {
    const g = grp(), sh = new THREE.Shape(); sh.moveTo(0, Lz / 2); sh.lineTo(s * Wc / 2, -Lz / 2); sh.lineTo(0, -Lz / 2); sh.closePath();
    const geo = new THREE.ExtrudeGeometry(sh, { depth: th, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 2 }); geo.rotateX(-PI / 2); geo.translate(0, 0, 0);
    mesh(geo, base, { p: [0, 0, 0], to: g });
    const top = new THREE.ExtrudeGeometry(sh, { depth: 0.006, bevelEnabled: false }); top.rotateX(-PI / 2); mesh(top, cheese, { p: [0, th + 0.002, 0], s: [0.96, 1, 0.96], to: g });
    const cr = cyl(crustR, crustR, Wc / 2, crustM, { p: [s * Wc / 4, th * 0.7, Lz / 2 + 0.006], r: [0, 0, PI / 2], to: g }, 14); cr.scale.set(1, 1, 0.8);
    for (const [x, z] of [[0.05, 0.08], [0.028, -0.04], [0.085, 0.13]]) cyl(0.024, 0.024, 0.006, pep, { p: [s * x, th + 0.008, z], to: g }, 18);
    return g;
  };
  const S = { L: half(-1), R: half(1), len: Lz, w: Wc, th };
  return S;
}
// a cheese string between two world points: a tube along a sagging curve, thinner as it stretches. update(a, b, sag, k) every frame.
export function cheeseString() {
  const m = soft(0xFFD04A, { roughness: 0.5 }), g = grp(); let tube = null;
  const S = { g, update(a, b, sag = 0.02, rad = 0.008, wob = 0) { if (tube) { g.remove(tube); tube.geometry.dispose(); }
    const mid = a.clone().lerp(b, 0.5); mid.y -= sag; const pts = []; for (let i = 0; i <= 24; i++) { const k = i / 24, p = new THREE.Vector3().copy(a).multiplyScalar((1 - k) * (1 - k)).add(mid.clone().multiplyScalar(2 * k * (1 - k))).add(b.clone().multiplyScalar(k * k)); p.y += wob * Math.sin(k * PI * 3) * Math.sin(k * PI); pts.push(p); }
    const curve = new THREE.CatmullRomCurve3(pts); tube = mesh(new THREE.TubeGeometry(curve, 48, rad, 8, false), m, { to: g, cast: true }); g.visible = true; return S; }, hide() { g.visible = false; return S; } };
  return S;
}
export function plateProp() { const g = grp(); cyl(0.25, 0.21, 0.02, soft(0xFFFFFF, { roughness: 0.4 }), { p: [0, 0.01, 0], to: g }, 40); cyl(0.19, 0.19, 0.004, soft(0xF1EEE8, { roughness: 0.4 }), { p: [0, 0.021, 0], to: g, cast: false }, 40); return g; }
export function pizzaBox() {            // an open plain box: kraft lid standing up behind, a checked paper inside, crumbs. No brand, no words.
  const g = grp(), kraft = soft(0xD8B27A, { roughness: 0.9 }), w = 0.5, d = 0.5, h = 0.05;
  blk(w, 0.008, d, kraft, { p: [0, 0.004, 0], rad: 0.003, to: g });
  for (const [x, z, sw, sd] of [[0, d / 2, w, 0.008], [0, -d / 2, w, 0.008], [w / 2, 0, 0.008, d], [-w / 2, 0, 0.008, d]]) blk(sw, h, sd, kraft, { p: [x, h / 2, z], rad: 0.002, to: g });
  const chk = canvasTex(256, 256, (q) => { for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { q.fillStyle = (x + y) % 2 ? '#FFFFFF' : '#E8484A'; q.fillRect(x * 32, y * 32, 32, 32); } });
  mesh(new THREE.PlaneGeometry(w * 0.9, d * 0.9), new THREE.MeshStandardMaterial({ map: chk, roughness: 0.9 }), { r: [-PI / 2, 0, 0], p: [0, 0.01, 0], to: g, cast: false });
  const lid = grp({ p: [0, h, -d / 2], r: [-1.75, 0, 0], to: g }); blk(w, 0.008, d, kraft, { p: [0, 0, d / 2], rad: 0.003, to: lid });
  const r = rnd(9); for (let i = 0; i < 14; i++) blk(0.012 + r() * 0.01, 0.008, 0.012, soft(0xD9933F), { p: [(r() - 0.5) * w * 0.8, 0.016, (r() - 0.5) * d * 0.8], r: [0, r() * 3, 0], rad: 0.003, to: g, cast: false });
  return g;
}

// ---------- THE FLAT: one room split down the middle. Tam's half mint and tidy, Pilo's half sunflower and messy, a blue tape line on the floor,
// a high round table on the line, a window in the back wall on the line. Daylight from the front left.
export function flat() {
  const scene = new THREE.Scene();
  scene.background = canvasTex(8, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, D.sky[0]); gr.addColorStop(1, D.sky[1]); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  const hemi = new THREE.HemisphereLight(0xFFF6E8, 0xC9A27A, 1.9); scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xFFF1DA, 2.6); sun.position.set(-2.6, 4.2, 4.5); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  { const c = sun.shadow.camera; c.left = -4; c.right = 4; c.top = 4; c.bottom = -2; c.near = 0.5; c.far = 15; } sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.02; sun.shadow.radius = 4; scene.add(sun); scene.add(sun.target); sun.target.position.set(0, 0.8, 0);
  const fill = new THREE.DirectionalLight(0xDCE8FF, 0.7); fill.position.set(3, 2, 3); scene.add(fill);
  const g = grp({ to: scene }), BZ = -1.7, XW = 3.4;
  // floor planks
  const planks = canvasTex(512, 512, (q, w, h) => { q.fillStyle = css(D.floor); q.fillRect(0, 0, w, h); const r = rnd(3); for (let i = 0; i < 8; i++) { q.fillStyle = `rgba(${150 + r() * 40},${95 + r() * 30},${50 + r() * 20},0.35)`; q.fillRect(0, i * 64, w, 62); q.fillStyle = 'rgba(90,55,25,0.55)'; q.fillRect(0, i * 64 + 62, w, 2); q.fillRect(((i * 197) % 512), i * 64, 2, 64); } }, { repeat: [3, 4] });
  mesh(new THREE.PlaneGeometry(XW * 2, 8), new THREE.MeshStandardMaterial({ map: planks, roughness: 0.8 }), { r: [-PI / 2, 0, 0], p: [0, 0, BZ + 4], to: g, cast: false });
  mesh(new THREE.PlaneGeometry(0.06, 6), soft(D.tape, { roughness: 0.7 }), { r: [-PI / 2, 0, 0], p: [0, 0.002, BZ + 3], to: g, cast: false });          // the tape line
  // the back wall, split at x = 0
  mesh(new THREE.PlaneGeometry(XW, 4), soft(D.tamWall), { p: [-XW / 2, 2, BZ], to: g, cast: false }); mesh(new THREE.PlaneGeometry(XW, 4), soft(D.piloWall), { p: [XW / 2, 2, BZ], to: g, cast: false });
  blk(XW, 0.12, 0.04, soft(0xFFFFFF), { p: [-XW / 2, 0.06, BZ + 0.02], rad: 0.01, to: g }); blk(XW, 0.12, 0.04, soft(0xFFFFFF), { p: [XW / 2, 0.06, BZ + 0.02], rad: 0.01, to: g });
  // side walls (they close the room in a wide shot)
  mesh(new THREE.PlaneGeometry(6, 4), soft(D.tamWallD), { p: [-XW, 2, BZ + 3], r: [0, PI / 2, 0], to: g, cast: false }); mesh(new THREE.PlaneGeometry(6, 4), soft(D.piloWallD), { p: [XW, 2, BZ + 3], r: [0, -PI / 2, 0], to: g, cast: false });
  // the window on the line: white frame, sky, a cloud
  const win = grp({ p: [0, 1.75, BZ + 0.01], to: g }); blk(1.2, 1.0, 0.06, soft(0xFFFFFF), { to: win, rad: 0.02 });
  const sky = canvasTex(256, 256, (q, w, h) => { const gr = q.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#5DB8F5'); gr.addColorStop(1, '#CFEFFF'); q.fillStyle = gr; q.fillRect(0, 0, w, h); q.fillStyle = '#FFFFFF'; for (const [x, y, r] of [[70, 90, 28], [100, 80, 34], [130, 92, 26], [190, 160, 18], [212, 154, 22]]) { q.beginPath(); q.arc(x, y, r, 0, 7); q.fill(); } q.fillStyle = '#7CC66A'; q.fillRect(0, 200, w, 56); });
  mesh(new THREE.PlaneGeometry(1.06, 0.86), new THREE.MeshBasicMaterial({ map: sky }), { p: [0, 0, 0.035], to: win, cast: false });
  blk(0.04, 0.86, 0.05, soft(0xFFFFFF), { p: [0, 0, 0.04], to: win, rad: 0.01 }); blk(1.06, 0.04, 0.05, soft(0xFFFFFF), { p: [0, 0, 0.04], to: win, rad: 0.01 });
  blk(1.3, 0.05, 0.14, soft(0xFFFFFF), { p: [0, -0.53, 0.06], to: win, rad: 0.015 });
  // Tam's side: a level shelf with three equal jars, a square frame dead level, a clock-free calendar grid of squares (no words)
  const sh = grp({ p: [-1.75, 1.55, BZ + 0.12], to: g }); blk(1.0, 0.04, 0.22, soft(0xFFFFFF), { to: sh, rad: 0.01 });
  for (let i = 0; i < 3; i++) { const jar = grp({ p: [-0.3 + i * 0.3, 0.13, 0], to: sh }); cyl(0.075, 0.075, 0.2, soft(0xDDEFF2, { roughness: 0.25, transparent: true, opacity: 0.7 }), { to: jar }, 18); cyl(0.08, 0.08, 0.035, soft(D.tamVest), { p: [0, 0.11, 0], to: jar }, 18); cyl(0.06, 0.06, 0.12, soft([0xF2C14E, 0xD06A3A, 0x7FB26A][i]), { p: [0, -0.03, 0], to: jar }, 14); }
  const frT = grp({ p: [-1.75, 2.35, BZ + 0.02], to: g }); blk(0.6, 0.6, 0.04, soft(D.tamVest), { to: frT, rad: 0.01 }); blk(0.5, 0.5, 0.045, soft(0xF7F6F0), { to: frT, rad: 0.005 });
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) blk(0.12, 0.12, 0.05, soft(0xBFE3D0), { p: [-0.15 + i * 0.15, -0.15 + j * 0.15, 0.005], to: frT, rad: 0.01, cast: false });
  // Pilo's side: a crooked frame with a scribble sun, sticky notes in odd colours at odd angles, a sock hanging off a tilted shelf, a ball on the floor
  const frP = grp({ p: [1.7, 2.3, BZ + 0.02], r: [0, 0, 0.16], to: g }); blk(0.62, 0.48, 0.04, soft(0xE23C82), { to: frP, rad: 0.01 });
  const scr = canvasTex(256, 200, (q, w, h) => { q.fillStyle = '#FFF6E0'; q.fillRect(0, 0, w, h); q.strokeStyle = '#FF7A3D'; q.lineWidth = 9; q.beginPath(); q.arc(128, 100, 40, 0, 7); q.stroke(); for (let a = 0; a < 12; a++) { q.beginPath(); q.moveTo(128 + Math.cos(a) * 55, 100 + Math.sin(a) * 55); q.lineTo(128 + Math.cos(a) * (75 + (a % 3) * 10), 100 + Math.sin(a) * (75 + (a % 3) * 10)); q.stroke(); } });
  mesh(new THREE.PlaneGeometry(0.52, 0.38), new THREE.MeshStandardMaterial({ map: scr, roughness: 0.9 }), { p: [0, 0, 0.025], to: frP, cast: false });
  const rn = rnd(17); for (let i = 0; i < 9; i++) blk(0.13, 0.13, 0.01, soft([0x7FE0F0, 0xFF7A3D, 0xB78CF0, 0x8FE07A, 0xFFFFFF][i % 5]), { p: [0.55 + rn() * 2.4, 0.95 + rn() * 1.6, BZ + 0.012], r: [0, 0, (rn() - 0.5) * 0.9], to: g, rad: 0.004, cast: false });
  const shP = grp({ p: [1.75, 1.5, BZ + 0.12], r: [0, 0, -0.09], to: g }); blk(1.0, 0.04, 0.22, soft(0xFFFFFF), { to: shP, rad: 0.01 });
  blk(0.09, 0.26, 0.05, soft(0xFF7A3D), { p: [0.38, -0.12, 0.06], r: [0, 0, 0.2], to: shP, rad: 0.02 }); for (let i = 0; i < 4; i++) blk(0.14, 0.2 + i * 0.03, 0.05, soft([0x3D7FE0, 0xE23C82, 0x2FB3A6, 0xFFE14A][i]), { p: [-0.35 + i * 0.12, 0.13, 0], r: [0, 0, (i - 1.5) * 0.25], to: shP, rad: 0.01 });
  sph(0.13, soft(0xFF7A3D, { roughness: 0.6 }), { p: [2.4, 0.13, -0.9], to: g }, 20);
  // the high table on the line: a round white top on one dark column
  const table = grp({ p: [0, 0, 0], to: g }), TY = 0.86; cyl(0.3, 0.3, 0.04, soft(D.table, { roughness: 0.6 }), { p: [0, TY - 0.02, 0], to: table }, 48); cyl(0.04, 0.04, TY - 0.04, soft(D.tableLeg), { p: [0, (TY - 0.04) / 2, 0], to: table }, 14); cyl(0.24, 0.26, 0.03, soft(D.tableLeg), { p: [0, 0.015, 0], to: table }, 30);
  return { scene, hemi, sun, fill, g, table, TY, BZ };
}

// ---------- finishing: a soft warm vignette, then words on top (at most five words in a film, inside the safe area)
const vg = (() => { const c = document.createElement('canvas'); c.width = W / 4; c.height = H / 4; const q = c.getContext('2d'); const gr = q.createRadialGradient(c.width / 2, c.height * 0.46, c.height * 0.3, c.width / 2, c.height * 0.5, c.height * 0.8); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(40,20,40,0.2)'); q.fillStyle = gr; q.fillRect(0, 0, c.width, c.height); return c; })();
export function paintScene(scene, cam) { R.render(scene, cam); ctx.drawImage(gl, 0, 0); ctx.drawImage(vg, 0, 0, W, H); }
// a top title in the safe area: heavy white capitals with a dark edge (y about 0.14 of the height, clear of the platform buttons at the bottom and the right)
export function topWords(text, a = 1, o = {}) { if (a <= 0) return; let size = o.size ?? 118; ctx.save(); ctx.globalAlpha = a; ctx.font = `900 ${size}px "${SANS}"`; while (ctx.measureText(text).width > W - 220 && size > 60) { size -= 4; ctx.font = `900 ${size}px "${SANS}"`; }
  ctx.translate(W / 2 - 30, o.y ?? H * 0.14); const k = o.pop ?? 1; ctx.scale(k, k); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#2A1830'; ctx.lineWidth = size * 0.22; ctx.strokeText(text, 0, 0); ctx.fillStyle = o.color ?? '#FFFFFF'; ctx.fillText(text, 0, 0); ctx.restore(); }
