// THE HOUSE THAT KEEPS THINGS, story 2: The Dog's Collar (Talewend, fiction). The stage: sets, cast, props and light states.
// The look, the family and the house come from ../kit/. This file adds what only this story needs: the kitchen at night with its
// freezer and the camp on the floor, the back porch behind the door at the end of the hall, the poster, the shelter pen, the props.
// Fiction: the house, the family and the dog are invented. No real person, place, name, number or address is shown on any prop.
import { THREE, W, H, ctx, R, gl, clamp, lerp, seg, ease, eout, ein, V, vlerp, rnd, soft, basic, mesh, box, rbox, cyl, sph, cap, lathe, grp, canvasTex, glow, glowTex, camera, aim, project,
  nightScene, keyLight, moonLight, lampLight, motes, paint, setCaptions, headline, chip, endCard, finish, SEPIA, memoryFrame, roundRect, P, SERIF, SANS } from '../kit/core.js';
import { person, CAST, dog, collar, collarCrawl } from '../kit/cast.js';
import { downstairs, hall, kitchen, exterior, keepShelf, door, wall, frame as doorFrame, cardBox, plankTex, paperTex, bareTree, fence, STAIR, stepY, stepZ } from '../kit/sets.js';
export { THREE, W, H, ctx, R, clamp, lerp, seg, ease, eout, ein, V, vlerp, rnd, soft, basic, mesh, box, rbox, cyl, sph, cap, grp, canvasTex, glow, camera, aim, project, paint, headline, chip, endCard, finish, SEPIA, memoryFrame, roundRect, P, SERIF, SANS, collarCrawl, STAIR, stepY, stepZ };

await Promise.all([document.fonts.load('700 100px "Crimson Text"'), document.fonts.load('italic 600 58px "Crimson Text"'), document.fonts.load('700 40px "Inter"'), document.fonts.load('600 30px "Inter"')]); await document.fonts.ready;
export const TM = await (await fetch('./timing.json')).json(), CU = await (await fetch('./cuts.json')).json();
setCaptions(await (await fetch('./captions.json')).json());
export const T = (l, w) => { const v = TM.w[`${l}:${w}`]; if (v === undefined) throw new Error(`no word ${l}:${w}`); return v; };
export const E = (l, w) => { const v = TM.e[`${l}:${w}`]; if (v === undefined) throw new Error(`no word ${l}:${w}`); return v; };
export const C = CU.c, EV = CU.ev, NAMES = CU.names, DUR = CU.dur, END = CU.end, LAST = CU.last, PI = Math.PI;
const NEXT = {}; NAMES.forEach((n, i) => (NEXT[n] = i + 1 < NAMES.length ? C[NAMES[i + 1]] : END));
export const lin = (t, n) => seg(t, C[n], NEXT[n]);              // 0..1 through shot n
export const K = (t, n) => ease(lin(t, n));                      // the same, eased
export const U = (t, n) => t - C[n];                             // seconds into shot n
export const cam = camera(40);
export const fov = (f) => { if (cam.fov !== f) { cam.fov = f; cam.updateProjectionMatrix(); } };
export const shot = (k, p0, p1, l0, l1, roll = 0) => aim(cam, vlerp(p0, p1, k), vlerp(l0, l1 ?? l0, k), roll);
export const blink = (t, at, d = 0.14) => { const k = (t - at) / d; return k > 0 && k < 1 ? Math.sin(k * PI) : 0; };
export const pulse = (t, at, d = 0.3) => { const k = (t - at) / d; return k > 0 && k < 1 ? Math.sin(k * PI) : 0; };       // a quick up and down (a flinch, a jump)
export const after = (t, at, d = 0.25) => ease(seg(t, at, at + d));
export const into = (S, ...objs) => objs.forEach((o) => (S.scene ?? S).add(o.root ?? o.g ?? o));
export const hide = (...objs) => objs.forEach((o) => { const r = o.root ?? o.g ?? o; if (r.parent) r.parent.remove(r); });
const texMat = (tex, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ map: tex, roughness: 0.9, metalness: 0 }, o));
const skyTex = (stops) => canvasTex(64, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); stops.forEach(([p, c]) => gr.addColorStop(p, c)); g.fillStyle = gr; g.fillRect(0, 0, w, h); });

// ===================================================================================== the cast
export const kid = person(CAST.kid), kidN = person(CAST.kidNight), bro = person(CAST.brother), sis = person(CAST.sister), mom = person(CAST.mom), momN = person(CAST.momNight), dad = person(CAST.dad), dadN = person(CAST.dadNight);
export const mabel = dog(), pup = dog({ s: 0.52, headK: 1.22, grey: 0x8A6248 });
export const col = collar(), ring = collar();                 // the collar that crawls, and the same collar closed in a loose ring (on Mabel's neck, on the hook)
// the brother's theory: a pale dog made of mist. An outline with no teeth and no red eyes.
export const ghost = (() => { const d = dog(); const m = new THREE.MeshBasicMaterial({ color: 0xBFD6FF, transparent: true, opacity: 0.3, depthWrite: false, fog: false });
  d.root.traverse((o) => { if (o.isMesh) { o.material = m; o.castShadow = false; o.receiveShadow = false; } }); d.eyes.forEach((e) => (e.g.visible = false));
  const halo = glow(0xBFD6FF, 2.2, { p: [0, 0.35, 0], a: 0.3 }); d.root.add(halo); const wisps = [...Array(9)].map((_, i) => { const w = glow(0xCFE0FF, 0.5 + (i % 3) * 0.25, { a: 0.14 }); d.root.add(w); return w; });
  d.mist = (t, a = 1) => { m.opacity = 0.32 * a; halo.material.opacity = 0.3 * a; wisps.forEach((w, i) => { w.position.set(Math.sin(t * 0.9 + i * 2.1) * 0.3, 0.12 + ((t * 0.12 + i * 0.13) % 0.7), Math.cos(t * 0.7 + i * 1.3) * 0.36); w.material.opacity = 0.13 * a; }); return d; };
  return d; })();
export const fill = new THREE.PointLight(0xFFC890, 0, 3.2, 1.6), fill2 = new THREE.PointLight(0x9FB6F2, 0, 4, 1.6), colGold = new THREE.PointLight(P.gold, 0, 1.4, 1.8);
// people on the floor
export const sitOn = (f, x, z, ry, p = {}) => { f.legs(true); return f.at(x, f.h * 0.045 - f.legLen, z, ry).pose(Object.assign({ legL: { f: 1.5, o: 0.5, k: 2.2 }, legR: { f: 1.5, o: 0.5, k: 2.2 } }, p)); };
export const kneelY = (f) => f.h * 0.04 - f.legLen * 0.48;
export const kneel = (f, x, z, ry, p = {}) => { f.legs(true); return f.at(x, kneelY(f), z, ry).pose(Object.assign({ legL: { f: 0.1, k: PI / 2 + 0.75 }, legR: { f: 0.1, k: PI / 2 + 0.75 } }, p)); };
// lying on the back, head toward the direction ry points away from (feet at x, z)
export const lay = (f, x, y, z, ry, p = {}) => { f.legs(true); f.pose(p); f.root.position.set(x, y, z); f.root.quaternion.setFromEuler(new THREE.Euler(0, ry, 0)).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-PI / 2, 0, 0))); return f; };
export const walkLegs = (ph, amp = 0.42) => ({ legL: { f: Math.sin(ph) * amp, k: Math.max(0, -Math.cos(ph)) * amp * 1.2 }, legR: { f: -Math.sin(ph) * amp, k: Math.max(0, Math.cos(ph)) * amp * 1.2 } });

