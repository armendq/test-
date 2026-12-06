// THE HOUSE THAT KEEPS THINGS: series kit, part 2 of 3. The cast: our own soft, clay-like figures with rounded heads.
// Since story 2 (owner verdict of 2026-12-04, CONCEPT.md F6) the faces ACT: eyes that widen in fright, a mouth that opens wide
// (gasp, laugh, yawn), a real smile with cheeks, brows that jump, a tear. At rest the face is calm and the eyes are human-sized:
// every new pose value defaults to 0, so story 1 renders as before. Still no block figures and no doll eyes at rest.
// person(def) builds a figure (origin at the feet, facing +z). f.pose({...}) sets limbs and face. dog() is Mabel (story 2 adds lie, perked
// ears, wide eyes, a tongue and a place for her collar). shoe() is the hero of story 1, collar() the hero of story 2.
import { THREE, soft, basic, mesh, box, sph, cap, cyl, rbox, lathe, grp, glow, clamp, lerp, P } from './core.js';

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
    const joy = mesh(new THREE.TorusGeometry(er * 0.86, er * 0.2, 6, 14, Math.PI), soft(dark(d.hair, 0.5), { roughness: 1 }), { p: [0, -er * 0.34, er * 1.0], s: [1.12, 0.85, 0.5], to: g, cast: false }); joy.visible = false;
    return { g, ir, hl, lidP, lowP, s, joy };
  });
  const browM = soft(d.brow ?? dark(d.hair, 0.8), { roughness: 1 });
  const brows = [-1, 1].map((s) => { const b = grp({ p: [s * ex, ey + hr * 0.27, ez * 1.04], to: head }); cap(hr * 0.032, hr * 0.2, browM, { r: [0, 0, Math.PI / 2], to: b, cast: false }); b.rotation.y = s * 0.32; return b; });
  // mouth: a small arc that flattens, lifts or drops, and a small opening
  const mouthM = soft(d.mouth ?? 0x7A3A34, { roughness: 0.8 });
  const mouthP = grp({ p: [0, -hr * 0.45, hr * 0.885], r: [-0.14, 0, 0], to: head });
  const mHalf = [-1, 1].map((s) => { const g = grp({ to: mouthP }); cap(hr * 0.026, hr * 0.13, mouthM, { p: [s * hr * 0.075, 0, 0], r: [0, 0, Math.PI / 2], to: g, cast: false }); return g; });
  const mOpen = sph(hr * 0.075, soft(0x3A1616), { p: [0, -hr * 0.01, hr * 0.0], s: [1.2, 0.01, 0.4], to: mouthP, cast: false });
  // the acting mouth (pose value "gape"): a dark opening with upper teeth and a tongue, a lower lip, and a chin that drops with it
  const gapeG = grp({ to: mouthP }); gapeG.visible = false;
  const cavity = sph(hr * 0.1, soft(0x2E0E10, { roughness: 0.9 }), { to: gapeG, cast: false });
  const teeth = rbox(hr * 0.2, hr * 0.05, hr * 0.03, soft(0xF4EFE6, { roughness: 0.4 }), { to: gapeG, cast: false, rad: hr * 0.012 });
  const tongueIn = sph(hr * 0.075, soft(0xC96A6A, { roughness: 0.7 }), { to: gapeG, cast: false });
  const lipRing = mesh(new THREE.TorusGeometry(1, 0.13, 8, 28), soft(dark(d.mouth ?? 0x7A3A34, 0.8), { roughness: 0.85 }), { to: gapeG, cast: false });
  const chin = sph(hr * 0.36, d.beard ? soft(d.beard, { roughness: 1 }) : skin, { p: [0, -hr * 0.52, hr * 0.5], s: [1, 0.9, 1], to: head, cast: false }); chin.visible = false;
  const tongueTip = sph(hr * 0.062, soft(0xD97A7A, { roughness: 0.6 }), { p: [hr * 0.11, -hr * 0.47, hr * 0.915], s: [1, 0.75, 0.9], to: head, cast: false }); tongueTip.visible = false;
  // cheeks that lift in a real smile, and one small bright tear
  const cheekM = soft(new THREE.Color(d.skin).lerp(new THREE.Color(0xE0705E), 0.22).getHex());
  const cheeks = [-1, 1].map((s) => { const m = sph(hr * 0.17, cheekM, { p: [s * hr * 0.6, -hr * 0.3, hr * 0.68], s: [1, 0.7, 0.4], to: head, cast: false }); m.visible = false; return m; });
  const tearG = grp({ to: head }); sph(hr * 0.042, basic(0xE6F4FF), { s: [0.8, 1.3, 0.6], to: tearG, cast: false }); const tearGlow = glow(0xCFE6FF, hr * 0.5, { a: 0.55, to: tearG }); tearG.visible = false;
  const tearTrail = cyl(hr * 0.012, hr * 0.012, 1, basic(0xBFDCF2, { transparent: true, opacity: 0.55 }), { to: head, cast: false }, 6); tearTrail.visible = false;
  // hair
  const hairG = grp({ to: head }); const shell = (th0, th1, o = {}) => mesh(new THREE.SphereGeometry(hr * (o.k ?? 1.07), 28, 16, 0, Math.PI * 2, th0, th1), hairM, Object.assign({ s: [1, 1.06, 1.0], to: hairG }, o));
  const st = d.style;
  if (st === 'bob') { shell(0, Math.PI * 0.5, { r: [-0.42, 0, 0] }); for (const s of [-1, 1]) sph(hr * 0.46, hairM, { p: [s * hr * 0.82, -hr * 0.38, -hr * 0.12], s: [0.62, 1.5, 1.05], to: hairG }); sph(hr * 0.8, hairM, { p: [0, -hr * 0.3, -hr * 0.42], s: [1.12, 1.25, 0.8], to: hairG }); sph(hr * 0.5, hairM, { p: [hr * 0.12, hr * 0.76, hr * 0.6], s: [1.5, 0.4, 0.6], r: [0.5, 0, -0.14], to: hairG }); }
  if (st === 'short') { shell(0, Math.PI * 0.46, { r: [-0.36, 0, 0] }); sph(hr * 0.74, hairM, { p: [0, -hr * 0.12, -hr * 0.42], s: [1.15, 1.0, 0.8], to: hairG }); sph(hr * 0.42, hairM, { p: [hr * 0.18, hr * 0.8, hr * 0.5], s: [1.5, 0.5, 0.8], r: [0.4, 0, -0.2], to: hairG }); sph(hr * 0.36, hairM, { p: [-hr * 0.4, hr * 0.84, hr * 0.38], s: [1.2, 0.55, 0.9], r: [0.3, 0, 0.5], to: hairG }); sph(hr * 0.3, hairM, { p: [hr * 0.05, hr * 1.02, -hr * 0.05], s: [1.3, 0.5, 1.2], to: hairG }); for (const s of [-1, 1]) sph(hr * 0.3, hairM, { p: [s * hr * 0.9, hr * 0.3, -hr * 0.05], s: [0.45, 1.0, 1.1], to: hairG }); }
  if (st === 'braid') { shell(0, Math.PI * 0.5, { r: [-0.42, 0, 0] }); sph(hr * 0.72, hairM, { p: [0, -hr * 0.12, -hr * 0.42], s: [1.14, 1.02, 0.8], to: hairG }); sph(hr * 0.5, hairM, { p: [hr * 0.1, hr * 0.72, hr * 0.62], s: [1.5, 0.4, 0.6], r: [0.5, 0, -0.1], to: hairG });   // story 4: one braid down the back (little Mom)
    for (let i = 0; i < 5; i++) sph(hr * (0.2 - i * 0.016), hairM, { p: [hr * 0.05 * (i % 2 ? 1 : -1), -hr * (0.55 + i * 0.26), -hr * (0.9 + i * 0.04)], s: [1, 1.25, 0.9], to: hairG }); sph(hr * 0.09, soft(d.tie ?? 0xC9B79A), { p: [0, -hr * 1.82, -hr * 1.08], to: hairG }); }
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
  // Face: look [x, y] (-1..1), lid 0 open .. 1 shut, brow lift (-1..2.2: above 1 the brows jump), browIn (inner ends up = worried > 0, down = stern < 0), smile (-1..1), open 0..1.
  // Acting (story 2): wide 0..1 (eyes widen in fright or wonder), gape 0..1 (the mouth opens wide: gasp, laugh, yawn), round 0..1 (an "oh" instead of a wide mouth),
  // joy 1 (laughing eyes: shut, in an upward arc), smile above 0.3 lifts the cheeks, tear 0..1 (a bright drop runs down the cheek; tearSide 1 or -1), tongue 0..1 (the tip at the corner of the mouth), shrug (shoulders up).
  F.pose = (p = {}) => {
    const A = (a, v = {}) => { a.sh.rotation.set(-(v.f ?? 0.05), v.t ?? 0, a.s * (v.o ?? 0.1)); a.el.rotation.set(-(v.e ?? 0.12), 0, a.s * (v.eo ?? 0)); };
    A(aL, p.armL); A(aR, p.armR);
    const Lg = (l, v = {}) => { l.hp.rotation.set(-(v.f ?? 0), 0, l.s * (v.o ?? 0)); l.kn.rotation.set(v.k ?? 0, 0, 0); };
    Lg(lL, p.legL); Lg(lR, p.legR);
    body.rotation.set(p.lean ?? 0, p.twist ?? 0, p.tilt ?? 0); body.position.y = legLen + (p.drop ?? 0); lL.hp.position.y = lR.hp.position.y = legLen + (p.drop ?? 0);
    const hd = p.head ?? [0, 0, 0]; head.rotation.set(-hd[1], hd[0], hd[2] ?? 0);
    const look = p.look ?? [0, 0], bl = p.brow ?? 0, bi = p.browIn ?? 0, sm = p.smile ?? 0, op = p.open ?? 0;
    const wd = clamp(p.wide ?? 0), gp = clamp(p.gape ?? 0), rd = clamp(p.round ?? 0), jy = (p.joy ?? 0) > 0.5, lid = jy ? 1 : (p.lid ?? 0.12) - 0.5 * wd, smc = clamp(sm, -1, 1);
    eyes.forEach((e) => { e.ir.position.x = er * 0.3 * look[0]; e.ir.position.y = er * 0.24 * look[1]; e.hl.position.x = er * 0.2 + er * 0.3 * look[0]; e.hl.position.y = er * 0.22 + er * 0.24 * look[1];
      e.joy.visible = jy; e.g.scale.set(1 + 0.16 * wd, 1 + 0.5 * wd, 1); e.ir.scale.set((1 - 0.16 * wd) / (1 + 0.16 * wd), (1 - 0.16 * wd) / (1 + 0.5 * wd), 0.5);
      e.lidP.rotation.x = lerp(-0.75, 0.82, clamp(lid, -0.6, 1)); e.lowP.rotation.x = lerp(0.62, 0.02, clamp(lid, -0.6, 1)) - (p.squint ?? 0) * 0.3; });
    brows.forEach((b, i) => { const s = i ? 1 : -1; b.position.y = ey + hr * (0.27 + 0.07 * bl + 0.05 * wd); b.rotation.z = -s * bi * 0.34; });
    const up = hr * 0.03 * gp;                                   // the upper lip lifts a little as the mouth opens
    mHalf.forEach((g, i) => { const s = i ? 1 : -1; g.visible = gp < 0.12; g.rotation.set(0, s * 0.3, s * smc * (0.42 + 0.2 * Math.max(0, smc))); g.position.y = -smc * hr * 0.022 + up; g.scale.set(1 + 0.4 * Math.max(0, smc), 1, 1); });
    mOpen.scale.set(1.2 - 0.3 * op, Math.max(0.01, op * 0.9), 0.4); mOpen.visible = op > 0.03 && gp < 0.03;
    gapeG.visible = chin.visible = gp > 0.03;
    if (gp > 0.03) { const hh = hr * 0.36 * gp, ww = hr * (0.21 + 0.07 * Math.max(0, smc) - 0.07 * rd);
      cavity.position.set(0, -hh * 0.5 + up * 0.5, -hr * 0.03); cavity.scale.set(ww / (hr * 0.1), Math.max(0.05, hh * 0.56 / (hr * 0.1)), 0.42);
      teeth.position.set(0, up - hr * 0.035, hr * 0.012); teeth.scale.set(ww / (hr * 0.115), 1, 1); teeth.visible = gp > 0.22 && rd < 0.6;
      tongueIn.position.set(0, -hh * 0.82, -hr * 0.005); tongueIn.scale.set(ww / (hr * 0.1) * 0.75, 0.55, 0.5); tongueIn.visible = gp > 0.3;
      lipRing.position.set(0, -hh * 0.5 + up * 0.5, -hr * 0.012); lipRing.scale.set(ww * 1.04, Math.max(hr * 0.03, hh * 0.56), hr * 0.16);
      chin.position.set(0, -hr * (0.5 + 0.3 * gp), hr * (0.5 - 0.08 * gp)); mouthP.rotation.x = -0.14 - 0.22 * gp; } else mouthP.rotation.x = -0.14;
    const ck = clamp((smc - 0.3) / 0.7); cheeks.forEach((m, i) => { m.visible = ck > 0.02; m.position.y = -hr * (0.3 - 0.06 * ck); m.scale.set(0.4 + 0.6 * ck, (0.4 + 0.6 * ck) * 0.7, 0.4); });
    const tr = p.tear ?? 0; tearG.visible = tearTrail.visible = tr > 0.01;
    if (tr > 0.01) { const ts = p.tearSide ?? 1, onFace = (y) => Math.sqrt(Math.max(0.04, 1 - (0.4 * 0.4) - (y / 1.06) * (y / 1.06))) * hr * 0.99, y0 = ey / hr - 0.2, y1 = y0 - 0.5 * clamp(tr);
      tearG.position.set(ts * ex * 1.08, y1 * hr, onFace(y1) + hr * 0.02); tearGlow.material.opacity = 0.5 * clamp(tr * 4);
      const ym = (y0 + y1) / 2; tearTrail.position.set(ts * ex * 1.08, ym * hr, onFace(ym) + hr * 0.004); tearTrail.scale.set(1, Math.max(0.001, (y0 - y1) * hr), 1); tearTrail.rotation.x = -0.35 - 0.5 * (y0 - ym); }
    tongueTip.visible = (p.tongue ?? 0) > 0.05; tongueTip.position.x = hr * 0.1 * (p.tongueSide ?? 1);
    aL.sh.position.y = aR.sh.position.y = torsoLen * 0.87 + (p.shrug ?? 0) * h * 0.022;
    return F;
  };
  F.legs = (v) => { lL.hp.visible = lR.hp.visible = v; return F; };
  F.at = (x, y, z, ry = 0) => { root.position.set(x, y, z); root.rotation.set(0, ry, 0); return F; };
  // reach(which, worldPoint, swivel): after pose(), bends that arm so its hand lies on the point (as far as the arm is long). swivel turns the elbow out (+) or in (-).
  F.reach = (which, target, swivel = 0) => { const a = which === 'R' ? aR : aL; root.updateMatrixWorld(true); const tl = body.worldToLocal(target.clone()).sub(a.sh.position), L1 = ua, L2 = fa + limb * 0.5;
    const dd = Math.min(tl.length(), (L1 + L2) * 0.999), e = Math.PI - Math.acos(clamp((L1 * L1 + L2 * L2 - dd * dd) / (2 * L1 * L2), -1, 1)); a.el.rotation.set(-e, 0, 0);
    const h0 = new THREE.Vector3(0, -L1 - L2 * Math.cos(e), L2 * Math.sin(e)).normalize(), q = new THREE.Quaternion().setFromUnitVectors(h0, tl.clone().normalize());
    if (swivel) q.premultiply(new THREE.Quaternion().setFromAxisAngle(tl.clone().normalize(), a.s * swivel)); a.sh.quaternion.copy(q); root.updateMatrixWorld(true); return F; };
  F.headPos = () => head.getWorldPosition(new THREE.Vector3());
  F.mouthPos = () => head.localToWorld(new THREE.Vector3(0, -hr * 0.5, hr * 1.02));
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
  // night clothes (story 2): the narrator in her bathrobe, Mom in a robe, Dad in striped pyjamas. The brother sleeps in his hoodie, the sister is always in red pyjamas.
  kidNight: { h: 1.36, hr: 0.138, skin: 0xD9A27C, hair: 0x4A2E1E, style: 'bob', top: 0xB7A6D6, bottom: 0x8E86B8, feet: 0xE6DCCB, hem: true, collar: 0xD9CFF0, cuff: true, open: 0xEFE6F4 },     // lavender bathrobe over a pale nightshirt
  momNight: { h: 1.66, hr: 0.14, skin: 0xD7A07A, hair: 0x6A3A24, style: 'lowbun', top: 0xB8707A, bottom: 0x7A4A58, feet: 0xD9C7B0, hem: true, collar: 0xD9A0A6, cuff: true, open: 0xEADFD2 },   // dusty rose robe
  dadNight: { h: 1.82, hr: 0.143, skin: 0xCB926C, hair: 0x33241B, style: 'short', beard: 0x3B2A20, top: 0x8FB0D6, bottom: 0x8FB0D6, feet: 0x6A5A4A, collar: 0xDCE8F4, buttons: 0xF2F2EE, cuff: true, sw: 0.25 },   // pale blue pyjamas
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
  const eyes = [-1, 1].map((s) => { const g = grp({ p: [s * 0.047, 0.022, 0.087], to: head }); const dk = sph(0.0175, soft(0x1A1210, { roughness: 0.3 }), { s: [1, 1, 0.6], to: g, cast: false }); const hl = sph(0.0045, basic(0xFFFFFF), { p: [0.005, 0.006, 0.011], to: g, cast: false });
    const wh = sph(0.0185, soft(0xEDE6DA, { roughness: 0.5 }), { p: [0, 0, -0.002], s: [1.15, 1.1, 0.55], to: g, cast: false }); wh.visible = false;      // the white that shows when her eyes go wide
    const lid = grp({ to: g }); mesh(new THREE.SphereGeometry(0.022, 12, 6, 0, Math.PI * 2, 0, Math.PI * 0.5), coat, { s: [1.1, 1, 0.75], to: lid, cast: false }); return { g, lid, wh, dk, hl }; });
  const tongue = grp({ p: [0, -0.07, 0.125], to: head }); rbox(0.03, 0.007, 0.06, soft(0xD97A7A, { roughness: 0.6 }), { p: [0, 0, 0.022], to: tongue, cast: false, rad: 0.003 }); tongue.visible = false;
  const collarMount = grp({ p: [0, 0.035, 0.024], r: [0.65, 0, 0], to: neck });          // a ring here circles her neck (see collar().ring)
  if (o.headK) head.scale.setScalar(o.headK);
  const brows = [-1, 1].map((s) => sph(0.013, grey, { p: [s * 0.047, 0.053, 0.084], s: [1.5, 0.5, 0.6], to: head, cast: false }));
  const LY = 0.25, legs = [[0.08, 0.19], [-0.08, 0.19], [0.08, -0.2], [-0.08, -0.2]].map(([x, z], i) => { const hp = grp({ p: [x, LY, z], to: root }); cap(0.047, 0.1, coat, { p: [0, -0.095, 0], to: hp }); sph(0.07, coat, { p: [0, 0.03, 0], s: [0.8, 1.15, i < 2 ? 1.0 : 1.25], to: hp }); sph(0.05, grey, { p: [0, -0.205, 0.018], s: [1, 0.62, 1.3], to: hp }); return hp; });
  const tailP = grp({ p: [0, 0.07, -0.32], to: body }); cap(0.028, 0.2, coat, { p: [0, 0.0, -0.11], r: [Math.PI / 2, 0, 0], to: tailP }); sph(0.03, grey, { p: [0, 0, -0.23], to: tailP, cast: false });
  const D = { root, body, head, neck, ears, legs, tailP, eyes, brows, jaw, collarMount };
  // pose: head [yaw, pitch], neck (+ lowers the head), tail (-1 tucked down .. 0 level .. 1 up), wag (side angle), walk phase (radians),
  // crouch 0..1 (front down), lid 0..1, ear (0 hanging .. 1 pinned back), sit 0..1, brow, jaw
  // story 2: lie 0..1 (down on her belly, legs folded), earUp 0..1 (ears perked), wide 0..1 (eyes wide, the whites show), tongue 0..1, roll (head tilt)
  D.pose = (p = {}) => {
    const hd = p.head ?? [0, 0]; neck.rotation.set(p.neck ?? 0, hd[0] * 0.5, 0); head.rotation.set(-hd[1], hd[0] * 0.5, p.roll ?? 0);
    tailP.rotation.set(lerp(0.15, -1.25, clamp(-(p.tail ?? 0))) + Math.max(0, p.tail ?? 0) * 0.9, p.wag ?? 0, 0);
    const ph = p.walk, cr = p.crouch ?? 0, sit = p.sit ?? 0; legs.forEach((l, i) => { const a = ph === undefined ? 0 : Math.sin(ph + (i === 0 || i === 3 ? 0 : Math.PI)) * 0.42; l.rotation.set(a, 0, 0); l.position.y = LY - cr * (i < 2 ? 0.05 : 0.015); });
    body.rotation.set(cr * 0.14 - sit * 0.62, 0, 0); body.position.y = BY - cr * 0.04 - sit * 0.1 + (ph === undefined ? 0 : Math.abs(Math.sin(ph)) * 0.008);
    if (sit) { legs[2].rotation.set(-1.25 * sit, 0, 0.25 * sit); legs[3].rotation.set(-1.25 * sit, 0, -0.25 * sit); legs[2].position.y = legs[3].position.y = LY - 0.13 * sit; legs[0].rotation.x = 0.1 * sit; legs[1].rotation.x = 0.1 * sit; }
    const lie = p.lie ?? 0, wd = clamp(p.wide ?? 0), eu = p.earUp ?? 0;
    if (lie) { body.position.y = lerp(body.position.y, 0.15, lie); body.rotation.x = lerp(body.rotation.x, 0, lie);
      legs.forEach((l, i) => { const front = i < 2, s = i % 2 ? -1 : 1; l.position.y = lerp(l.position.y, 0.075, lie); l.rotation.set(lerp(l.rotation.x, front ? -1.42 : -1.3, lie), 0, lerp(l.rotation.z, front ? 0 : s * 0.5, lie)); }); }
    eyes.forEach((e) => { e.lid.rotation.x = lerp(-0.8, 0.75, clamp((p.lid ?? 0.25) - 0.4 * wd, -0.4, 1)); e.wh.visible = wd > 0.05; e.g.scale.setScalar(1 + 0.32 * wd); e.dk.scale.set(1 - 0.28 * wd, 1 - 0.28 * wd, 0.6); });
    ears.forEach((e, i) => e.rotation.set(-(p.ear ?? 0) * 0.5 + eu * 0.25, 0, (i ? -1 : 1) * (p.ear ?? 0) * 0.25 + (i ? 1 : -1) * eu * 0.85));
    tongue.visible = (p.tongue ?? 0) > 0.05; tongue.rotation.x = 0.5 + 0.5 * (p.tongue ?? 0); tongue.scale.z = 0.4 + 0.8 * (p.tongue ?? 0);
    brows.forEach((b) => (b.position.y = 0.053 + (p.brow ?? 0) * 0.01)); jaw.rotation.x = Math.PI / 2 + 0.05 + (p.jaw ?? 0) * 0.3; return D;
  };
  D.at = (x, y, z, ry = 0) => { root.position.set(x, y, z); root.rotation.set(0, ry, 0); return D; };
  if (o.s) root.scale.setScalar(o.s);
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

