// THE HOUSE THAT KEEPS THINGS, story 4: The Music Box Nobody Wound (Talewend, fiction). The stage: sets, cast, props and light states.
// The look, the family and the house come from ../kit/ (story 4 added musicBox, earHorn, notebook, pencil, trumpet, the new cast, townSign and
// streetLamp). This file adds what only this story needs: the kitchen at midnight with a window you can see through (Mr. Hush outside), a sink and a
// doorway; story 2's freezer with the cookie tin; the sock ball; the list of fines; his notebook pages; the street of tidy houses with HUSH
// plaques; a classroom; the memory rooms (the same bedroom long ago, a small apartment with a crib).
// Fiction: no real person, place, name, number, year or address on any prop. The only figure anywhere is the story's rule ($1 A NOTE).
import { THREE, W, H, ctx, R, gl, clamp, lerp, seg, ease, eout, ein, V, vlerp, rnd, soft, basic, mesh, box, rbox, cyl, sph, cap, lathe, grp, canvasTex, glow, camera, aim, project,
  nightScene, keyLight, moonLight, lampLight, motes, paint, setCaptions, headline, chip, finish, SEPIA, memoryFrame, roundRect, P, SERIF, SANS } from '../kit/core.js';
import { person, CAST, dog, collar, musicBox, earHorn, notebook, pencil, trumpet } from '../kit/cast.js';
import { bedroom, hall, kitchen, exterior, houseOut, keepShelf, door, wall, frame as doorFrame, plankTex, paperTex, fence, bareTree, townSign, streetLamp } from '../kit/sets.js';
export { THREE, W, H, ctx, R, clamp, lerp, seg, ease, eout, ein, V, vlerp, rnd, soft, basic, mesh, box, rbox, cyl, sph, cap, grp, canvasTex, glow, camera, aim, project, paint, headline, chip, finish, SEPIA, memoryFrame, roundRect, P, SERIF, SANS };

await Promise.all([document.fonts.load('700 100px "Crimson Text"'), document.fonts.load('italic 600 58px "Crimson Text"'), document.fonts.load('700 40px "Inter"'), document.fonts.load('800 40px "Inter"'), document.fonts.load('600 30px "Inter"')]); await document.fonts.ready;
export const TM = await (await fetch('./timing.json')).json(), CU = await (await fetch('./cuts.json')).json();
setCaptions(await (await fetch('./captions.json')).json());
export const T = (l, w) => { const v = TM.w[`${l}:${w}`]; if (v === undefined) throw new Error(`no word ${l}:${w}`); return v; };
export const E = (l, w) => { const v = TM.e[`${l}:${w}`]; if (v === undefined) throw new Error(`no word ${l}:${w}`); return v; };
export const C = CU.c, EV = CU.ev, NAMES = CU.names, DUR = CU.dur, END = CU.end, LAST = CU.last, PI = Math.PI;
const NEXT = {}; NAMES.forEach((n, i) => (NEXT[n] = i + 1 < NAMES.length ? C[NAMES[i + 1]] : DUR));
export const lin = (t, n) => seg(t, C[n], NEXT[n]);
export const K = (t, n) => ease(lin(t, n));
export const U = (t, n) => t - C[n];
export const cam = camera(40);
export const fov = (f) => { if (cam.fov !== f) { cam.fov = f; cam.updateProjectionMatrix(); } };
export const shot = (k, p0, p1, l0, l1, roll = 0) => aim(cam, vlerp(p0, p1, k), vlerp(l0, l1 ?? l0, k), roll);
export const pulse = (t, at, d = 0.3) => { const k = (t - at) / d; return k > 0 && k < 1 ? Math.sin(k * PI) : 0; };
export const after = (t, at, d = 0.25) => ease(seg(t, at, at + d));
export const into = (S, ...objs) => objs.forEach((o) => (S.scene ?? S).add(o.root ?? o.g ?? o));
export const hide = (...objs) => objs.forEach((o) => { const r = o.root ?? o.g ?? o; if (r.parent) r.parent.remove(r); });
const texMat = (tex, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ map: tex, roughness: 0.9, metalness: 0 }, o));
const brassM = soft(0xD9B45A, { roughness: 0.3, metalness: 0.6, emissive: 0x3A2808, emissiveIntensity: 0.6 });

// ===================================================================================== the cast
export const kid = person(CAST.kid), kidN = person(CAST.kidNight), bro = person(CAST.brother), sis = person(CAST.sister), mom = person(CAST.mom), momN = person(CAST.momNight), dad = person(CAST.dad), dadN = person(CAST.dadNight);
export const hush = person(CAST.hush), neighbor = person(CAST.neighbor), teacher = person(CAST.teacher), classmate = person(CAST.classmate), grandma = person(CAST.grandma), littleMom = person(CAST.littleMom), youngMom = person(CAST.mom);
export const mabel = dog();
const pepper = collar(); mabel.collarMount.add(pepper.root); pepper.ring(0.098, { hang: -0.62 }).rim(0.15);        // Mabel has worn the red collar since story 2
export const sitOn = (f, x, z, ry, p = {}, y = 0) => { f.legs(true); return f.at(x, y + f.h * 0.045 - f.legLen, z, ry).pose(Object.assign({ legL: { f: 1.5, o: 0.12, k: 1.5 }, legR: { f: 1.5, o: 0.12, k: 1.5 } }, p)); };
export const kneel = (f, x, z, ry, p = {}) => { f.legs(true); return f.at(x, f.h * 0.04 - f.legLen * 0.48, z, ry).pose(Object.assign({ legL: { f: 0.1, k: PI / 2 + 0.75 }, legR: { f: 0.1, k: PI / 2 + 0.75 } }, p)); };
export const walkLegs = (ph, amp = 0.42) => ({ legL: { f: Math.sin(ph) * amp, k: Math.max(0, -Math.cos(ph)) * amp * 1.2 }, legR: { f: -Math.sin(ph) * amp, k: Math.max(0, Math.cos(ph)) * amp * 1.2 } });
// lying in bed on the back (head toward -z), only the head and shoulders above the blanket
export const inBed = (f, x, y, z, p = {}) => { f.legs(false); f.pose(Object.assign({ armL: { f: 0.1, o: 0.15 }, armR: { f: 0.1, o: 0.15 } }, p)); f.root.position.set(x, y, z); f.root.quaternion.setFromEuler(new THREE.Euler(-PI / 2 + (p.sitUp ?? 0), p.yaw ?? 0, 0)); return f; };
export const face = (f, dy = 0) => { f.root.updateMatrixWorld(true); const p = f.headPos(); p.y += dy; return p; };
// orbit(f, dist, yaw, dy): the camera dist metres from the face, yaw radians round from the face's front, dy up; looks at the face
export const faceDir = (f) => { f.root.updateMatrixWorld(true); return f.head.localToWorld(V(0, 0, 1)).sub(f.head.getWorldPosition(V(0, 0, 0))).normalize(); };
export function orbit(f, dist, yaw = 0, dy = 0, o = {}) { f.root.updateMatrixWorld(true); const h = f.headPos(), ry = f.root.rotation.y + yaw, k = o.k ?? 0, d = dist * (1 - 0.08 * k);
  const p = V(h.x + Math.sin(ry) * d, h.y + dy, h.z + Math.cos(ry) * d), l = h.clone().add(o.off ?? V(0, o.ly ?? -0.04, 0)); aim(cam, p, l); }