// ===================================================================================== props
// a flashlight: the lamp end points along +z
export const flash = (() => { const g = grp(); cyl(0.022, 0.022, 0.16, soft(0xC23B2E, { roughness: 0.5 }), { r: [PI / 2, 0, 0], to: g }, 12); cyl(0.034, 0.024, 0.05, soft(0x8A8F98, { roughness: 0.35, metalness: 0.6 }), { p: [0, 0, 0.1], r: [PI / 2, 0, 0], to: g }, 14);
  const lens = mesh(new THREE.CircleGeometry(0.03, 16), basic(0xFFF2C8), { p: [0, 0, 0.126], to: g, cast: false, recv: false }); const hl = glow(0xFFE2A0, 0.5, { p: [0, 0, 0.15], a: 0.7, to: g });
  const sp = new THREE.SpotLight(0xFFE2B0, 0, 9, 0.5, 0.6, 1.3); sp.position.set(0, 0, 0.12); sp.target.position.set(0, 0, 2); g.add(sp); g.add(sp.target); const pl = new THREE.PointLight(0xFFD9A0, 0, 2.6, 1.6); pl.position.set(0, 0, 0.2); g.add(pl);
  return { g, on: (k, i = 60) => { lens.material.color.set(0x2A2620).lerp(new THREE.Color(0xFFF2C8), clamp(k)); hl.material.opacity = 0.7 * clamp(k); sp.intensity = i * k; pl.intensity = 2.2 * k; } }; })();
export const stick = (() => { const g = grp(); rbox(0.03, 1.25, 0.022, soft(0xC9A66B), { p: [0, 0.625, 0], to: g, rad: 0.008 }); rbox(0.03, 0.07, 0.3, soft(0x2A2A30), { p: [0, 0.03, 0.13], r: [0.12, 0, 0], to: g, rad: 0.01 }); rbox(0.036, 0.2, 0.028, soft(0x2A2A30), { p: [0, 1.15, 0], to: g, rad: 0.01 }); return g; })();      // a hockey stick (origin at the blade)
export const pan = (() => { const g = grp(), m = soft(0x2E3038, { roughness: 0.45, metalness: 0.5 }); cyl(0.15, 0.13, 0.04, m, { p: [0, 0.42, 0], r: [PI / 2, 0, 0], to: g }, 20); cyl(0.135, 0.12, 0.012, soft(0x1A1B20), { p: [0, 0.42, 0.016], r: [PI / 2, 0, 0], to: g }, 20); rbox(0.03, 0.3, 0.02, soft(0x4A3324), { p: [0, 0.14, 0], to: g, rad: 0.008 }); return g; })();   // a frying pan held by its handle (origin at the grip)
export const tin = (() => { const g = grp(), red = soft(0xB6402E, { roughness: 0.4, metalness: 0.3 }), gold = soft(0xD9B45A, { roughness: 0.35, metalness: 0.6 }); cyl(0.105, 0.105, 0.1, red, { p: [0, 0.05, 0], to: g }, 24); cyl(0.107, 0.107, 0.012, gold, { p: [0, 0.03, 0], to: g }, 24);
  for (let i = 0; i < 6; i++) sph(0.014, soft(0xE8D7B0), { p: [Math.sin(i * 1.047) * 0.106, 0.066, Math.cos(i * 1.047) * 0.106], s: [1, 1, 0.3], r: [0, i * 1.047, 0], to: g, cast: false });
  const lid = grp({ p: [0, 0.1, 0], to: g }); cyl(0.11, 0.11, 0.022, gold, { p: [0, 0.011, 0], to: lid }, 24); cyl(0.09, 0.1, 0.012, red, { p: [0, 0.028, 0], to: lid }, 24); sph(0.016, gold, { p: [0, 0.04, 0], to: lid }); return { g, lid }; })();
export const basket = (() => { const g = grp(), m = soft(0xD9C29A, { roughness: 0.95, side: THREE.DoubleSide }), dk = soft(0xA88E62, { roughness: 0.95 });
  mesh(new THREE.CylinderGeometry(0.3, 0.24, 0.5, 24, 1, true), m, { p: [0, 0.25, 0], to: g }); cyl(0.24, 0.24, 0.012, m, { p: [0, 0.006, 0], to: g }, 24);
  for (const y of [0.1, 0.22, 0.34]) mesh(new THREE.TorusGeometry(0.255 + y * 0.12, 0.007, 5, 24), dk, { p: [0, y, 0], r: [PI / 2, 0, 0], to: g, cast: false }); mesh(new THREE.TorusGeometry(0.302, 0.016, 6, 24), dk, { p: [0, 0.5, 0], r: [PI / 2, 0, 0], to: g });
  for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; cyl(0.005, 0.005, 0.5, dk, { p: [Math.sin(a) * 0.272, 0.25, Math.cos(a) * 0.272], r: [Math.cos(a) * 0.12, 0, -Math.sin(a) * 0.12], to: g, cast: false }, 5); } return g; })();   // a laundry basket (origin at its base; turned over, it is a trap)
export const spoon = (() => { const g = grp(), m = soft(0xC9A06A, { roughness: 0.8 }); cyl(0.009, 0.011, 0.26, m, { p: [0, 0.13, 0], to: g }, 8); sph(0.03, m, { p: [0, 0.285, 0], s: [0.9, 1.25, 0.4], to: g }); return g; })();
export const sausage = (() => { const g = grp(); cap(0.022, 0.1, soft(0xB5563E, { roughness: 0.5 }), { p: [0, -0.07, 0], r: [0, 0, 0.25], to: g }); for (const s of [-1, 1]) sph(0.008, soft(0x6A2E22), { p: [s * 0.018 * 0.25 + s * 0.0, -0.07 + s * 0.072, 0], to: g, cast: false });
  const str = cyl(0.0025, 0.0025, 1, soft(0xE8E0D0), { p: [0, 0.5, 0], to: g, cast: false }, 5); return { g, string: (len) => { str.scale.y = len; str.position.y = len / 2; } }; })();   // a sausage on a string (origin at the knot)
export const crayon = (() => { const g = grp(), m = soft(0x6A3FA0, { roughness: 0.6 }); cyl(0.008, 0.008, 0.07, m, { p: [0, 0.045, 0], to: g }, 8); mesh(new THREE.ConeGeometry(0.008, 0.02, 8), m, { p: [0, 0.0, 0], r: [PI, 0, 0], to: g, cast: false }); return g; })();
// the sister's note: wobbly capitals in crayon, drawn stroke by stroke (k = 0..1)
const NOTE = ['PLEASE', 'PICK A', 'DIFFERENT', 'DOG'];
export const noteTex = canvasTex(512, 640, (g, w, h) => { g.fillStyle = '#F2ECD8'; g.fillRect(0, 0, w, h); });
export function drawNote(k) { const g = noteTex.userData.g, w = 512, h = 640, r = rnd(4); g.fillStyle = '#F2ECD8'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(120,150,190,0.25)'; g.lineWidth = 2; for (let y = 70; y < h; y += 44) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
  const total = NOTE.join('').length; let n = 0; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  NOTE.forEach((line, li) => { const size = li === 2 ? 84 : 104, y = 96 + li * 118, cw = size * 0.64, x0 = w / 2 - (line.length - 1) * cw / 2;
    [...line].forEach((ch, ci) => { const jx = (r() - 0.5) * 10, jy = (r() - 0.5) * 16, ja = (r() - 0.5) * 0.24; if (n++ >= Math.round(k * total)) return; if (ch === ' ') return; g.save(); g.translate(x0 + ci * cw + jx, y + jy); g.rotate(ja); g.font = `700 ${size}px "Inter"`; g.fillStyle = li === 3 ? '#B5361F' : '#5A3894'; g.globalAlpha = 0.9; g.fillText(ch, 0, 0); g.restore(); }); });
  if (k >= 1) { g.save(); g.translate(w / 2, 545); g.strokeStyle = '#8A5A30'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.ellipse(0, 0, 64, 34, 0, 0, 7); g.stroke(); g.beginPath(); g.arc(78, -22, 26, 0, 7); g.stroke(); for (const x of [-40, -12, 22, 46]) { g.beginPath(); g.moveTo(x, 30); g.lineTo(x - 2, 62); g.stroke(); } g.beginPath(); g.moveTo(-62, -10); g.lineTo(-92, -40); g.stroke(); g.beginPath(); g.moveTo(96, -42); g.lineTo(104, -62); g.stroke();
    g.strokeStyle = '#B5361F'; g.lineWidth = 8; g.beginPath(); g.moveTo(-150, -34); g.lineTo(150, 40); g.moveTo(150, -34); g.lineTo(-150, 40); g.stroke(); g.restore(); }       // her drawing: a dog, crossed out
  noteTex.needsUpdate = true; }
