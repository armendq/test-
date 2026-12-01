// Animal Docket world: the carved docket box, faceless wooden puppets, cartoon weevils, props and paper textures.
import { THREE, toon, flat, mesh, box, cyl, sph, cone, canvasTex, glow, rnd, INK, PAPER, PAPER2, RED, RED2, GOLD } from './core.js';

// ---------------------------------------------------------------- textures
export function woodTex(base, dark, seed = 1, w = 512, h = 512, bands = 34) {
  const t = canvasTex(w, h, (g) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h); const r = rnd(seed);
    for (let i = 0; i < bands; i++) {
      const y = r() * h, a = 0.08 + r() * 0.16; g.strokeStyle = dark; g.globalAlpha = a; g.lineWidth = 1 + r() * 4; g.beginPath();
      for (let x = 0; x <= w; x += 16) g.lineTo(x, y + Math.sin(x * 0.01 + i) * 6 + Math.sin(x * 0.043 + i * 3) * 2); g.stroke();
    }
    g.globalAlpha = 1;
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
const WOOD = woodTex('#9A6234', '#4A2A14', 3), WOODD = woodTex('#5E3519', '#2A140A', 5), WOODL = woodTex('#C89565', '#7A4E2A', 7), FLOOR = woodTex('#7E4E2A', '#3A200E', 9, 512, 512, 60);
export const mWood = toon('#FFFFFF', { map: WOOD }), mWoodD = toon('#FFFFFF', { map: WOODD }), mWoodL = toon('#FFFFFF', { map: WOODL }), mFloor = toon('#FFFFFF', { map: FLOOR });
export const mHead = toon('#FFFFFF', { map: woodTex('#D8A774', '#9C6A3C', 11, 256, 256, 18) });
export function paperTex(w, h, draw, o = {}) {
  return canvasTex(w, h, (g) => {
    g.fillStyle = o.bg ?? PAPER; g.fillRect(0, 0, w, h); const r = rnd(o.seed ?? 4);
    for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(120,80,40,${0.03 + r() * 0.05})`; g.fillRect(r() * w, r() * h, 2 + r() * 6, 2 + r() * 6); }
    const gr = g.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.3, w / 2, h / 2, Math.max(w, h) * 0.75); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(110,60,20,0.28)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    draw(g, w, h);
  });
}
// handwriting-like ink scribble lines
export function scribble(g, x, y, w, rows, gap, seed, o = {}) {
  const r = rnd(seed); g.strokeStyle = o.color ?? 'rgba(60,35,20,0.85)'; g.lineWidth = o.lw ?? 3;
  for (let i = 0; i < rows; i++) {
    let cx = x; const ww = w * (i === rows - 1 ? 0.55 : 0.85 + r() * 0.15); g.beginPath(); g.moveTo(cx, y + i * gap);
    while (cx < x + ww) { const s = 8 + r() * 14; g.quadraticCurveTo(cx + s / 2, y + i * gap - 6 - r() * 10, cx + s, y + i * gap + (r() - 0.5) * 3); cx += s; if (r() < 0.12) { cx += 14; g.moveTo(cx, y + i * gap); } }
    g.stroke();
  }
}
export function plane(w, h, tex, o = {}) {
  const m = mesh(new THREE.PlaneGeometry(w, h), o.basic ? new THREE.MeshBasicMaterial({ map: tex, transparent: !!o.alpha, alphaTest: o.alpha ? 0.05 : 0, side: THREE.DoubleSide }) : toon('#FFFFFF', { map: tex, transparent: !!o.alpha, alphaTest: o.alpha ? 0.05 : 0, side: THREE.DoubleSide }), { cast: o.cast ?? false, recv: o.recv ?? true, p: o.p, r: o.r, to: o.to });
  return m;
}

// ---------------------------------------------------------------- the docket box
// Interior floor at y = 0, x in [-3.6, 3.6], z in [-2.6, 2.6]. The lid stands open behind the back wall; its inner face is the stage backdrop.
export const BX = 3.6, BZ = 2.6, WALL = 2.0;
export function makeBox(scene, backdrop) {
  const g = new THREE.Group(); scene.add(g);
  box(BX * 2 + 0.6, 0.3, BZ * 2 + 0.6, mWood, { p: [0, -0.15, 0], to: g });                                  // bottom
  box(BX * 2, 0.02, BZ * 2, mFloor, { p: [0, 0.01, 0], to: g });                                              // inner floor
  box(0.3, WALL, BZ * 2 + 0.6, mWood, { p: [-BX - 0.15, WALL / 2, 0], to: g }); box(0.3, WALL, BZ * 2 + 0.6, mWood, { p: [BX + 0.15, WALL / 2, 0], to: g });
  box(BX * 2 + 0.6, WALL, 0.3, mWood, { p: [0, WALL / 2, -BZ - 0.15], to: g });
  box(BX * 2 + 0.6, 0.42, 0.3, mWood, { p: [0, 0.21, BZ + 0.15], to: g });                                    // low front lip
  // carved molding on the rim
  [[-BX - 0.15, 0], [BX + 0.15, 0]].forEach(([x]) => box(0.42, 0.1, BZ * 2 + 0.7, mWoodD, { p: [x, WALL + 0.05, 0], to: g }));
  box(BX * 2 + 0.8, 0.1, 0.42, mWoodD, { p: [0, WALL + 0.05, -BZ - 0.15], to: g }); box(BX * 2 + 0.8, 0.1, 0.42, mWoodD, { p: [0, 0.47, BZ + 0.15], to: g });
  for (let i = 0; i < 9; i++) sph(0.07, GOLD, { p: [-BX + 0.1 + i * (BX * 2 - 0.2) / 8, 0.25, BZ + 0.31], to: g, cast: false }, 10);   // brass studs
  // the lid: hinged at the back top edge, open and leaning back a little
  const lid = new THREE.Group(); lid.position.set(0, WALL, -BZ - 0.3); lid.rotation.x = -0.1; g.add(lid);
  box(BX * 2 + 0.6, 5.8, 0.26, mWood, { p: [0, 2.9, -0.13], to: lid });
  const bd = plane(BX * 2 - 0.2, 5.2, backdrop, { p: [0, 2.9, 0.02], to: lid }); bd.receiveShadow = true;
  [[0, 5.65, BX * 2 + 0.6, 0.3], [0, 0.15, BX * 2 + 0.6, 0.3]].forEach(([x, y, w, h]) => box(w, h, 0.12, mWoodD, { p: [x, y, 0.04], to: lid }));
  [[-BX - 0.15], [BX + 0.15]].forEach(([x]) => box(0.3, 5.8, 0.12, mWoodD, { p: [x, 2.9, 0.04], to: lid }));
  [[-BX - 0.15, 5.65], [BX + 0.15, 5.65], [-BX - 0.15, 0.15], [BX + 0.15, 0.15]].forEach(([x, y]) => sph(0.16, GOLD, { p: [x, y, 0.12], to: lid, cast: false }, 12));
  // the desk the box sits on
  box(40, 0.4, 30, mWoodD, { p: [0, -0.5, 0], to: g, cast: false });
  return { g, lid, bd };
}
export function courtWall() {
  return canvasTex(1024, 760, (g, w, h) => {
    g.fillStyle = '#6E2A22'; g.fillRect(0, 0, w, h);                                                          // oxblood drape
    for (let i = 0; i < 18; i++) { const x = i * w / 17; const gr = g.createLinearGradient(x - 30, 0, x + 30, 0); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(0.5, 'rgba(0,0,0,0.25)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - 30, 0, 60, h); }
    g.fillStyle = '#4A2A16'; g.fillRect(0, h - 210, w, 210); g.strokeStyle = '#2A170A'; g.lineWidth = 6;           // wainscot
    for (let i = 0; i < 6; i++) g.strokeRect(20 + i * (w - 40) / 6 + 10, h - 190, (w - 40) / 6 - 20, 160);
    g.fillStyle = '#E3C27A'; g.strokeStyle = '#2A170A'; g.lineWidth = 8;                                       // crest: a shield with a beetle, crossed keys above
    g.beginPath(); g.moveTo(w / 2 - 110, 130); g.lineTo(w / 2 + 110, 130); g.lineTo(w / 2 + 110, 290); g.quadraticCurveTo(w / 2, 400, w / 2 - 110, 290); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#3B7A3E'; g.beginPath(); g.ellipse(w / 2, 265, 44, 62, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.moveTo(w / 2, 205); g.lineTo(w / 2, 325); g.stroke();
    g.beginPath(); g.arc(w / 2, 190, 26, 0, 7); g.fill(); g.stroke();
    g.fillStyle = '#E3C27A'; g.font = 'italic 700 46px "Crimson Text", Georgia, serif'; g.textAlign = 'center'; g.fillText('JUSTITIA', w / 2, 100);
  });
}
export function alpsBackdrop(o = {}) {
  return canvasTex(1024, 760, (g, w, h) => {
    const sky = g.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, o.sepia ? '#E8D2A6' : '#BFD8E6'); sky.addColorStop(1, o.sepia ? '#F2E2C2' : '#F4E9CF'); g.fillStyle = sky; g.fillRect(0, 0, w, h);
    const ridge = (y0, amp, col, snow, seed) => {
      const r = rnd(seed); g.fillStyle = col; g.beginPath(); g.moveTo(0, h); let x = 0, pts = []; while (x <= w + 60) { pts.push([x, y0 - r() * amp]); x += 60 + r() * 90; }
      pts.forEach(([x, y]) => g.lineTo(x, y)); g.lineTo(w, h); g.closePath(); g.fill(); g.strokeStyle = 'rgba(40,25,15,0.6)'; g.lineWidth = 5; g.stroke();
      if (snow) { g.fillStyle = '#FFFFFF'; pts.forEach(([x, y], i) => { if (i && y < y0 - amp * 0.45) { g.beginPath(); g.moveTo(x - 34, y + 46); g.lineTo(x, y); g.lineTo(x + 34, y + 46); g.lineTo(x + 12, y + 34); g.lineTo(x, y + 48); g.lineTo(x - 14, y + 32); g.closePath(); g.fill(); } }); }
    };
    ridge(330, 230, o.sepia ? '#B49A78' : '#8FA3B8', true, 21); ridge(470, 160, o.sepia ? '#9C8462' : '#6E8A6A', false, 33); ridge(600, 110, o.sepia ? '#8A7454' : '#5E7A4E', false, 45);
    g.fillStyle = 'rgba(255,250,235,0.7)'; g.beginPath(); g.arc(200, 140, 54, 0, 7); g.fill();
  });
}

// ---------------------------------------------------------------- faceless wooden puppets
// Feet at the group origin, facing +z. Height about 1.55 at s = 1.
export function puppet(scene, o = {}) {
  const g = new THREE.Group(); scene.add(g); const s = o.s ?? 1; g.scale.setScalar(s);
  const robe = toon(o.robe ?? '#1E1A1C'), skin = mHead;
  const body = new THREE.Group(); g.add(body);
  cyl(0.2, 0.38, 1.0, robe, { p: [0, 0.5, 0], to: body }, 24);
  sph(0.3, robe, { p: [0, 0.98, 0], s: [1, 0.42, 0.75], to: body }, 20);
  if (o.trim) box(0.06, 0.9, 0.02, toon(o.trim), { p: [0, 0.5, 0.29], r: [0.17, 0, 0], to: body });
  if (o.bands) { box(0.07, 0.16, 0.02, flat('#F7F2E6'), { p: [-0.04, 0.9, 0.235], r: [0.1, 0, 0.06], to: body }); box(0.07, 0.16, 0.02, flat('#F7F2E6'), { p: [0.04, 0.9, 0.235], r: [0.1, 0, -0.06], to: body }); }
  if (o.belt) cyl(0.27, 0.28, 0.06, toon(o.belt), { p: [0, 0.68, 0], to: body });
  cyl(0.06, 0.07, 0.12, skin, { p: [0, 1.1, 0], to: body });
  const head = new THREE.Group(); head.position.set(0, 1.16, 0); body.add(head);
  sph(0.2, skin, { p: [0, 0.16, 0], s: [1, 1.12, 1], to: head });
  if (o.hat === 'biretta') { box(0.34, 0.13, 0.34, toon('#141214'), { p: [0, 0.37, 0], to: head }); sph(0.05, toon('#141214'), { p: [0, 0.47, 0], to: head }, 10); }
  else if (o.hat === 'judge') { cyl(0.19, 0.2, 0.26, toon(o.hatC ?? '#8E1F1F'), { p: [0, 0.41, 0], to: head }); cyl(0.215, 0.215, 0.05, toon(GOLD), { p: [0, 0.3, 0], to: head }); }
  else if (o.hat === 'cap') { sph(0.205, toon(o.hatC ?? '#5A3A22'), { p: [0, 0.2, 0], s: [1.04, 0.62, 1.04], to: head }, 18); }
  else if (o.hat === 'helmet') { sph(0.215, toon('#A7ADB4'), { p: [0, 0.22, 0], s: [1, 0.7, 1], to: head }, 18); cyl(0.29, 0.29, 0.03, toon('#A7ADB4'), { p: [0, 0.2, 0], to: head }); }
  else if (o.hat === 'hood') { sph(0.23, robe, { p: [0, 0.16, -0.03], s: [1.04, 1.16, 1.0], to: head }, 18); }
  const arm = (sx) => {
    const a = new THREE.Group(); a.position.set(sx * 0.27, 0.98, 0); body.add(a);
    cyl(0.07, 0.11, 0.52, robe, { p: [0, -0.26, 0], to: a }, 14); sph(0.07, skin, { p: [0, -0.56, 0], to: a }, 12);
    const hand = new THREE.Group(); hand.position.set(0, -0.58, 0); a.add(hand); return { a, hand };
  };
  const L = arm(-1), Rr = arm(1);
  const p = { g, body, head, L, R: Rr, s };
  // armL / armR: [raise forward, swing out]. nod: head pitch. tilt: body roll. bob: vertical hop. turn: yaw.
  p.set = (st = {}) => {
    const a = (st.armL ?? [0, 0.12]), b = (st.armR ?? [0, 0.12]);
    L.a.rotation.set(-a[0], 0, -a[1]); Rr.a.rotation.set(-b[0], 0, b[1]);
    head.rotation.set(st.nod ?? 0, st.look ?? 0, st.htilt ?? 0); body.rotation.set(st.lean ?? 0, 0, st.tilt ?? 0); body.position.y = st.bob ?? 0;
    g.rotation.y = st.turn ?? 0;
  };
  p.set(); return p;
}

// ---------------------------------------------------------------- cartoon weevils
// Facing +z, standing on y = 0. About 0.75 long at s = 1.
const mGreen = toon('#3FAF52'), mGreenD = toon('#2C8A3E'), mLeg = toon('#1D3A24'), mEye = flat('#FFFFFF'), mPupil = flat('#141414');
export function beetle(scene, o = {}) {
  const g = new THREE.Group(); scene.add(g); g.scale.setScalar(o.s ?? 1);
  const body = new THREE.Group(); body.position.y = o.mini ? 0.16 : 0.24; g.add(body);
  const shellL = new THREE.Group(), shellR = new THREE.Group(); shellL.position.set(-0.01, 0.06, 0.08); shellR.position.set(0.01, 0.06, 0.08); body.add(shellL, shellR);
  sph(0.3, mGreen, { p: [-0.15, 0, -0.18], s: [0.56, 0.56, 1.25], to: shellL }, 22); sph(0.3, mGreen, { p: [0.15, 0, -0.18], s: [0.56, 0.56, 1.25], to: shellR }, 22);
  sph(0.03, flat('#B9F2B0'), { p: [-0.16, 0.15, -0.12], s: [1.2, 0.6, 2.4], to: shellL, cast: false }, 8); sph(0.03, flat('#B9F2B0'), { p: [0.14, 0.15, -0.12], s: [1.2, 0.6, 2.4], to: shellR, cast: false }, 8);
  const head = new THREE.Group(); head.position.set(0, 0.04, 0.28); body.add(head);
  sph(0.2, mGreenD, { p: [0, 0, -0.04], s: [1, 0.75, 0.8], to: head }, 18);                        // pronotum
  sph(0.13, mGreenD, { p: [0, 0.02, 0.13], to: head }, 16);
  const snout = cone(0.055, 0.24, mGreenD, { p: [0, -0.04, 0.3], r: [Math.PI / 2 + 0.45, 0, 0], to: head }, 12);
  const eyes = [-1, 1].map(sx => {
    const e = new THREE.Group(); e.position.set(sx * 0.085, 0.13, 0.17); head.add(e);
    sph(0.085, mEye, { to: e, cast: false }, 16); const pu = sph(0.045, mPupil, { p: [0, 0, 0.06], to: e, cast: false }, 10);
    return { e, pu };
  });
  const parts = { g, body, shellL, shellR, head, eyes, snout, legs: [], wings: [] };
  if (!o.mini) {
    [-1, 1].forEach(sx => {
      const an = new THREE.Group(); an.position.set(sx * 0.07, 0.06, 0.2); head.add(an); an.rotation.set(-0.35, 0, -sx * 0.75);
      cyl(0.012, 0.012, 0.22, mLeg, { p: [0, 0.11, 0], to: an, cast: false }, 6); sph(0.03, mLeg, { p: [0, 0.23, 0], to: an, cast: false }, 8);
    });
    for (let i = 0; i < 6; i++) {
      const sx = i < 3 ? -1 : 1, zz = [0.22, 0.05, -0.12][i % 3];
      const lg = new THREE.Group(); lg.position.set(sx * 0.14, 0.0, zz); body.add(lg);
      cyl(0.02, 0.016, 0.3, mLeg, { p: [sx * 0.08, -0.12, 0], r: [0, 0, sx * 0.7], to: lg }, 6); parts.legs.push(lg);
    }
    [-1, 1].forEach(sx => {
      const wg = new THREE.Group(); wg.position.set(sx * 0.05, 0.12, 0.05); body.add(wg); wg.visible = false;
      mesh(new THREE.PlaneGeometry(0.34, 0.6), new THREE.MeshBasicMaterial({ color: 0xE8F6FF, transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false }), { p: [sx * 0.17, 0, -0.2], r: [-Math.PI / 2, 0, 0], to: wg, cast: false });
      parts.wings.push(wg);
    });
  }
  // look: [x, y] pupils, blink 0..1, nod, chew (snout bob), walk phase, fly 0..1, flap phase
  parts.set = (t, st = {}) => {
    const lk = st.look ?? [0, 0]; eyes.forEach(({ e, pu }) => { pu.position.set(lk[0] * 0.035, lk[1] * 0.03, 0.062); e.scale.set(1, st.blink ? 0.12 : (st.wide ? 1.18 : 1), 1); });
    head.rotation.set(st.nod ?? 0, st.turnH ?? 0, st.htilt ?? 0); snout.rotation.x = Math.PI / 2 + 0.45 + (st.chew ?? 0) * 0.3;
    const wk = st.walk ?? 0; parts.legs.forEach((lg, i) => { lg.rotation.x = Math.sin(wk + i * 2.1) * 0.5 * (st.walking ? 1 : 0); lg.rotation.z = st.fly ? (i < 3 ? -0.6 : 0.6) * st.fly : 0; });
    const fl = st.fly ?? 0; shellL.rotation.z = fl * 0.75; shellR.rotation.z = -fl * 0.75; shellL.rotation.x = shellR.rotation.x = -fl * 0.35;
    parts.wings.forEach((wg, i) => { wg.visible = fl > 0.3; wg.rotation.z = (i ? -1 : 1) * (0.35 + 0.55 * Math.sin(st.flap ?? t * 40)); });
    body.position.y = (o.mini ? 0.16 : 0.24) + (st.bob ?? 0); body.rotation.set(st.pitch ?? 0, 0, st.roll ?? 0);
  };
  parts.set(0); return parts;
}
// a blink every few seconds, different per beetle
export const blinkAt = (t, ph = 0) => (((t + ph * 1.37) % 3.1) > 2.98 ? 1 : 0);

// ---------------------------------------------------------------- props
export function lectern(scene, x, z, o = {}) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = o.ry ?? 0; scene.add(g);
  box(0.5, 0.95, 0.4, mWoodD, { p: [0, 0.475, 0], to: g }); box(0.66, 0.06, 0.54, mWood, { p: [0, 0.98, 0.02], r: [0.32, 0, 0], to: g });
  return g;
}
export function book(scene, o = {}) {                     // an open book: two pages on a spine, page textures swappable
  const g = new THREE.Group(); scene.add(g); const w = o.w ?? 0.5, h = o.h ?? 0.68;
  box(w * 2 + 0.06, 0.04, h + 0.06, toon(o.cover ?? '#6B1E1A'), { p: [0, 0.02, 0], to: g });
  const L = new THREE.Group(), Rr = new THREE.Group(); g.add(L, Rr);
  const mk = (tex) => mesh(new THREE.PlaneGeometry(w, h), toon('#FFFFFF', { map: tex, side: THREE.DoubleSide, transparent: true, alphaTest: 0.05 }), { cast: false, r: [-Math.PI / 2, 0, 0] });
  const pl = mk(o.left); pl.position.set(-w / 2, 0.055, 0); L.add(pl); const pr = mk(o.right); pr.position.set(w / 2, 0.055, 0); Rr.add(pr);
  const bl = box(w * 0.96, 0.025, h * 0.96, toon('#EFE2C4'), { p: [-w / 2, 0.03, 0], to: g }), br = box(w * 0.96, 0.025, h * 0.96, toon('#EFE2C4'), { p: [w / 2, 0.03, 0], to: g });
  const flip = new THREE.Group(); flip.position.y = 0.06; g.add(flip); const pf = mk(o.right); pf.position.set(w / 2, 0, 0); flip.add(pf); flip.visible = false;
  return { g, pl, pr, flip, pf, w, h, bl, br };
}
export function seal(scene) { const g = new THREE.Group(); scene.add(g); cyl(0.14, 0.15, 0.05, toon(RED), { p: [0, 0.025, 0], to: g }, 24); cyl(0.09, 0.09, 0.02, toon('#7A1C18'), { p: [0, 0.055, 0], to: g }, 20); return g; }
export function candle(to, x, y, z) { const g = new THREE.Group(); g.position.set(x, y, z); to.add(g); cyl(0.035, 0.035, 0.26, toon('#F4EBD6'), { p: [0, 0.13, 0], to: g }, 10); const f = glow(0xFFC864, 0.32, { p: [0, 0.31, 0], to: g }); return { g, f }; }
export function vineRow(scene, x0, x1, y, z, seed, list) {
  const r = rnd(seed); const n = Math.round((x1 - x0) / 0.42);
  cyl(0.012, 0.012, x1 - x0, toon('#5A3A22'), { p: [(x0 + x1) / 2, y + 0.42, z], r: [0, 0, Math.PI / 2], to: scene, cast: false }, 6);
  for (let i = 0; i <= n; i++) {
    const x = x0 + (x1 - x0) * i / n; if (i % 2 === 0) cyl(0.025, 0.03, 0.5, toon('#5A3A22'), { p: [x, y + 0.25, z], to: scene }, 6);
    const c = sph(0.17 + r() * 0.06, toon(r() < 0.5 ? '#4F9A3A' : '#62AC44'), { p: [x + (r() - 0.5) * 0.1, y + 0.4 + r() * 0.08, z + (r() - 0.5) * 0.08], s: [1.15, 0.9, 0.85], to: scene }, 12);
    c.userData.base = c.scale.clone(); c.userData.ph = r(); list.push(c);
    if (i % 2 === 1) for (let k = 0; k < 4; k++) sph(0.045, toon('#5B2E6E'), { p: [x + (k % 2 - 0.5) * 0.06, y + 0.24 - Math.floor(k / 2) * 0.06, z + 0.17], to: scene, cast: false }, 8);
  }
}