// ===================================================================================== props
export const mb = musicBox();                                                  // the hero
export const mbGold = new THREE.PointLight(P.gold, 0, 1.8, 1.6);              // its own small warm light
export const fill = new THREE.PointLight(0xFFC890, 0, 3.2, 1.6), fill2 = new THREE.PointLight(0x9FB6F2, 0, 4, 1.6);
// play(t, t0, gap, n): where the cylinder is while the box plays n notes from t0 (one note every gap seconds); it halts after note n
export const drumAt = (t, t0, gap, n) => { const u = clamp((t - t0) / gap, 0, n); return u * 0.55; };
export function boxAt(S, x, y, z, ry, o = {}) { into(S, mb, mbGold); mb.at(x, y, z, ry).open(o.open ?? 0).spin(o.spin ?? 0).wind(o.wind ?? 0).frost(o.frost ?? 0).rim(o.rim ?? 1).glint(o.glint ?? 0.3);
  mbGold.position.set(x, y + 0.3, z + 0.15); mbGold.intensity = o.gold ?? 0.6; return mb; }
// the bike helmet (story 3's), on the brother's head; and headphones over it
export const helmet = (() => { const g = grp(), m = soft(0x2E6FB0, { roughness: 0.45 }), d = soft(0x1A2430, { roughness: 0.7 }), hr = CAST.brother.hr ?? 0.14;
  mesh(new THREE.SphereGeometry(hr * 1.24, 28, 14, 0, PI * 2, 0, PI * 0.5), m, { s: [1, 0.95, 1.12], to: g });
  for (const x of [-0.5, 0, 0.5]) rbox(hr * 0.16, hr * 0.06, hr * 0.7, d, { p: [x * hr * 0.6, hr * 1.16, -hr * 0.1], to: g, rad: hr * 0.02, cast: false });
  rbox(hr * 1.3, hr * 0.08, hr * 0.3, d, { p: [0, hr * 0.3, hr * 1.12], r: [0.3, 0, 0], to: g, rad: hr * 0.03 });
  for (const s of [-1, 1]) cyl(hr * 0.03, hr * 0.03, hr * 1.2, d, { p: [s * hr * 0.98, -hr * 0.35, 0.02], r: [0, 0, s * 0.1], to: g, cast: false }, 6);
  const ph = soft(0x23262E, { roughness: 0.6 }); mesh(new THREE.TorusGeometry(hr * 1.36, hr * 0.07, 8, 24, PI), ph, { p: [0, -hr * 0.05, 0], r: [0, PI / 2, 0], to: g });
  for (const s of [-1, 1]) { cyl(hr * 0.36, hr * 0.36, hr * 0.22, ph, { p: [s * hr * 1.3, -hr * 0.12, 0], r: [0, 0, PI / 2], to: g }); cyl(hr * 0.26, hr * 0.26, hr * 0.24, soft(0xB5361F), { p: [s * hr * 1.31, -hr * 0.12, 0], r: [0, 0, PI / 2], to: g }); }
  g.position.set(0, hr * 0.12, -hr * 0.04); return g; })();
export const wearHelmet = (on) => { if (on) bro.head.add(helmet); else if (helmet.parent) helmet.parent.remove(helmet); };
// the cookie tin (story 2's, in the freezer)
export const tin = (() => { const g = grp(), red = soft(0xB6402E, { roughness: 0.4, metalness: 0.3 }), gold = soft(0xD9B45A, { roughness: 0.35, metalness: 0.6 }); cyl(0.105, 0.105, 0.1, red, { p: [0, 0.05, 0], to: g }, 24); cyl(0.107, 0.107, 0.012, gold, { p: [0, 0.03, 0], to: g }, 24);
  const lid = grp({ p: [0, 0.1, 0], to: g }); cyl(0.11, 0.11, 0.022, gold, { p: [0, 0.011, 0], to: lid }, 24); cyl(0.09, 0.1, 0.012, red, { p: [0, 0.028, 0], to: lid }, 24); sph(0.016, gold, { p: [0, 0.04, 0], to: lid }); return g; })();
// Mr. Hush's things: the listening horn, the notebook, the pencil, the coin tin, a rubber stamp
export const horn = earHorn({ s: 1.25 });
const PAGE = (rows, o = {}) => canvasTex(380, 580, (g, w, h) => { const r = rnd(77 + rows); g.fillStyle = '#F1EAD6'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(110,140,190,0.4)'; g.lineWidth = 2; for (let y = 60; y < h; y += 46) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
  g.strokeStyle = 'rgba(48,48,58,0.9)'; g.lineWidth = 4; g.lineCap = 'round';
  for (let i = 0; i < rows; i++) { const y = 60 + i * 46 - 8; const n = i === rows - 1 && o.part ? o.part : 15; for (let k = 0; k < n; k++) { const grpI = Math.floor(k / 5), j = k % 5, x = 24 + grpI * 112 + j * 18;
      if (j < 4) { g.beginPath(); g.moveTo(x + (r() - 0.5) * 2, y - 17); g.lineTo(x + (r() - 0.5) * 3, y + 15); g.stroke(); } else { g.beginPath(); g.moveTo(x - 82, y + 12); g.lineTo(x - 4, y - 14); g.stroke(); } } }
  if (o.house) { const y = 60 + (o.house - 1) * 46 - 6; g.fillStyle = 'rgba(48,48,58,0.92)'; g.font = '800 34px "Inter"'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText('HOUSE', 120, y + 2);
    g.strokeStyle = '#B5261E'; g.lineWidth = 5; g.beginPath(); g.ellipse(176, y + 2, 92, 26, -0.04, 0, PI * 2); g.stroke(); } });