export const note = mesh(new THREE.PlaneGeometry(0.3, 0.375), texMat(noteTex, { roughness: 0.95 }), { r: [-PI / 2, 0, 0], cast: false });
// chewed collars (blue, green, yellow, purple, orange): short bitten straps
const chewM = [0x2E6FB0, 0x3E9A5A, 0xD9B43A, 0x8A4FB0, 0xD9742E].map((c) => soft(c, { roughness: 0.7 }));
export const chewed = (i) => { const g = grp(); mesh(new THREE.TorusGeometry(0.075, 0.011, 6, 18, 3.6 + (i % 3) * 0.5), chewM[i % 5], { r: [PI / 2, 0, i * 1.3], s: [1, 1, 0.5], to: g }); sph(0.014, soft(0xC9CED6, { metalness: 0.6, roughness: 0.3 }), { p: [0.075, 0, 0], s: [1, 0.5, 1.2], to: g, cast: false });
  for (let k = 0; k < 3; k++) sph(0.008, chewM[i % 5], { p: [Math.cos(3.6 + (i % 3) * 0.5 + i * 1.3 + k * 0.08) * 0.075, 0.004 * k, -Math.sin(3.6 + (i % 3) * 0.5 + i * 1.3) * 0.075 + (k - 1) * 0.008], to: g, cast: false }); return g; };
export const shoebox = (() => { const g = grp(); const b = cardBox(0.34, 0.13, 0.22, { open: true, label: false, color: 0x8FA6B8, seed: 3 }); g.add(b);
  [[-0.08, 0.1, -0.03, 0.3, 0.4], [0.07, 0.11, 0.04, -0.4, 1.3], [0.0, 0.15, 0.0, 0.9, 2.2], [-0.03, 0.13, 0.06, -0.2, 3.0], [0.1, 0.16, -0.04, 0.5, 0.2]].forEach(([x, y, z, rx, ry], i) => { const c = chewed(i); c.position.set(x, y, z); c.rotation.set(rx, ry, 0.3 * i); g.add(c); }); return g; })();
export const mouthCollar = chewed(0);                      // the one still in her mouth
// Mabel's bed: a round cushion with a soft rim
export const bed = (() => { const g = grp(); mesh(new THREE.TorusGeometry(0.36, 0.1, 10, 28), soft(0x3F6E80, { roughness: 1 }), { p: [0, 0.1, 0], r: [PI / 2, 0, 0], to: g }); sph(0.36, soft(0xD1BC92, { roughness: 1 }), { p: [0, 0.07, 0], s: [1, 0.22, 1], to: g }); mesh(new THREE.TorusGeometry(0.36, 0.012, 5, 28), soft(0xE8DCC0), { p: [0, 0.195, 0], r: [PI / 2, 0, 0], to: g, cast: false }); return g; })();
// the bathrobe belt: a soft loop round Mabel's CHEST behind her front legs (never the neck), the other end round the child's wrist
const beltM = soft(0xD9CFF0, { roughness: 1 });
export const chestLoop = (() => { const g = grp(); mesh(new THREE.TorusGeometry(0.152, 0.015, 8, 26), beltM, { to: g }); sph(0.026, beltM, { p: [0, 0.158, 0], s: [1.3, 0.8, 1], to: g }); g.position.set(0, 0.012, 0.085); mabel.body.add(g); g.visible = false; return g; })();
const beltSeg = [...Array(16)].map(() => cap(0.012, 0.05, beltM, {}));
export const wristLoop = (() => { const m = mesh(new THREE.TorusGeometry(0.048, 0.013, 6, 16), beltM, { r: [PI / 2, 0, 0] }); return m; })();
export function setBelt(S, a, b, sag = 0.18) { const n = beltSeg.length, pt = (k) => { const u = k / n, p = vlerp(a, b, u); p.y -= Math.sin(u * PI) * sag; p.y = Math.max(0.014, p.y); return p; };
  beltSeg.forEach((m, k) => { const p0 = pt(k), p1 = pt(k + 1), d = p1.clone().sub(p0); m.position.copy(p0).add(p1).multiplyScalar(0.5); m.scale.set(1, d.length() / 0.074 * 1.05, 1); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); (S.scene ?? S).add(m); }); }
export const chestPoint = () => { mabel.root.updateMatrixWorld(true); return mabel.body.localToWorld(V(0, 0.175, 0.085)); };
// blankets and pillows
export const quilt = (w, d, c, o = {}) => rbox(w, 0.07, d, soft(c, { roughness: 1 }), Object.assign({ rad: 0.03 }, o));
export const pillow = (c = 0xE6DFD0, o = {}) => rbox(0.5, 0.13, 0.34, soft(c, { roughness: 1 }), Object.assign({ rad: 0.06 }, o));

