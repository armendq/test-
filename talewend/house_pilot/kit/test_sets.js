import { THREE, W, H, ctx, V, camera, aim, paint, finish, P } from '../kit/core.js';
import { person, CAST, dog, shoe } from '../kit/cast.js';
import { bedroom, downstairs, hall, kitchen, exterior, keepShelf, STAIR, stepY, stepZ } from '../kit/sets.js';
await document.fonts.ready;
const BR = bedroom(), DN = downstairs(), HL = hall(), KT = kitchen(), EX = exterior(), KS = keepShelf();
const cam = camera(40); const kid = person(CAST.kid), sh = shoe(), M = dog();
const views = [
  [BR, V(0.1, 0.12, 2.15), V(0.35, 0.5, -1.0)], [BR, V(1.9, 1.6, 2.1), V(-0.5, 0.6, -0.6)], [BR, V(-1.9, 1.5, -2.0), V(0.5, 0.5, 0.8)],
  [DN, V(0, 2.9, -3.9), V(0, 0.6, 1.5)], [DN, V(1.3, 1.2, 2.6), V(0, 1.1, -1.5)], [DN, V(0.2, 0.25, 0.4), V(0, 1.0, 3.0)],
  [HL, V(0, 1.2, 2.9), V(0, 1.0, -5)], [HL, V(-0.5, 0.4, -0.2), V(0.85, 0.6, -1.75)], [HL, V(0, 1.0, -3.6), V(0.2, 0.9, -5.3)],
  [KT, V(0.4, 1.7, 2.9), V(0, 0.8, 0)], [EX, V(0.5, 1.5, 16), V(0, 3.4, -5)], [KS, V(0, 1.3, 2.6), V(0, 1.25, 0)],
];
window.frame = (t) => {
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); const n = Math.min(views.length - 1, Math.floor(t)); const [S, p, l] = views[n];
  if (S === BR) { S.scene.add(sh.root); sh.at(0.0, 0, 1.14, Math.PI / 2).step(0.35); S.scene.add(kid.root); kid.at(0.75, 0.02, -1.95, 0).pose({ legL: { f: 1.5, k: 0.2 }, legR: { f: 1.5, k: 0.2 } }); }
  if (S === DN) { S.scene.add(sh.root); sh.at(0, 0, 2.2, 0).step(0); S.scene.add(kid.root); kid.at(0, stepY(1), stepZ(1) - 0.05, 0).pose({ legL: { f: 1.45, k: 1.4 }, legR: { f: 1.45, k: 1.4 }, drop: -kid.legLen + 0.0 }); }
  if (S === HL) { S.scene.add(M.root); M.at(0, 0, -1.0, Math.PI).pose({ tail: -1, crouch: 0.6 }); HL.bro(0, 1); HL.keyhole(1); S.scene.add(sh.root); sh.at(0.1, 0, -2.4, Math.PI); }
  if (S === KS) KS.stir(t, 1); if (S === EX) { EX.H.lit(3, 1); }
  aim(cam, p, l); paint(S.scene, cam); finish(t, { caps: false });
};
window.DUR = views.length; window.ready = true;
