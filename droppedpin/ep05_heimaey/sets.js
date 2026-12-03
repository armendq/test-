// Odd Postcards, Heimaey 1973 (OP-C1) sets: a fishing-boat deck at night, the miniature island with its harbour (schematic),
// the lava wall with the hose crews and the bulldozer (the hero image), and a cut-away of the lava front.
// Looking from +z toward -z, +x is the right of the screen. On the island north is -z and east is +x. One island unit is about 140 m.
import { THREE, toon, flat, mesh, box, cyl, sph, cone, canvasTex, glow, glowTex, V, rnd, lerp, clamp } from './core.js';

export const PAPER = 0xFFF1D6, TEAL = 0x1F6F78, SEA = 0x2E8A96, INKC = 0x1b1b2f, ROCK = 0x2A2422;
const plane = (w, h, mat, o) => mesh(new THREE.PlaneGeometry(w, h), mat, Object.assign({ cast: false, recv: false }, o));
export function puff(color, size, o = {}) {      // a soft, normally blended cloud sprite (steam, smoke, foam)
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color, transparent: true, depthWrite: false, fog: false, opacity: o.a ?? 0.6 }));
  s.scale.set(size, size, 1); if (o.p) s.position.set(...o.p); if (o.to) o.to.add(s); return s;
}
function smooth(pts, n = 64) {                    // closed smooth outline through [[x, z], ...]
  const c = new THREE.CatmullRomCurve3(pts.map(([x, z]) => new THREE.Vector3(x, 0, z)), true, 'catmullrom', 0.5);
  return c.getPoints(n).map(p => [p.x, p.z]);
}
export function slab(pts, h, mat, o = {}) {       // an extruded flat piece of land from world [x, z] points, top at y = h
  const s = new THREE.Shape(); pts.forEach(([x, z], i) => (i ? s.lineTo(x, -z) : s.moveTo(x, -z))); s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: !!o.bevel, bevelThickness: o.bevel ?? 0, bevelSize: o.bevel ?? 0, bevelSegments: 2, curveSegments: 4 });
  geo.rotateX(-Math.PI / 2); return mesh(geo, mat, o);
}
// ---------- lava surface: dark rock that glows through its cracks. k scales the glow.
function crackTex(seed, n) {
  const t = canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#000'; g.fillRect(0, 0, w, h); const r = rnd(seed); g.lineCap = g.lineJoin = 'round';
    for (let i = 0; i < n; i++) {
      let x = r() * w, y = r() * h; const pts = [[x, y]]; const a0 = r() * 6.28;
      for (let k = 0; k < 5; k++) { const a = a0 + (r() - 0.5) * 1.8; x += Math.cos(a) * (20 + r() * 46); y += Math.sin(a) * (20 + r() * 46); pts.push([x, y]); }
      for (const [ox, oy] of [[0, 0], [w, 0], [-w, 0], [0, h], [0, -h]]) {
        g.beginPath(); pts.forEach(([px, py], k) => (k ? g.lineTo(px + ox, py + oy) : g.moveTo(px + ox, py + oy)));
        g.shadowColor = '#FF5A14'; g.shadowBlur = 16; g.strokeStyle = '#FF7A1F'; g.lineWidth = 6 + r() * 10; g.stroke();
        g.shadowBlur = 0; g.strokeStyle = '#FFD27A'; g.lineWidth = 2.5; g.stroke();
      }
    }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(0.22, 0.22); return t;
}
export const HOT = crackTex(7, 20), HOT2 = crackTex(19, 13);
export const lavaMat = (k = 1, tex = HOT) => toon(0x2B2421, { emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: k });