// ===================================================================================== the kitchen (kit set, dressed for this story)
export const KT = kitchen();
KT.places.forEach((p) => (p.visible = false)); KT.tb.position.set(1.78, 0, -0.5); KT.tb.rotation.y = PI / 2; KT.chairs.forEach((c, i) => { c.visible = i < 2; }); KT.chairs[0].position.set(1.05, 0, -0.85); KT.chairs[0].rotation.y = PI / 2; KT.chairs[1].position.set(1.05, 0, -0.1); KT.chairs[1].rotation.y = PI / 2;
const tileTex = canvasTex(128, 128, (g, w, h) => { for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { g.fillStyle = (i + j) % 2 ? '#B9B4A6' : '#7C8AA0'; g.fillRect(i * 64, j * 64, 64, 64); } g.strokeStyle = 'rgba(40,44,60,0.55)'; g.lineWidth = 3; g.strokeRect(0, 0, 64, 64); g.strokeRect(64, 64, 64, 64); g.strokeRect(64, 0, 64, 64); g.strokeRect(0, 64, 64, 64); }, { repeat: [8.5, 8.5] });
mesh(new THREE.PlaneGeometry(5, 5), texMat(tileTex, { roughness: 0.5 }), { r: [-PI / 2, 0, 0], p: [0, 0.004, 0], to: KT.scene, cast: false });
// the fridge with its freezer on top, against the left wall: doors face +x
export const FR = (() => { const g = grp({ p: [-2.12, 0, -0.9], to: KT.scene }), enamel = soft(0xC9DCD2, { roughness: 0.4 }), chrome = soft(0xC9CED6, { roughness: 0.25, metalness: 0.7 }), inM = new THREE.MeshStandardMaterial({ color: 0xDCEBF6, emissive: 0x9FCBEE, emissiveIntensity: 0, roughness: 0.6 });
  rbox(0.7, 1.22, 0.76, enamel, { p: [0, 0.61, 0], to: g, rad: 0.03 }); rbox(0.05, 1.12, 0.72, enamel, { p: [0.375, 0.64, 0], to: g, rad: 0.02 }); cyl(0.012, 0.012, 0.4, chrome, { p: [0.415, 0.85, 0.28], to: g }, 8);
  box(0.04, 0.66, 0.76, enamel, { p: [-0.33, 1.57, 0], to: g }); box(0.7, 0.04, 0.76, enamel, { p: [0, 1.88, 0], to: g }); box(0.7, 0.04, 0.76, enamel, { p: [0, 1.24, 0], to: g }); for (const s of [-1, 1]) box(0.7, 0.66, 0.04, enamel, { p: [0, 1.57, s * 0.36], to: g });
  box(0.02, 0.6, 0.68, inM, { p: [-0.3, 1.56, 0], to: g, cast: false }); box(0.6, 0.012, 0.68, inM, { p: [0, 1.262, 0], to: g, cast: false }); for (const s of [-1, 1]) box(0.6, 0.6, 0.012, inM, { p: [0, 1.56, s * 0.335], to: g, cast: false });
  for (const [x, z, r] of [[-0.18, -0.2, 0.07], [-0.2, 0.18, 0.05], [0.1, -0.24, 0.045]]) sph(r, soft(0xF2F8FC, { roughness: 0.9 }), { p: [x, 1.27, z], s: [1.4, 0.5, 1.2], to: g, cast: false });       // frost
  const dr = grp({ p: [0.35, 1.25, -0.38], to: g }); rbox(0.05, 0.62, 0.76, enamel, { p: [0.025, 0.31, 0.38], to: dr, rad: 0.02 }); cyl(0.012, 0.012, 0.3, chrome, { p: [0.065, 0.2, 0.66], to: dr }, 8);
  const draw = canvasTex(200, 260, (c, w, h) => { c.fillStyle = '#F4EEDC'; c.fillRect(0, 0, w, h); c.lineCap = 'round'; c.strokeStyle = '#8A5A30'; c.lineWidth = 7; c.beginPath(); c.ellipse(100, 150, 46, 26, 0, 0, 7); c.stroke(); c.beginPath(); c.arc(152, 126, 20, 0, 7); c.stroke(); for (const x of [70, 90, 118, 134]) { c.beginPath(); c.moveTo(x, 172); c.lineTo(x, 200); c.stroke(); } c.beginPath(); c.moveTo(56, 140); c.lineTo(34, 116); c.stroke();
    c.strokeStyle = '#D9A21E'; c.lineWidth = 8; c.beginPath(); c.arc(40, 44, 20, 0, 7); c.stroke(); c.strokeStyle = '#3E8A4A'; c.beginPath(); c.moveTo(10, 214); c.lineTo(190, 214); c.stroke(); c.strokeStyle = '#B5361F'; c.beginPath(); c.moveTo(96, 62); c.bezierCurveTo(70, 30, 120, 30, 100, 62); c.stroke(); });
  mesh(new THREE.PlaneGeometry(0.2, 0.26), texMat(draw), { p: [0.402, 0.82, -0.08], r: [0, PI / 2, 0.06], to: g, cast: false }); sph(0.014, soft(0xB5361F), { p: [0.404, 0.94, -0.08], s: [0.4, 1, 1], to: g, cast: false });
  const cold = new THREE.PointLight(0xBFE2FF, 0, 5.5, 1.3); cold.position.set(0.85, 1.55, 0); g.add(cold); const coldGlow = glow(0xCFEAFF, 1.5, { p: [0.36, 1.56, 0], a: 0, to: g });
  const puffs = [...Array(16)].map((_, i) => glow(0xDCEEFF, 0.4 + (i % 4) * 0.14, { a: 0, to: g }));
  // open(k): the freezer door swings out (k = 0..1); cold(k, t): the light inside and the mist that pours down the front
  return { g, door: dr, open: (k) => { dr.rotation.y = k * 1.85; }, cold: (k, t) => { inM.emissiveIntensity = 0.55 * k; cold.intensity = 7 * k; coldGlow.material.opacity = 0.3 * k;
      puffs.forEach((p, i) => { const u = ((t * 0.5 + i / 16) % 1); p.position.set(0.3 + u * 0.75 + Math.sin(i * 2.4) * 0.08, 1.5 - u * u * 1.45, Math.sin(i * 1.7 + t) * 0.3); p.material.opacity = 0.3 * k * Math.sin(u * PI); }); } }; })();
// the wall with the doorway to the hall (shown only when a shot looks at it), and the dark hall behind it
KT.front = (() => { const g = grp({ to: KT.scene }), wm = texMat(paperTex([3, 1], [150, 132, 104], 23)); wall(g, 'x', 2.5, -2.5, 2.5, 2.6, wm, [{ a0: -0.5, a1: 0.5, y0: 0, y1: 2.05 }]); doorFrame(g, 'x', 2.5, -0.5, 0.5, 2.05, 0x4A3628);
  mesh(new THREE.PlaneGeometry(1.2, 3), texMat(plankTex([1, 2], 17)), { r: [-PI / 2, 0, 0], p: [0, 0.002, 4.0], to: g, cast: false }); box(1.3, 2.6, 0.1, soft(0x2B3B66), { p: [0, 1.3, 5.5], to: g, cast: false }); for (const s of [-1, 1]) box(0.1, 2.6, 3, soft(0x2B3B66), { p: [s * 0.65, 1.3, 4.0], to: g, cast: false });
  const hallMoon = keyLight(KT.scene, [0.2, 2.4, 5.3], [0, 0, 2.2], { color: P.moon, i: 0, angle: 0.4, dist: 9, shadow: false }); g.visible = false; g.userData.moon = hallMoon; return g; })();
// the camp on the floor: quilts and pillows round the dog bed
KT.camp = (() => { const g = grp({ to: KT.scene }); quilt(1.5, 2.1, 0x7A5A8A, { p: [-0.72, 0.035, 0.1], r: [0, 0.1, 0], to: g }); quilt(1.5, 2.1, 0x5A7A8A, { p: [0.75, 0.035, -0.05], r: [0, -0.08, 0], to: g }); quilt(1.9, 1.0, 0x8A6A4A, { p: [0, 0.03, -1.05], r: [0, 0.03, 0], to: g });
  pillow(0xE6DFD0, { p: [-0.85, 0.12, -0.72], r: [0, 0.3, 0], to: g }); pillow(0xD9CFE6, { p: [0.92, 0.12, -0.78], r: [0, -0.25, 0], to: g }); pillow(0xE6D9C6, { p: [0.05, 0.12, -1.25], r: [0, 0.05, 0], to: g }); pillow(0xCFE0D6, { p: [-0.95, 0.12, 0.9], r: [0, 0.9, 0], to: g }); g.visible = false; return g; })();
const moonK = keyLight(KT.scene, [0.5, 3.1, -5.6], [0.1, 0, 0.5], { color: P.moon, i: 0, angle: 0.36, dist: 14, map: 1024, blur: 3 });
// kt(mode): 'night' (moon through the window, deep blue), 'eve' (the lamp on, warm), 'day' (soft morning)
export function kt(mode, o = {}) { const s = KT.scene, hemi = s.userData.hemi; KT.front.visible = !!o.front; KT.front.userData.moon.intensity = o.front ? 70 : 0; KT.camp.visible = !!o.camp; FR.open(o.fridge ?? 0); FR.cold(o.cold ?? 0, o.t ?? 0);
  if (mode === 'night') { KT.win.material.color.set(0x7F9BE6); KT.sun.intensity = 0; moonK.intensity = o.moon ?? 130; KT.pend.l.intensity = 0; KT.pend.h.material.opacity = 0; hemi.intensity = o.hemi ?? 1.5; hemi.color.set(0x4A66C0); s.background.set(0x0C1434); s.fog.color.set(0x0C1434); s.fog.density = 0.03; }
  else if (mode === 'eve') { KT.win.material.color.set(0x2E3E78); KT.sun.intensity = 0; moonK.intensity = 30; KT.pend.l.intensity = o.lamp ?? 16; KT.pend.h.material.opacity = 0.6; hemi.intensity = 0.9; hemi.color.set(0x8A80A8); s.background.set(0x3A3040); s.fog.color.set(0x3A3040); s.fog.density = 0.012; }
  else { KT.win.material.color.set(0xDCE6F2); KT.sun.intensity = 80; KT.sun.color.set(0xFFF2DC); moonK.intensity = 0; KT.pend.l.intensity = 3; KT.pend.h.material.opacity = 0.2; hemi.intensity = 1.35; hemi.color.set(0xC9C2B4); s.background.set(0x8A7A66); s.fog.color.set(0x8A7A66); s.fog.density = 0.008; } }

