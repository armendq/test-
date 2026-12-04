// test page for the acting faces and the collar (story 2). From an episode folder: FILM=../kit/test_acts.js python3 render.py sheet acts 0 1 2 3 4 5 6 7 8 9 10 11
import { THREE, W, H, ctx, clamp, lerp, V, camera, aim, paint, finish, nightScene, keyLight, mesh, soft, P } from './core.js';
import { person, CAST, dog, collar } from './cast.js';
await document.fonts.load('700 100px "Crimson Text"');
const s = nightScene({ hemi: 2.2, fog: false, bg: 0x2B3B66 }); keyLight(s, [1.5, 2.6, 3], [0, 1, 0], { i: 70, angle: 0.7 }); mesh(new THREE.PlaneGeometry(8, 8), soft(0x4A3628), { r: [-Math.PI / 2, 0, 0], to: s, cast: false });
const kid = person(CAST.kidNight), dad = person(CAST.dadNight), mom = person(CAST.momNight), sis = person(CAST.sister), bro = person(CAST.brother), mabel = dog(), pup = dog({ s: 0.55, headK: 1.22, grey: 0x8A6248 }), col = collar(), ring = collar();
[kid, dad, mom, sis, bro, mabel, pup, col].forEach((o) => s.add(o.root)); mabel.collarMount.add(ring.root);
const cam = camera(30);
const FACES = [
  [kid, {}], [kid, { wide: 1, gape: 0.6, round: 1, brow: 2, browIn: 0.6 }], [kid, { smile: 1, gape: 0.55, joy: 1, brow: 0.6 }], [kid, { smile: 0.9, tear: 0.7, lid: 0.2, brow: 0.5, browIn: 0.5 }],
  [dad, { gape: 1, lid: 0.95, brow: 1.2, round: 0.3 }], [dad, { wide: 1, gape: 0.3, brow: 2 }], [mom, { wide: 0.7, gape: 0.5, round: 0.8, brow: 1.5, hand: 1 }], [sis, { smile: 0.4, tongue: 1, lid: 0.3, browIn: -0.5 }],
  [bro, { smile: 1, gape: 0.8, joy: 1 }], [bro, { smile: 0.8, lid: 0.45, browIn: -0.3, brow: 0.8, armL: { f: 0.9, e: 2.0, o: -0.5 }, armR: { f: 0.9, e: 2.0, o: -0.5 } }],
];
window.frame = (t) => {
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); const i = Math.floor(t);
  [kid, dad, mom, sis, bro, mabel, pup, col].forEach((o) => (o.root.visible = false)); ring.root.visible = false;
  if (i < FACES.length) { const [f, p] = FACES[i]; f.root.visible = true; f.at(0, 0, 0, 0.25).pose(p); if (p.hand) f.reach('R', f.mouthPos()); f.root.updateMatrixWorld(true); const hy = f.legLen + f.torsoLen + f.hr * 1.1; aim(cam, V(0.25, hy + 0.05, 1.25), V(0, hy - 0.06, 0)); }
  else if (i === 10) { mabel.root.visible = true; mabel.at(0, 0, 0, 0.6).pose({ wide: 1, ear: 1, tail: -1, crouch: 0.4 }); aim(cam, V(0.5, 0.5, 1.5), V(0, 0.32, 0.1)); }
  else if (i === 11) { mabel.root.visible = true; ring.root.visible = true; ring.ring(0.09, { swing: 0.3 }); mabel.at(0, 0, 0, 0.6).pose({ earUp: 1, tail: 0.8, tongue: 1, jaw: 1, head: [0.2, 0.2], lid: 0.05 }); aim(cam, V(0.6, 0.55, 1.5), V(0, 0.36, 0.1)); }
  else if (i === 12) { mabel.root.visible = true; ring.root.visible = true; ring.ring(0.09); mabel.at(0, 0, 0, 0.7).pose({ lie: 1, lid: 1, neck: 0.95, head: [0.25, -0.15], tail: -0.3 }); aim(cam, V(0.7, 0.5, 1.5), V(0, 0.16, 0.1)); }
  else if (i === 13) { mabel.root.visible = true; ring.root.visible = true; ring.ring(0.09); mabel.at(0, 0, 0, 0.5).pose({ sit: 1, head: [0.3, 0.1], earUp: 0.6 }); pup.root.visible = true; pup.at(0.5, 0, 0.3, -0.4).pose({ tail: 1, earUp: 0.5, walk: 1 }); aim(cam, V(0.7, 0.6, 1.9), V(0.15, 0.3, 0.1)); }
  else if (i >= 14 && i < 20) { col.root.visible = true; const ph = (i - 14) / 5; col.at(-0.05, 0, -0.3, 0.3).crawl(ph, { swing: 0.5 }); aim(cam, V(0.75, 0.42, 0.75), V(0, 0.05, 0.05)); }
  else { col.root.visible = true; col.at(0, 0, -0.28, 0).crawl(0.3, { swing: 0.2 }); aim(cam, V(0.22, 0.12, 0.2), V(0.03, 0.05, 0.0)); }
  paint(s, cam); finish(t, { caps: false });
};
window.DUR = 22; window.ready = true;