// ---------- small things
export function house(to, x, z, o = {}) {
  const g = new THREE.Group(); const w = o.w ?? 0.62, d = o.d ?? 0.46, h = o.h ?? 0.4;
  g.wall = toon(o.wall ?? 0xF3E7CF); g.roof = toon(o.roof ?? 0xC8473A);
  box(w, h, d, g.wall, { p: [0, h / 2, 0], to: g });
  const R = 0.62 * d, rg = new THREE.CylinderGeometry(R, R, w * 1.06, 3); rg.rotateZ(Math.PI / 2); rg.rotateX(-Math.PI / 2);
  const rf = mesh(rg, g.roof, { to: g }); rf.scale.y = 0.62; rf.position.y = h + R * 0.5 * 0.62;
  if (o.church) { box(0.2, 0.75, 0.2, g.wall, { p: [-w / 2 - 0.02, 0.38, 0], to: g }); cone(0.17, 0.42, g.roof, { p: [-w / 2 - 0.02, 0.96, 0], to: g }, 4); }
  g.lamp = glow(0xFFD98A, 0.42, { p: [0.05, h * 0.55, d / 2 + 0.04], to: g, a: 0.9 }); g.lamp.visible = false;
  g.position.set(x, 0.2, z); g.rotation.y = o.rot ?? 0; g.userData = { x, z, h, w }; to.add(g); return g;
}
export function boat(s = 1, hull = 0x234A63) {    // a small fishing boat, bow toward +x
  const g = new THREE.Group();
  box(0.5 * s, 0.11 * s, 0.17 * s, toon(hull), { p: [0, 0.055 * s, 0], to: g }); box(0.13 * s, 0.11 * s, 0.13 * s, toon(hull), { p: [0.27 * s, 0.07 * s, 0], r: [0, Math.PI / 4, 0], to: g });
  box(0.48 * s, 0.025 * s, 0.15 * s, toon(0xD9B27A), { p: [0, 0.115 * s, 0], to: g });
  box(0.15 * s, 0.13 * s, 0.12 * s, toon(0xF3E7CF), { p: [-0.1 * s, 0.19 * s, 0], to: g }); box(0.17 * s, 0.025 * s, 0.14 * s, toon(0xC8473A), { p: [-0.1 * s, 0.265 * s, 0], to: g });
  cyl(0.009 * s, 0.009 * s, 0.3 * s, toon(0x3a2a20), { p: [0.08 * s, 0.27 * s, 0], to: g }, 6);
  g.lamp = glow(0xFFE7B0, 0.5 * s, { p: [0.08 * s, 0.44 * s, 0], to: g }); g.lamp2 = glow(0xFFC56A, 0.28 * s, { p: [-0.1 * s, 0.2 * s, 0.08 * s], to: g });
  return g;
}
export function fountains(scene, pts, o = {}) {   // a curtain of fire: stretched additive sprites along a fissure
  const it = pts.map(([x, z], i) => ({ x, z, ph: i * 1.7, a: glow(0xFF4A12, 2, { to: scene }), b: glow(0xFF9A2A, 1, { to: scene }), c: glow(0xFFF0B0, 0.6, { to: scene }) }));
  const emb = Array.from({ length: o.embers ?? 36 }, (_, i) => ({ s: glow(0xFFB84A, 0.16 * (o.s ?? 1), { to: scene }), i }));
  const sky = glow(0xFF5A1A, o.sky ?? 44, { to: scene, a: 0.55 });
  const S = o.s ?? 1, y0 = o.y ?? 0.2;
  return {
    it, set(t, k) {
      it.forEach((f) => {
        const h = S * k * (2.1 + 0.9 * Math.sin(t * 5.3 + f.ph) + 0.5 * Math.sin(t * 11.1 + f.ph * 2.3)); const on = k > 0.02; f.a.visible = f.b.visible = f.c.visible = on; if (!on) return;
        f.a.position.set(f.x, y0 + h * 0.5, f.z); f.a.scale.set(S * (1.3 + 0.9 * k), h * 1.7 + 0.4, 1);
        f.b.position.set(f.x, y0 + h * 0.48, f.z); f.b.scale.set(S * (0.7 + 0.5 * k), h * 1.35, 1);
        f.c.position.set(f.x, y0 + h * 0.3, f.z); f.c.scale.set(S * (0.42 + 0.2 * k), h * 0.9, 1);
      });
      emb.forEach(({ s, i }) => {
        const f = it[i % it.length], p = ((t * (0.5 + (i % 5) * 0.07) + i * 0.137) % 1), on = k > 0.05; s.visible = on; if (!on) return;
        const dx = ((i * 37) % 11 - 5) * 0.16 * S, dz = ((i * 53) % 9 - 4) * 0.14 * S;
        s.position.set(f.x + dx * p * 2.2, y0 + S * k * (5.5 * p - 4.6 * p * p) * 1.5, f.z + dz * p * 2.2); s.material.opacity = (1 - p) * 0.9;
      });
      const c = it[Math.floor(it.length / 2)]; sky.visible = k > 0.02; sky.position.set(c.x, y0 + 4 * S, c.z - 3 * S); sky.material.opacity = 0.5 * k;
    }
  };
}
export function steamJet(scene, n = 12, s = 1) {  // steam rising from one point: orange at the base, white above
  const ps = Array.from({ length: n }, (_, i) => ({ s: puff(0xffffff, 1, { to: scene }), i }));
  const base = glow(0xFF8A3A, 1.6 * s, { to: scene, a: 0.5 });
  return {
    set(t, x, y, z, k = 1, warm = 1) {
      base.visible = k > 0.02; base.position.set(x, y, z + 0.1); base.material.opacity = 0.42 * k * warm;
      ps.forEach(({ s: sp, i }) => {
        const p = (t * 0.33 + i / n + (i % 3) * 0.11) % 1; sp.visible = k > 0.02;
        sp.position.set(x + Math.sin(i * 2.4 + t * 0.6) * 0.5 * s * p + 0.5 * s * p, y + p * 7.5 * s, z + 0.35 * s + p * 0.8 * s);
        const sc = s * (0.9 + 4.6 * p); sp.scale.set(sc, sc, 1); sp.material.opacity = k * 0.5 * Math.sin(Math.PI * Math.min(1, p * 1.15)) ** 0.8;
        sp.material.color.setRGB(1, lerp(0.72, 0.97, Math.min(1, p * 2.2 + (1 - warm))), lerp(0.5, 0.95, Math.min(1, p * 2 + (1 - warm))));
      });
    }
  };
}
export function waterArc(scene, n = 16) {         // a hose jet: a thin tube plus droplets running along a parabola
  const mat = flat(0xE8F6FF, { transparent: true, opacity: 0.9 }); const dr = Array.from({ length: n }, () => sph(0.06, mat, { to: scene, cast: false, recv: false }, 8));
  let tube = null;
  return {
    set(t, a, b, lift = 1.2, k = 1) {
      const m = a.clone().lerp(b, 0.5); m.y += lift; const c = new THREE.QuadraticBezierCurve3(a, m, b);
      if (tube) { scene.remove(tube); tube.geometry.dispose(); }
      tube = mesh(new THREE.TubeGeometry(c, 14, 0.035, 5, false), mat, { to: scene, cast: false, recv: false }); tube.visible = k > 0.02;
      dr.forEach((d, i) => { const p = (t * 1.6 + i / n) % 1; d.visible = k > 0.02 && p < k; d.position.copy(c.getPoint(p)); d.scale.setScalar(0.7 + 0.8 * Math.sin(i * 1.7) ** 2); });
    }
  };
}
export function hoseLine(scene, pts, r = 0.035, color = 0xC9CDD4) {
  const c = new THREE.CatmullRomCurve3(pts); return mesh(new THREE.TubeGeometry(c, 40, r, 6, false), toon(color), { to: scene, recv: false });
}
export function bulldozer(s = 1) {                // a 1970s crawler with a front blade, bow toward +x
  const g = new THREE.Group(); const Y = toon(0xE8A21C), D = toon(0x2A2B30);
  [-1, 1].forEach(k => { box(1.5 * s, 0.34 * s, 0.26 * s, D, { p: [0, 0.17 * s, k * 0.42 * s], to: g }); cyl(0.17 * s, 0.17 * s, 0.26 * s, D, { p: [0.75 * s, 0.17 * s, k * 0.42 * s], r: [Math.PI / 2, 0, 0], to: g }, 12); cyl(0.17 * s, 0.17 * s, 0.26 * s, D, { p: [-0.75 * s, 0.17 * s, k * 0.42 * s], r: [Math.PI / 2, 0, 0], to: g }, 12); });
  box(1.25 * s, 0.38 * s, 0.6 * s, Y, { p: [0.05 * s, 0.5 * s, 0], to: g }); box(0.6 * s, 0.3 * s, 0.56 * s, Y, { p: [0.4 * s, 0.82 * s, 0], to: g });
  box(0.5 * s, 0.5 * s, 0.58 * s, Y, { p: [-0.35 * s, 0.92 * s, 0], to: g }); box(0.44 * s, 0.26 * s, 0.6 * s, toon(0x9ED8E8), { p: [-0.33 * s, 0.98 * s, 0], to: g }); box(0.58 * s, 0.06 * s, 0.66 * s, D, { p: [-0.35 * s, 1.2 * s, 0], to: g });
  cyl(0.035 * s, 0.035 * s, 0.4 * s, D, { p: [0.55 * s, 1.15 * s, 0.18 * s], to: g }, 8);
  g.blade = box(0.1 * s, 0.62 * s, 1.3 * s, toon(0xC9CDD4), { p: [1.05 * s, 0.34 * s, 0], r: [0, 0, -0.12], to: g });
  [-1, 1].forEach(k => box(0.5 * s, 0.07 * s, 0.07 * s, D, { p: [0.8 * s, 0.3 * s, k * 0.5 * s], to: g }));
  g.sparks = Array.from({ length: 7 }, (_, i) => glow(i % 2 ? 0xFF7A1F : 0xFFC56A, 0.5 * s, { p: [(-0.7 + i * 0.24) * s, 0.05 * s, (i % 2 ? 0.46 : -0.46) * s], to: g }));
  return g;
}