// ===================================================================================== the hall (kit set) with the framed photo, the dog bed, the drag line
export const HL = hall(), EX = exterior(), KS = keepShelf(), DN = downstairs();
// the house from the street on the day of the viewing: Mabel sits square in the gateway, the family calls her on. Used for the framed photo and for line 17.
export function gateDay(t, o = {}) { EX.day(1); EX.H.all(0.15, 0xFFE2B0); EX.H.porch.intensity = 0; EX.H.porchGlow.material.opacity = 0; EX.gate.rotation.y = -1.4; into(EX, mabel, kid, dad, sis, mom, bro); const w = o.wave ?? 0, lk = o.look ?? 0;
  mabel.at(0, 0, 9.25, 0).pose({ sit: 1, head: [lk * 2.2, 0.12 - 0.1 * lk], earUp: 0.3 + 0.4 * lk, lid: 0.12, tail: 0.1, brow: 0.6 });
  kneel(kid, 0.82, 11.0, PI + 0.4, { armL: { f: 1.2, o: 0.5 + 0.12 * Math.sin(w * 9), e: 0.3 }, armR: { f: 1.2, o: 0.5 + 0.12 * Math.sin(w * 9 + 1), e: 0.3 }, head: [0, 0.05], smile: 0.6, gape: 0.3 * (0.5 + 0.5 * Math.sin(w * 7)) });
  dad.at(-1.05, 0, 11.5, PI - 0.4).pose({ lean: 0.5, armL: { f: 0.75 + 0.2 * Math.sin(w * 12), e: 0.5, o: 0.1 }, armR: { f: 0.75 + 0.2 * Math.sin(w * 12 + 0.6), e: 0.5, o: 0.1 }, legL: { f: 0.4, k: 0.6 }, legR: { f: 0.4, k: 0.6 }, drop: -0.1, head: [0, 0.3], smile: 0.5, gape: 0.25, brow: 0.8 });
  sis.at(-0.62, 0, 10.7, PI - 0.3).pose({ armL: { f: 0.3, o: 1.3 + 0.2 * Math.sin(w * 10), e: 0.2 }, armR: { f: 0.3, o: 1.3 + 0.2 * Math.sin(w * 10 + 2), e: 0.2 }, smile: 0.8, gape: 0.3 });
  mom.at(1.15, 0, 11.6, PI + 0.4).pose({ armR: { f: 1.0, e: 1.3 + 0.3 * Math.sin(w * 8), o: 0.3 }, armL: { o: 0.12 }, smile: 0.5, head: [0.1, 0] }); bro.at(-1.5, 0, 11.9, PI - 0.5).pose({ armL: { f: 0.3, e: 1.4, o: -0.3 }, armR: { f: 0.3, e: 1.4, o: -0.3 }, head: [0.2, 0.05], lid: 0.4, smile: -0.2 }); }
export const gateOff = () => { EX.gate.rotation.y = 0; EX.day(0); };
const photoTex = (() => { gateDay(0, { look: 0 }); fov(34); aim(cam, V(0.2, 1.55, 14.6), V(0, 1.5, 6)); R.render(EX.scene, cam); const c = document.createElement('canvas'); c.width = 360; c.height = 450; const g = c.getContext('2d'); g.filter = 'saturate(0.85) contrast(1.05)'; g.drawImage(gl, 60, 360, 960, 1200, 0, 0, 360, 450);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; hide(mabel, kid, dad, sis, mom, bro); gateOff(); return t; })();
export const photo = (() => { const g = grp({ p: [0.655, 1.5, -5.225], to: HL.scene }); rbox(0.34, 0.42, 0.03, soft(0xC9A250, { roughness: 0.45, metalness: 0.4 }), { to: g, rad: 0.012 }); mesh(new THREE.PlaneGeometry(0.28, 0.35), new THREE.MeshBasicMaterial({ map: photoTex }), { p: [0, 0, 0.017], to: g, cast: false, recv: false });
  const l = new THREE.PointLight(0xFFE2B8, 0.5, 1.6, 1.8); l.position.set(-0.1, 0.1, 0.5); g.add(l); return g; })();
export const dragLine = (() => { const g = grp({ to: HL.scene }); const tx = canvasTex(64, 256, (c, w, h) => { c.clearRect(0, 0, w, h); const gr = c.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, 'rgba(255,225,215,0)'); gr.addColorStop(0.2, 'rgba(255,225,215,0.5)'); gr.addColorStop(0.5, 'rgba(60,14,20,0.55)'); gr.addColorStop(0.8, 'rgba(255,225,215,0.5)'); gr.addColorStop(1, 'rgba(255,225,215,0)'); c.fillStyle = gr; c.fillRect(0, 0, w, h); });
  mesh(new THREE.PlaneGeometry(0.62, 3.1), new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false }), { r: [-PI / 2, 0, 0], p: [0.02, 0.008, 0.05], to: g, cast: false, recv: false });
  for (let i = 0; i < 5; i++) rbox(0.74, 0.03, 0.07, soft(0x6A363E), { p: [0.02, 0.012, -1.02 + i * 0.09], r: [0, (i % 2 ? 1 : -1) * 0.08, 0], to: g, rad: 0.012 }); g.visible = false; return g; })();      // a pale streak in the rug, and the rug rucked up where the bed stopped
// things from the keeping shelves that go looking along the hall floor (a key, a marble, a spinning top)
export const wander = (() => { const g = grp({ to: HL.scene }), brass = soft(0xC9A250, { roughness: 0.35, metalness: 0.7 });
  const key = grp({ to: g }); mesh(new THREE.TorusGeometry(0.03, 0.008, 6, 16), brass, { p: [0, 0.04, 0], to: key }); cyl(0.007, 0.007, 0.1, brass, { p: [0, 0.04, 0.08], r: [PI / 2, 0, 0], to: key }, 6); box(0.022, 0.01, 0.01, brass, { p: [0.014, 0.04, 0.12], to: key });
  const marble = grp({ to: g }); sph(0.03, soft(0x3E7A8A, { roughness: 0.15 }), { p: [0, 0.03, 0], to: marble }); const top = grp({ to: g }); mesh(new THREE.ConeGeometry(0.05, 0.09, 16), soft(0xB24A3A), { p: [0, 0.047, 0], r: [PI, 0, 0], to: top }); cyl(0.008, 0.008, 0.05, 0x6B4A33, { p: [0, 0.115, 0], to: top }, 6);
  for (const o of [key, marble, top]) { glow(P.gold, 0.26, { p: [0, 0.05, 0], a: 0.5, to: o }); const l = new THREE.PointLight(P.gold, 0.5, 1.0, 1.8); l.position.y = 0.12; o.add(l); } g.visible = false; return { g, key, marble, top }; })();
