// THE HOUSE THAT KEEPS THINGS: series kit, part 2 of 3. The cast: our own soft, clay-like figures with rounded heads and calm faces.
// Small changes of brow, lid and mouth carry the feeling. No bouncing, no oversized eyes, nothing preschool, no block figures.
// person(def) builds a figure (origin at the feet, facing +z). f.pose({...}) sets limbs and face. dog() is Mabel. shoe() is the hero of story 1.
import { THREE, soft, basic, mesh, sph, cap, cyl, rbox, lathe, grp, glow, clamp, lerp, P } from './core.js';

const dark = (hex, k) => new THREE.Color(hex).multiplyScalar(k).getHex();

// ------------------------------------------------------------------ person
export function person(d) {
  const h = d.h, hr = d.hr ?? 0.14, legLen = h * (d.legK ?? 0.44), torsoLen = h * (d.torsoK ?? 0.33), neck = h * 0.02;
  const sw = d.sw ?? h * 0.125, hipW = sw * 0.5, ua = h * 0.165, fa = h * 0.155, th = legLen * 0.52, sh = legLen * 0.48, limb = d.limb ?? h * 0.04;
  const skin = soft(d.skin), top = soft(d.top), bottom = soft(d.bottom), shoeM = soft(d.feet ?? 0x3A2C22), hairM = soft(d.hair, { roughness: 1 });
  const root = grp(); const body = grp({ p: [0, legLen, 0], to: root });
  // torso: a soft bell, flattened front to back
  const rH = sw * (d.hipR ?? 0.98), rW = sw * (d.waistR ?? 0.92), rC = sw * (d.chestR ?? 1.02), rN = hr * 0.42;
  const prof = d.skirt
    ? [[0.001, -d.skirt], [rH * 1.28, -d.skirt], [rH * 1.2, -d.skirt * 0.5], [rH * 1.02, 0.02], [rW, torsoLen * 0.42], [rC, torsoLen * 0.78], [rC * 0.82, torsoLen * 0.93], [rN * 1.5, torsoLen * 0.99], [rN, torsoLen + neck * 0.5]]
    : [[0.001, -0.02], [rH * 0.86, -0.02], [rH, 0.04], [rW, torsoLen * 0.42], [rC, torsoLen * 0.78], [rC * 0.82, torsoLen * 0.93], [rN * 1.5, torsoLen * 0.99], [rN, torsoLen + neck * 0.5]];
  const dz = d.depth ?? 0.72;
  if (d.skirt) { lathe(prof.slice(3), top, { to: body, s: [1, 1, dz] }); lathe(prof.slice(0, 4), soft(d.skirtColor ?? d.bottom), { to: body, s: [1.004, 1, dz * 1.004] }); }
  else lathe(prof, top, { to: body, s: [1, 1, dz] });
  if (d.hem) mesh(new THREE.TorusGeometry(rH * 0.97, limb * 0.42, 8, 24), soft(dark(d.top, 0.8)), { p: [0, 0.03, 0], r: [Math.PI / 2, 0, 0], s: [1, d.depth ?? 0.72, 1], to: body });
  if (d.collar) mesh(new THREE.TorusGeometry(rN * 1.25, limb * 0.5, 8, 20), soft(d.collar === true ? dark(d.top, 0.8) : d.collar), { p: [0, torsoLen * 0.985, 0], r: [Math.PI / 2, 0, 0], to: body });
  if (d.open) {        // an open cardigan: the lighter blouse shows down the front, with three buttons on the edge
    mesh(new THREE.LatheGeometry(prof.slice(d.skirt ? 3 : 2).map(([x, y]) => new THREE.Vector2(x * 1.012, y)), 8, -0.34, 0.68), soft(d.open), { to: body, s: [1, 1, dz * 1.012] });
    for (let i = 0; i < 3; i++) sph(limb * 0.2, 0xD9CDB4, { p: [rC * 0.36, torsoLen * (0.2 + i * 0.2), dz * lerp(rW, rC, i / 2) * 0.93], to: body, cast: false });
  }
  if (d.buttons) for (let i = 0; i < 3; i++) sph(limb * 0.2, d.buttons, { p: [0, torsoLen * (0.34 + i * 0.19), (d.depth ?? 0.72) * lerp(rW, rC, i / 2) * 0.99], to: body, cast: false });
  if (d.hood) { sph(hr * 0.78, top, { p: [0, torsoLen * 0.93, -rC * 0.52], s: [1.15, 0.72, 0.8], to: body }); rbox(rW * 1.1, torsoLen * 0.2, 0.03, soft(dark(d.top, 0.86)), { p: [0, torsoLen * 0.22, (d.depth ?? 0.72) * rW * 0.93], to: body, rad: 0.012 }); }
  if (d.phones) {      // headphones resting round the neck
    const ph = soft(d.phones, { roughness: 0.6 }), arc = Math.PI * 1.15, Rn = rN * 1.9;
    mesh(new THREE.TorusGeometry(Rn, limb * 0.3, 8, 20, arc), ph, { p: [0, torsoLen * 0.985, 0], r: [Math.PI / 2 - 0.22, 0, -Math.PI / 2 - arc / 2], to: body });
    for (const s of [-1, 1]) { cyl(hr * 0.3, hr * 0.3, hr * 0.2, ph, { p: [s * Rn * 0.9, torsoLen * 0.93, Rn * 0.55], r: [0.5, 0, s * 1.0], to: body }); cyl(hr * 0.22, hr * 0.22, hr * 0.23, soft(0x14161C), { p: [s * Rn * 0.9, torsoLen * 0.93, Rn * 0.55], r: [0.5, 0, s * 1.0], to: body }); }
  }
  // arms
  const arm = (s) => {
    const sh0 = grp({ p: [s * (rC * 0.86), torsoLen * 0.87, 0], to: body });
    cap(limb, ua - limb, top, { p: [0, -ua / 2, 0], to: sh0 }); sph(limb * 1.06, top, { to: sh0 });
    const el = grp({ p: [0, -ua, 0], to: sh0 }); cap(limb * 0.94, fa - limb, top, { p: [0, -fa / 2, 0], to: el });
    if (d.cuff) cyl(limb * 1.06, limb * 1.06, limb * 0.8, soft(dark(d.top, 0.8)), { p: [0, -fa + limb * 0.5, 0], to: el });
    const hand = sph(limb * 1.12, skin, { p: [0, -fa - limb * 0.5, 0], s: [1, 1.12, 0.9], to: el });
    return { sh: sh0, el, hand, s };
  };
  const aL = arm(1), aR = arm(-1);
  // legs
  const leg = (s) => {
    const hp = grp({ p: [s * hipW, legLen, 0], to: root });
    cap(limb * 1.28, th - limb, bottom, { p: [0, -th / 2, 0], to: hp });
    const kn = grp({ p: [0, -th, 0], to: hp }); cap(limb * 1.16, sh - limb * 1.4, bottom, { p: [0, -sh / 2 + limb * 0.3, 0], to: kn });
    const foot = sph(limb * 1.5, shoeM, { p: [0, -sh + limb * 0.95, limb * 0.9], s: [1, 0.72, 1.75], to: kn });
    return { hp, kn, foot, s };
  };
  const lL = leg(1), lR = leg(-1);
  if (d.skirt) { const tm = soft(d.tights ?? 0x4A4658); for (const l of [lL, lR]) { l.hp.children[0].material = tm; l.kn.children[0].material = tm; } }
  // head
  const head = grp({ p: [0, torsoLen + neck + hr * 0.92, 0], to: body });
  cyl(rN * 0.9, rN, neck + hr * 0.5, skin, { p: [0, -hr * 0.95, 0], to: head });
  sph(hr, skin, { s: [1, 1.06, 0.98], to: head }, 28);
  for (const s of [-1, 1]) sph(hr * 0.17, skin, { p: [s * hr * 0.97, -hr * 0.05, -hr * 0.02], s: [0.5, 1, 0.8], to: head, cast: false });
  sph(hr * 0.085, soft(dark(d.skin, 0.93)), { p: [0, -hr * 0.12, hr * 0.97], s: [1, 0.9, 0.8], to: head, cast: false });
  // eyes: almond whites, dark irises that can look, upper lids that lower. Human-sized, never doll-sized.
  const eyeW = soft(0xEFE9E0, { roughness: 0.5 }), iris = soft(d.eye ?? 0x2A1B12, { roughness: 0.35 }), ex = hr * 0.37, ey = hr * 0.06, ez = hr * 0.885, er = hr * (d.eyeR ?? 0.135);
  const eyes = [-1, 1].map((s) => {
    const g = grp({ p: [s * ex, ey, ez], r: [0, s * 0.16, 0], to: head });
    sph(er, eyeW, { s: [1.12, 0.86, 0.5], to: g, cast: false });
    const ir = sph(er * 0.56, iris, { p: [0, 0, er * 0.3], s: [1, 1, 0.5], to: g, cast: false });
    const hl = sph(er * 0.15, basic(0xFFFFFF), { p: [er * 0.2, er * 0.22, er * 0.56], to: g, cast: false });
    const lidP = grp({ to: g }); mesh(new THREE.SphereGeometry(er * 1.2, 16, 8, 0, Math.PI * 2, 0, Math.PI * 0.5), skin, { s: [1.14, 0.94, 0.62], to: lidP, cast: false });
    const lowP = grp({ to: g }); mesh(new THREE.SphereGeometry(er * 1.2, 16, 8, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5), skin, { s: [1.14, 0.94, 0.62], to: lowP, cast: false });
    return { g, ir, hl, lidP, lowP, s };
  });
  const browM = soft(d.brow ?? dark(d.hair, 0.8), { roughness: 1 });
  const brows = [-1, 1].map((s) => { const b = grp({ p: [s * ex, ey + hr * 0.27, ez * 1.04], to: head }); cap(hr * 0.032, hr * 0.2, browM, { r: [0, 0, Math.PI / 2], to: b, cast: false }); b.rotation.y = s * 0.32; return b; });
  // mouth: a small arc that flattens, lifts or drops, and a small opening
  const mouthM = soft(d.mouth ?? 0x7A3A34, { roughness: 0.8 });
  const mouthP = grp({ p: [0, -hr * 0.45, hr * 0.885], r: [-0.14, 0, 0], to: head });
  const mHalf = [-1, 1].map((s) => { const g = grp({ to: mouthP }); cap(hr * 0.026, hr * 0.13, mouthM, { p: [s * hr * 0.075, 0, 0], r: [0, 0, Math.PI / 2], to: g, cast: false }); return g; });
  const mOpen = sph(hr * 0.075, soft(0x3A1616), { p: [0, -hr * 0.01, hr * 0.0], s: [1.2, 0.01, 0.4], to: mouthP, cast: false });
  // hair
  const hairG = grp({ to: head }); const shell = (th0, th1, o = {}) => mesh(new THREE.SphereGeometry(hr * (o.k ?? 1.07), 28, 16, 0, Math.PI * 2, th0, th1), hairM, Object.assign({ s: [1, 1.06, 1.0], to: hairG }, o));
  const st = d.style;
  if (st === 'bob') { shell(0, Math.PI * 0.5, { r: [-0.42, 0, 0] }); for (const s of [-1, 1]) sph(hr * 0.46, hairM, { p: [s * hr * 0.82, -hr * 0.38, -hr * 0.12], s: [0.62, 1.5, 1.05], to: hairG }); sph(hr * 0.8, hairM, { p: [0, -hr * 0.3, -hr * 0.42], s: [1.12, 1.25, 0.8], to: hairG }); sph(hr * 0.5, hairM, { p: [hr * 0.12, hr * 0.76, hr * 0.6], s: [1.5, 0.4, 0.6], r: [0.5, 0, -0.14], to: hairG }); }
  if (st === 'short') { shell(0, Math.PI * 0.46, { r: [-0.36, 0, 0] }); sph(hr * 0.74, hairM, { p: [0, -hr * 0.12, -hr * 0.42], s: [1.15, 1.0, 0.8], to: hairG }); sph(hr * 0.42, hairM, { p: [hr * 0.18, hr * 0.8, hr * 0.5], s: [1.5, 0.5, 0.8], r: [0.4, 0, -0.2], to: hairG }); sph(hr * 0.36, hairM, { p: [-hr * 0.4, hr * 0.84, hr * 0.38], s: [1.2, 0.55, 0.9], r: [0.3, 0, 0.5], to: hairG }); sph(hr * 0.3, hairM, { p: [hr * 0.05, hr * 1.02, -hr * 0.05], s: [1.3, 0.5, 1.2], to: hairG }); for (const s of [-1, 1]) sph(hr * 0.3, hairM, { p: [s * hr * 0.9, hr * 0.3, -hr * 0.05], s: [0.45, 1.0, 1.1], to: hairG }); }
  if (st === 'pigtails') { shell(0, Math.PI * 0.5, { r: [-0.4, 0, 0] }); for (const s of [-1, 1]) { sph(hr * 0.34, hairM, { p: [s * hr * 1.08, hr * 0.3, -hr * 0.12], s: [0.9, 1.15, 0.9], to: hairG }); sph(hr * 0.1, soft(d.tie ?? 0xE8DCC4), { p: [s * hr * 0.92, hr * 0.36, -hr * 0.1], to: hairG }); } sph(hr * 0.5, hairM, { p: [0, hr * 0.7, hr * 0.64], s: [1.6, 0.4, 0.6], r: [0.5, 0, 0], to: hairG }); sph(hr * 0.7, hairM, { p: [0, -hr * 0.1, -hr * 0.42], s: [1.15, 1.0, 0.8], to: hairG }); }
  if (st === 'bun') { shell(0, Math.PI * 0.46, { r: [-0.5, 0, 0] }); sph(hr * 0.4, hairM, { p: [0, hr * 0.98, -hr * 0.42], to: hairG }); sph(hr * 0.76, hairM, { p: [0, -hr * 0.06, -hr * 0.4], s: [1.14, 1.0, 0.8], to: hairG });
    for (const s of [-1, 1]) { sph(hr * 0.42, hairM, { p: [s * hr * 0.8, hr * 0.22, hr * 0.1], s: [0.5, 1.0, 1.15], to: hairG }); sph(hr * 0.4, hairM, { p: [s * hr * 0.42, hr * 0.78, hr * 0.52], s: [1.1, 0.5, 0.7], r: [0.5, 0, -s * 0.5], to: hairG }); } }
  if (st === 'lowbun') { shell(0, Math.PI * 0.5, { r: [-0.42, 0, 0] }); sph(hr * 0.4, hairM, { p: [0, -hr * 0.5, -hr * 0.88], to: hairG }); sph(hr * 0.76, hairM, { p: [0, -hr * 0.14, -hr * 0.4], s: [1.14, 1.05, 0.8], to: hairG }); for (const s of [-1, 1]) sph(hr * 0.4, hairM, { p: [s * hr * 0.86, -hr * 0.1, -hr * 0.1], s: [0.5, 1.2, 1], to: hairG }); sph(hr * 0.5, hairM, { p: [-hr * 0.2, hr * 0.7, hr * 0.62], s: [1.5, 0.42, 0.6], r: [0.5, 0, 0.2], to: hairG }); }
  if (d.beard) { const bm = soft(d.beard, { roughness: 1 }); mesh(new THREE.SphereGeometry(hr * 1.045, 24, 12, 0, Math.PI * 2, Math.PI * 0.675, Math.PI * 0.325), bm, { s: [1, 1.13, 1.03], to: head });
    for (const s of [-1, 1]) sph(hr * 0.3, bm, { p: [s * hr * 0.86, -hr * 0.3, hr * 0.1], s: [0.42, 1.5, 0.9], to: head }); for (const s of [-1, 1]) cap(hr * 0.04, hr * 0.13, bm, { p: [s * hr * 0.1, -hr * 0.315, hr * 0.94], r: [0, s * 0.3, Math.PI / 2 - s * 0.22], to: head, cast: false }); }
  if (d.glasses) { const gm = soft(d.glasses, { roughness: 0.4, metalness: 0.5 }); for (const s of [-1, 1]) mesh(new THREE.TorusGeometry(hr * 0.21, hr * 0.016, 6, 20), gm, { p: [s * ex, ey, ez * 1.1], r: [0, s * 0.22, 0], to: head, cast: false }); cyl(hr * 0.014, hr * 0.014, hr * 0.34, gm, { p: [0, ey, ez * 1.13], r: [0, 0, Math.PI / 2], to: head, cast: false }); }
  if (d.cheek) for (const s of [-1, 1]) sph(hr * 0.2, soft(d.cheek, { transparent: true, opacity: 0.35 }), { p: [s * hr * 0.56, -hr * 0.26, hr * 0.74], s: [1, 0.7, 0.3], to: head, cast: false });
  const F = { root, body, head, aL, aR, lL, lR, eyes, brows, h, hr, def: d, legLen, torsoLen };
  // pose: every value optional. Arms: f forward raise, o outward, e elbow bend, t twist. Legs: f hip flex, k knee bend, o outward.
  // Face: look [x, y] (-1..1), lid 0 open .. 1 shut, brow lift (-1..1), browIn (inner ends up = worried > 0, down = stern < 0), smile (-1..1), open 0..1.
  F.pose = (p = {}) => {
    const A = (a, v = {}) => { a.sh.rotation.set(-(v.f ?? 0.05), v.t ?? 0, a.s * (v.o ?? 0.1)); a.el.rotation.set(-(v.e ?? 0.12), 0, a.s * (v.eo ?? 0)); };
    A(aL, p.armL); A(aR, p.armR);
    const Lg = (l, v = {}) => { l.hp.rotation.set(-(v.f ?? 0), 0, l.s * (v.o ?? 0)); l.kn.rotation.set(v.k ?? 0, 0, 0); };
    Lg(lL, p.legL); Lg(lR, p.legR);
    body.rotation.set(p.lean ?? 0, p.twist ?? 0, p.tilt ?? 0); body.position.y = legLen + (p.drop ?? 0); lL.hp.position.y = lR.hp.position.y = legLen + (p.drop ?? 0);
    const hd = p.head ?? [0, 0, 0]; head.rotation.set(-hd[1], hd[0], hd[2] ?? 0);
    const look = p.look ?? [0, 0], lid = p.lid ?? 0.12, bl = p.brow ?? 0, bi = p.browIn ?? 0, sm = p.smile ?? 0, op = p.open ?? 0;
    eyes.forEach((e) => { e.ir.position.x = er * 0.3 * look[0]; e.ir.position.y = er * 0.24 * look[1]; e.hl.position.x = er * 0.2 + er * 0.3 * look[0]; e.hl.position.y = er * 0.22 + er * 0.24 * look[1];
      e.lidP.rotation.x = lerp(-0.75, 0.82, clamp(lid, -0.5, 1)); e.lowP.rotation.x = lerp(0.62, 0.02, clamp(lid, -0.5, 1)) - (p.squint ?? 0) * 0.3; });
    brows.forEach((b, i) => { const s = i ? 1 : -1; b.position.y = ey + hr * (0.27 + 0.07 * bl); b.rotation.z = -s * bi * 0.34; });
    mHalf.forEach((g, i) => { const s = i ? 1 : -1; g.rotation.set(0, s * 0.3, s * clamp(sm, -1, 1) * 0.42); g.position.y = -clamp(sm, -1, 1) * hr * 0.022; });
    mOpen.scale.set(1.2 - 0.3 * op, Math.max(0.01, op * 0.9), 0.4); mOpen.visible = op > 0.03;
    return F;
  };
  F.legs = (v) => { lL.hp.visible = lR.hp.visible = v; return F; };
  F.at = (x, y, z, ry = 0) => { root.position.set(x, y, z); root.rotation.set(0, ry, 0); return F; };
  F.handPos = (which = 'R') => (which === 'R' ? aR : aL).hand.getWorldPosition(new THREE.Vector3());
  F.pose(); return F;
}