// =====================================================================================  THE DECK (frame 0)
export function makeDeck(scene) {
  const R = {}; const B = new THREE.Group(); scene.add(B); R.boat = B;
  // sea, with the fire's reflection as long orange streaks
  const st = canvasTex(256, 1024, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0B3A44'); gr.addColorStop(1, '#0B2630'); g.fillStyle = gr; g.fillRect(0, 0, w, h); const r = rnd(5); for (let i = 0; i < 420; i++) { const y = r() * h, x = r() * w; g.fillStyle = `rgba(255,${120 + Math.floor(r() * 80)},40,${0.25 + 0.6 * (1 - y / h) * r()})`; g.fillRect(x, y, 5 + r() * 22, 2 + r() * 4); } });
  R.sea = plane(160, 120, new THREE.MeshBasicMaterial({ map: st }), { r: [-Math.PI / 2, 0, 0], p: [0, -0.9, -50], to: scene });
  // the boat: plank deck, rails, a wheelhouse on the left with a lit window, a mast with a lamp
  const WOOD = toon(0xA9753F), WD = toon(0x6E4A2A), WH = toon(0x2E6E78), WH2 = toon(0xEFE4CC), RD = toon(0xB8432F);
  box(4.6, 0.3, 9, WOOD, { p: [0, -0.15, 0.5], to: B }); for (let i = -4; i <= 4; i++) box(0.03, 0.31, 9, WD, { p: [i * 0.5, -0.145, 0.5], to: B, cast: false });
  [-2.25, 2.25].forEach(x => { box(0.1, 0.8, 9, toon(0x234A63), { p: [x, 0.25, 0.5], to: B }); box(0.16, 0.08, 9, WD, { p: [x, 0.68, 0.5], to: B }); });
  const H = new THREE.Group(); H.position.set(-1.0, 0, -2.3); B.add(H); R.house = H;
  box(1.9, 1.05, 1.5, WH, { p: [0, 0.52, 0], to: H }); box(1.9, 0.5, 1.5, WH2, { p: [0, 2.3, 0], to: H }); box(2.1, 0.12, 1.75, RD, { p: [0, 2.6, 0], to: H });
  [-0.9, 0.9].forEach(x => box(0.14, 1.05, 0.14, WH, { p: [x, 1.55, 0.68], to: H }));
  box(1.9, 1.05, 0.08, toon(0x2B2118), { p: [0, 1.55, -0.7], to: H });                       // the dark back wall of the wheelhouse
  R.cabGlow = glow(0xFFD98A, 2.6, { p: [0, 1.6, 0.2], to: H, a: 0.32 });
  R.wheel = new THREE.Group(); R.wheel.position.set(0.5, 1.2, 0.66); R.wheel.scale.setScalar(0.72); H.add(R.wheel);
  mesh(new THREE.TorusGeometry(0.3, 0.035, 8, 20), WD, { to: R.wheel }); for (let i = 0; i < 6; i++) box(0.72, 0.035, 0.035, WD, { r: [0, 0, i * Math.PI / 6 * 2 / 2], to: R.wheel });
  cyl(0.05, 0.06, 5.2, WD, { p: [1.55, 2.6, -3.4], to: B }, 8); R.mastLamp = glow(0xFFE7B0, 1.3, { p: [1.55, 5.25, -3.4], to: B });
  box(0.5, 0.5, 0.5, toon(0x8A5E36), { p: [1.75, 0.25, -1.2], to: B }); box(0.7, 0.34, 0.5, toon(0x2E6E78), { p: [1.6, 0.17, -0.5], to: B });
  // the town behind: black roofs with a few lit windows, and the pier the boat just left
  const TN = new THREE.Group(); scene.add(TN); R.town = TN; const r = rnd(11); const dark = flat(0x16161f), dark2 = flat(0x21212c);
  for (let i = 0; i < 46; i++) {
    const x = -34 + i * 1.5 + r() * 0.6, w = 1.1 + r() * 0.9, h = 0.8 + r() * 1.3, z = -2 - r() * 5;
    box(w, h, 1, i % 3 ? dark : dark2, { p: [x, h / 2, z], to: TN, cast: false, recv: false });
    const rg = new THREE.CylinderGeometry(0.62, 0.62, w * 1.06, 3); rg.rotateZ(Math.PI / 2); rg.rotateX(-Math.PI / 2); const rf = mesh(rg, dark, { to: TN, cast: false, recv: false }); rf.scale.y = 0.7; rf.position.set(x, h + 0.2, z);
    if (r() > 0.45) glow(0xFFD98A, 0.7, { p: [x + (r() - 0.5) * 0.5, h * 0.55, z + 0.6], to: TN, a: 0.9 });
  }
  box(0.5, 2.6, 0.5, dark, { p: [-9, 1.3, -4], to: TN, cast: false }); cone(0.45, 1.6, dark, { p: [-9, 3.4, -4], to: TN, cast: false }, 4);
  box(90, 0.5, 3, flat(0x0F1118), { p: [0, -0.5, 0.5], to: TN, cast: false, recv: false });
  R.fire = fountains(TN, Array.from({ length: 15 }, (_, i) => [-24 + i * 3.4 + ((i * 7) % 3) * 0.6, -13 - ((i * 5) % 4) * 1.2]), { s: 2.5, embers: 44, sky: 70, y: 0.5 });
  return R;
}

// =====================================================================================  THE ISLAND (schematic miniature)
export const FISS = Array.from({ length: 13 }, (_, i) => [5.0 + i * 0.235, 0.35 + i * 0.68]);     // the fissure, east of the town
export const CONE = [6.4, 4.9];
export const GAP = { x: 3.55, zN: -3.0, zS: -0.9, zMid: -2.0 };                                   // the harbour entrance between the cliff mole and the south quay
const TONGUE0 = [5.6, 1.4], TONGUE1 = [3.95, -1.75];                                               // the lava tongue: root, and the tip where it stopped
export function makeIsland(scene) {
  const R = { houses: [], boats: [], crests: [], lanterns: [], fires: [], foam: [] };
  R.sea = plane(600, 600, flat(0x0E4650), { r: [-Math.PI / 2, 0, 0], p: [0, 0, 0], to: scene });
  R.calm = slab([[-9, -3.15], [3.4, -3.15], [3.4, -0.55], [-9, -0.55]], 0.02, flat(0x2E8A96), { to: scene, cast: false, recv: false }); R.calm.position.y = 0.005;
  R.landM = toon(0xB9B48A); R.cliffM = toon(0x5E6B4E);
  R.land = slab([[-16, -3.4], [-9, -3.4], [-9, -0.5], [3.3, -0.5], [4.7, -0.45], [6.1, 0.5], [8.3, 3.2], [10.0, 7], [10.1, 12], [7, 18], [-16, 18]], 0.2, R.landM, { to: scene });
  R.quay = box(12.3, 0.06, 0.34, toon(0x8A6A48), { p: [-2.85, 0.23, -0.36], to: scene });
  // Heimaklettur, the cliffs on the north side of the harbour
  R.cliff = new THREE.Group(); scene.add(R.cliff); const r = rnd(3);
  slab([[-16, -8.5], [3.0, -7.2], [3.5, -3.3], [-9, -3.2], [-16, -3.4]], 0.5, R.cliffM, { to: R.cliff });
  for (let i = 0; i < 22; i++) { const x = -15 + i * 0.84 + r() * 0.4, z = -4.3 - r() * 2.6, h = 0.9 + r() * 1.5 + (i > 14 ? 0.5 : 0); const c = cone(0.9 + r() * 0.7, h, R.cliffM, { p: [x, 0.45 + h / 2, z], to: R.cliff }, 5 + (i % 3)); c.rotation.y = r() * 3; }
  R.moleN = box(0.22, 0.26, 0.5, toon(0x8E8A84), { p: [GAP.x, 0.13, -3.2], to: scene }); R.moleS = box(0.22, 0.26, 0.7, toon(0x8E8A84), { p: [GAP.x, 0.13, -0.7], to: scene });
  // the town: rows of small houses, a church, two fish plants by the quay
  const WALL = [0xF3E7CF, 0xEADBC0, 0xF7EEDD, 0xE3D3B4, 0xDDE7E4], ROOF = [0xC8473A, 0x2A7F88, 0x8A8F98, 0xB8432F, 0x3E6E7A, 0x7A4A3A];
  for (let zi = 0; zi < 9; zi++) for (let xi = 0; xi < 15; xi++) {
    const x = -8.4 + xi * 0.84 + (r() - 0.5) * 0.16 + (zi % 2) * 0.2, z = 0.55 + zi * 0.78 + (r() - 0.5) * 0.14;
    if (x > 5.2 - z * 0.12 || (xi === 6 && zi === 3) || r() < 0.08) continue;
    const hs = house(scene, x, z, { wall: WALL[Math.floor(r() * WALL.length)], roof: ROOF[Math.floor(r() * ROOF.length)], w: 0.5 + r() * 0.16, h: 0.3 + r() * 0.16, rot: (r() - 0.5) * 0.2 });
    hs.userData.east = x > 1.25 + (z - 3) * 0.12; hs.userData.k = r(); R.houses.push(hs);
  }
  R.church = house(scene, -3.3, 2.95, { wall: 0xF7EEDD, roof: 0x2A7F88, w: 0.7, h: 0.5, church: true });
  R.plants = [box(1.5, 0.5, 0.6, toon(0xC9CDD4), { p: [1.6, 0.45, 0.18], to: scene }), box(1.2, 0.42, 0.55, toon(0xB7BBC2), { p: [-0.3, 0.41, 0.16], to: scene })];
  // the south of the island: the old cone Helgafell, fields and the airstrip
  R.helga = cone(2.5, 1.9, R.cliffM, { p: [2.6, 1.15, 11.8], to: scene }, 14);
  [[-6.5, 9.2, 2.6, 1.4, 0x8FA06A], [-2.6, 10.4, 2.2, 1.8, 0x9BAA72], [-8.2, 12.2, 3.0, 1.6, 0x7F9060], [-3.6, 13.6, 3.4, 1.5, 0x8FA06A], [-11, 9.5, 2.0, 2.4, 0x9BAA72], [6.2, 14.6, 2.4, 1.6, 0x7F9060]].forEach(([x, z, w, d, c]) => box(w, 0.03, d, toon(c), { p: [x, 0.215, z], r: [0, 0.1 * Math.sin(x), 0], to: scene, cast: false }));
  box(7.5, 0.03, 0.5, toon(0x7A7C80), { p: [-5.5, 0.22, 15.6], r: [0, 0.12, 0], to: scene, cast: false });
  R.beacons = [glow(0x4AE08A, 0.7, { p: [GAP.x, 0.5, -3.2], to: scene }), glow(0xFF4A3A, 0.7, { p: [GAP.x, 0.5, -0.7], to: scene })];
  // the fleet: moored along the quay in two rows; the way out goes through the entrance and north to the mainland
  for (let i = 0; i < 24; i++) { const b = boat(1.25, [0x234A63, 0x2E6E78, 0x7A3A30, 0x2B3A67][i % 4]); b.userData = { mx: -7.9 + (i % 12) * 0.9 + (i >= 12 ? 0.4 : 0) + (r() - 0.5) * 0.3, mz: (i >= 12 ? -1.6 : -0.95) + (r() - 0.5) * 0.22, rot: (r() - 0.5) * 0.5, i }; scene.add(b); R.boats.push(b); }
  R.path = (b) => new THREE.CatmullRomCurve3([V(b.userData.mx, 0.02, b.userData.mz), V(Math.min(2.2, b.userData.mx + 1.6), 0.02, -1.95), V(GAP.x + 0.4, 0.02, -2.05), V(9, 0.02, -2.5), V(17, 0.02, -4.6), V(32, 0.02, -11), V(70, 0.02, -30)], false, 'catmullrom', 0.4);
  R.boats.forEach(b => { b.userData.curve = R.path(b); });
  // the eruption: fissure, cone, lava lobes, ash
  R.fire = fountains(scene, FISS, { s: 0.9, embers: 30, sky: 26 });
  R.coneM = toon(0x4A2E2A); R.cone = cone(2.3, 2.1, R.coneM, { p: [CONE[0], 0.2, CONE[1]], to: scene }, 18); R.cone.geometry.translate(0, 1.05, 0);
  R.crater = glow(0xFF7A1F, 2.2, { p: [CONE[0], 2.5, CONE[1]], to: scene });
  R.lavaM = lavaMat(1.3); R.lavaM2 = lavaMat(1.3, HOT2);
  R.lobeA = slab(smooth([[4.6, 0.8], [6.6, 0.2], [9.2, 2.2], [10.6, 6.5], [9.6, 11.5], [6.8, 12.6], [4.9, 9.5], [4.2, 5]]), 0.55, R.lavaM, { to: scene, bevel: 0.06 });
  R.lobeTown = slab(smooth([[5.2, 0.5], [5.4, 7.6], [2.6, 7.9], [1.25, 5.6], [1.5, 2.6], [2.2, 0.75]]), 0.6, R.lavaM2, { to: scene, bevel: 0.06 });
  R.lobeSea = slab(smooth([[4.6, 0.9], [7.4, 2.6], [10.8, 4.5], [12.2, 0.5], [11.2, -3.6], [8.2, -4.9], [5.6, -3.4], [4.7, -1.2]]), 0.8, R.lavaM, { to: scene, bevel: 0.07 });
  // the tongue toward the entrance: built along +z from its root so that scale.z grows it
  const L = Math.hypot(TONGUE1[0] - TONGUE0[0], TONGUE1[1] - TONGUE0[1]); R.tongueL = L;
  R.tongue = new THREE.Group(); R.tongue.position.set(TONGUE0[0], 0, TONGUE0[1]); R.tongue.rotation.y = Math.atan2(TONGUE1[0] - TONGUE0[0], TONGUE1[1] - TONGUE0[1]); scene.add(R.tongue);
  slab(smooth([[-0.95, -0.5], [0.95, -0.5], [0.9, L * 0.55], [0.45, L * 0.93], [0, L], [-0.45, L * 0.93], [-0.9, L * 0.55]]), 0.7, R.lavaM2, { to: R.tongue, bevel: 0.07 });
  R.tip = glow(0xFF7A1F, 1.5, { to: scene });
  R.ashM = new THREE.MeshBasicMaterial({ color: 0x1E1C1F, transparent: true, opacity: 0.0, depthWrite: false });
  R.ash = slab(smooth([[-2.6, 0.3], [3.4, -0.3], [5.5, 1.2], [8, 4], [9, 11], [5, 12.5], [-1.2, 8.4]]), 0.02, R.ashM, { to: scene, cast: false, recv: false }); R.ash.position.y = 0.205;
  for (let i = 0; i < 5; i++) R.fires.push({ a: glow(0xFF6A1A, 0.9, { to: scene }), b: glow(0xFFD27A, 0.45, { to: scene }) });
  // people leaving with lanterns: dots running down the streets to the quay
  for (let i = 0; i < 46; i++) { const s = glow(0xFFE7B0, 0.3, { to: scene }); s.userData = { x: -8 + (i % 15) * 0.84 + 0.42, z0: 1.2 + ((i * 7) % 9) * 0.75, ph: (i * 0.173) % 1, sp: 0.16 + (i % 4) * 0.03 }; R.lanterns.push(s); }
  // wave crests outside the harbour (storm and the final shot)
  const cm = flat(0xF4FAFA, { transparent: true, opacity: 0.85 });
  for (let i = 0; i < 44; i++) { const c = box(1.2 + (i % 5) * 0.5, 0.05, 0.1, cm.clone(), { to: scene, cast: false, recv: false }); c.userData = { ph: (i * 0.137) % 1, lane: i, len: 1.2 + (i % 5) * 0.5 }; R.crests.push(c); }
  for (let i = 0; i < 26; i++) R.foam.push(puff(0xffffff, 1, { to: scene, a: 0 }));
  // the new coast for the final shot: where the storm hits the lava (points along the outer, eastern edge)
  R.coast = new THREE.CatmullRomCurve3([V(10.6, 0.3, 4.2), V(12.0, 0.3, 1.5), V(12.1, 0.3, -0.5), V(11.3, 0.3, -3.5), V(8.6, 0.3, -5.0)]);
  R.crag = new THREE.Group(); scene.add(R.crag); const cr = rnd(77), CM = [toon(0x2A2422), toon(0x35302D), toon(0x1F1B1A)];
  const edge = new THREE.CatmullRomCurve3([V(4.9, 0, 0.6), V(4.6, 0, -1.2), V(5.5, 0, -3.3), V(8.2, 0, -4.8), V(11.0, 0, -3.6)]);
  for (let i = 0; i < 90; i++) { const p = edge.getPointAt(cr()), sz = 0.22 + cr() * 0.42, inx = cr() * 1.6; const m = mesh(new THREE.IcosahedronGeometry(sz, 0), CM[i % 3], { p: [p.x + inx * 0.8 + (cr() - 0.5) * 0.3, 0.35 + cr() * 0.75, p.z + inx * 0.5 + (cr() - 0.5) * 0.3], to: R.crag }); m.rotation.set(cr() * 6, cr() * 6, cr() * 6); m.scale.set(1 + cr() * 0.6, 0.8 + cr() * 0.9, 1); }
  R.anchor = Array.from({ length: 24 }, (_, i) => (i < 13 ? [-7.6 + i * 0.78 + (cr() - 0.5) * 0.2, -0.95 + (cr() - 0.5) * 0.12, (cr() - 0.5) * 0.3] : [-6.5 + cr() * 7.5, -2.75 + cr() * 1.0, cr() * 6.28]));
  R.TONGUE = { root: TONGUE0, tip: TONGUE1 };
  return R;
}

// =====================================================================================  THE LAVA WALL (hero image). One unit is about 2.5 m: the wall is about 20 m, a man 0.72.
export const WALLH = 8;
export function makeHero(scene) {
  const R = { rocks: [], crews: [], glows: [] }; const r = rnd(29);
  R.ground = plane(160, 60, toon(0x25232A), { r: [-Math.PI / 2, 0, 0], p: [0, 0, 22], to: scene, recv: true });
  R.water = plane(200, 80, flat(0x0E4650), { r: [-Math.PI / 2, 0, 0], p: [0, -0.25, 56.5], to: scene });
  box(70, 0.5, 0.8, toon(0x6E5A44), { p: [0, -0.1, 16.2], to: scene });                              // the quay edge
  // the wall: a dark slope that glows through its cracks, rubble on it, and the plateau on top
  const wt = HOT.clone(); wt.repeat.set(15, 1.15); wt.needsUpdate = true; R.wallM = toon(0x241F1D, { emissive: 0xffffff, emissiveMap: wt, emissiveIntensity: 1.5 });
  R.wall = plane(120, 9.3, R.wallM, { p: [0, 4.0, -1.6], r: [-0.503, 0, 0], to: scene, recv: true }); R.wall.castShadow = true;
  const RM = [toon(0x2A2422), toon(0x35302D), toon(0x1F1B1A)];
  for (let i = 0; i < 230; i++) {
    const x = -30 + r() * 60, u = i < 40 ? r() * 0.08 : (i < 75 ? 0.96 + r() * 0.06 : r()), z = 0.9 - u * 4.4 + (r() - 0.5) * 0.5, y = u * WALLH + (r() - 0.5) * 0.4, s = i < 75 ? 0.5 + r() * 0.6 : 0.28 + r() * 0.5;
    const m = mesh(new THREE.IcosahedronGeometry(s, 0), RM[i % 3], { p: [x, Math.max(0.1, y), z], to: scene }); m.rotation.set(r() * 6, r() * 6, r() * 6); m.scale.set(1 + r() * 0.5, 0.7 + r() * 0.5, 1); m.userData = { x, y: Math.max(0.1, y), z, s, ph: r() }; R.rocks.push(m);
  }
  for (let i = 0; i < 60; i++) { const u = r(); const g = glow(i % 3 ? 0xFF5A14 : 0xFFA23A, 0.8 + r() * 1.4, { p: [-22 + r() * 44, 0.4 + u * (WALLH - 0.6), 1.2 - u * 4.3], to: scene, a: 0.6 }); g.userData = { ph: r() * 6, a: 0.3 + r() * 0.4 }; R.glows.push(g); }
  R.topM = lavaMat(1.3); R.topM.emissiveMap = HOT2.clone(); R.topM.emissiveMap.repeat.set(15, 7.5); R.topM.emissiveMap.needsUpdate = true;
  R.top = plane(120, 60, R.topM, { r: [-Math.PI / 2, 0, 0], p: [0, WALLH - 0.05, -33.7], to: scene, recv: true });
  R.rim = glow(0xFF5A14, 60, { p: [0, WALLH + 1, -30], to: scene, a: 0.35 });
  // houses the ash and the rubble have half swallowed
  [[-7.5, 2.4, 0.2], [-10.6, 4.6, -0.1], [6.8, 2.2, 0.15], [9.8, 5.2, -0.2], [-4.2, 9.5, 0.1], [4.4, 10.5, -0.12], [12.5, 9.5, 0.05], [-12, 10.2, 0.1]].forEach(([x, z, rot], i) => {
    const h = house(scene, x, z, { w: 3.4, d: 2.6, h: 2.4, wall: [0xE9DCC0, 0xDDE7E4, 0xEADBC0][i % 3], roof: [0xB8432F, 0x2A7F88, 0x8A8F98][i % 3], rot }); h.position.y = z < 6 ? -1.75 : -1.2; h.lamp.visible = false;
  });
  // the pipeline: from the quay across the ash, up a cleared ramp and out onto the lava
  R.pipe = hoseLine(scene, [V(8.5, 0.12, 16), V(9.5, 0.12, 9), V(12.5, 0.2, 3), V(13.5, 3.5, -0.5), V(12.5, WALLH + 0.12, -4.8), V(8, WALLH + 0.12, -7.6), V(1, WALLH + 0.12, -8.0), V(-3.5, WALLH + 0.12, -7.8)], 0.11, 0xD8DCE2);
  R.ramp = box(3.2, 0.5, 11, toon(0x3A3431), { p: [13.4, WALLH / 2 - 0.2, -0.6], r: [-0.66, 0, 0], to: scene });
  R.dozer = bulldozer(1.5); scene.add(R.dozer);
  R.pump = box(1.6, 0.9, 1.0, toon(0xC8473A), { p: [8.5, 0.45, 15], to: scene }); cyl(0.12, 0.12, 0.8, toon(0x2A2B30), { p: [8.9, 1.2, 15], to: scene }, 8);
  R.boat = boat(5.2); R.boat.position.set(-3.5, -0.2, 20.2); R.boat.rotation.y = 0.35; scene.add(R.boat);
  R.lamp = glow(0xFFE7B0, 2.2, { p: [3.5, 3.2, 15.8], to: scene }); cyl(0.05, 0.05, 3.2, toon(0x2A2B30), { p: [3.5, 1.6, 15.8], to: scene }, 6);
  return R;
}

// =====================================================================================  THE CUT-AWAY (mechanism)
// A slice through the lava front. The cut face is a canvas: glowing inside, grey rock where the seawater reached.
export function makeCut(scene) {
  const R = {}; const W = 6.4, Hh = 3.6;
  R.ground = plane(60, 30, toon(0x25232A), { r: [-Math.PI / 2, 0, 0], p: [0, 0, 4], to: scene, recv: true });
  R.c = document.createElement('canvas'); R.c.width = 1100; R.c.height = 620; R.g = R.c.getContext('2d');
  R.tex = new THREE.CanvasTexture(R.c); R.tex.colorSpace = THREE.SRGBColorSpace; R.tex.anisotropy = 8;
  R.face = plane(W, Hh, new THREE.MeshBasicMaterial({ map: R.tex }), { p: [0, Hh / 2, 1.5], to: scene });
  R.block = box(W, Hh, 3, toon(ROCK), { p: [0, Hh / 2, -0.01], to: scene });
  R.topM = lavaMat(1.2, HOT2); R.top = plane(W, 3, R.topM, { r: [-Math.PI / 2, 0, 0], p: [0, Hh + 0.01, 0], to: scene, recv: true });
  R.over = box(4.2, 1.0, 3, toon(0x241F1D), { p: [6, Hh + 0.5, 0], to: scene });                       // the flow that rides up over itself behind the cooled part
  R.overFace = plane(4.2, 1.0, flat(0xFF7A1F), { p: [6, Hh + 0.5, 1.51], to: scene });
  R.dozer = bulldozer(0.6); R.dozer.rotation.y = Math.PI; scene.add(R.dozer);
  R.pipe = hoseLine(scene, [V(-6.4, 0.08, 3.6), V(-4.4, 0.1, 2.6), V(-3.7, 1.8, 1.0), V(-3.0, Hh + 0.08, 0.5), V(-1, Hh + 0.08, 0.45), V(0.9, Hh + 0.08, 0.45)], 0.07, 0xD8DCE2);
  R.W = W; R.H = Hh; return R;
}
export function drawCut(R, t, cool, slow) {      // cool 0..1: how far the rock has grown; slow 0..1: how much the inside has slowed
  const g = R.g, w = 1100, h = 620; g.clearRect(0, 0, w, h);
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#FF9A2A'); gr.addColorStop(0.5, '#FF6A1A'); gr.addColorStop(1, '#D8380F'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.lineCap = 'round';                           // glowing swirls drifting toward the front (left); they stall as the rock grows
  for (let i = 0; i < 30; i++) {
    const y = 60 + (i * 97) % 520, sp = (1 - slow * 0.93) * (70 + (i % 5) * 18), x = ((i * 137 - t * sp) % (w + 200) + w + 200) % (w + 200) - 100;
    g.strokeStyle = `rgba(255,${205 + (i % 3) * 20},120,${0.55 - 0.25 * slow})`; g.lineWidth = 11; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 56, y - 16 + (i % 3) * 14, x + 120, y); g.stroke();
  }
  const r = rnd(41); const inX = 70 + cool * 430, dnY = 44 + cool * 250;   // the crust on top and the cooled rock, from the front inward and from the top down
  g.fillStyle = '#4B4744'; g.beginPath(); g.moveTo(0, 0); g.lineTo(w, 0); g.lineTo(w, 40);
  for (let x = w; x >= inX; x -= 40) { const k = clamp((820 - x) / 560); g.lineTo(x, 40 + (dnY - 40) * k * k + (r() - 0.5) * 22); }
  for (let y = dnY; y <= h; y += 36) g.lineTo(inX - (y - dnY) * 0.25 * cool + (r() - 0.5) * 30, y);
  g.lineTo(0, h); g.closePath(); g.fill();
  g.strokeStyle = '#2A2422'; g.lineWidth = 6; const r2 = rnd(43);
  for (let i = 0; i < 46; i++) { const x = r2() * inX * 0.95, y = r2() * h; if (x > inX - 40 && y > dnY) continue; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r2() - 0.5) * 80, y + (r2() - 0.5) * 80); g.stroke(); }
  g.fillStyle = 'rgba(255,190,90,0.4)'; g.fillRect(inX - 8, dnY, 16, h - dnY);
  g.strokeStyle = '#1b1b2f'; g.lineWidth = 14; g.strokeRect(7, 7, w - 14, h - 14);
  R.tex.needsUpdate = true;
}