// hl(mode): 'night' or 'morning' (grey light, no lamp)
export function hl(t, mode = 'night', o = {}) { const s = HL.scene, hemi = s.userData.hemi; HL.bro(0, 0); HL.keyhole(o.key ?? 0); HL.dust.userData.drift(t); wander.g.visible = !!o.wander; dragLine.visible = !!o.drag;
  if (mode === 'night') { HL.sconce.l.intensity = o.sconce ?? 5; HL.sconce.h.material.opacity = 0.5; hemi.intensity = o.hemi ?? 1.15; hemi.color.set(0x3B55A8); HL.moonSpot.intensity = o.moon ?? 120; HL.moonSpot.color.set(P.moon); s.background.set(P.night); s.fog.color.set(P.night); s.fog.density = 0.04; }
  else { HL.sconce.l.intensity = 0; HL.sconce.h.material.opacity = 0; hemi.intensity = 3.6; hemi.color.set(0xAEB6CC); HL.moonSpot.intensity = 380; HL.moonSpot.color.set(0xE6E8EE); s.background.set(0x6A7288); s.fog.color.set(0x6A7288); s.fog.density = 0.012; } }

// ===================================================================================== the back porch behind the door at the end of the hall
// The house wall stands at z = 0 and faces the yard (+z). The porch floor is at y = 0. Behind the door (z < 0) is the end of the hall.
const POSTER = { w: 0.46, h: 0.62 };
export const posterTex = canvasTex(736, 992, (g, w, h) => { const r = rnd(21); g.fillStyle = '#D9C27A'; g.fillRect(0, 0, w, h);
  const gr = g.createRadialGradient(w * 0.45, h * 0.4, 80, w / 2, h / 2, h * 0.7); gr.addColorStop(0, 'rgba(244,226,160,0.9)'); gr.addColorStop(1, 'rgba(150,118,58,0.55)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);          // yellow and sun-faded
  for (let i = 0; i < 1400; i++) { g.fillStyle = `rgba(${90 + r() * 60},${64 + r() * 40},${20 + r() * 30},${r() * 0.07})`; g.fillRect(r() * w, r() * h, 2 + r() * 6, 2 + r() * 6); }
  for (const [x, y, rr] of [[120, 860, 90], [640, 140, 70], [560, 900, 50]]) { const s = g.createRadialGradient(x, y, 5, x, y, rr); s.addColorStop(0, 'rgba(110,80,30,0.0)'); s.addColorStop(0.8, 'rgba(110,80,30,0.16)'); s.addColorStop(1, 'rgba(110,80,30,0)'); g.fillStyle = s; g.fillRect(x - rr, y - rr, rr * 2, rr * 2); }   // old water rings
  g.strokeStyle = 'rgba(60,40,14,0.75)'; g.lineWidth = 7; g.strokeRect(26, 26, w - 52, h - 52); g.textAlign = 'center'; g.textBaseline = 'middle'; const ink = 'rgba(52,34,14,0.88)';
  g.fillStyle = 'rgba(120,34,22,0.86)'; g.font = '700 132px "Crimson Text"'; g.fillText('LOST PUPPY', w / 2, 128);
  // a drawn puppy with a red collar and a round brass tag
  g.save(); g.translate(w / 2, 420); g.lineCap = 'round'; g.lineJoin = 'round'; g.fillStyle = 'rgba(150,96,52,0.9)'; g.strokeStyle = ink; g.lineWidth = 7;
  g.beginPath(); g.ellipse(-20, 70, 150, 84, 0, 0, 7); g.fill(); g.stroke(); for (const x of [-120, -60, 40, 96]) { g.beginPath(); g.roundRect(x - 20, 110, 40, 86, 18); g.fill(); g.stroke(); }
  g.beginPath(); g.moveTo(-160, 40); g.quadraticCurveTo(-230, -20, -210, -70); g.stroke(); g.beginPath(); g.arc(120, -50, 92, 0, 7); g.fill(); g.stroke();
  g.fillStyle = 'rgba(96,58,30,0.95)'; g.beginPath(); g.ellipse(46, -70, 30, 62, 0.35, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.ellipse(196, -70, 30, 62, -0.35, 0, 7); g.fill(); g.stroke();
  g.fillStyle = 'rgba(226,204,170,0.95)'; g.beginPath(); g.ellipse(124, -14, 44, 34, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = ink; g.beginPath(); g.ellipse(124, -30, 14, 10, 0, 0, 7); g.fill(); for (const x of [88, 158]) { g.beginPath(); g.arc(x, -68, 10, 0, 7); g.fill(); }
  g.beginPath(); g.arc(124, -12, 16, 0.2, PI - 0.2); g.stroke();
  g.strokeStyle = 'rgba(176,32,24,0.95)'; g.lineWidth = 24; g.beginPath(); g.arc(120, -50, 92, 0.62, PI - 0.5); g.stroke(); g.fillStyle = 'rgba(214,170,70,1)'; g.strokeStyle = ink; g.lineWidth = 5; g.beginPath(); g.arc(112, 72, 24, 0, 7); g.fill(); g.stroke(); g.restore();
  g.fillStyle = ink; g.font = '700 74px "Crimson Text"'; g.fillText('ANSWERS TO', w / 2, 690); g.fillStyle = 'rgba(120,34,22,0.9)'; g.font = '700 118px "Crimson Text"'; g.fillText('“PEPPER”', w / 2, 786);
  g.fillStyle = ink; g.font = '700 54px "Crimson Text"'; g.fillText('RAN OUT THIS DOOR', w / 2, 872); g.fillText('IN THE STORM', w / 2, 930);
  g.strokeStyle = 'rgba(70,50,20,0.25)'; g.lineWidth = 3; for (const y of [330, 660]) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y + (r() - 0.5) * 12); g.stroke(); }                                   // old fold lines
  g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; for (const [x, y] of [[w, h], [0, h - 20]]) { g.beginPath(); g.moveTo(x, y); g.lineTo(x - Math.sign(x - 1) * 110, y); g.lineTo(x, y - 90); g.fill(); } g.beginPath(); g.arc(w - 60, 60, 12, 0, 7); g.fill(); g.globalCompositeOperation = 'source-over'; });
export const PO = (() => { const s = new THREE.Scene(); s.background = new THREE.Color(0x0A1230); s.fog = new THREE.FogExp2(0x0A1230, 0.016); const hemi = new THREE.HemisphereLight(0x4A66C0, 0x0A0F22, 1.1); s.add(hemi);
  const nightSky = skyTex([[0, '#050A20'], [0.5, '#131E4A'], [1, '#34447E']]), dawnSky = skyTex([[0, '#5E7FC0'], [0.45, '#F2C7A0'], [0.72, '#FFD98A'], [1, '#FFE9B8']]), skyM = new THREE.MeshBasicMaterial({ map: nightSky, fog: false });
  mesh(new THREE.PlaneGeometry(160, 70), skyM, { p: [0, 24, 46], r: [0, PI, 0], to: s, cast: false, recv: false }); mesh(new THREE.PlaneGeometry(160, 70), skyM, { p: [0, 24, -46], to: s, cast: false, recv: false });
  const ground = mesh(new THREE.PlaneGeometry(160, 120), soft(0x1E2A34), { r: [-PI / 2, 0, 0], p: [0, -0.42, 0], to: s, cast: false });
  // the house wall with the door and the window, weatherboards, trim
  const wallM = soft(0x5A6480, { roughness: 0.95 }), trim = soft(0xC9C2B4), wood = soft(0x4A3324, { roughness: 0.85 });
  wall(s, 'x', -0.1, -4.6, 4.6, 5.4, wallM, [{ a0: -0.46, a1: 0.46, y0: 0, y1: 2.06 }, { a0: 1.0, a1: 1.8, y0: 1.02, y1: 1.92 }], 0.2);
  for (let y = 0.3; y < 5.4; y += 0.3) for (const [a, b] of [[-4.6, -0.5], [0.5, 4.6]]) box(b - a, 0.016, 0.02, soft(0x444C66), { p: [(a + b) / 2, y, 0.008], to: s, cast: false });
  doorFrame(s, 'x', 0.0, -0.46, 0.46, 2.06, 0xC9C2B4, 0.1); for (const [x, y, w, h] of [[1.4, 1.95, 0.96, 0.07], [1.4, 0.99, 1.0, 0.08], [0.97, 1.47, 0.07, 0.9], [1.83, 1.47, 0.07, 0.9]]) box(w, h, 0.1, trim, { p: [x, y, 0.03], to: s });
  box(0.035, 0.9, 0.05, trim, { p: [1.4, 1.47, 0.0], to: s, cast: false }); box(0.8, 0.035, 0.05, trim, { p: [1.4, 1.47, 0.0], to: s, cast: false }); const sill = box(1.06, 0.045, 0.2, trim, { p: [1.4, 0.975, 0.11], to: s });
  // the window panes: three whole, one broken (a jagged hole, cracks)
  const glassM = new THREE.MeshBasicMaterial({ color: 0x9FB6E6, transparent: true, opacity: 0.22, depthWrite: false }); for (const [x, y] of [[1.6, 1.7], [1.2, 1.24], [1.6, 1.24]]) mesh(new THREE.PlaneGeometry(0.38, 0.43), glassM, { p: [x, y, -0.02], to: s, cast: false, recv: false });
  const brokenTex = canvasTex(256, 288, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = 'rgba(170,196,240,0.36)'; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'destination-out'; g.beginPath(); [[150, 22], [172, 96], [240, 60], [196, 140], [232, 250], [150, 206], [118, 268], [84, 180], [14, 196], [58, 120], [30, 50], [108, 92]].forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill();
    g.globalCompositeOperation = 'source-over'; g.strokeStyle = 'rgba(236,244,255,0.9)'; g.lineWidth = 3; for (const [a, b, c, d] of [[150, 22, 156, 0], [240, 60, 256, 44], [232, 250, 256, 288], [118, 268, 110, 288], [14, 196, 0, 206], [30, 50, 0, 20], [196, 140, 256, 150]]) { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); }
    g.lineWidth = 5; g.beginPath(); [[150, 22], [172, 96], [240, 60], [196, 140], [232, 250], [150, 206], [118, 268], [84, 180], [14, 196], [58, 120], [30, 50], [108, 92]].forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.stroke(); });
  mesh(new THREE.PlaneGeometry(0.38, 0.43), new THREE.MeshBasicMaterial({ map: brokenTex, transparent: true, depthWrite: false, side: THREE.DoubleSide }), { p: [1.2, 1.7, -0.02], to: s, cast: false, recv: false });
  box(0.9, 1.0, 0.05, basic(0x070A1A), { p: [1.4, 1.47, -0.5], to: s, cast: false, recv: false });                                                          // the dark room behind the window
  for (const [x, z, r] of [[1.08, 0.12, 0.3], [1.22, 0.16, 1.1], [1.3, 0.1, 2.0]]) mesh(new THREE.CircleGeometry(0.03, 3), new THREE.MeshBasicMaterial({ color: 0xCFE0FF, transparent: true, opacity: 0.7, side: THREE.DoubleSide }), { p: [x, 1.0, z], r: [-PI / 2 + 0.2, 0, r], to: s, cast: false, recv: false });   // shards on the sill
  // the porch: boards, posts, a rail, a roof, two steps down to the yard
  mesh(new THREE.BoxGeometry(5.0, 0.12, 2.5), texMat(plankTex([4, 2], 61, [104, 88, 72])), { p: [0, -0.06, 1.25], to: s }); for (const x of [-2.4, 2.4]) rbox(0.13, 2.7, 0.13, trim, { p: [x, 1.3, 2.4], to: s, rad: 0.02 });
  for (const [a, b] of [[-2.4, -0.7], [0.7, 2.4]]) { rbox(b - a, 0.06, 0.07, trim, { p: [(a + b) / 2, 0.9, 2.4], to: s, rad: 0.02 }); for (let x = a + 0.14; x < b; x += 0.19) rbox(0.04, 0.86, 0.04, trim, { p: [x, 0.45, 2.4], to: s, rad: 0.01 }); } for (const x of [-0.7, 0.7]) rbox(0.1, 1.0, 0.1, trim, { p: [x, 0.47, 2.4], to: s, rad: 0.02 });
  box(5.4, 0.1, 3.0, soft(0x2A2A3A), { p: [0, 2.72, 1.3], r: [0.1, 0, 0], to: s }); box(1.5, 0.2, 0.34, wood, { p: [0, -0.16, 2.66], to: s }); box(1.5, 0.2, 0.34, wood, { p: [0, -0.32, 2.98], to: s });
  bareTree(s, [3.4, -0.42, 7.5], { s: 1.2, seed: 6 }); bareTree(s, [-4.2, -0.42, 10], { s: 1.0, seed: 12 }); fence(s, -12, 12, 13, { gate: [20, 21] });
  const moonGlow = glow(0xC9D6FF, 15, { p: [-7, 17, 44], a: 0.55, to: s }), moonDisc = mesh(new THREE.CircleGeometry(1.2, 32), basic(0xE9EEFF, { fog: false }), { p: [-7, 17, 43.5], r: [0, PI, 0], to: s, cast: false, recv: false });
  const stars = motes(220, 91, [-40, 9, 44], [40, 42, 45], { color: 0xDDE6FF, size: 0.22, a: 0.8 }); s.add(stars); const sunGlow = glow(0xFFE2A0, 30, { p: [5, 4, 44], a: 0, to: s });
  const moon = moonLight(s, [-4, 7, 9], { i: 2.0, shadow: true }); moon.shadow.camera.left = -6; moon.shadow.camera.right = 6; moon.shadow.camera.top = 6; moon.shadow.camera.bottom = -4; moon.shadow.camera.far = 40; moon.shadow.camera.updateProjectionMatrix();
  // the end of the hall behind the door: floor, rug, walls, ceiling
  const wp = texMat(paperTex([3, 1], [50, 62, 108], 13)); mesh(new THREE.PlaneGeometry(1.7, 4.6), texMat(plankTex([1, 3], 17)), { r: [-PI / 2, 0, 0], p: [0, 0.0, -2.5], to: s, cast: false }); mesh(new THREE.PlaneGeometry(0.8, 4.2), soft(0x5A2E34), { r: [-PI / 2, 0, 0], p: [0, 0.004, -2.5], to: s, cast: false });
  for (const sx of [-1, 1]) box(0.1, 2.6, 4.6, wp, { p: [sx * 0.9, 1.3, -2.5], to: s }); box(1.9, 0.1, 4.6, soft(P.ceil), { p: [0, 2.6, -2.5], to: s, cast: false });
  const dr = door({ w: 0.9, h: 2.05, color: 0x33241C, keyhole: true }); dr.g.position.set(-0.45, 0, -0.12); s.add(dr.g);
  // the poster on one nail, left of the door (seen from the yard)
  const nail = sph(0.012, soft(0x8A8F98, { metalness: 0.6, roughness: 0.4 }), { p: [-1.22, 1.5, 0.03], to: s, cast: false });
  const pg = grp({ p: [-1.22, 1.5, 0.035], to: s }), pm = new THREE.MeshStandardMaterial({ map: posterTex, roughness: 0.95, side: THREE.DoubleSide, transparent: true, alphaTest: 0.5, emissive: 0xFFE9B0, emissiveMap: posterTex, emissiveIntensity: 0.0 });
  const sheet = mesh(new THREE.PlaneGeometry(POSTER.w, POSTER.h, 6, 8), pm, { p: [-POSTER.w / 2 + 0.036, -POSTER.h / 2 + 0.038, 0], to: pg }); const base = sheet.geometry.attributes.position.array.slice();
  // flap(t, k): it swings on its nail and its free side lifts off the wall and slaps back (k = strength of the wind)
  const flap = (t, k = 1) => { const a = sheet.geometry.attributes.position.array, g1 = Math.max(0, Math.sin(t * 7.3)) ** 2, g2 = Math.max(0, Math.sin(t * 4.1 + 1.3)); pg.rotation.z = -0.1 + k * (0.1 * Math.sin(t * 3.1) + 0.05 * Math.sin(t * 8.7));
    for (let i = 0; i < a.length; i += 3) { const x = base[i], y = base[i + 1], d = Math.hypot(x - (POSTER.w / 2 - 0.036), y - (POSTER.h / 2 - 0.038)) / 0.7; a[i + 2] = k * d * d * (0.03 + 0.16 * g1 * (0.5 + 0.5 * g2)) * (1 + 0.3 * Math.sin(x * 14 + t * 11)); } sheet.geometry.attributes.position.needsUpdate = true; sheet.geometry.computeVertexNormals(); };
  // the same poster folded on the window sill (the last picture)
  const folded = grp({ p: [1.52, 1.0, 0.13], r: [0, -0.3, 0], to: s }); box(0.2, 0.012, 0.15, soft(0xD9C27A, { roughness: 1 }), { p: [0, 0.006, 0], to: folded }); box(0.2, 0.01, 0.15, soft(0xCDB46A, { roughness: 1 }), { p: [0.008, 0.017, 0.004], r: [0, 0.05, 0.02], to: folded }); box(0.24, 0.012, 0.17, soft(0xD9C27A, { roughness: 1 }), { p: [-1.3, -0.994, 0.0], r: [0, 0.5, 0], to: folded }); box(0.24, 0.01, 0.17, soft(0xC9B066, { roughness: 1 }), { p: [-1.29, -0.983, 0.005], r: [0, 0.56, 0.02], to: folded }); box(0.16, 0.002, 0.03, soft(0x8A2E1E, { roughness: 1 }), { p: [-1.29, -0.977, 0.005], r: [0, 0.56, 0.02], to: folded, cast: false });   // and once more on the door sill, where the last picture sees it
  folded.visible = false;
  // a brass hook inside by the door (the memory)
  const hook = grp({ p: [0.84, 1.42, -0.55], to: s }); cyl(0.008, 0.008, 0.07, soft(0xC9A250, { metalness: 0.7, roughness: 0.35 }), { p: [-0.035, 0, 0], r: [0, 0, PI / 2], to: hook }, 6); sph(0.012, soft(0xC9A250, { metalness: 0.7, roughness: 0.35 }), { p: [-0.07, 0.012, 0], to: hook });
  const inside = new THREE.PointLight(0xFFC890, 0, 5, 1.5); inside.position.set(0, 1.6, -1.6); s.add(inside); const sun = keyLight(s, [6, 2.6, 12], [0, 0.8, 0], { color: 0xFFC27A, i: 0, angle: 0.5, dist: 30, map: 2048, blur: 4, decay: 0.6 });
  // dawn(k): 0 the moonlit night .. 1 sunrise
  const dawn = (k) => { s.background.set(0x0A1230).lerp(new THREE.Color(0xF2C7A0), k); s.fog.color.copy(s.background); s.fog.density = lerp(0.016, 0.006, k); skyM.map = k > 0.5 ? dawnSky : nightSky; hemi.intensity = lerp(1.1, 1.9, k); hemi.color.set(0x4A66C0).lerp(new THREE.Color(0xFFE2C0), k); hemi.groundColor.set(0x0A0F22).lerp(new THREE.Color(0x6B5A48), k);
    moon.intensity = lerp(2.0, 0.5, k); moon.color.set(P.moon).lerp(new THREE.Color(0xFFD9A8), k); moonGlow.visible = moonDisc.visible = stars.visible = k < 0.5; sunGlow.material.opacity = 0.75 * k; sun.intensity = 75 * k; ground.material.color.set(0x1E2A34).lerp(new THREE.Color(0x6F7A4E), k); };
  return { scene: s, hemi, door: dr, open: (k) => { dr.g.rotation.y = k * 1.75; }, poster: pg, sheet, pm, flap, folded, hook, inside, moon, sun, dawn, sill }; })();