// ------------------------------------------------------------------ the family (story colours; one definition for every film)
export const CAST = {
  kid: { h: 1.36, hr: 0.138, skin: 0xD9A27C, hair: 0x4A2E1E, style: 'bob', top: 0x1F4A38, bottom: 0x3A4258, feet: 0x7D7468, hem: true, collar: true, cuff: true },                 // the narrator at eleven: dark green jumper
  brother: { h: 1.70, hr: 0.14, skin: 0xD39B76, hair: 0x2E2019, style: 'short', top: 0x7C808A, bottom: 0x2B3147, feet: 0xC9C5BC, hood: true, phones: 0x23262E, hem: true, cuff: true },   // fifteen: grey hoodie, headphones round his neck
  sister: { h: 1.08, hr: 0.128, skin: 0xDDA883, hair: 0x5A3822, style: 'pigtails', top: 0xA8322E, bottom: 0xA8322E, feet: 0xE9DFCF, collar: 0xEFE3CF, buttons: 0xEFE3CF, cuff: true, legK: 0.4, torsoK: 0.34 },   // six: red pyjamas
  mom: { h: 1.66, hr: 0.14, skin: 0xD7A07A, hair: 0x6A3A24, style: 'lowbun', top: 0xB9A88C, bottom: 0x39405A, feet: 0x8B6F5A, hem: true, collar: true, cuff: true },                 // oatmeal knit, dark trousers
  dad: { h: 1.82, hr: 0.143, skin: 0xCB926C, hair: 0x33241B, style: 'short', beard: 0x3B2A20, top: 0x34506E, bottom: 0x4A3B30, feet: 0x5B4A3F, hem: true, collar: true, cuff: true, sw: 0.25 },   // navy jumper, brown trousers, beard
  lady: { h: 1.54, hr: 0.136, skin: 0xE2B798, hair: 0xECE8E0, brow: 0xBDB6AC, style: 'bun', top: 0x58708A, bottom: 0x4B3A4E, feet: 0x54433A, open: 0xEFE6D6, skirt: 0.34, skirtColor: 0x4B3A4E, tights: 0x6B6170, glasses: 0xB89B62, cuff: true, legK: 0.43 },   // the old woman: white hair, dusty blue cardigan
  // the memory (sepia): the girl of six, and her parents
  girl: { h: 1.06, hr: 0.126, skin: 0xE0B090, hair: 0x6B4A30, style: 'pigtails', tie: 0xC9B79A, top: 0xB9A27C, bottom: 0xB9A27C, feet: 0xD8CDB8, skirt: 0.2, skirtColor: 0xB9A27C, tights: 0xD8CDB8, collar: 0xE9DEC8, legK: 0.4, torsoK: 0.34 },
  father: { h: 1.80, hr: 0.14, skin: 0xCFA07C, hair: 0x3A2A1E, style: 'short', top: 0x4A4238, bottom: 0x3A342C, feet: 0x2A221C, collar: 0x5A5146, sw: 0.245 },
  mother: { h: 1.64, hr: 0.138, skin: 0xDDB08E, hair: 0x4A3324, style: 'lowbun', top: 0x6B5A4A, bottom: 0x5A4A3C, feet: 0x2E251E, skirt: 0.36, skirtColor: 0x5A4A3C, tights: 0x4A4038, collar: 0x8A7A66 },
};