export const pageOne = PAGE(2, { part: 6 }), pageFull = PAGE(10, { house: 11 }), pageNear = PAGE(10, { house: 11 });
export const nb = notebook(pageOne);
export const setPage = (tx) => { nb.page.material.map = tx; nb.page.material.needsUpdate = true; };
export const pen = pencil();
export const coinTin = (() => { const g = grp(), m = soft(0x9AA2AE, { roughness: 0.35, metalness: 0.7 }); cyl(0.06, 0.055, 0.09, m, { p: [0, 0.045, 0], to: g }, 20); mesh(new THREE.TorusGeometry(0.06, 0.004, 6, 24), m, { p: [0, 0.09, 0], r: [PI / 2, 0, 0], to: g });
  for (let i = 0; i < 6; i++) cyl(0.012, 0.012, 0.003, soft(0xE0B85A, { metalness: 0.7, roughness: 0.3 }), { p: [(i % 3 - 1) * 0.022, 0.07 + Math.floor(i / 3) * 0.004, (i % 2) * 0.015 - 0.008], r: [0.2 * i, 0, 0.1], to: g }, 14); return g; })();
export const coin = cyl(0.012, 0.012, 0.003, soft(0xE6C066, { metalness: 0.7, roughness: 0.25, emissive: 0x3A2808, emissiveIntensity: 0.6 }), { cast: false }, 18);
export const stamp = (() => { const g = grp(); cyl(0.018, 0.024, 0.07, soft(0x6B4A33), { p: [0, 0.075, 0], to: g }, 12); sph(0.026, soft(0x6B4A33), { p: [0, 0.12, 0], to: g }); rbox(0.07, 0.03, 0.05, soft(0x3A2A20), { p: [0, 0.03, 0], to: g, rad: 0.006 }); box(0.064, 0.008, 0.044, soft(0xA8261E), { p: [0, 0.004, 0], to: g }); return g; })();
export const finePaper = (() => { const tx = canvasTex(400, 300, (g, w, h) => { g.fillStyle = '#EFE7D2'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(60,60,70,0.4)'; g.lineWidth = 3; for (let y = 40; y < h; y += 34) { g.beginPath(); g.moveTo(30, y); g.lineTo(w - 30, y); g.stroke(); }
  g.save(); g.translate(w / 2, h / 2); g.rotate(-0.12); g.strokeStyle = 'rgba(181,38,30,0.9)'; g.lineWidth = 9; g.strokeRect(-130, -50, 260, 100); g.fillStyle = 'rgba(181,38,30,0.92)'; g.font = '800 76px "Inter"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('FINE', 0, 4); g.restore(); });
  const blank = canvasTex(400, 300, (g, w, h) => { g.fillStyle = '#EFE7D2'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(60,60,70,0.4)'; g.lineWidth = 3; for (let y = 40; y < h; y += 34) { g.beginPath(); g.moveTo(30, y); g.lineTo(w - 30, y); g.stroke(); } });
  const m = texMat(blank, { roughness: 1 }); const p = mesh(new THREE.PlaneGeometry(0.21, 0.16), m, { r: [-PI / 2, 0, 0], cast: false }); return { g: p, tx, blank, set: (k) => { m.map = k ? tx : blank; m.needsUpdate = true; } }; })();
// the list of fines: a long paper strip, one line per night's notes, the last line HOUSE circled in red. unroll(k) 0..1 along the table, drop(k) down to the floor
const LISTN = 40, listTex = canvasTex(256, 4096, (g, w, h) => { g.fillStyle = '#EFE7D2'; g.fillRect(0, 0, w, h); const r = rnd(5); g.textBaseline = 'middle';
  for (let i = 0; i < LISTN; i++) { const y = 60 + i * 100; g.fillStyle = 'rgba(48,48,58,0.85)'; if (i < LISTN - 1) { g.font = '600 30px "Inter"'; g.textAlign = 'left'; g.fillText('NOTE', 24, y); g.fillStyle = 'rgba(48,48,58,0.4)'; for (let x = 112; x < 176; x += 12) g.fillRect(x, y + 6, 5, 3); g.fillStyle = 'rgba(48,48,58,0.85)'; g.textAlign = 'right'; g.fillText('$1', w - 24, y); }
    else { g.font = '800 40px "Inter"'; g.textAlign = 'center'; g.fillText('HOUSE', w / 2, y); g.strokeStyle = '#B5261E'; g.lineWidth = 6; g.beginPath(); g.ellipse(w / 2, y, 100, 36, -0.05, 0, PI * 2); g.stroke(); } } });
export const fines = (() => { const g = grp(), mA = texMat(listTex.clone(), { roughness: 1, side: THREE.DoubleSide }), mB = texMat(listTex.clone(), { roughness: 1, side: THREE.DoubleSide });
  for (const m of [mA, mB]) { m.map.needsUpdate = true; m.map.colorSpace = THREE.SRGBColorSpace; m.map.wrapT = THREE.ClampToEdgeWrapping; }
  const a = mesh(new THREE.PlaneGeometry(1, 1), mA, { cast: false }), b = mesh(new THREE.PlaneGeometry(1, 1), mB, { cast: false }); g.add(a, b);
  const roll = cyl(0.025, 0.025, 0.22, soft(0xE6DECA, { roughness: 1 }), { r: [0, 0, PI / 2], to: g }, 16);
  // laid along -z from its start on the table (table top y), 0.2 m wide; length on the table LT, then down the table edge to the floor
  const LT = 0.95, LD = 0.78, FULL = LT + LD;
  const F = { g, a, b, roll, set: (k, o = {}) => { const len = k * FULL, la = Math.min(len, LT), lb = Math.max(0, len - LT), y = o.y ?? 0.775;
    a.visible = la > 0.002; a.scale.set(0.2, Math.max(0.001, la), 1); a.rotation.set(-PI / 2, 0, 0); a.position.set(0, y + 0.002, -la / 2);
    mA.map.repeat.set(1, la / FULL); mA.map.offset.set(0, 1 - la / FULL);
    b.visible = lb > 0.002; b.scale.set(0.2, Math.max(0.001, lb), 1); b.rotation.set(0, 0, 0); b.position.set(0, y - lb / 2, -LT - 0.004);
    mB.map.repeat.set(1, lb / FULL); mB.map.offset.set(0, 1 - (LT + lb) / FULL);
    if (lb > 0.002) roll.position.set(0, y - lb, -LT - 0.03); else roll.position.set(0, y + 0.025, -la - 0.025); roll.scale.setScalar(1 - 0.4 * k); return F; } };
  return F.set(0); })();
// the socks: a pile of single socks and the ball they make round the box
const SOCKC = [0x3A5A8A, 0xB5361F, 0x6E9A7A, 0xE6DCCB, 0x2E2F38, 0xD9A23A, 0x7A5A8A, 0x8A8F98];
export const sock = (c, o = {}) => { const g = grp(); cap(0.03, 0.14, soft(c, { roughness: 1 }), { r: [PI / 2, 0, 0], to: g }); cap(0.031, 0.06, soft(c, { roughness: 1 }), { p: [0, -0.04, 0.09], r: [0.3, 0, 0], to: g }); for (const z of [-0.07, -0.05]) mesh(new THREE.TorusGeometry(0.031, 0.004, 6, 16), soft(new THREE.Color(c).multiplyScalar(0.7).getHex(), { roughness: 1 }), { p: [0, 0, z], to: g }); return g; };
export const sockBall = (() => { const g = grp(), r = rnd(12); for (let i = 0; i < 26; i++) { const s = sock(SOCKC[i % SOCKC.length]); const a = r() * PI * 2, b = Math.acos(2 * r() - 1); s.position.set(Math.sin(b) * Math.cos(a) * 0.12, 0.13 + Math.cos(b) * 0.11, Math.sin(b) * Math.sin(a) * 0.12); s.rotation.set(r() * 6, r() * 6, r() * 6); g.add(s); } g.userData.socks = g.children; return g; })();
export const sockPile = (() => { const g = grp(), r = rnd(3); for (let i = 0; i < 9; i++) { const s = sock(SOCKC[(i * 3) % SOCKC.length]); s.position.set((r() - 0.5) * 0.3, 0.03 + i * 0.012, (r() - 0.5) * 0.2); s.rotation.set(PI / 2, r() * 6, 0); g.add(s); } return g; })();
export const biscuit = rbox(0.07, 0.014, 0.04, soft(0xC9904A, { roughness: 0.9 }), { rad: 0.008 });
export const horn2 = trumpet();
// the baby's hand and the crib blanket (the memory)
export const baby = (() => { const g = grp(), skin = soft(0xE7B896); rbox(0.36, 0.1, 0.5, soft(0x7F93BC, { roughness: 1 }), { p: [0, 0.05, 0], to: g, rad: 0.05 }); sph(0.075, skin, { p: [0, 0.1, -0.2], to: g }); const hand = sph(0.024, skin, { p: [0.06, 0.13, -0.08], s: [1, 0.8, 1.1], to: g }); sph(0.06, soft(0x6A3A24, { roughness: 1 }), { p: [0, 0.14, -0.23], s: [1, 0.6, 1], to: g }); return { g, hand }; })();

// ===================================================================================== the kitchen at midnight (kit), seen toward its window: Mr. Hush stands outside
export const KT = kitchen();
KT.places.forEach((p) => (p.visible = false));
KT.chairs.forEach((c) => (c.visible = false));
const tileTex = canvasTex(128, 128, (g, w, h) => { for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { g.fillStyle = (i + j) % 2 ? '#B9B4A6' : '#7C8AA0'; g.fillRect(i * 64, j * 64, 64, 64); } g.strokeStyle = 'rgba(40,44,60,0.55)'; g.lineWidth = 3; g.strokeRect(0, 0, 64, 64); g.strokeRect(64, 64, 64, 64); g.strokeRect(64, 0, 64, 64); g.strokeRect(0, 64, 64, 64); }, { repeat: [8.5, 8.5] });
mesh(new THREE.PlaneGeometry(5, 5), texMat(tileTex, { roughness: 0.5 }), { r: [-PI / 2, 0, 0], p: [0, 0.004, 0], to: KT.scene, cast: false });
// the window becomes glass: a faint blue sheen in front of the night outside
KT.win.material = new THREE.MeshBasicMaterial({ color: 0x9FB6E8, transparent: true, opacity: 0.1, depthWrite: false }); KT.win.position.z = -2.47;
KT.scene.children.filter((m) => m.isMesh && m.geometry.type === 'BoxGeometry' && Math.abs(m.position.y - 1.6) < 0.01 && Math.abs(m.position.z + 2.46) < 0.01).forEach((m) => (m.visible = false));   // one clear pane, no crossbars
export const OUT = (() => { const g = grp({ to: KT.scene }); const sky = mesh(new THREE.PlaneGeometry(9, 5), new THREE.MeshBasicMaterial({ map: canvasTex(32, 128, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#060B22'); gr.addColorStop(0.6, '#1A2858'); gr.addColorStop(1, '#2E3E70'); c.fillStyle = gr; c.fillRect(0, 0, w, h); }), fog: false }), { p: [0, 1.8, -7.0], to: g, cast: false, recv: false });
  mesh(new THREE.PlaneGeometry(9, 5), soft(0x1E2A34), { r: [-PI / 2, 0, 0], p: [0, 0.0, -4.6], to: g, cast: false });
  const far = houseOut({ w: 5, h: 4.2, d: 4, wall: 0x4A5470, wins: [[-1.5, 1.4], [1.5, 1.4], [-1.5, 3.2], [1.5, 3.2]], attic: false, chimney: false }); far.g.position.set(1.2, -0.6, -11); far.g.scale.setScalar(0.9); g.add(far.g); far.lit(3, 0.6);
  const lampO = streetLamp({ h: 3.4, i: 26, dist: 9 }); lampO.g.position.set(-1.7, -0.3, -4.4); g.add(lampO.g); lampO.on(1);
  const moonO = glow(0xC9D6FF, 2.4, { p: [1.6, 3.4, -6.8], a: 0.55, to: g });
  const rimL = new THREE.SpotLight(0xFFC27A, 26, 6, 0.6, 0.6, 1.4); rimL.position.set(-1.2, 2.2, -4.2); rimL.target.position.set(0.3, 1.45, -3.1); g.add(rimL, rimL.target);
  const faceL = new THREE.SpotLight(0xB8CCFF, 16, 3.2, 0.55, 0.5, 1.2); faceL.position.set(0.95, 1.95, -2.62); faceL.target.position.set(0.4, 1.5, -3.2); g.add(faceL, faceL.target);
  return { g, lamp: lampO, rimL, faceL, far }; })();
// a sink on the counter (line 7) and a doorway in the right wall (lines 21 and 23)
const sinkM = soft(0xC9CED6, { roughness: 0.25, metalness: 0.6 }); box(0.6, 0.02, 0.42, sinkM, { p: [-1.0, 0.945, -2.14], to: KT.scene }); box(0.52, 0.12, 0.36, soft(0x2A3038, { roughness: 0.4, metalness: 0.4 }), { p: [-1.0, 0.89, -2.14], to: KT.scene, cast: false });
cyl(0.014, 0.014, 0.28, sinkM, { p: [-1.0, 1.08, -2.36], to: KT.scene }, 10); cyl(0.012, 0.012, 0.16, sinkM, { p: [-1.0, 1.2, -2.29], r: [PI / 2, 0, 0], to: KT.scene }, 10);
export const DOORWAY = (() => { const g = grp({ p: [2.44, 0, 0.9], r: [0, -PI / 2, 0], to: KT.scene }); mesh(new THREE.PlaneGeometry(0.92, 2.05), basic(0x2A1E28), { p: [0, 1.025, 0], to: g, cast: false, recv: false });
  const hallGlow = mesh(new THREE.PlaneGeometry(0.8, 1.9), new THREE.MeshBasicMaterial({ color: 0x8A6A58, transparent: true, opacity: 0.55 }), { p: [0.1, 0.98, 0.002], to: g, cast: false, recv: false });
  const tr = soft(0xC9C2B4); box(0.08, 2.1, 0.06, tr, { p: [-0.5, 1.05, 0.03], to: g }); box(0.08, 2.1, 0.06, tr, { p: [0.5, 1.05, 0.03], to: g }); box(1.08, 0.08, 0.06, tr, { p: [0, 2.09, 0.03], to: g });
  return { g, hallGlow, P: V(2.3, 0, 0.9) }; })();
export const FR = (() => { const g = grp({ p: [-2.12, 0, -0.9], to: KT.scene }), enamel = soft(0xC9DCD2, { roughness: 0.4 }), chrome = soft(0xC9CED6, { roughness: 0.25, metalness: 0.7 }), inM = new THREE.MeshStandardMaterial({ color: 0xDCEBF6, emissive: 0x9FCBEE, emissiveIntensity: 0, roughness: 0.6 });
  rbox(0.7, 1.22, 0.76, enamel, { p: [0, 0.61, 0], to: g, rad: 0.03 }); rbox(0.05, 1.12, 0.72, enamel, { p: [0.375, 0.64, 0], to: g, rad: 0.02 }); cyl(0.012, 0.012, 0.4, chrome, { p: [0.415, 0.85, 0.28], to: g }, 8);
  box(0.04, 0.66, 0.76, enamel, { p: [-0.33, 1.57, 0], to: g }); box(0.7, 0.04, 0.76, enamel, { p: [0, 1.88, 0], to: g }); box(0.7, 0.04, 0.76, enamel, { p: [0, 1.24, 0], to: g }); for (const s of [-1, 1]) box(0.7, 0.66, 0.04, enamel, { p: [0, 1.57, s * 0.36], to: g });
  box(0.02, 0.6, 0.68, inM, { p: [-0.3, 1.56, 0], to: g, cast: false }); box(0.6, 0.012, 0.68, inM, { p: [0, 1.262, 0], to: g, cast: false }); for (const s of [-1, 1]) box(0.6, 0.6, 0.012, inM, { p: [0, 1.56, s * 0.335], to: g, cast: false });
  const things = grp({ p: [0, 1.27, 0], to: g }); tin.position.set(-0.14, 0, -0.18); tin.scale.setScalar(0.85); things.add(tin);
  rbox(0.16, 0.05, 0.12, soft(0x4A8A4A, { roughness: 0.8 }), { p: [-0.15, 0.13, 0.16], r: [0.1, 0.3, 0.05], to: things, rad: 0.025 }); rbox(0.1, 0.02, 0.24, soft(0xBFE0F2, { roughness: 0.2, transparent: true, opacity: 0.85 }), { p: [0.15, 0.012, 0.18], r: [0, 0.2, 0], to: things, rad: 0.005 });
  for (const [x, z, r] of [[-0.18, -0.2, 0.07], [-0.2, 0.18, 0.05], [0.1, -0.24, 0.045]]) sph(r, soft(0xF2F8FC, { roughness: 0.9 }), { p: [x, 1.27, z], s: [1.4, 0.5, 1.2], to: g, cast: false });
  const dr = grp({ p: [0.35, 1.25, -0.38], to: g }); rbox(0.05, 0.62, 0.76, enamel, { p: [0.025, 0.31, 0.38], to: dr, rad: 0.02 }); cyl(0.012, 0.012, 0.3, chrome, { p: [0.065, 0.2, 0.66], to: dr }, 8);
  const cold = new THREE.PointLight(0xBFE2FF, 0, 5.5, 1.3); cold.position.set(0.85, 1.55, 0); g.add(cold); const coldGlow = glow(0xCFEAFF, 1.5, { p: [0.36, 1.56, 0], a: 0, to: g });
  const puffs = [...Array(16)].map((_, i) => glow(0xDCEEFF, 0.4 + (i % 4) * 0.14, { a: 0, to: g }));
  return { g, door: dr, things, SLOT: V(-2.08, 1.29, -0.82), open: (k) => { dr.rotation.y = k * 1.85; }, cold: (k, t) => { inM.emissiveIntensity = 0.55 * k; cold.intensity = 7 * k; coldGlow.material.opacity = 0.3 * k;
      puffs.forEach((p, i) => { const u = ((t * 0.5 + i / 16) % 1); p.position.set(0.3 + u * 0.75 + Math.sin(i * 2.4) * 0.08, 1.5 - u * u * 1.45, Math.sin(i * 1.7 + t) * 0.3); p.material.opacity = 0.3 * k * Math.sin(u * PI); }); } }; })();
const moonKT = keyLight(KT.scene, [0.3, 2.6, -6.2], [0, 0.7, 0.6], { color: P.moon, i: 0, angle: 0.36, dist: 14, map: 1024, blur: 3 });
// kt(mode): 'night' (the moon through the window, deep blue, the lamp off) or 'lamp' (midnight, one warm circle of lamplight) or 'day' (warm and soft)
export function kt(mode, o = {}) { const s = KT.scene, hemi = s.userData.hemi; FR.open(o.fridge ?? 0); FR.cold(o.cold ?? 0, o.t ?? 0); OUT.lamp.on(o.street ?? 1);
  if (mode === 'night') { KT.sun.intensity = 0; moonKT.intensity = o.moon ?? 120; KT.pend.l.intensity = o.lamp ?? 0; KT.pend.h.material.opacity = (o.lamp ?? 0) ? 0.5 : 0; hemi.intensity = o.hemi ?? 1.6; hemi.color.set(0x4A66C0); s.background.set(0x0C1434); s.fog.color.set(0x0C1434); s.fog.density = 0.02; }
  else if (mode === 'lamp') { KT.sun.intensity = 0; moonKT.intensity = o.moon ?? 70; KT.pend.l.intensity = o.lamp ?? 14; KT.pend.h.material.opacity = 0.6; hemi.intensity = o.hemi ?? 1.1; hemi.color.set(0x5A60A0); s.background.set(0x141838); s.fog.color.set(0x141838); s.fog.density = 0.015; }
  else { KT.sun.intensity = 0; moonKT.intensity = 30; KT.pend.l.intensity = o.lamp ?? 16; KT.pend.h.material.opacity = 0.6; hemi.intensity = 1.0; hemi.color.set(0x8A80A8); s.background.set(0x3A3040); s.fog.color.set(0x3A3040); s.fog.density = 0.012; } }
// Mr. Hush outside the kitchen window, his listening horn pressed to the glass (frame 0, lines 15, 28 and the loop). press 0..1 (how close), lick 0..1
export function hushAtWindow(t, o = {}) { into(KT, hush, horn); const lean = o.lean ?? 0; // o.ry turns him toward the room (0.7 in frame 0)
  hush.at(o.x ?? 0.42, o.y ?? -0.3, o.z ?? -3.2, o.ry ?? 0.7).pose({ lean: 0.1 + lean, tilt: o.tilt ?? 0.12, head: [o.head ?? 0.25, 0.05 + (o.nod ?? 0), o.roll ?? 0.18], look: o.look ?? [-0.7, 0.1], lid: o.lid ?? 0.5, squint: 0.5, brow: o.brow ?? -0.1, browIn: -0.6, smile: o.smile ?? -0.35, open: 0, tongue: o.lick ?? 0, tongueSide: 1,
    armL: o.armL ?? { f: 0.5, o: 0.15, e: 1.5 }, armR: { f: 1.1, o: 0.2, e: 1.6 } });
  hush.root.updateMatrixWorld(true); const hp = hush.headPos(), ear = hush.head.localToWorld(V(-hush.hr * 0.98, -hush.hr * 0.06, -hush.hr * 0.02));
  horn.g.position.copy(ear); const tip = V(o.bellX ?? -0.12, o.bellY ?? 1.52, -2.62 - (1 - (o.press ?? 1)) * 0.06), dir = tip.clone().sub(ear).normalize();
  horn.g.quaternion.setFromUnitVectors(V(0, 1, 0), dir); horn.g.scale.setScalar(tip.distanceTo(ear) / 0.33);
  hush.reach('R', ear.clone().lerp(tip, 0.5).add(V(0, -0.035, 0.0)), -0.3); return hp; }

// ===================================================================================== the upstairs hall (kit): the box in the hall at midnight (line 2)
export const HL = hall();
export function hl(t, o = {}) { const s = HL.scene, hemi = s.userData.hemi; HL.bro(0, 0); HL.keyhole(0); HL.dust.userData.drift(t);
  HL.sconce.l.intensity = o.sconce ?? 1.4; HL.sconce.h.material.opacity = (o.sconce ?? 1.4) > 0 ? 0.4 : 0; hemi.intensity = o.hemi ?? 1.5; hemi.color.set(0x3B55A8); HL.moonSpot.intensity = o.moon ?? 140; s.background.set(P.night); s.fog.color.set(P.night); s.fog.density = 0.035; }

// ===================================================================================== the children's bedroom (kit): the brother's bed (line 6), the sister, the narrator (13, 14), her shelf (26), and long ago (22, 23)
export const KB = bedroom();
KB.shut.forEach((b) => (b.visible = false));
export const shelfKB = (() => { const g = grp({ p: [-0.9, 0, -2.12], to: KB.scene }); rbox(0.9, 0.04, 0.24, soft(0x6B4A33), { p: [0, 1.25, 0], to: g, rad: 0.01 }); for (const x of [-0.42, 0.42]) box(0.03, 0.12, 0.2, soft(0x5A3A24), { p: [x, 1.19, 0], to: g });
  [0x6A3A3A, 0x3A5A6A, 0xB9A06A, 0x4A6A4A].forEach((c, i) => rbox(0.04, 0.18 + (i % 2) * 0.03, 0.16, soft(c), { p: [-0.36 + i * 0.045, 1.27 + (0.18 + (i % 2) * 0.03) / 2, 0], to: g, rad: 0.006 })); return g; })();
export function kb(t, o = {}) { KB.lamp.on(o.lamp ?? 0); KB.dust.userData.drift(t); KB.door.g.rotation.y = PI / 2 - 0.26; KB.peek.visible = false; KB.key.intensity = o.hall ?? 170; KB.moonSpot.intensity = o.moon ?? 60; KB.hemi.intensity = o.hemi ?? 1.5;
  KB.scene.background.set(o.warm ? 0x2A2030 : P.night); KB.scene.fog.color.copy(KB.scene.background); }

// ===================================================================================== outside: our house (kit exterior) with the town's street lamp; Mr. Hush under our window
export const EX = exterior();
export const lampEX = streetLamp({ h: 3.4, i: 60, dist: 16 }); lampEX.g.position.set(3.2, 0, 7.6); lampEX.g.rotation.y = PI; EX.scene.add(lampEX.g);
export const signEX = townSign(); signEX.g.position.set(3.0, 0, 7.75); signEX.g.rotation.y = -0.25; EX.scene.add(signEX.g);
export function exNight(o = {}) { EX.day(0); EX.H.all(0); EX.H.lit(o.win ?? 1, o.lit ?? 0, 0xFFD27A); if (o.win2 !== undefined) EX.H.lit(o.win2, o.lit2 ?? 1, 0xFFD27A); EX.H.porch.intensity = 0; EX.H.porchGlow.material.opacity = 0; EX.hemi.intensity = o.hemi ?? 1.0; lampEX.on(o.lamp ?? 1);
  lampEX.g.position.set(...(o.lampAt ?? [3.2, 0, 7.6])); signEX.g.visible = o.sign ?? true; }
export function exDayFix() { lampEX.g.position.set(3.2, 0, 7.6); signEX.g.visible = true; }
export function exDay() { exDayFix(); EX.day(1); EX.H.all(0.1, 0xFFE2B0); EX.H.porch.intensity = 0; EX.H.porchGlow.material.opacity = 0; lampEX.on(0); }

// ===================================================================================== the street: identical tidy houses, each with a small HUSH plaque on the gatepost; ours at the end has none
const plaqueTex = canvasTex(256, 96, (g, w, h) => { g.fillStyle = '#2A2E38'; g.fillRect(0, 0, w, h); g.strokeStyle = '#D9B45A'; g.lineWidth = 6; g.strokeRect(6, 6, w - 12, h - 12); g.fillStyle = '#E9D9A8'; g.font = '800 58px "Inter"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('HUSH', w / 2, h / 2 + 3); });
export const ST = (() => { const s = new THREE.Scene(); s.background = new THREE.Color(0x0A1230); s.fog = new THREE.FogExp2(0x0A1230, 0.03); const hemi = new THREE.HemisphereLight(0x5A72C8, 0x0A0F22, 1.2); s.add(hemi);
  mesh(new THREE.PlaneGeometry(200, 60), soft(0x1E2A34), { r: [-PI / 2, 0, 0], to: s, cast: false }); mesh(new THREE.PlaneGeometry(200, 2.2), soft(0x4A4A58), { r: [-PI / 2, 0, 0], p: [0, 0.01, 4.0], to: s, cast: false });
  mesh(new THREE.PlaneGeometry(200, 5), soft(0x2A2E3A), { r: [-PI / 2, 0, 0], p: [0, 0.008, 7.6], to: s, cast: false });
  const sky = mesh(new THREE.PlaneGeometry(260, 60), new THREE.MeshBasicMaterial({ map: canvasTex(32, 128, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#060B22'); gr.addColorStop(0.6, '#1A2858'); gr.addColorStop(1, '#30407A'); c.fillStyle = gr; c.fillRect(0, 0, w, h); }), fog: false }), { p: [0, 18, -40], to: s, cast: false, recv: false });
  const houses = []; const N = 6, GAP = 9.5;
  for (let i = 0; i < N; i++) { const ours = i === N - 1; const h = houseOut(ours ? {} : { wall: 0x7A8298, trim: 0xE8E4DA, roof: 0x3A3E4E, chimney: true });
    h.g.position.set(i * GAP, 0, -5.4); h.g.scale.setScalar(ours ? 1 : 0.86); s.add(h.g); h.all(ours ? 0.0 : 0.15, 0xFFE2B0); houses.push(h);
    const gp = grp({ p: [i * GAP + 1.0, 0, 2.6], to: s }); rbox(0.16, 1.15, 0.16, soft(ours ? 0x8A8FA0 : 0xE8E4DA), { p: [0, 0.575, 0], to: gp, rad: 0.02 }); rbox(1.8, 0.7, 0.05, soft(ours ? 0x8A8FA0 : 0xE8E4DA), { p: [-1.0, 0.45, 0], to: gp, rad: 0.01 }); rbox(1.8, 0.7, 0.05, soft(ours ? 0x8A8FA0 : 0xE8E4DA), { p: [-3.2, 0.45, 0], to: gp, rad: 0.01 });
    if (!ours) mesh(new THREE.PlaneGeometry(0.34, 0.13), new THREE.MeshStandardMaterial({ map: plaqueTex, roughness: 0.5, emissive: 0x3A2808, emissiveIntensity: 0.25 }), { p: [0, 0.98, 0.085], to: gp, cast: false });
    if (!ours) { const tr = grp({ p: [i * GAP - 3.2, 0, 0.6], to: s }); cyl(0.08, 0.1, 0.9, soft(0x3A2A20), { p: [0, 0.45, 0], to: tr }, 8); sph(0.62, soft(0x2E4A3A), { p: [0, 1.25, 0], s: [1, 1.05, 1], to: tr }); } }
  const lamps = [0, 2, 4].map((i) => { const L = streetLamp({ h: 3.4, i: 44, dist: 15 }); L.g.position.set(i * GAP + 4.6, 0, 5.2); L.g.rotation.y = PI; s.add(L.g); L.on(1); return L; });
  const sign = townSign(); sign.g.position.set(-1.2, 0, 5.4); sign.g.rotation.y = 0.3; s.add(sign.g); const lampS = streetLamp({ h: 3.4, i: 50, dist: 12 }); lampS.g.position.set(-1.6, 0, 5.0); lampS.g.rotation.y = 0.0; s.add(lampS.g); lampS.on(1);
  const moon = moonLight(s, [12, 16, 10], { i: 1.4, shadow: true }); moon.shadow.camera.left = -30; moon.shadow.camera.right = 30; moon.shadow.camera.top = 20; moon.shadow.camera.bottom = -10; moon.shadow.camera.far = 70; moon.shadow.camera.updateProjectionMatrix(); moon.target.position.set(20, 0, 0); s.add(moon.target);
  const stars = motes(200, 71, [-60, 10, -38], [90, 40, -37], { color: 0xDDE6FF, size: 0.22, a: 0.8 }); s.add(stars);
  return { scene: s, houses, lamps, sign, lampS, hemi, GAP, N, OURS: (N - 1) * GAP }; })();
// the neighbour's porch: house 1 of the street, its porch light on
ST.houses[1].porch.intensity = 3; ST.houses[1].porchGlow.material.opacity = 0.5;
export const PORCH = V(ST.GAP * 1, 0.45 * 0.86, -5.4 + 3 * 0.86 + 0.65 * 0.86);

// ===================================================================================== a classroom in the morning (line 12): desks, a chalkboard with doodles (no words), a window
export const SC = (() => { const s = nightScene({ hemi: 1.6, density: 0.01, bg: 0xD9CDB8, sky: 0xFFF2DA, ground: 0x6A5A48 }), wm = texMat(paperTex([3, 1], [196, 186, 160], 101)), fm = texMat(plankTex([3, 3], 103, [150, 112, 76]));
  mesh(new THREE.PlaneGeometry(8, 8), fm, { r: [-PI / 2, 0, 0], to: s, cast: false }); wall(s, 'x', -3, -4, 4, 3, wm); wall(s, 'z', -3.5, -4, 4, 3, wm, [{ a0: -2.0, a1: 0.4, y0: 1.0, y1: 2.4 }]);
  const board = canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#2E4A3E'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(240,240,230,0.65)'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.arc(120, 120, 50, 0, PI * 2); g.stroke(); g.beginPath(); g.moveTo(230, 170); g.lineTo(290, 70); g.lineTo(350, 170); g.closePath(); g.stroke(); g.beginPath(); g.moveTo(390, 80); g.quadraticCurveTo(440, 40, 470, 110); g.stroke(); });
  mesh(new THREE.PlaneGeometry(2.6, 1.2), texMat(board, { roughness: 0.9 }), { p: [0.4, 1.55, -2.94], to: s, cast: false }); rbox(2.7, 0.06, 0.06, soft(0x8A6A4A), { p: [0.4, 0.92, -2.92], to: s, rad: 0.01 });
  const desk = (x, z) => { const g = grp({ p: [x, 0, z], to: s }); rbox(0.7, 0.04, 0.48, soft(0xB98A5A), { p: [0, 0.68, 0], to: g, rad: 0.01 }); for (const [a, b] of [[-0.3, -0.2], [0.3, -0.2], [-0.3, 0.2], [0.3, 0.2]]) cyl(0.015, 0.015, 0.66, 0x4A4A52, { p: [a, 0.33, b], to: g }, 8); return g; };
  const desks = [desk(0, 0), desk(0.95, 0), desk(-0.95, 0), desk(0, 1.2), desk(0.95, 1.2), desk(-0.95, -1.2), desk(0, -1.2)];
  for (const [x, z] of [[0, 0], [0.95, 0], [-0.95, 0], [0, 1.2], [0.95, 1.2], [-0.95, -1.2], [0, -1.2]]) { const c = grp({ p: [x, 0, z + 0.5], to: s }); rbox(0.38, 0.04, 0.36, soft(0x3E6A8A), { p: [0, 0.43, 0], to: c, rad: 0.01 }); rbox(0.38, 0.3, 0.03, soft(0x3E6A8A), { p: [0, 0.68, 0.17], to: c, rad: 0.01 }); for (const [a, b] of [[-0.16, -0.15], [0.16, -0.15], [-0.16, 0.15], [0.16, 0.15]]) cyl(0.012, 0.012, 0.42, 0x4A4A52, { p: [a, 0.21, b], to: c }, 6); }
  const paper = mesh(new THREE.PlaneGeometry(0.21, 0.28), texMat(canvasTex(210, 280, (g, w, h) => { g.fillStyle = '#F4EEDF'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(90,110,160,0.5)'; g.lineWidth = 2; for (let y = 40; y < h; y += 22) { g.beginPath(); g.moveTo(14, y); g.lineTo(w - 14, y); g.stroke(); } })), { r: [-PI / 2, 0, 0], p: [0.05, 0.703, 0.02], to: s, cast: false });
  const sun = keyLight(s, [-3.4, 3.2, -1.0], [0.4, 0.5, 0.4], { color: 0xFFE2B8, i: 120, angle: 0.55, dist: 12, map: 1024, blur: 3 }); const fillS = new THREE.PointLight(0xFFF0DA, 4, 8, 1.4); fillS.position.set(0.5, 2.2, 2.4); s.add(fillS);
  return { scene: s, desks, paper }; })();
// the A: drawn into the paper on her desk (2D over the picture, in the shot)

// ===================================================================================== the memory rooms: the same bedroom long ago (KB through the sepia filter), a small apartment with a crib
export const AP = (() => { const s = nightScene({ hemi: 1.2, density: 0.02, bg: 0x2A2028 }), wm = texMat(paperTex([2, 1], [150, 120, 110], 111)), fm = texMat(plankTex([2, 2], 113, [120, 86, 60]));
  mesh(new THREE.PlaneGeometry(5, 5), fm, { r: [-PI / 2, 0, 0], to: s, cast: false }); wall(s, 'x', -2, -2.5, 2.5, 2.6, wm, [{ a0: 0.6, a1: 1.6, y0: 1.0, y1: 2.0 }]); wall(s, 'z', -2.0, -2.5, 2.5, 2.6, wm);
  mesh(new THREE.PlaneGeometry(1.0, 1.0), basic(0x3A4A7A), { p: [1.1, 1.5, -2.06], to: s, cast: false, recv: false });
  const crib = grp({ p: [0, 0, -1.2], to: s }), cw = soft(0xE8DFCF, { roughness: 0.7 }); rbox(1.0, 0.06, 0.6, cw, { p: [0, 0.42, 0], to: crib, rad: 0.01 }); rbox(0.96, 0.08, 0.56, soft(0xB9A88A, { roughness: 1 }), { p: [0, 0.48, 0], to: crib, rad: 0.03 });
  for (const z of [-0.3, 0.3]) { rbox(1.04, 0.04, 0.04, cw, { p: [0, 0.92, z], to: crib, rad: 0.01 }); for (let i = 0; i <= 12; i++) cyl(0.011, 0.011, 0.5, cw, { p: [-0.5 + i * 0.0833, 0.67, z], to: crib }, 6); }
  for (const x of [-0.52, 0.52]) { rbox(0.05, 0.96, 0.05, cw, { p: [x, 0.48, -0.3], to: crib, rad: 0.01 }); rbox(0.05, 0.96, 0.05, cw, { p: [x, 0.48, 0.3], to: crib, rad: 0.01 }); }
  crib.add(baby.g); baby.g.position.set(0, 0.52, 0);
  const lampA = lampLight(s, [-0.9, 1.3, -0.6], { i: 7, dist: 6, halo: 0.8, a: 0.5 }); keyLight(s, [1.6, 2.4, 2.0], [0, 0.8, -1.2], { color: 0xFFD9A8, i: 40, angle: 0.6, dist: 9, shadow: false });
  return { scene: s, crib }; })();

// ===================================================================================== the keeping shelves (kit)
export const KS = keepShelf();

// Mr. Hush's hands: the notebook open in his left hand at his chest, the pencil in his right (write 0..1 moves the pencil along the line)
export function hushNotes(write = 0, o = {}) { const f = hush; f.root.updateMatrixWorld(true); const hp = f.headPos(), fw = V(Math.sin(f.root.rotation.y), 0, Math.cos(f.root.rotation.y)), side = V(fw.z, 0, -fw.x);
  const np = hp.clone().add(fw.clone().multiplyScalar(o.out ?? 0.3)).add(V(0, o.dy ?? -0.38, 0)).add(side.clone().multiplyScalar(o.side ?? 0.04)); const S = f.root.parent; if (S) { S.add(nb.g); S.add(pen); }
  nb.g.position.copy(np); nb.g.rotation.set(0, f.root.rotation.y, 0); nb.g.rotateX(o.tilt ?? 0.9); nb.coverP.rotation.z = 0; f.reach('L', np.clone().add(side.clone().multiplyScalar(0.06)).add(V(0, -0.02, 0)), 0.2);
  const pp = np.clone().add(side.clone().multiplyScalar(-0.03 + 0.05 * Math.sin(write * 6) * (o.scrib ?? 1) - 0.02)).add(fw.clone().multiplyScalar(0.02)).add(V(0, 0.07 + (o.hover ?? 0), 0)); pen.position.copy(pp); pen.lookAt(np); pen.rotateX(PI / 2);
  f.reach('R', pp.clone().add(V(0, 0.06, 0)), -0.2); return np; }
export const everyone = [kid, kidN, bro, sis, mom, momN, dad, dadN, mabel, hush, neighbor, teacher, classmate, grandma, littleMom, youngMom, mb, mbGold, fill, fill2, horn, nb, pen, coinTin, coin, stamp, finePaper, fines, sockBall, sockPile, biscuit, horn2, helmet];
window.stageReady = true;