// ===================================================================================== a shelter pen (the memory)
export const PEN = (() => { const s = nightScene({ hemi: 1.6, density: 0.02, bg: 0x2A2E38 }); mesh(new THREE.PlaneGeometry(5, 5), soft(0x6A6E76), { r: [-PI / 2, 0, 0], to: s, cast: false }); box(5, 3, 0.1, soft(0x7A8088), { p: [0, 1.5, -1.3], to: s }); for (const x of [-1.05, 1.05]) box(0.08, 3, 2.6, soft(0x70767E), { p: [x, 1.5, 0], to: s });
  const bar = soft(0x9AA0AA, { roughness: 0.35, metalness: 0.6 }); for (let x = -0.96; x <= 0.97; x += 0.16) cyl(0.014, 0.014, 1.5, bar, { p: [x, 0.75, 0.7], to: s }, 8); for (const y of [0.06, 1.5]) box(2.1, 0.04, 0.04, bar, { p: [0, y, 0.7], to: s });
  rbox(0.9, 0.06, 0.6, soft(0x8A7A66, { roughness: 1 }), { p: [0.1, 0.03, -0.5], to: s, rad: 0.02 }); cyl(0.11, 0.085, 0.06, soft(0xC9CED6, { roughness: 0.3, metalness: 0.6 }), { p: [-0.6, 0.03, 0.2], to: s }, 16);
  keyLight(s, [0.3, 2.8, 1.8], [0, 0.2, -0.2], { color: 0xE6ECF6, i: 60, angle: 0.5, dist: 9, blur: 4 }); return { scene: s }; })();