// ------------------------------------------------------------------ the dog's collar (story 2): worn red leather, a brass buckle, a round brass tag stamped PEPPER,
// and the faint gold rim every returned object carries. It moves by itself like an inchworm. It never tightens: ring() is a loose, fixed circle.
// Origin: the tail end of the strap on the floor; it crawls toward +z. o.name is the word stamped on the tag (a made-up pet name, never a real one).
export function collar(o = {}) {
  const L = o.L ?? 0.56, Wd = o.w ?? 0.034, TH = 0.007, N = 48, root = grp(), strap = grp({ to: root });
  // the strap: one ribbon whose cross-section follows a curve (re-shaped every frame), with a painted leather face: worn patches, cream stitching, five punched holes near the tail end
  const skinTex = canvasTexLocal(64, 1024, (g, w, h) => { g.fillStyle = '#A3130C'; g.fillRect(0, 0, w, h); let s = 11; const r = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
    for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${r() > 0.5 ? '60,8,6' : '190,40,30'},${r() * 0.12})`; g.fillRect(r() * w, r() * h, 2 + r() * 5, 2 + r() * 9); }
    for (const [y, hh] of [[120, 60], [470, 90], [700, 40], [905, 70]]) { g.fillStyle = 'rgba(70,10,8,0.35)'; g.fillRect(0, y, w, hh); }
    g.fillStyle = 'rgba(240,214,170,0.9)'; for (let y = 6; y < h; y += 15) { g.fillRect(6, y, 3, 8); g.fillRect(w - 9, y, 3, 8); }
    g.fillStyle = '#1A0505'; for (let k = 0; k < 5; k++) { g.beginPath(); g.ellipse(w / 2, h - (90 + k * 52), 6, 8, 0, 0, 7); g.fill(); } });      // v runs from the buckle end (canvas top) to the tail (canvas bottom)
  const rimU = { value: 1.0 }; const leather = new THREE.MeshStandardMaterial({ map: skinTex, roughness: 0.9, metalness: 0.0, side: THREE.DoubleSide });
  leather.onBeforeCompile = (sh) => { sh.uniforms.rimK = rimU; sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float rimK;')
    .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n float fr = pow(1.0 - saturate(abs(dot(normalize(normal), normalize(vViewPosition)))), 4.0); totalEmissiveRadiance += vec3(1.0, 0.72, 0.28) * fr * rimK * 0.22 + diffuseColor.rgb * rimK * 0.42;'); };
  const brass = soft(0xD9B45A, { roughness: 0.28, metalness: 0.75, emissive: 0x4A3208, emissiveIntensity: 0.9 });
  const NV = (N + 1) * 8, posA = new Float32Array(NV * 3), norA = new Float32Array(NV * 3), uvA = new Float32Array(NV * 2), idx = [];
  for (let i = 0; i <= N; i++) for (let f = 0; f < 4; f++) for (let k = 0; k < 2; k++) { const v = i * 8 + f * 2 + k; uvA[v * 2] = f < 2 ? k : 0.5; uvA[v * 2 + 1] = i / N; }
  for (let i = 0; i < N; i++) for (let f = 0; f < 4; f++) { const a = i * 8 + f * 2, b2 = a + 8; idx.push(a, a + 1, b2, b2, a + 1, b2 + 1); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(posA, 3)); sg.setAttribute('normal', new THREE.BufferAttribute(norA, 3)); sg.setAttribute('uv', new THREE.BufferAttribute(uvA, 2)); sg.setIndex(idx);
  const ribbon = mesh(sg, leather, { to: strap }); ribbon.frustumCulled = false;
  // shape(fn): fn(i / N) gives the centre point p, the width axis w and the face normal n of the strap at that station (i = 0 is the tail)
  const put = (v, p, w, n, sw, sn, nx, ny, nz) => { posA[v * 3] = p[0] + w[0] * sw + n[0] * sn; posA[v * 3 + 1] = p[1] + w[1] * sw + n[1] * sn; posA[v * 3 + 2] = p[2] + w[2] * sw + n[2] * sn; norA[v * 3] = nx; norA[v * 3 + 1] = ny; norA[v * 3 + 2] = nz; };
  const shape = (fn) => { const hw = Wd / 2, ht = TH / 2; for (let i = 0; i <= N; i++) { const { p, w, n } = fn(i / N), v = i * 8;
      put(v, p, w, n, -hw, ht, n[0], n[1], n[2]); put(v + 1, p, w, n, hw, ht, n[0], n[1], n[2]); put(v + 2, p, w, n, hw, -ht, -n[0], -n[1], -n[2]); put(v + 3, p, w, n, -hw, -ht, -n[0], -n[1], -n[2]);
      put(v + 4, p, w, n, hw, ht, w[0], w[1], w[2]); put(v + 5, p, w, n, hw, -ht, w[0], w[1], w[2]); put(v + 6, p, w, n, -hw, -ht, -w[0], -w[1], -w[2]); put(v + 7, p, w, n, -hw, ht, -w[0], -w[1], -w[2]); }
    sg.attributes.position.needsUpdate = true; sg.attributes.normal.needsUpdate = true; };
  // the buckle at the head end: a brass frame and its prong
  const buckle = grp({ to: strap }); mesh(new THREE.TorusGeometry(Wd * 0.62, 0.0042, 8, 20), brass, { r: [Math.PI / 2, 0, 0], s: [1, 0.72, 1], to: buckle }); cyl(0.0026, 0.0026, Wd * 0.8, brass, { p: [0, 0.002, -Wd * 0.1], r: [Math.PI / 2, 0, 0], to: buckle, cast: false }, 6);
  // the tag: a round brass disc on a small ring at the middle of the strap
  const name = (o.name ?? 'PEPPER'), TR = o.tagR ?? 0.027;
  const face = canvasTexLocal(512, 512, (g, w, h) => { const gr = g.createRadialGradient(w * 0.4, h * 0.36, 20, w / 2, h / 2, w * 0.56); gr.addColorStop(0, '#F6DE98'); gr.addColorStop(0.55, '#D9B257'); gr.addColorStop(1, '#9A7430'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    let s = 7; const r = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; g.lineCap = 'round';
    for (let i = 0; i < 60; i++) { g.strokeStyle = `rgba(${r() > 0.5 ? '255,240,200' : '90,60,20'},${0.08 + r() * 0.14})`; g.lineWidth = 1 + r() * 2; const x = r() * w, y = r() * h, a = r() * 6.28, l = 20 + r() * 90; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
    g.strokeStyle = 'rgba(80,52,14,0.75)'; g.lineWidth = 9; g.beginPath(); g.arc(w / 2, h / 2, w * 0.43, 0, 7); g.stroke(); g.fillStyle = '#2A1A08'; g.beginPath(); g.arc(w / 2, h * 0.14, 20, 0, 7); g.fill();
    g.textAlign = 'center'; g.textBaseline = 'middle'; let fs = 118; g.font = `700 ${fs}px "Crimson Text", Georgia, serif`; while (g.measureText(name).width > w * 0.74 && fs > 40) { fs -= 4; g.font = `700 ${fs}px "Crimson Text", Georgia, serif`; }
    g.fillStyle = 'rgba(255,240,200,0.7)'; g.fillText(name, w / 2 + 3, h * 0.53 + 4); g.fillStyle = '#3A2408'; g.fillText(name, w / 2, h * 0.53); });
  const faceM = new THREE.MeshStandardMaterial({ map: face, roughness: 0.42, metalness: 0.3, emissive: 0xFFE2A0, emissiveMap: face, emissiveIntensity: 0.22 });
  const tagP = grp({ to: strap }), tagS = grp({ to: tagP }); mesh(new THREE.TorusGeometry(0.008, 0.0016, 6, 14), brass, { p: [0, -0.007, 0], r: [0, Math.PI / 2, 0], to: tagS, cast: false });
  const disc = grp({ p: [0, -0.013 - TR, 0], to: tagS }); cyl(TR, TR, 0.0045, brass, { r: [Math.PI / 2, 0, 0], to: disc }, 28);
  mesh(new THREE.CircleGeometry(TR * 0.985, 32), faceM, { p: [0, 0, 0.0026], to: disc, cast: false }); mesh(new THREE.CircleGeometry(TR * 0.985, 32), faceM, { p: [0, 0, -0.0026], r: [0, Math.PI, 0], to: disc, cast: false });
  const halo = glow(P.gold, 0.5, { p: [0, 0.03, L / 2], a: 0.22, to: root });
  const K = { root, strap, tagP, tagS, disc, buckle, halo, L, faceM, stride: 0 };
  K.rim = (k) => { rimU.value = k; halo.material.opacity = 0.22 * k; brass.emissiveIntensity = 0.5 + 0.5 * k; return K; };
  K.glint = (k) => { faceM.emissiveIntensity = 0.22 + 0.9 * k; return K; };
  // the shape of the strap as an arch of height hh over a span D (arc length stays L): returns the height that fits
  const fit = (D, lift) => { if (D >= L * 0.999) return 0; let a = 0, b = L; for (let it = 0; it < 22; it++) { const hh = (a + b) / 2; let len = 0; for (let k = 0; k < 24; k++) { const u = (k + 0.5) / 24; len += Math.hypot(D, hh * Math.PI * Math.sin(2 * Math.PI * u)) / 24; } if (len > L) b = hh; else a = hh; } return a; };
  // crawl(ph): one hop, ph 0..1. The middle arches while the tail slides up, then the buckle end reaches out and lands at ph = 0.8. o2.reach is the hop length (default 0.16 m).
  // It returns K; K.stride holds how far the collar has moved inside this hop (add n * reach for the hops before it).
  K.crawl = (ph, o2 = {}) => { const reach = o2.reach ?? 0.16, q = clamp(ph / 0.8), up = clamp(q / 0.5), out = clamp((q - 0.5) / 0.5), e = (x) => x * x * (3 - 2 * x);
    const tail = reach * e(up), headZ = L + reach * e(out), D = headZ - tail, hh = fit(D), look = Math.sin(Math.PI * clamp((q - 0.4) / 0.6)) * (o2.look ?? 0.035) + (o2.rear ?? 0);
    const tab = [0]; const M = 64; for (let k = 1; k <= M; k++) { const u0 = (k - 1) / M, u1 = k / M; tab.push(tab[k - 1] + Math.hypot(D / M, hh * (Math.sin(Math.PI * u1) ** 2 - Math.sin(Math.PI * u0) ** 2))); }
    const tot = tab[M]; let j = 1; const at = (s) => { const target = s / L * tot; while (j < M && tab[j] < target) j++; const f = (target - tab[j - 1]) / Math.max(1e-9, tab[j] - tab[j - 1]), u = (j - 1 + f) / M; return u; };
    const Y = (u) => hh * Math.sin(Math.PI * u) ** 2 + look * Math.exp(-(((1 - u) / 0.16) ** 2)) * (1 + 3 * (o2.rear ? 1 : 0) * 0);
    shape((f) => { j = 1; const u = at(f * L), du = 0.01, u0 = Math.max(0, u - du), u1 = Math.min(1, u + du), dy = Y(u1) - Y(u0), dz = D * (u1 - u0), len = Math.hypot(dy, dz) || 1; return { p: [0, Y(u) + TH / 2, tail + u * D], w: [1, 0, 0], n: [0, dz / len, -dy / len] }; });
    const uh = 1, slh = Math.atan2(Y(1) - Y(0.985), D * 0.015); buckle.position.set(0, Y(uh) + TH / 2 + 0.001, tail + D + Wd * 0.25); buckle.rotation.set(-slh, 0, 0);
    // the tag: flat beside the strap while the strap lies flat, hanging and swinging once the arch has lifted it
    const ym = Y(0.5), hang = clamp(ym / (TR * 2 + 0.02)); tagP.position.set(Wd / 2 + 0.002, ym + TH / 2, tail + 0.5 * D); tagP.rotation.set(0, 0, 0); tagS.rotation.set((o2.swing ?? 0) * hang, (o2.turn ?? 0) * hang, lerp(Math.PI / 2, 0.12, hang)); disc.rotation.set(0, lerp(Math.PI / 2, 0, hang), 0); tagS.position.y = lerp(0.004, 0, hang);
    halo.position.set(0, 0.03 + ym * 0.5, tail + D / 2); K.stride = tail; K.head = headZ; K.arch = ym; return K; };
  // ring(r): the strap closed in a loose circle of radius r round the local y axis (put the root on dog().collarMount). The tag hangs in front; swing in radians.
  K.ring = (r = L / (2 * Math.PI), o2 = {}) => { const a0 = o2.a0 ?? Math.PI * 0.62;
    shape((f) => { const a = a0 + (1 - f) * Math.PI * 2 * 1.03, sn = Math.sin(a), cs = Math.cos(a); return { p: [sn * r, 0, cs * r], w: [0, 1, 0], n: [sn, 0, cs] }; });
    buckle.position.set(Math.sin(a0) * (r + 0.004), 0, Math.cos(a0) * (r + 0.004)); buckle.rotation.set(0, a0 - Math.PI / 2, Math.PI / 2);
    tagP.position.set(0, -Wd / 2 + 0.002, r + 0.004); tagP.rotation.set(o2.hang ?? -0.65, 0, 0); tagS.rotation.set(o2.swing ?? 0, 0, o2.side ?? 0); tagS.position.y = 0; disc.rotation.set(0, 0, 0); halo.position.set(0, 0, r); K.stride = 0; return K; };
  K.at = (x, y, z, ry = 0) => { root.position.set(x, y, z); root.rotation.set(0, ry, 0); return K; };
  K.crawl(0); return K;
}
function canvasTexLocal(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
// collarCrawl(t, t0, per, reach): hop number, phase and the distance covered at time t for a collar that starts a hop every `per` seconds from t0 (it lands at 0.8 of each hop)
export function collarCrawl(t, t0, per = 0.42, reach = 0.16) { const q = Math.max(0, (t - t0) / per), n = Math.floor(q), ph = q - n; return { n, ph, base: n * reach, land: t0 + (n + 0.8) * per }; }

// ------------------------------------------------------------------ the brass key (story 3): a big old skeleton key in warm brass, with the faint gold rim every returned object carries.
// Origin at its centre, lying flat (faces up), length along z: the bow (the ring) toward -z, the bit (the end that goes into a lock) toward +z, the bit's
// teeth toward +x. o.L is the length (default 0.2 m). hop(ph, n) tumbles it end over end like a hop: it pivots on its front end and lands one length ahead
// (keyHop() gives n and ph from the time). turn(a) twists it about its own axis (a key turning in a lock). rim(k) and glint(k) as on the shoe and the collar.
export function key(o = {}) {
  const L = o.L ?? 0.2, root = grp(), body = grp({ to: root }), spin = grp({ to: body }), rimU = { value: 1.0 };
  const mat = new THREE.MeshStandardMaterial({ color: 0xE0B85A, roughness: 0.32, metalness: 0.55, emissive: 0x6A4810, emissiveIntensity: 0.55 });
  mat.onBeforeCompile = (sh) => { sh.uniforms.rimK = rimU; sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float rimK;')
    .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n float fr = pow(1.0 - saturate(abs(dot(normalize(normal), normalize(vViewPosition)))), 2.0); totalEmissiveRadiance += vec3(1.0, 0.74, 0.3) * fr * rimK * 1.1;'); };
  const dk = soft(0x7A5A20, { roughness: 0.5, metalness: 0.4 });
  const k = L / 0.2, z0 = -L / 2;
  // the bow: an oval ring with a small inner ring and a cross, worn smooth
  mesh(new THREE.TorusGeometry(0.03 * k, 0.0075 * k, 10, 28), mat, { p: [0, 0, z0 + 0.032 * k], r: [PI2, 0, 0], s: [1, 1.12, 1], to: spin });
  mesh(new THREE.TorusGeometry(0.011 * k, 0.0035 * k, 8, 18), mat, { p: [0, 0, z0 + 0.032 * k], r: [PI2, 0, 0], to: spin });
  for (const a of [0, Math.PI / 2]) box(0.04 * k, 0.004 * k, 0.004 * k, mat, { p: [0, 0, z0 + 0.032 * k], r: [0, a, 0], to: spin });
  // the collar rings and the shaft
  for (const z of [0.068, 0.078]) cyl(0.0095 * k, 0.0095 * k, 0.006 * k, mat, { p: [0, 0, z0 + z * k], r: [PI2, 0, 0], to: spin }, 16);
  cyl(0.0058 * k, 0.0058 * k, 0.125 * k, mat, { p: [0, 0, z0 + 0.135 * k], r: [PI2, 0, 0], to: spin }, 14);
  sph(0.0062 * k, mat, { p: [0, 0, z0 + 0.197 * k], to: spin });
  // the bit: three wards of different lengths with gaps between them
  for (const [z, w] of [[0.162, 0.03], [0.176, 0.022], [0.19, 0.034]]) rbox(w * k, 0.0055 * k, 0.011 * k, mat, { p: [w * k / 2 + 0.004 * k, 0, z0 + z * k], to: spin, rad: 0.0018 * k });
  box(0.004 * k, 0.0056 * k, 0.04 * k, dk, { p: [0.012 * k, 0, z0 + 0.177 * k], to: spin, cast: false });
  const halo = glow(P.gold, 0.42 * k, { a: 0.3, to: root }), spark = glow(0xFFF2C8, 0.12 * k, { a: 0, p: [0.02 * k, 0.01, L * 0.35], to: spin });
  const K = { root, body, spin, halo, spark, L };
  K.rim = (v) => { rimU.value = v; halo.material.opacity = 0.3 * v; mat.emissiveIntensity = 0.35 + 0.35 * v; return K; };
  K.glint = (v) => { spark.material.opacity = clamp(v); spark.scale.setScalar((0.12 + 0.1 * v) * k); return K; };
  K.turn = (a) => { spin.rotation.z = a; return K; };
  K.flat = () => { body.position.set(0, 0.0075 * k, 0); body.rotation.set(0, 0, 0); halo.position.set(0, 0.03, 0); return K; };
  // hop(ph, n): ph 0..1 one hop, it lands at ph = 0.8 one length ahead (+z). n = hops already made (it lies the other way up after an odd number).
  K.hop = (ph, n = 0) => { const q = clamp(ph / 0.8), e = q * q * (3 - 2 * q), a = Math.PI * e, h = 0.0075 * k;
    body.position.set(0, h + (L / 2) * Math.sin(a), L / 2 - (L / 2) * Math.cos(a)); body.rotation.set(Math.PI * (n % 2) + a, 0, 0); halo.position.set(0, 0.03 + (L / 2) * Math.sin(a) * 0.6, L / 2 - (L / 2) * Math.cos(a)); return K; };
  K.at = (x, y, z, ry = 0) => { root.position.set(x, y, z); root.rotation.set(0, ry, 0); return K; };
  K.flat(); root.scale.setScalar(o.s ?? 1); return K;
}
const PI2 = Math.PI / 2;
// keyHop(t, t0, per): hop number and phase at time t for a key that starts a hop every `per` seconds from t0; base is the distance covered (n lengths)
export function keyHop(t, t0, per = 0.4, L = 0.2) { const q = Math.max(0, (t - t0) / per), n = Math.floor(q), ph = q - n; return { n, ph, base: n * L, land: t0 + (n + 0.8) * per }; }

// ------------------------------------------------------------------ story 4 (The Music Box Nobody Wound): the hero, the opponent, his props, the flashback cast.
// Appended only: nothing above changed except the new hair style 'braid', so stories 1 to 3 render as before.
// The faint gold rim of a returned object, as a material: a fresnel glow added to the emitted light (rimU.value 0..1).
function rimMat(o, rimU, tone = [1.0, 0.72, 0.3], pow = 2.0, gain = 1.0) {
  const m = new THREE.MeshStandardMaterial(o);
  m.onBeforeCompile = (sh) => { sh.uniforms.rimK = rimU; sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float rimK;')
    .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n float fr = pow(1.0 - saturate(abs(dot(normalize(normal), normalize(vViewPosition)))), ${pow.toFixed(1)}); totalEmissiveRadiance += vec3(${tone.join(',')}) * fr * rimK * ${gain.toFixed(2)};`); };
  return m;
}
// THE MUSIC BOX: a small box in warm walnut with brass corners and a brass keyhole plate, the gold rim of returned things. Origin at the middle of
// its base, front toward +z, width along x. Inside (no figurine, no dancer): red velvet, a brass cylinder with pins and a steel comb.
// open(k) 0 shut .. 1 open (the lid swings about its back edge), spin(a) turns the cylinder, wind(a) turns the winding key on its right side (it never
// turns by itself: only a hand winds it), frost(k) lays frost on it, rim(k), glint(k). o.s scales it (default: 0.22 m wide).
export function musicBox(o = {}) {
  const rimU = { value: 1.0 }, root = grp(), body = grp({ to: root }), W0 = 0.22, D0 = 0.15, H0 = 0.085, LH = 0.032, T0 = 0.012;
  const wal = rimMat({ color: 0x6E3E22, roughness: 0.36, metalness: 0.0, emissive: 0x1E0C04, emissiveIntensity: 0.5 }, rimU, [1.0, 0.72, 0.3], 2.4, 0.8);
  const brass = rimMat({ color: 0xE6BE60, roughness: 0.28, metalness: 0.6, emissive: 0x5A3C0C, emissiveIntensity: 0.55 }, rimU, [1.0, 0.8, 0.4], 2.0, 0.8);
  const steel = soft(0xC9CED6, { roughness: 0.25, metalness: 0.75 }), velvet = soft(0x7A1E2A, { roughness: 1 }), inlay = soft(0xC99A5A, { roughness: 0.5 });
  rbox(W0, H0, D0, wal, { p: [0, H0 / 2, 0], to: body, rad: 0.006 });
  for (const [x, z, w, d] of [[0, D0 / 2 - 0.005, W0, 0.01], [0, -D0 / 2 + 0.005, W0, 0.01], [W0 / 2 - 0.005, 0, 0.01, D0], [-W0 / 2 + 0.005, 0, 0.01, D0]]) box(w, T0, d, wal, { p: [x, H0 + T0 / 2, z], to: body });   // the tray walls
  box(W0 - 0.02, 0.002, D0 - 0.02, velvet, { p: [0, H0 + 0.001, 0], to: body, cast: false });
  box(W0 * 0.8, 0.003, 0.004, inlay, { p: [0, H0 * 0.55, D0 / 2 + 0.001], to: body, cast: false });                                   // a thin inlaid line round the front
  const plate = rbox(0.03, 0.036, 0.004, brass, { p: [0, H0 * 0.62, D0 / 2 + 0.002], to: body, rad: 0.004 }); mesh(new THREE.CircleGeometry(0.004, 12), basic(0x140A04), { p: [0, H0 * 0.66, D0 / 2 + 0.0045], to: body, cast: false });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { rbox(0.022, 0.022, 0.022, brass, { p: [sx * (W0 / 2 - 0.008), 0.009, sz * (D0 / 2 - 0.008)], to: body, rad: 0.004 }); rbox(0.022, 0.016, 0.022, brass, { p: [sx * (W0 / 2 - 0.008), H0 + T0 - 0.008, sz * (D0 / 2 - 0.008)], to: body, rad: 0.004 }); }
  // the mechanism: a pinned brass cylinder along x and a steel comb in front of it
  const cylG = grp({ p: [-0.01, H0 + 0.022, -0.025], to: body }), drum = grp({ to: cylG }); cyl(0.017, 0.017, 0.11, brass, { r: [0, 0, Math.PI / 2], to: drum }, 24);
  for (let i = 0; i < 36; i++) { const a = i * 2.39996, x = -0.05 + (i * 0.0029) % 0.1; sph(0.0022, steel, { p: [x, Math.cos(a) * 0.0185, Math.sin(a) * 0.0185], to: drum, cast: false }, 6); }
  for (const x of [-0.062, 0.062]) cyl(0.006, 0.006, 0.03, brass, { p: [x, -0.012, 0], to: cylG }, 10);
  rbox(0.12, 0.008, 0.02, steel, { p: [-0.01, H0 + 0.006, 0.006], to: body, rad: 0.002 });
  for (let i = 0; i < 14; i++) box(0.0055, 0.002, 0.03 - (i % 7) * 0.0012, steel, { p: [-0.065 + i * 0.0084, H0 + 0.011, -0.004], r: [-0.12, 0, 0], to: body, cast: false });
  const gear = mesh(new THREE.TorusGeometry(0.012, 0.003, 6, 16), brass, { p: [0.062, H0 + 0.022, 0.03], r: [0, Math.PI / 2, 0], to: body });
  // the lid: hinged on the back edge; a mirror-dark inside with a brass rim
  const lidP = grp({ p: [0, H0 + T0, -D0 / 2], to: body }), lid = grp({ p: [0, 0, D0 / 2], to: lidP });
  rbox(W0 + 0.004, LH, D0 + 0.004, wal, { p: [0, LH / 2, 0], to: lid, rad: 0.008 }); box(W0 * 0.7, 0.002, D0 * 0.6, inlay, { p: [0, LH + 0.0005, 0], to: lid, cast: false });
  mesh(new THREE.PlaneGeometry(W0 - 0.03, D0 - 0.03), soft(0x2A1A22, { roughness: 0.3, metalness: 0.3 }), { p: [0, -0.0008, 0], r: [Math.PI / 2, 0, 0], to: lid, cast: false });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) rbox(0.022, 0.02, 0.022, brass, { p: [sx * (W0 / 2 - 0.008), LH / 2, sz * (D0 / 2 - 0.008)], to: lid, rad: 0.004 });
  // the winding key on the right side: a stem and a butterfly grip
  const windG = grp({ p: [W0 / 2 + 0.004, H0 * 0.5, 0], to: body }); cyl(0.004, 0.004, 0.022, brass, { p: [0.011, 0, 0], r: [0, 0, Math.PI / 2], to: windG }, 10);
  for (const s of [-1, 1]) sph(0.013, brass, { p: [0.026, s * 0.014, 0], s: [0.35, 1, 0.75], to: windG }); sph(0.005, brass, { p: [0.024, 0, 0], to: windG });
  // frost: a pale shell over the box and the lid, with a few bright crystals
  const frM = new THREE.MeshStandardMaterial({ color: 0xEAF4FF, roughness: 0.9, transparent: true, opacity: 0, depthWrite: false, emissive: 0x9FC8EE, emissiveIntensity: 0.25 });
  rbox(W0 + 0.01, H0 + 0.006, D0 + 0.01, frM, { p: [0, H0 / 2, 0], to: body, rad: 0.008, cast: false }); rbox(W0 + 0.012, LH + 0.008, D0 + 0.012, frM, { p: [0, LH / 2, 0], to: lid, rad: 0.009, cast: false });
  const crystals = [...Array(10)].map((_, i) => glow(0xF2FAFF, 0.012 + (i % 3) * 0.006, { p: [-W0 / 2 + (i * 0.37 % 1) * W0, 0.01 + ((i * 0.61) % 1) * H0, D0 / 2 + 0.008], a: 0, to: body }));
  const halo = glow(P.gold, 0.5, { p: [0, 0.07, 0], a: 0.3, to: root }), spark = glow(0xFFF2C8, 0.05, { p: [0.03, H0 + 0.03, 0.0], a: 0, to: body });
  const B = { root, body, lid, lidP, drum, gear, windG, halo, spark, W: W0, D: D0, H: H0 + T0 };
  B.open = (k) => { lidP.rotation.x = -clamp(k) * 1.78; return B; };
  B.spin = (a) => { drum.rotation.x = a; gear.rotation.z = a * 1.6; return B; };
  B.wind = (a) => { windG.rotation.x = a; return B; };
  B.rim = (v) => { rimU.value = v; halo.material.opacity = 0.32 * v; return B; };
  B.glint = (v) => { spark.material.opacity = clamp(v); return B; };
  B.frost = (k) => { frM.opacity = 0.4 * clamp(k); crystals.forEach((c, i) => (c.material.opacity = clamp(k * 1.5 - i * 0.05) * 0.8)); return B; };
  B.at = (x, y, z, ry = 0) => { root.position.set(x, y, z); root.rotation.set(0, ry, 0); return B; };
  root.scale.setScalar(o.s ?? 1); B.open(0).spin(0).wind(0).frost(0).rim(1); return B;
}
// MR. HUSH'S LISTENING HORN: an old brass ear trumpet. Origin at the ear piece; the horn runs along +y and flares to a bell 0.15 m wide at its end.
export function earHorn(o = {}) {
  const g = grp(), m = soft(0xD9B45A, { roughness: 0.3, metalness: 0.65, emissive: 0x3A2808, emissiveIntensity: 0.55, side: THREE.DoubleSide }), dk = soft(0x5A3A10, { roughness: 0.6, side: THREE.DoubleSide });
  const pr = [[0.006, 0], [0.008, 0.06], [0.01, 0.14], [0.014, 0.21], [0.022, 0.26], [0.036, 0.295], [0.056, 0.318], [0.078, 0.33]];
  lathe(pr, m, { to: g }, 28); lathe(pr.map(([x, y]) => [x * 0.9, y + 0.002]), dk, { to: g }, 28);
  mesh(new THREE.TorusGeometry(0.078, 0.004, 8, 32), m, { p: [0, 0.33, 0], r: [Math.PI / 2, 0, 0], to: g }); sph(0.011, m, { p: [0, -0.004, 0], s: [1, 0.7, 1], to: g });
  for (const y of [0.1, 0.2]) mesh(new THREE.TorusGeometry(0.0115 + y * 0.012, 0.0022, 6, 18), m, { p: [0, y, 0], r: [Math.PI / 2, 0, 0], to: g });
  g.scale.setScalar(o.s ?? 1); return { g, bell: 0.33 * (o.s ?? 1) };
}
// a plain notebook (closed: a dark grey-green cover; open(k) swings the cover), and a plain pencil (no brand, no writing)
export function notebook(pageTex) {
  const g = grp(), cover = soft(0x3E4A44, { roughness: 0.8 });
  rbox(0.1, 0.012, 0.15, soft(0xEEE8D8, { roughness: 1 }), { p: [0, 0.006, 0], to: g, rad: 0.002 });
  const page = mesh(new THREE.PlaneGeometry(0.095, 0.145), new THREE.MeshStandardMaterial({ map: pageTex ?? null, color: 0xFFFFFF, roughness: 1 }), { p: [0, 0.0125, 0], r: [-Math.PI / 2, 0, 0], to: g, cast: false });
  box(0.104, 0.003, 0.154, cover, { p: [0, -0.0005, 0], to: g }); const coverP = grp({ p: [-0.052, 0.013, 0], to: g }); box(0.104, 0.003, 0.154, cover, { p: [-0.052, 0, 0], to: coverP });
  return { g, page, coverP };
}
export function pencil() { const g = grp(); cyl(0.0042, 0.0042, 0.16, soft(0x5A6E64, { roughness: 0.6 }), { to: g }, 6); mesh(new THREE.ConeGeometry(0.0042, 0.02, 6), soft(0xD9C29A), { p: [0, 0.09, 0], to: g }); mesh(new THREE.ConeGeometry(0.0016, 0.007, 6), soft(0x2A2A2E), { p: [0, 0.0985, 0], to: g }); cyl(0.0044, 0.0044, 0.014, soft(0xB9BEC6, { metalness: 0.6, roughness: 0.3 }), { p: [0, -0.084, 0], to: g }, 8); cyl(0.0042, 0.0042, 0.012, soft(0xD98A8A), { p: [0, -0.096, 0], to: g }, 8); return g; }
// a plain brass trumpet (no maker's mark): origin at the mouthpiece, the bell toward +z
export function trumpet() {
  const g = grp(), m = soft(0xE0B85A, { roughness: 0.28, metalness: 0.65, emissive: 0x3A2808, emissiveIntensity: 0.4, side: THREE.DoubleSide });
  cyl(0.006, 0.006, 0.36, m, { p: [0, 0, 0.18], r: [Math.PI / 2, 0, 0], to: g }, 10); cyl(0.006, 0.006, 0.26, m, { p: [0, -0.05, 0.16], r: [Math.PI / 2, 0, 0], to: g }, 10);
  lathe([[0.007, 0], [0.012, 0.06], [0.024, 0.1], [0.05, 0.125], [0.062, 0.13]], m, { p: [0, 0, 0.34], r: [Math.PI / 2, 0, 0], to: g }, 24);
  for (const z of [0.12, 0.15, 0.18]) { cyl(0.009, 0.009, 0.07, m, { p: [0, -0.025, z], to: g }, 12); cyl(0.007, 0.007, 0.012, m, { p: [0, 0.016, z], to: g }, 12); }
  cyl(0.009, 0.004, 0.025, m, { p: [0, 0, -0.01], r: [Math.PI / 2, 0, 0], to: g }, 12); return g;
}
// the story 4 cast: Mr. Hush (an invented adult, tall and thin, long grey coat; never a real person), the neighbour with the trumpet, the
// teacher and a classmate, and for the memory: the grandmother (grey bun, cardigan) and little Mom (about seven, Mom's colours, one braid).
Object.assign(CAST, {
  hush: { h: 1.98, hr: 0.132, skin: 0xD9B8A2, hair: 0x8E8E94, brow: 0x5A5A62, style: 'short', top: 0x6E727A, bottom: 0x2E2F38, feet: 0x1C1C22, skirt: 0.62, skirtColor: 0x6E727A, tights: 0x2E2F38, collar: 0x50535C, buttons: 0x2A2C32, cuff: true, sw: 0.19, depth: 0.62, legK: 0.46, mouth: 0x6A3A3A, eyeR: 0.12 },
  neighbor: { h: 1.74, hr: 0.142, skin: 0xC99A78, hair: 0xB9B4AC, style: 'short', top: 0x6E9A7A, bottom: 0x6E9A7A, feet: 0x5A4A3A, collar: 0xDCE8DC, buttons: 0xF2F2EE, cuff: true, sw: 0.27 },
  teacher: { h: 1.70, hr: 0.14, skin: 0xC88E6A, hair: 0x3A2A22, style: 'bun', top: 0x7A5A8A, bottom: 0x3A3A48, feet: 0x3A2E26, open: 0xE8DFD0, skirt: 0.3, skirtColor: 0x3A3A48, tights: 0x5A5260, glasses: 0x6A5A4A, cuff: true },
  classmate: { h: 1.38, hr: 0.138, skin: 0xB98060, hair: 0x2A1C14, style: 'short', top: 0x2E7A7A, bottom: 0x3A4258, feet: 0xE6DCCB, hem: true, collar: true, cuff: true },
  grandma: { h: 1.58, hr: 0.136, skin: 0xE2B798, hair: 0xBDB8B0, brow: 0x9A948C, style: 'bun', top: 0x7A6A5A, bottom: 0x4A3E36, feet: 0x3A2E26, open: 0xE6DCC8, skirt: 0.36, skirtColor: 0x4A3E36, tights: 0x6B6170, cuff: true, legK: 0.43 },
  littleMom: { h: 1.12, hr: 0.128, skin: 0xD7A07A, hair: 0x6A3A24, style: 'braid', tie: 0xB9A88C, top: 0xC9BBA0, bottom: 0xC9BBA0, feet: 0xE9DFCF, collar: 0xEFE6D4, buttons: 0xEFE6D4, cuff: true, legK: 0.4, torsoK: 0.34 },
});
