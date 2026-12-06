// The block cast sheet (CONCEPT.md F14): all six in three poses each (neutral, fright with gape and wide eyes, laugh with joy),
// then the acting values one by one, the family turned away, and the night clothes and guests (30 to 42).
// From look_test/:   FILM=../test_cast.js python3 render.py sheet cast_sheet $(seq 0 42)
// KIT=current renders the same sheet with the current cast of ../kit/cast.js (the one import that changes).
import { THREE, W, H, ctx, V, camera, aim, paint, finish, nightScene, keyLight, mesh, box, soft, P } from '../kit/core.js';
const KIT = new URLSearchParams(location.search).get('kit') === 'current' ? '../kit/cast.js' : './cast.js';
const { person, CAST, dog } = await import(KIT);
await document.fonts.load('700 100px "Crimson Text"');
const s = nightScene({ hemi: 2.4, fog: false, bg: 0x2B3B66, sky: 0x8A96C8, ground: 0x2A2A3A }); keyLight(s, [1.8, 2.8, 3.2], [0, 0.9, 0], { i: 46, angle: 0.7, color: 0xFFF0DC }); const rim = new THREE.PointLight(P.moon, 6, 8, 1.5); rim.position.set(-2, 2.2, -1); s.add(rim);
mesh(new THREE.PlaneGeometry(12, 12), soft(P.floor), { r: [-Math.PI / 2, 0, 0], to: s, cast: false }); box(12, 5, 0.1, soft(P.wall), { p: [0, 2.5, -1.6], to: s, cast: false });
const names = ['sister', 'kid', 'brother', 'mom', 'dad'], F = names.map((n) => person(CAST[n])), mabel = dog(); [...F, mabel].forEach((o) => s.add(o.root));
const GUESTS = ['kidNight', 'momNight', 'dadNight', 'lady', 'girl', 'father', 'mother', 'hush', 'neighbor', 'teacher', 'classmate', 'grandma', 'littleMom'].filter((n) => CAST[n]).map((n) => person(CAST[n])); GUESTS.forEach((o) => { s.add(o.root); o.root.visible = false; });
const cam = camera(30);
const up = { f: 1.5, o: 0.55, e: 1.7 }, POSES = [
  () => ({ look: [0.2, 0], smile: 0.15 }),
  () => ({ wide: 1, gape: 0.75, round: 0.8, brow: 2, browIn: 0.5, lean: -0.12, head: [0, 0.08], armL: up, armR: up, legL: { f: 0.25, k: 0.4 }, legR: { f: -0.1, k: 0.2 } }),
  () => ({ smile: 1, gape: 0.75, joy: 1, brow: 0.7, head: [0.1, 0.18, 0.08], lean: -0.06, armL: { f: 0.5, o: 0.5, e: 1.9 }, armR: { f: 0.2, o: 0.35, e: 0.5 } }),
];
const DOGP = [{ tail: 0.1, head: [0.3, 0.1], lid: 0.25 }, { wide: 1, ear: 1, tail: -1, crouch: 0.6, head: [0.3, 0.05], brow: 1 }, { earUp: 1, tail: 0.9, wag: 0.5, tongue: 1, jaw: 1, head: [0.3, 0.25], lid: 0.05, sit: 1 }];
const ACT = [      // row 4: the other acting values, close on the face
  [1, { smile: 0.9, tear: 0.8, lid: 0.2, brow: 0.5, browIn: 0.6 }], [2, { lid: 1, smile: 0.1 }], [4, { gape: 1, lid: 0.95, brow: 1.2, round: 0.3 }], [3, { wide: 0.7, gape: 0.5, round: 0.9, brow: 1.5, hand: 1 }], [0, { smile: 0.4, tongue: 1, lid: 0.3, browIn: -0.5 }], [2, { smile: -0.5, browIn: -0.7, squint: 0.7, lid: 0.3, open: 0.4, look: [0.6, -0.2] }],
];
const solo = (o) => { [...F, mabel, ...GUESTS].forEach((q) => (q.root.visible = q === o)); };
window.frame = (t) => {
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); const i = Math.floor(t + 1e-6), row = Math.floor(i / 6), c = i % 6;
  if (row < 3 && c < 5) { const f = F[c]; solo(f); f.legs(true); f.at(0, 0, 0, 0.3).pose(POSES[row]()); aim(cam, V(0.12, f.h * 0.6, f.h * 2.5 + 0.35), V(0, f.h * 0.56, 0)); }
  else if (row < 3) { solo(mabel); mabel.at(0, 0, 0, 0.7).pose(DOGP[row]); aim(cam, V(0.3, 0.6, 3.1), V(0, 0.36, 0.05)); }
  else if (row === 3) { const [k, p] = ACT[c], f = F[k]; solo(f); f.at(0, 0, 0, 0.25).pose(p); if (p.hand) f.reach('R', f.mouthPos()); f.root.updateMatrixWorld(true); const hp = f.headPos(); aim(cam, V(0.3, hp.y + 0.06, 1.45), V(0, hp.y + 0.02, 0)); }
  else if (row >= 5) { const f = GUESTS[i - 30]; if (f) { solo(f); f.at(0, 0, 0, 0.35).pose({ smile: 0.3, look: [0.2, 0] }); aim(cam, V(0.12, f.h * 0.6, f.h * 2.5 + 0.35), V(0, f.h * 0.56, 0)); } else solo(null); }      // rows 6 to 8: night clothes and the guests of stories 1 to 4
  else {       // the family together, for scale: lined up, then turned a quarter and three quarters away (what a block face does in profile)
    solo(null); [...F, mabel].forEach((q) => (q.root.visible = true)); const turn = [0, 0.9, 1.57, 2.4, 0.5, -0.5][c];
    F.forEach((f, k) => f.at(-1.02 + k * 0.56, 0, 0, turn).pose({ smile: 0.3, look: [0, 0] })); mabel.at(0.2, 0, 0.9, turn - 0.5).pose({ sit: 1, earUp: 0.5, head: [0.2, 0.2] }); aim(cam, V(0.1, 1.2, 9.6), V(0.1, 1.0, 0));
  }
  paint(s, cam); finish(t, { caps: false });
};
window.DUR = 43; window.ready = true;