export const everyone = [kid, kidN, bro, sis, mom, momN, dad, dadN, mabel, pup, ghost, col, fill, fill2, colGold, flash, stick, pan, tin, basket, spoon, sausage, crayon, note, shoebox, bed, wristLoop, ...beltSeg];
// the collar on a floor: where its tail lies, which way it crawls, the hop phase; its small gold light follows it
export function setCol(S, x, y, z, ry, ph = 0, o = {}) { into(S, col, colGold); col.at(x, y, z, ry).crawl(ph, o).rim(o.rim ?? 1); const m = col.L / 2 + col.stride; colGold.position.set(x + Math.sin(ry) * m, y + 0.2, z + Math.cos(ry) * m); colGold.intensity = o.gold ?? 0.7; return col; }
// crawl along a line from (x, z) toward heading ry: hops start every EV.per seconds from t0
export function crawlCol(S, t, t0, x, z, ry, o = {}) { const reach = o.reach ?? 0.16, w = collarCrawl(t, t0, EV.per, reach), d = w.base; return setCol(S, x + Math.sin(ry) * d, o.y ?? 0, z + Math.cos(ry) * d, ry, w.ph, Object.assign({ swing: Math.sin(t * 17) * 0.5, reach }, o)); }
// the collar closed round Mabel's neck (line 11 on): loose, never tight
export function wearCollar(t, swing = 0) { mabel.collarMount.add(ring.root); ring.root.position.set(0, 0, 0); ring.root.rotation.set(0, 0, 0); ring.ring(0.098, { swing, hang: -0.62 }).rim(1); }
export const bareNeck = () => { if (ring.root.parent) ring.root.parent.remove(ring.root); };
window.stageReady = true;
