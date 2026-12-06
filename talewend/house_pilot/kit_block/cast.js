// THE HOUSE THAT KEEPS THINGS: the block-figure cast (CONCEPT.md F14). A drop-in alternative to ../kit/cast.js.
// A film written for ../kit/ renders with this cast by swapping ONE import:
//     import { person, CAST, dog, key } from '../kit/cast.js';        ->        from '../kit_block/cast.js';
// Our own design: painted wooden toy blocks. A wide cuboid head with soft bevels and a small nose block, a face PAINTED on the
// head's front (big rounded-square eyes with an iris that looks, lids that blink, brows, a mouth that opens for a gasp, a laugh or
// a yawn, cheeks, a tear), hair as blocks, a torso that narrows a little toward the shoulders, block arms and legs, block shoes.
// The colours, heights and clothes come from the kit's own CAST (one definition for both looks).
// NEVER: the name, logo, avatar shapes, faces, interface, sounds or assets of any game; a Lego look (no studs, no C-shaped hands,
// no cylinder heads); pixel textures; anything copied from another channel; known characters.
// blockPerson(def) and blockDog() keep the kit's interface: the same def fields, the same pose values, the same methods and parts
// (root, body, head, aL, aR, lL, lR, eyes, brows, h, hr, def, legLen, torsoLen; pose, legs, at, reach, headPos, mouthPos, handPos).
// Added: f.block === true and f.headSize { w, h, d, y } (the head box, for things worn on the head: see README.md).
import { THREE, RoundedBoxGeometry, soft, basic, mesh, cyl, grp, glow, clamp, lerp, canvasTex } from '../kit/core.js';
export * from '../kit/cast.js';        // CAST, the hero objects and the props stay the kit's. person and dog are replaced below.

const dark = (hex, k) => new THREE.Color(hex).multiplyScalar(k).getHex();
const css = (hex) => '#' + new THREE.Color(hex).getHexString();
const M = (c) => (typeof c === 'object' ? c : soft(c));
// a block with soft bevels. taper narrows (below 0) or widens (above 0) the top along x: hand-cut blocks, not perfect boxes.
function blkGeo(w, h, d, rad, taper = 0) {
  const g = new RoundedBoxGeometry(w, h, d, 3, Math.min(rad, Math.min(w, h, d) * 0.49));
  if (taper) { const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) * (1 + taper * (p.getY(i) / h))); p.needsUpdate = true; }
  return g;
}
const blk = (w, h, d, c, o = {}) => mesh(blkGeo(w, h, d, o.rad ?? Math.min(w, h, d) * 0.16, o.taper ?? 0), M(c), o);