// ------------------------------------------------------------------ Mabel: an old dog with a grey muzzle (origin at the feet, facing +z)
export function dog(o = {}) {
  const cc = o.coat ?? 0x7A5238, coat = soft(cc), coatD = soft(dark(cc, 0.62)), grey = soft(o.grey ?? 0xA9A198), root = grp(), BY = 0.31;
  const body = grp({ p: [0, BY, 0], to: root });
  cap(0.13, 0.34, coat, { r: [Math.PI / 2, 0, 0], to: body }); sph(0.145, coat, { p: [0, 0.0, 0.19], s: [1, 1.08, 1], to: body }); sph(0.126, coat, { p: [0, -0.005, -0.21], to: body });
  sph(0.07, grey, { p: [0, -0.075, 0.275], s: [0.9, 0.8, 0.6], to: body, cast: false });
  const neck = grp({ p: [0, 0.075, 0.25], to: body }); cap(0.082, 0.07, coat, { p: [0, 0.05, 0.035], r: [0.65, 0, 0], to: neck });
  const head = grp({ p: [0, 0.12, 0.1], to: neck }); sph(0.105, coat, { s: [1, 0.92, 1.0], to: head }, 24);
  cap(0.046, 0.075, grey, { p: [0, -0.032, 0.115], r: [Math.PI / 2 + 0.1, 0, 0], s: [1.08, 1, 0.8], to: head }); sph(0.021, soft(0x1E1A1A, { roughness: 0.5 }), { p: [0, -0.014, 0.198], s: [1.2, 0.85, 0.9], to: head, cast: false });
  const jaw = cap(0.03, 0.05, grey, { p: [0, -0.064, 0.092], r: [Math.PI / 2 + 0.05, 0, 0], to: head, cast: false });
  const ears = [-1, 1].map((s) => { const e = grp({ p: [s * 0.086, 0.048, -0.015], to: head }); sph(0.06, coatD, { p: [s * 0.014, -0.072, 0], s: [0.4, 1.3, 0.85], to: e }); return e; });
  const eyes = [-1, 1].map((s) => { const g = grp({ p: [s * 0.047, 0.022, 0.087], to: head }); sph(0.0175, soft(0x1A1210, { roughness: 0.3 }), { s: [1, 1, 0.6], to: g, cast: false }); sph(0.0045, basic(0xFFFFFF), { p: [0.005, 0.006, 0.011], to: g, cast: false });
    const lid = grp({ to: g }); mesh(new THREE.SphereGeometry(0.022, 12, 6, 0, Math.PI * 2, 0, Math.PI * 0.5), coat, { s: [1.1, 1, 0.75], to: lid, cast: false }); return { g, lid }; });
  const brows = [-1, 1].map((s) => sph(0.013, grey, { p: [s * 0.047, 0.053, 0.084], s: [1.5, 0.5, 0.6], to: head, cast: false }));
  const LY = 0.25, legs = [[0.08, 0.19], [-0.08, 0.19], [0.08, -0.2], [-0.08, -0.2]].map(([x, z], i) => { const hp = grp({ p: [x, LY, z], to: root }); cap(0.047, 0.1, coat, { p: [0, -0.095, 0], to: hp }); sph(0.07, coat, { p: [0, 0.03, 0], s: [0.8, 1.15, i < 2 ? 1.0 : 1.25], to: hp }); sph(0.05, grey, { p: [0, -0.205, 0.018], s: [1, 0.62, 1.3], to: hp }); return hp; });
  const tailP = grp({ p: [0, 0.07, -0.32], to: body }); cap(0.028, 0.2, coat, { p: [0, 0.0, -0.11], r: [Math.PI / 2, 0, 0], to: tailP }); sph(0.03, grey, { p: [0, 0, -0.23], to: tailP, cast: false });
  const D = { root, body, head, neck, ears, legs, tailP, eyes, brows, jaw };
  // pose: head [yaw, pitch], neck (+ lowers the head), tail (-1 tucked down .. 0 level .. 1 up), wag (side angle), walk phase (radians),
  // crouch 0..1 (front down), lid 0..1, ear (0 hanging .. 1 pinned back), sit 0..1, brow, jaw
  D.pose = (p = {}) => {
    const hd = p.head ?? [0, 0]; neck.rotation.set(p.neck ?? 0, hd[0] * 0.5, 0); head.rotation.set(-hd[1], hd[0] * 0.5, p.roll ?? 0);
    tailP.rotation.set(lerp(0.15, -1.25, clamp(-(p.tail ?? 0))) + Math.max(0, p.tail ?? 0) * 0.9, p.wag ?? 0, 0);
    const ph = p.walk, cr = p.crouch ?? 0, sit = p.sit ?? 0; legs.forEach((l, i) => { const a = ph === undefined ? 0 : Math.sin(ph + (i === 0 || i === 3 ? 0 : Math.PI)) * 0.42; l.rotation.set(a, 0, 0); l.position.y = LY - cr * (i < 2 ? 0.05 : 0.015); });
    body.rotation.set(cr * 0.14 - sit * 0.62, 0, 0); body.position.y = BY - cr * 0.04 - sit * 0.1 + (ph === undefined ? 0 : Math.abs(Math.sin(ph)) * 0.008);
    if (sit) { legs[2].rotation.set(-1.25 * sit, 0, 0.25 * sit); legs[3].rotation.set(-1.25 * sit, 0, -0.25 * sit); legs[2].position.y = legs[3].position.y = LY - 0.13 * sit; legs[0].rotation.x = 0.1 * sit; legs[1].rotation.x = 0.1 * sit; }
    eyes.forEach((e) => (e.lid.rotation.x = lerp(-0.8, 0.75, clamp(p.lid ?? 0.25)))); ears.forEach((e, i) => e.rotation.set(-(p.ear ?? 0) * 0.5, 0, (i ? -1 : 1) * (p.ear ?? 0) * 0.25));
    brows.forEach((b) => (b.position.y = 0.053 + (p.brow ?? 0) * 0.01)); jaw.rotation.x = Math.PI / 2 + 0.05 + (p.jaw ?? 0) * 0.3; return D;
  };
  D.at = (x, y, z, ry = 0) => { root.position.set(x, y, z); root.rotation.set(0, ry, 0); return D; };
  D.pose(); return D;
}