// ------------------------------------------------------------------ the painted face. Units: face units (1.14 head radii of the kit), origin at the middle of the head box, y up.
const FACE = { W: 2.1, H: 1.8, PX: 300, EX: 0.52, EY: 0.2, EW: 0.58, EH: 0.54, MY: -0.52 };
function paintFace(g, d, col, st) {
  const CW = FACE.W * FACE.PX, CH = FACE.H * FACE.PX, S = FACE.PX, X = (x) => CW / 2 + x * S, Y = (y) => CH / 2 - y * S, L = (v) => v * S;
  const ell = (x, y, rx, ry) => { g.beginPath(); g.ellipse(X(x), Y(y), L(rx), L(ry), 0, 0, 7); };
  const rr = (x, y, w, h, r) => { g.beginPath(); g.roundRect(X(x - w / 2), Y(y + h / 2), L(w), L(h), L(Math.min(r, w / 2, h / 2))); };
  const { EX, MY } = FACE, EY = FACE.EY - 0.06 * st.wd, { look, lid, wd, jy, sq, bl, bi, sm, op, gp, rd, tr, ts, tg, tgs } = st;
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.lineCap = 'round'; g.lineJoin = 'round'; g.fillStyle = col.skin; g.fillRect(0, 0, CW, CH);
  // cheeks: a real smile lifts them (and a guest may always have them)
  const ck = clamp((sm - 0.3) / 0.7), blush = Math.max(0.5 * ck, d.cheek ? 0.3 : 0);
  if (blush > 0.01) for (const s of [-1, 1]) { g.fillStyle = `rgba(226,104,88,${blush})`; ell(s * 0.8, -0.3 + 0.06 * ck, 0.2, 0.13); g.fill(); }
  // the mouth's place and size (needed first: a beard leaves a clearing round it)
  const hh = 0.6 * gp, ww = 0.7 + 0.2 * Math.max(0, sm) - 0.2 * rd, top = -0.28 + 0.02 * gp, wc = 0.5 + 0.22 * Math.max(0, sm);
  if (d.beard) {        // a painted beard: sideburns, cheeks and a moustache under the nose, with a clearing of skin round the mouth
    g.fillStyle = col.beard; g.beginPath(); g.moveTo(X(-1.06), Y(0.3)); g.lineTo(X(-0.86), Y(0.3)); g.quadraticCurveTo(X(-0.82), Y(-0.2), X(-0.36), Y(-0.25)); g.lineTo(X(0.36), Y(-0.25));
    g.quadraticCurveTo(X(0.82), Y(-0.2), X(0.86), Y(0.3)); g.lineTo(X(1.06), Y(0.3)); g.lineTo(X(1.06), Y(-0.91)); g.lineTo(X(-1.06), Y(-0.91)); g.closePath(); g.fill();
    g.fillStyle = col.lip; if (gp < 0.12) rr(0, MY - 0.01, wc + 0.2, 0.26 + 0.2 * op, 0.13); else rr(0, top - hh / 2, ww + 0.16, hh + 0.16, 0.2); g.fill();
  }
  // eyes: rounded squares. The white, an iris that looks, a pupil with a light in it, an upper lid that lowers, a lower lid that squints.
  const ew = FACE.EW * (1 + 0.1 * wd), eh = FACE.EH * (1 + 0.36 * wd + 0.1 * Math.max(0, -lid)), cover = clamp(lid);
  for (const s of [-1, 1]) { const cx = s * EX;
    if (jy) { g.strokeStyle = col.line; g.lineWidth = L(0.1); g.beginPath(); g.moveTo(X(cx - 0.27), Y(EY - 0.1)); g.quadraticCurveTo(X(cx), Y(EY + 0.3), X(cx + 0.27), Y(EY - 0.1)); g.stroke(); continue; }     // laughing eyes
    if (cover > 0.9) { g.strokeStyle = col.line; g.lineWidth = L(0.08); g.beginPath(); g.moveTo(X(cx - ew / 2 + 0.05), Y(EY - 0.02)); g.quadraticCurveTo(X(cx), Y(EY - 0.17), X(cx + ew / 2 - 0.05), Y(EY - 0.02)); g.stroke(); continue; }   // shut
    g.save(); rr(cx, EY, ew, eh, 0.2); g.clip(); g.fillStyle = '#F4EFE6'; g.fillRect(0, 0, CW, CH);
    const ir = 0.205 * (1 - 0.2 * wd), ix = cx + 0.13 * clamp(look[0], -1, 1), iy = EY - 0.015 + 0.11 * clamp(look[1], -1, 1);
    g.fillStyle = col.iris; ell(ix, iy, ir, ir); g.fill(); g.fillStyle = '#140B08'; ell(ix, iy, ir * 0.56, ir * 0.56); g.fill();
    g.fillStyle = '#FFFFFF'; ell(ix + ir * 0.4, iy + ir * 0.42, ir * 0.27, ir * 0.27); g.fill(); ell(ix - ir * 0.42, iy - ir * 0.4, ir * 0.12, ir * 0.12); g.fill();
    const ly = EY + eh / 2 - cover * eh; g.fillStyle = col.lid; g.fillRect(X(cx - ew), Y(EY + eh), L(ew * 2), Y(ly) - Y(EY + eh));          // the upper lid comes down
    g.strokeStyle = col.line; g.lineWidth = L(0.075); g.beginPath(); g.moveTo(X(cx - ew), Y(ly)); g.lineTo(X(cx + ew), Y(ly)); g.stroke();
    if (sq > 0.02) { const sy = EY - eh / 2 + sq * 0.32 * eh; g.fillStyle = col.lid; g.fillRect(X(cx - ew), Y(sy), L(ew * 2), L(eh)); g.lineWidth = L(0.04); g.beginPath(); g.moveTo(X(cx - ew), Y(sy)); g.lineTo(X(cx + ew), Y(sy)); g.stroke(); }
    g.restore(); g.strokeStyle = col.line; g.lineWidth = L(0.045); rr(cx, EY, ew, eh, 0.2); g.stroke();
  }
  if (d.glasses) { g.strokeStyle = css(d.glasses); g.lineWidth = L(0.05); for (const s of [-1, 1]) { rr(s * EX, EY, FACE.EW + 0.2, FACE.EH + 0.2, 0.26); g.stroke(); } g.beginPath(); g.moveTo(X(-EX + FACE.EW / 2 + 0.1), Y(EY + 0.04)); g.lineTo(X(EX - FACE.EW / 2 - 0.1), Y(EY + 0.04)); g.stroke(); }
  // brows: thick strokes that jump and tilt
  const by = Math.min(0.835, EY + eh / 2 + 0.17 + 0.075 * bl);          // never under the fringe g.strokeStyle = col.brow; g.lineWidth = L(0.125);
  for (const s of [-1, 1]) { g.save(); g.translate(X(s * EX), Y(by)); g.rotate(s * bi * 0.34); g.beginPath(); g.moveTo(-L(0.29), 0); g.lineTo(L(0.29), 0); g.stroke(); g.restore(); }
  // the mouth
  if (gp < 0.12) {
    const lift = 0.2 * sm; g.strokeStyle = col.mouth; g.lineWidth = L(0.08); g.beginPath(); g.moveTo(X(-wc / 2), Y(MY + lift * 0.5)); g.quadraticCurveTo(X(0), Y(MY - lift * 1.1), X(wc / 2), Y(MY + lift * 0.5)); g.stroke();
    if (op > 0.03) { g.fillStyle = '#2A0C10'; ell(0, MY - 0.03 - 0.5 * lift, 0.2 - 0.04 * op, 0.03 + 0.15 * op); g.fill(); g.lineWidth = L(0.045); g.stroke(); }
    if (tg > 0.05) { g.fillStyle = '#D97A7A'; ell(tgs * wc * 0.36, MY - 0.07 + lift * 0.3, 0.1, 0.085); g.fill(); g.strokeStyle = col.mouth; g.lineWidth = L(0.03); g.stroke(); }
  } else {        // the acting mouth: an "oh" when round, a wide laugh with the corners up when smiling, else a soft box. Teeth and a tongue inside.
    const cy = top - hh / 2, path = () => { if (rd > 0.5) ell(0, cy, ww / 2, hh / 2); else if (sm > 0.25) { g.beginPath(); g.moveTo(X(-ww / 2), Y(top + 0.05)); g.quadraticCurveTo(X(0), Y(top - 0.07), X(ww / 2), Y(top + 0.05)); g.bezierCurveTo(X(ww / 2), Y(top - hh * 1.3), X(-ww / 2), Y(top - hh * 1.3), X(-ww / 2), Y(top + 0.05)); g.closePath(); } else rr(0, cy, ww, hh, Math.min(ww, hh) * 0.42); };
    g.save(); path(); g.clip(); g.fillStyle = '#2A0C10'; g.fillRect(0, 0, CW, CH);
    if (gp > 0.3) { g.fillStyle = '#CF6A6E'; ell(0, top - hh * 0.98, ww * 0.34, hh * 0.36); g.fill(); }
    if (gp > 0.22 && rd < 0.6) { g.fillStyle = '#F6F1E8'; g.fillRect(X(-ww), Y(top + 0.1), L(ww * 2), L(0.1 + Math.min(0.13, hh * 0.3))); }
    g.restore(); g.strokeStyle = col.mouthD; g.lineWidth = L(0.055); path(); g.stroke();
  }
  // one bright tear and its trail
  if (tr > 0.01) { const tx = ts * (EX + 0.05), y0 = EY - eh / 2 - 0.04, y1 = y0 - 0.5 * tr; g.strokeStyle = 'rgba(205,230,252,0.9)'; g.lineWidth = L(0.06); g.beginPath(); g.moveTo(X(tx), Y(y0)); g.lineTo(X(tx), Y(y1)); g.stroke();
    g.fillStyle = '#E8F5FF'; ell(tx, y1 - 0.05, 0.1, 0.145); g.fill(); g.strokeStyle = 'rgba(110,165,225,0.95)'; g.lineWidth = L(0.028); g.stroke(); g.fillStyle = '#FFFFFF'; ell(tx + 0.03, y1 - 0.01, 0.03, 0.04); g.fill(); }
}

// ------------------------------------------------------------------ a block person (origin at the feet, facing +z)
export function blockPerson(d) {
  const h = d.h, hr = d.hr ?? 0.14, legLen = h * ((d.legK ?? 0.44) - 0.04), torsoLen = h * ((d.torsoK ?? 0.33) + 0.04), neck = h * 0.02;      // our proportions: shorter legs and a longer torso than the kit's figures; the head stays at the kit's height
  const sw = d.sw ?? h * 0.125, ua = h * 0.165, fa = h * 0.155, th = legLen * 0.52, sh = legLen * 0.48, limb = d.limb ?? h * 0.04;
  const TW = sw * 1.7, TD = sw * 2 * (d.depth ?? 0.72) * 0.86, AW = limb * 1.85, LW = TW * 0.485, LD = Math.min(TD * 0.92, LW * 1.15), hipW = TW * 0.255, footH = limb * 1.25;
  const skin = soft(d.skin), top = soft(d.top), topD = soft(dark(d.top, 0.8)), bottom = soft(d.skirt ? (d.tights ?? 0x4A4658) : d.bottom), shoeM = soft(d.feet ?? 0x3A2C22), hairM = soft(d.hair, { roughness: 1 });
  const root = grp(), body = grp({ p: [0, legLen, 0], to: root });
  // torso: one block, a little narrower at the shoulders
  blk(TW, torsoLen + 0.02, TD, top, { p: [0, torsoLen / 2 - 0.01, 0], rad: sw * 0.2, taper: -0.1, to: body });
  if (d.skirt) blk(TW * 1.2, d.skirt + 0.05, TD * 1.12, soft(d.skirtColor ?? d.bottom), { p: [0, -d.skirt / 2 + 0.025, 0], rad: sw * 0.16, taper: -0.24, to: body });
  if (d.hem) blk(TW * 1.1, h * 0.026, TD * 1.07, topD, { p: [0, 0.008, 0], rad: h * 0.008, to: body });
  if (d.collar) blk(hr * 1.7, h * 0.02, Math.min(TD * 1.02, hr * 1.5), soft(d.collar === true ? dark(d.top, 0.8) : d.collar), { p: [0, torsoLen + h * 0.006, 0], rad: h * 0.007, to: body });
  if (d.open) { blk(TW * 0.3, torsoLen * 0.9, 0.012, soft(d.open), { p: [0, torsoLen * 0.48, TD / 2 + 0.002], rad: 0.004, to: body, cast: false }); for (let i = 0; i < 3; i++) blk(limb * 0.4, limb * 0.4, 0.012, 0xD9CDB4, { p: [TW * 0.19, torsoLen * (0.22 + i * 0.2), TD / 2 + 0.006], rad: 0.004, to: body, cast: false }); }
  if (d.buttons) for (let i = 0; i < 3; i++) blk(limb * 0.42, limb * 0.42, 0.014, d.buttons, { p: [0, torsoLen * (0.32 + i * 0.2), TD / 2 + 0.004], rad: 0.004, to: body, cast: false });
  if (d.hood) { blk(TW * 0.8, torsoLen * 0.32, TD * 0.46, top, { p: [0, torsoLen * 0.86, -TD * 0.62], rad: TD * 0.1, to: body }); blk(TW * 0.62, torsoLen * 0.2, 0.014, soft(dark(d.top, 0.86)), { p: [0, torsoLen * 0.24, TD / 2 + 0.004], rad: 0.005, to: body, cast: false });
    for (const s of [-1, 1]) blk(0.012, torsoLen * 0.2, 0.008, 0xDCD8CE, { p: [s * TW * 0.1, torsoLen * 0.76, TD / 2 + 0.004], rad: 0.003, to: body, cast: false }); }
  if (d.phones) {      // headphones resting round the neck: a band behind it, two cups on the collarbones
    const ph = soft(d.phones, { roughness: 0.6 }), pad = soft(0x14161C), py = torsoLen + hr * 0.1;
    blk(hr * 2.0, hr * 0.2, hr * 0.2, ph, { p: [0, py, -hr * 0.72], rad: hr * 0.06, to: body }); for (const s of [-1, 1]) { blk(hr * 0.2, hr * 0.2, hr * 1.2, ph, { p: [s * hr * 0.9, py, -hr * 0.2], rad: hr * 0.06, to: body });
      blk(hr * 0.62, hr * 0.84, hr * 0.34, ph, { p: [s * hr * 0.98, torsoLen - hr * 0.3, TD / 2 + hr * 0.08], r: [0, 0, s * 0.14], rad: hr * 0.12, to: body }); blk(hr * 0.4, hr * 0.6, hr * 0.06, pad, { p: [s * hr * 0.98, torsoLen - hr * 0.3, TD / 2 + hr * 0.26], r: [0, 0, s * 0.14], rad: hr * 0.02, to: body, cast: false }); } }
  // arms: upper block, a round hinge hidden in the elbow, forearm block, a plain mitt hand
  const arm = (s) => {
    const sh0 = grp({ p: [s * (TW * 0.475 + AW * 0.5 + 0.003), torsoLen * 0.87, 0], to: body });
    blk(AW, ua + AW * 0.42, AW, top, { p: [0, (AW * 0.42 - ua) / 2, 0], rad: AW * 0.2, to: sh0 });
    const el = grp({ p: [0, -ua, 0], to: sh0 }); cyl(AW * 0.47, AW * 0.47, AW * 0.9, top, { r: [0, 0, Math.PI / 2], to: el }, 14);
    blk(AW * 0.95, fa - limb * 0.25, AW * 0.95, top, { p: [0, -(fa - limb * 0.25) / 2, 0], rad: AW * 0.18, to: el });
    if (d.cuff) blk(AW * 1.06, limb * 0.7, AW * 1.06, topD, { p: [0, -fa + limb * 0.62, 0], rad: AW * 0.12, to: el });
    const hand = blk(AW * 0.98, limb * 1.5, AW * 0.98, skin, { p: [0, -fa - limb * 0.5, 0], rad: AW * 0.26, to: el });
    return { sh: sh0, el, hand, s };
  };
  const aL = arm(1), aR = arm(-1);
  // legs: thigh block, a round hinge hidden in the knee, shin block, a block shoe
  const leg = (s) => {
    const hp = grp({ p: [s * hipW, legLen, 0], to: root });
    blk(LW, th + 0.02, LD, bottom, { p: [0, -th / 2 + 0.01, 0], rad: LW * 0.18, to: hp });
    const kn = grp({ p: [0, -th, 0], to: hp }); blk(LW * 0.96, sh - footH, LD * 0.96, bottom, { p: [0, -(sh - footH) / 2, 0], rad: LW * 0.16, to: kn });
    cyl(LD * 0.47, LD * 0.47, LW * 0.92, bottom, { r: [0, 0, Math.PI / 2], to: kn }, 14);
    const foot = blk(LW * 1.04, footH, LD * 1.42, shoeM, { p: [0, -sh + footH / 2, LD * 0.2], rad: footH * 0.34, to: kn });
    return { hp, kn, foot, s };
  };
  const lL = leg(1), lR = leg(-1);
  // head: a wide box on a short neck. It turns about the same point as the kit's round head, so cameras that follow a head still fit.
  const head = grp({ p: [0, torsoLen + neck + hr * 0.92, 0], to: body });
  blk(hr * 0.86, neck + hr * 0.5, hr * 0.8, soft(dark(d.skin, 0.9)), { p: [0, -hr * 0.92 - neck * 0.5 + hr * 0.12, 0], rad: hr * 0.12, to: head });
  const fu = hr * 1.14, HW = fu * 2.6, HH = fu * 2.3, HD = fu * 2.15, HY = HH / 2 - hr * 0.93, hx = 1.3, hy = 1.15, hz = 1.075;      // fu: the face unit. A big head: the face has to read on a phone
  blk(HW, HH, HD, skin, { p: [0, HY, 0], rad: fu * 0.24, to: head });
  blk(fu * 0.26, fu * 0.2, fu * 0.14, soft(dark(d.skin, 0.93)), { p: [0, HY - fu * 0.13, HD / 2 + fu * 0.03], rad: fu * 0.05, to: head, cast: false });        // the nose
  const col = { skin: css(d.skin), lid: css(dark(d.skin, 0.94)), line: css(dark(d.hair, 0.32)), iris: css(d.eye ?? 0x4A2C1A), brow: css(d.brow ?? dark(d.hair, 0.8)), mouth: css(d.mouth ?? 0x7A3A34), mouthD: css(dark(d.mouth ?? 0x7A3A34, 0.7)),
    beard: d.beard ? css(d.beard) : null, lip: css(new THREE.Color(d.skin).lerp(new THREE.Color(0xC87A6A), 0.25).getHex()) };
  const faceTex = canvasTex(FACE.W * FACE.PX, FACE.H * FACE.PX, (g) => { g.fillStyle = col.skin; g.fillRect(0, 0, FACE.W * FACE.PX, FACE.H * FACE.PX); });
  mesh(new THREE.PlaneGeometry(fu * FACE.W, fu * FACE.H), new THREE.MeshStandardMaterial({ map: faceTex, roughness: 0.92, metalness: 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), { p: [0, HY, HD / 2 + fu * 0.004], to: head, cast: false });
  const eyes = [-1, 1].map((s) => ({ g: grp({ p: [s * fu * FACE.EX, HY + fu * FACE.EY, HD / 2], to: head }), s }));
  const brows = [-1, 1].map((s) => grp({ p: [s * fu * FACE.EX, HY + fu * (FACE.EY + 0.44), HD / 2], to: head }));
  // hair as blocks (units: face units from the middle of the head box)
  const hairG = grp({ p: [0, HY, 0], to: head }), hb = (w, hh, dd, x, y, z, o = {}) => blk(fu * w, fu * hh, fu * dd, o.m ?? hairM, { p: [fu * x, fu * y, fu * z], r: o.r, rad: fu * (o.rad ?? 0.09), to: hairG, cast: o.cast });
  const st = d.style, capTop = () => hb(2.78, 0.5, 2.38, 0, hy + 0.07, -0.03, { rad: 0.14 }), back = (len) => hb(2.78, len, 0.32, 0, hy + 0.3 - len / 2, -(hz + 0.05)), sides = (len, dep, zc, w = 0.2) => { for (const s of [-1, 1]) hb(w, len, dep, s * (hx + w / 2 - 0.07), hy + 0.28 - len / 2, zc); };
  if (st === 'short') { capTop(); back(1.25); sides(0.95, 1.5, -0.32); hb(1.5, 0.3, 1.0, 0.36, hy + 0.4, 0.3, { r: [0, 0, -0.07] }); hb(0.95, 0.22, 0.8, -0.62, hy + 0.38, -0.2, { r: [0, 0.2, 0.06] }); hb(1.55, 0.26, 0.16, 0.42, hy - 0.11, hz + 0.05, { r: [0, 0, -0.05] }); }
  if (st === 'bob') { capTop(); back(2.05); sides(2.0, 2.36, 0.0, 0.36); hb(1.6, 0.34, 0.17, -0.5, hy - 0.07, hz + 0.05, { r: [0, 0, 0.05] }); hb(0.95, 0.24, 0.17, 0.78, hy - 0.04, hz + 0.05, { r: [0, 0, -0.08] }); }
  if (st === 'pigtails') { capTop(); back(1.3); sides(0.8, 1.4, -0.38); hb(2.1, 0.24, 0.16, 0, hy - 0.12, hz + 0.05);      // two small buns on the top corners, each on a tie
    for (const s of [-1, 1]) { hb(0.5, 0.16, 0.5, s * 1.08, hy + 0.36, -0.25, { m: soft(d.tie ?? 0xE8DCC4), r: [0, 0, -s * 0.5] }); hb(0.72, 0.72, 0.72, s * 1.3, hy + 0.68, -0.25, { r: [0, 0, -s * 0.5], rad: 0.16 }); } }
  if (st === 'lowbun') { capTop(); back(1.75); sides(1.45, 2.3, -0.02, 0.28); hb(1.1, 0.9, 0.7, 0, -0.42, -(hz + 0.44), { rad: 0.18 });      // a parting in the middle, the hair drawn back to a low bun
    for (const s of [-1, 1]) hb(1.12, 0.3, 0.17, s * 0.6, hy - 0.06, hz + 0.05, { r: [0, 0, -s * 0.16] }); }
  if (st === 'bun') { capTop(); back(1.3); sides(0.9, 1.5, -0.32); hb(1.05, 0.72, 1.05, 0, hy + 0.6, -0.42, { rad: 0.18 }); hb(1.9, 0.2, 0.16, 0, hy - 0.14, hz + 0.05); }
  if (st === 'braid') { capTop(); back(1.5); sides(1.2, 1.6, -0.3); hb(1.9, 0.28, 0.17, -0.1, hy - 0.1, hz + 0.05, { r: [0, 0, 0.05] });      // one braid down the back: small blocks, a tie at its end
    for (let i = 0; i < 5; i++) hb(0.46 - i * 0.03, 0.36, 0.36, 0.08 * (i % 2 ? 1 : -1), -0.5 - i * 0.33, -(hz + 0.24), { r: [0, 0, i % 2 ? 0.25 : -0.25] }); hb(0.3, 0.14, 0.3, 0, -2.2, -(hz + 0.24), { m: soft(d.tie ?? 0xC9B79A) }); }
  if (d.beard) { const bm = soft(d.beard, { roughness: 1 }); hb(2.68, 0.52, 1.78, 0, -1.13, 0.245, { m: bm, rad: 0.12 }); for (const s of [-1, 1]) hb(0.36, 1.5, 0.34, s * 1.2, -0.45, 0.96, { m: bm, rad: 0.1 }); for (const s of [-1, 1]) hb(0.18, 1.3, 1.5, s * 1.29, -0.5, 0.1, { m: bm }); }
  const F = { root, body, head, aL, aR, lL, lR, eyes, brows, h, hr, def: d, legLen, torsoLen, block: true, headSize: { w: HW, h: HH, d: HD, y: HY } };
  // pose: the kit's values, one for one (see ../kit/cast.js). Limbs turn as in the kit; the face is repainted when a face value changes.
  let faceKey = '';
  F.pose = (p = {}) => {
    const A = (a, v = {}) => { a.sh.rotation.set(-(v.f ?? 0.05), v.t ?? 0, a.s * (v.o ?? 0.1)); a.el.rotation.set(-(v.e ?? 0.12), 0, a.s * (v.eo ?? 0)); };
    A(aL, p.armL); A(aR, p.armR);
    const Lg = (l, v = {}) => { l.hp.rotation.set(-(v.f ?? 0), 0, l.s * (v.o ?? 0)); l.kn.rotation.set(v.k ?? 0, 0, 0); };
    Lg(lL, p.legL); Lg(lR, p.legR);
    body.rotation.set(p.lean ?? 0, p.twist ?? 0, p.tilt ?? 0); body.position.y = legLen + (p.drop ?? 0); lL.hp.position.y = lR.hp.position.y = legLen + (p.drop ?? 0);
    const hd = p.head ?? [0, 0, 0]; head.rotation.set(-hd[1], hd[0], hd[2] ?? 0);
    aL.sh.position.y = aR.sh.position.y = torsoLen * 0.87 + (p.shrug ?? 0) * h * 0.022;
    const wd = clamp(p.wide ?? 0), jy = (p.joy ?? 0) > 0.5, stt = { look: p.look ?? [0, 0], wd, jy, lid: jy ? 1 : clamp((p.lid ?? 0.12) - 0.5 * wd, -0.6, 1), sq: p.squint ?? 0, bl: p.brow ?? 0, bi: p.browIn ?? 0, sm: clamp(p.smile ?? 0, -1, 1), op: clamp(p.open ?? 0),
      gp: clamp(p.gape ?? 0), rd: clamp(p.round ?? 0), tr: clamp(p.tear ?? 0), ts: p.tearSide ?? 1, tg: p.tongue ?? 0, tgs: p.tongueSide ?? 1 };
    const key = JSON.stringify(stt); if (key !== faceKey) { faceKey = key; paintFace(faceTex.userData.g, d, col, stt); faceTex.needsUpdate = true; }
    return F;
  };
  F.legs = (v) => { lL.hp.visible = lR.hp.visible = v; return F; };
  F.at = (x, y, z, ry = 0) => { root.position.set(x, y, z); root.rotation.set(0, ry, 0); return F; };
  // reach(which, worldPoint, swivel): as in the kit. After pose(), bends that arm so its hand lies on the point (as far as the arm is long).
  F.reach = (which, target, swivel = 0) => { const a = which === 'R' ? aR : aL; root.updateMatrixWorld(true); const tl = body.worldToLocal(target.clone()).sub(a.sh.position), L1 = ua, L2 = fa + limb * 0.5;
    const dd = Math.min(tl.length(), (L1 + L2) * 0.999), e = Math.PI - Math.acos(clamp((L1 * L1 + L2 * L2 - dd * dd) / (2 * L1 * L2), -1, 1)); a.el.rotation.set(-e, 0, 0);
    const h0 = new THREE.Vector3(0, -L1 - L2 * Math.cos(e), L2 * Math.sin(e)).normalize(), q = new THREE.Quaternion().setFromUnitVectors(h0, tl.clone().normalize());
    if (swivel) q.premultiply(new THREE.Quaternion().setFromAxisAngle(tl.clone().normalize(), a.s * swivel)); a.sh.quaternion.copy(q); root.updateMatrixWorld(true); return F; };
  F.headPos = () => head.localToWorld(new THREE.Vector3(0, HY, 0));          // the middle of the head box (a little above the point it turns about), so a camera that follows a head centres the face
  F.mouthPos = () => head.localToWorld(new THREE.Vector3(0, HY + fu * FACE.MY, HD / 2 + fu * 0.04));
  F.handPos = (which = 'R') => (which === 'R' ? aR : aL).hand.getWorldPosition(new THREE.Vector3());
  F.pose(); return F;
}

// ------------------------------------------------------------------ Mabel as blocks: an old dog with a grey muzzle and grey brows (origin at the feet, facing +z)
// The kit's pose values, one for one: head, neck, tail, wag, walk, crouch, lid, ear, sit, brow, jaw, lie, earUp, wide, tongue, roll. Options: coat, grey, s, headK.
const DOGF = { W: 0.176, H: 0.08, PX: 2000 };
export function blockDog(o = {}) {
  const cc = o.coat ?? 0x7A5238, coat = soft(cc), coatD = soft(dark(cc, 0.62)), greyHex = o.grey ?? 0xA9A198, grey = soft(greyHex), root = grp(), BY = 0.31;
  const body = grp({ p: [0, BY, 0], to: root });
  blk(0.25, 0.25, 0.64, coat, { rad: 0.05, taper: 0.06, to: body });
  const neck = grp({ p: [0, 0.075, 0.25], to: body }); blk(0.145, 0.2, 0.145, coat, { p: [0, 0.05, 0.035], r: [0.65, 0, 0], rad: 0.03, to: neck });
  const head = grp({ p: [0, 0.12, 0.1], to: neck }); blk(0.24, 0.2, 0.2, coat, { p: [0, 0.005, 0], rad: 0.032, to: head });
  blk(0.125, 0.07, 0.125, grey, { p: [0, -0.03, 0.15], rad: 0.022, to: head }); blk(0.052, 0.036, 0.03, soft(0x1E1A1A, { roughness: 0.5 }), { p: [0, -0.008, 0.214], rad: 0.01, to: head, cast: false });
  const jaw = grp({ p: [0, -0.068, 0.09], to: head }); blk(0.1, 0.026, 0.11, grey, { p: [0, -0.008, 0.055], rad: 0.01, to: jaw, cast: false });
  const ears = [-1, 1].map((s) => { const e = grp({ p: [s * 0.125, 0.085, -0.02], to: head }); blk(0.036, 0.16, 0.11, coatD, { p: [s * 0.012, -0.07, 0], rad: 0.014, to: e }); return e; });
  const col = { coat: css(cc), lid: css(dark(cc, 0.86)), grey: css(greyHex) };
  const faceTex = canvasTex(DOGF.W * DOGF.PX, DOGF.H * DOGF.PX, (g) => { g.fillStyle = col.coat; g.fillRect(0, 0, DOGF.W * DOGF.PX, DOGF.H * DOGF.PX); });
  mesh(new THREE.PlaneGeometry(DOGF.W, DOGF.H), new THREE.MeshStandardMaterial({ map: faceTex, roughness: 0.92, metalness: 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), { p: [0, 0.04, 0.1006], to: head, cast: false });
  const eyes = [-1, 1].map((s) => ({ g: grp({ p: [s * 0.052, 0.036, 0.1], to: head }), s })), brows = [-1, 1].map((s) => grp({ p: [s * 0.052, 0.066, 0.1], to: head }));
  const tongue = grp({ p: [0, -0.066, 0.13], to: head }); blk(0.036, 0.008, 0.07, soft(0xD97A7A, { roughness: 0.6 }), { p: [0, 0, 0.026], rad: 0.003, to: tongue, cast: false }); tongue.visible = false;
  const collarMount = grp({ p: [0, 0.035, 0.024], r: [0.65, 0, 0], to: neck });          // a ring here circles her neck (see the kit's collar().ring)
  if (o.headK) head.scale.setScalar(o.headK);
  const LY = 0.25, legs = [[0.082, 0.2], [-0.082, 0.2], [0.082, -0.21], [-0.082, -0.21]].map(([x, z]) => { const hp = grp({ p: [x, LY, z], to: root }); blk(0.085, 0.21, 0.095, coat, { p: [0, -0.095, 0], rad: 0.02, to: hp }); blk(0.095, 0.05, 0.125, grey, { p: [0, -0.22, 0.016], rad: 0.016, to: hp }); return hp; });
  const tailP = grp({ p: [0, 0.07, -0.32], to: body }); blk(0.05, 0.05, 0.2, coat, { p: [0, 0, -0.1], rad: 0.014, to: tailP }); blk(0.056, 0.056, 0.05, grey, { p: [0, 0, -0.215], rad: 0.014, to: tailP, cast: false });
  const D = { root, body, head, neck, ears, legs, tailP, eyes, brows, jaw, collarMount, block: true };
  let faceKey = '';
  const paint = (lid, wd, br) => { const g = faceTex.userData.g, S = DOGF.PX, CW = DOGF.W * S, CH = DOGF.H * S, X = (x) => CW / 2 + x * S, Y = (y) => CH / 2 - y * S;
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = col.coat; g.fillRect(0, 0, CW, CH); g.lineCap = 'round';
    for (const s of [-1, 1]) { const cx = s * 0.052, cy = -0.004, e = 0.019 * (1 + 0.3 * wd), dk = 0.015 * (1 - 0.2 * wd);
      g.save(); g.beginPath(); g.roundRect(X(cx - e), Y(cy + e), e * 2 * S, e * 2 * S, e * 0.6 * S); g.clip(); g.fillStyle = wd > 0.05 ? '#EFE8DC' : '#1A1210'; g.fillRect(0, 0, CW, CH);
      g.fillStyle = '#1A1210'; g.beginPath(); g.arc(X(cx), Y(cy), dk * S, 0, 7); g.fill(); g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(X(cx + 0.006), Y(cy + 0.007), 0.0042 * S, 0, 7); g.fill();
      const cover = clamp(lid); g.fillStyle = col.lid; g.fillRect(X(cx - e * 2), Y(cy + e * 2), e * 4 * S, (e + e * (2 * cover - 1) + e) * S); g.restore();
      g.strokeStyle = col.grey; g.lineWidth = 0.011 * S; const by = cy + 0.019 * (1 + 0.3 * wd) + 0.012 + br * 0.006; g.beginPath(); g.moveTo(X(cx - 0.016), Y(by - s * 0.003)); g.lineTo(X(cx + 0.016), Y(by + s * 0.003)); g.stroke(); }
    faceTex.needsUpdate = true; };
  D.pose = (p = {}) => {
    const hd = p.head ?? [0, 0]; neck.rotation.set(p.neck ?? 0, hd[0] * 0.5, 0); head.rotation.set(-hd[1], hd[0] * 0.5, p.roll ?? 0);
    tailP.rotation.set(lerp(0.15, -1.25, clamp(-(p.tail ?? 0))) + Math.max(0, p.tail ?? 0) * 0.9, p.wag ?? 0, 0);
    const ph = p.walk, cr = p.crouch ?? 0, sit = p.sit ?? 0; legs.forEach((l, i) => { const a = ph === undefined ? 0 : Math.sin(ph + (i === 0 || i === 3 ? 0 : Math.PI)) * 0.42; l.rotation.set(a, 0, 0); l.position.y = LY - cr * (i < 2 ? 0.05 : 0.015); });
    body.rotation.set(cr * 0.14 - sit * 0.62, 0, 0); body.position.y = BY - cr * 0.04 - sit * 0.1 + (ph === undefined ? 0 : Math.abs(Math.sin(ph)) * 0.008);
    if (sit) { legs[2].rotation.set(-1.25 * sit, 0, 0.25 * sit); legs[3].rotation.set(-1.25 * sit, 0, -0.25 * sit); legs[2].position.y = legs[3].position.y = LY - 0.13 * sit; legs[0].rotation.x = 0.1 * sit; legs[1].rotation.x = 0.1 * sit; }
    const lie = p.lie ?? 0, wd = clamp(p.wide ?? 0), eu = p.earUp ?? 0;
    if (lie) { body.position.y = lerp(body.position.y, 0.15, lie); body.rotation.x = lerp(body.rotation.x, 0, lie);
      legs.forEach((l, i) => { const front = i < 2, s = i % 2 ? -1 : 1; l.position.y = lerp(l.position.y, 0.075, lie); l.rotation.set(lerp(l.rotation.x, front ? -1.42 : -1.3, lie), 0, lerp(l.rotation.z, front ? 0 : s * 0.5, lie)); }); }
    const lid = clamp((p.lid ?? 0.25) - 0.4 * wd, -0.4, 1), key = `${lid.toFixed(3)},${wd.toFixed(3)},${p.brow ?? 0}`; if (key !== faceKey) { faceKey = key; paint(lid, wd, p.brow ?? 0); }
    ears.forEach((e, i) => e.rotation.set(-(p.ear ?? 0) * 0.5 + eu * 0.25, 0, (i ? -1 : 1) * (p.ear ?? 0) * 0.25 + (i ? 1 : -1) * eu * 0.85));
    tongue.visible = (p.tongue ?? 0) > 0.05; tongue.rotation.x = 0.5 + 0.5 * (p.tongue ?? 0); tongue.scale.z = 0.4 + 0.8 * (p.tongue ?? 0);
    jaw.rotation.x = (p.jaw ?? 0) * 0.45; return D;
  };
  D.at = (x, y, z, ry = 0) => { root.position.set(x, y, z); root.rotation.set(0, ry, 0); return D; };
  if (o.s) root.scale.setScalar(o.s);
  D.pose(); return D;
}

// the drop-in names: a film that imports person and dog from this file gets the block cast
export { blockPerson as person, blockDog as dog };