// ------------------------------------------------------------------ the little shoe: a child's brown strap shoe, about 15 cm (origin under the sole, toe toward +z)
export function shoeGeo(L = 0.15, Wd = 0.058) {
  const nu = 40, nv = 24, pos = [], col = [], idx = [], leather = new THREE.Color(0x7A4526), inside = new THREE.Color(0x0E0806), toe = new THREE.Color(0x6A3A1E), RIM = 0.76;
  const sm = (x) => { const k = clamp(x); return k * k * (3 - 2 * k); };
  const hgt = (u) => (u < 0.1 ? lerp(0.04, 0.05, Math.sin((u / 0.1) * Math.PI / 2)) : u < 0.55 ? lerp(0.05, 0.035, (u - 0.1) / 0.45) : 0.035 * Math.cos(((u - 0.55) / 0.45) * Math.PI / 2) ** 0.6 + 0.003);
  const wid = (u) => Wd * 0.5 * (u < 0.15 ? lerp(0.68, 0.9, Math.sin((u / 0.15) * Math.PI / 2)) : u < 0.65 ? lerp(0.9, 1.0, (u - 0.15) / 0.5) : Math.max(0.05, Math.cos(((u - 0.65) / 0.35) * Math.PI / 2) ** 0.55));
  for (let i = 0; i <= nu; i++) { const u = i / nu, z = lerp(-L / 2, L / 2, u), h = hgt(u), w = wid(u), ob = sm((u - 0.035) / 0.06) * sm((0.6 - u) / 0.09);     // ob: 1 where the shoe is open on top
    for (let j = 0; j <= nv; j++) { const a = (j / nv) * Math.PI, cx = Math.cos(a), sy = Math.sin(a), xc = w * Math.sign(cx) * Math.pow(Math.abs(cx), 0.72), yc = h * Math.pow(sy, 0.62);
      let x = xc, y = yc, c = u > 0.72 ? toe : leather;
      if (sy > RIM) { const q = (sy - RIM) / (1 - RIM), yr = h * Math.pow(RIM, 0.62), yo = lerp(yr, 0.004, sm(q * 2.4)), xo = xc * (1 - 0.1 * sm(q * 3)); x = lerp(xc, xo, ob); y = lerp(yc, yo, ob); if (ob > 0.5 && q > 0.12) c = inside; }
      pos.push(x, y + 0.012, z); col.push(c.r, c.g, c.b); } }
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j, b = a + nv + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
export function shoe(o = {}) {
  const L = o.L ?? 0.15, root = grp(), tilt = grp({ to: root }), g = shoeGeo(L);
  // leather with a gold rim: a fresnel term added to the emitted light, so the edge of the shoe glows faintly whatever the room light does
  const rimU = { value: 1.0 }; const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0.02, side: THREE.DoubleSide });
  mat.onBeforeCompile = (sh) => { sh.uniforms.rimK = rimU; sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float rimK;')
    .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n float fr = pow(1.0 - saturate(abs(dot(normalize(normal), normalize(vViewPosition)))), 2.2); totalEmissiveRadiance += vec3(1.0, 0.72, 0.28) * fr * rimK * 0.9;'); };
  mesh(g, mat, { to: tilt });
  const soleM = soft(0x2A1A10, { roughness: 0.8 }); rbox(0.056, 0.013, L * 0.98, soleM, { p: [0, 0.0085, 0], to: tilt, rad: 0.006 }); rbox(0.05, 0.012, L * 0.3, soft(0x1E120B), { p: [0, 0.002, -L * 0.33], to: tilt, rad: 0.004 });
  // strap across the instep, with a small brass button
  const zs = lerp(-L / 2, L / 2, 0.37); mesh(new THREE.TorusGeometry(0.0212, 0.0042, 6, 16, Math.PI), soft(0x6A3A1E, { roughness: 0.55 }), { p: [0, 0.043, zs], s: [1, 0.55, 1.5], to: tilt });
  sph(0.0058, soft(0xC9A250, { roughness: 0.3, metalness: 0.7 }), { p: [0.0225, 0.045, zs], to: tilt, cast: false });
  const halo = glow(P.gold, 0.36, { p: [0, 0.04, 0], a: 0.2, to: tilt });
  const S = { root, tilt, halo };
  S.rim = (k) => { rimU.value = k; halo.material.opacity = 0.2 * k; return S; };
  // step(phase): 0..1 one step. The shoe walks as if a foot were in it: the heel leaves first, the toe lands last.
  S.step = (ph, o2 = {}) => { const k = clamp(ph); const lift = Math.sin(k * Math.PI) * (o2.lift ?? 0.045); const pitch = Math.sin(k * Math.PI * 2) * (o2.pitch ?? 0.42) * (k < 0.5 ? 1 : 0.55); tilt.position.y = lift; tilt.rotation.x = pitch; return S; };
  S.at = (x, y, z, ry = 0) => { root.position.set(x, y, z); root.rotation.set(0, ry, 0); return S; };
  root.scale.setScalar(o.s ?? 1); return S;
}
// walk a path: returns {x, z, ry, ph} at time t for a shoe that takes a step every `beat` seconds from t0 (stride metres per step)
export function shoeWalk(t, t0, from, to, beat = 0.46, stride = 0.13) {
  const dx = to[0] - from[0], dz = to[1] - from[1], dist = Math.hypot(dx, dz), n = Math.max(1, Math.round(dist / stride)), ry = Math.atan2(dx, dz);
  const q = clamp((t - t0) / beat, 0, n), i = Math.min(n - 1, Math.floor(q)), ph = q >= n ? 1 : q - i; const move = clamp(ph / 0.8); const s = (i + (move * move * (3 - 2 * move))) / n;
  return { x: from[0] + dx * s, z: from[1] + dz * s, ry, ph: q >= n ? 0 : clamp(ph / 0.8), land: t0 + (i + 0.8) * beat, n, done: q >= n };
}
