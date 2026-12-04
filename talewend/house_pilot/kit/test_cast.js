import { THREE, W, H, ctx, V, camera, aim, paint, nightScene, keyLight, moonLight, lampLight, finish, box, soft, P, headline, chip, setCaptions, endCard } from '../kit/core.js';
import { person, CAST, dog, shoe } from '../kit/cast.js';
await document.fonts.load('700 100px "Crimson Text"'); await document.fonts.load('700 40px "Inter"'); await document.fonts.ready;
const S = nightScene({ density: 0.02 }); box(30, 0.1, 30, soft(P.floor), { p: [0, -0.05, 0], to: S }); box(30, 6, 0.1, soft(P.wall), { p: [0, 3, -2], to: S });
keyLight(S, [-4, 2.2, 3], [0, 0.8, 0], { i: 90, angle: 0.7 }); moonLight(S, [4, 5, -1], { i: 1.2 });
const names = ['sister', 'kid', 'brother', 'mom', 'dad', 'lady']; const F = {};
names.forEach((n, i) => { F[n] = person(CAST[n]); S.add(F[n].root); F[n].at(-2.4 + i * 0.95, 0, 0, 0); });
const M = dog(); S.add(M.root); M.at(-1.2, 0, 1.0, 0.9);
const sh = shoe(); S.add(sh.root); sh.at(0.3, 0, 1.1, -0.8);
const cam = camera(36);
setCaptions([{ t0: 0, t1: 99, words: [{ w: 'brown', hi: false }, { w: 'shoe', hi: true }] }]);
window.frame = (t) => {
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  const n = Math.floor(t); const k = t - n;
  F.kid.pose({ look: [0.5, 0], brow: 0.6, browIn: 0.5, lid: 0.05, smile: -0.2 }); F.sister.pose({ smile: 0.6, armR: { f: 0.9, e: 0.6 } }); F.brother.pose({ armL: { f: 0.5, e: 1.6, o: -0.3 }, armR: { f: 0.5, e: 1.6, o: -0.3 }, browIn: -0.4, lid: 0.3, smile: -0.1 });
  F.mom.pose({ smile: 0.4, head: [0.2, 0.05] }); F.dad.pose({ smile: 0.3, lid: 0.2 }); F.lady.pose({ browIn: 0.6, brow: 0.4, open: 0.3, lean: 0.08 });
  M.pose({ tail: -1, head: [0.3, -0.1], crouch: 0.5 }); sh.step(0.3);
  if (n === 0) aim(cam, V(0, 1.2, 9.5), V(0, 0.95, 0));
  else if (n <= 6) { const f = F[names[n - 1]]; const x = f.root.position.x; aim(cam, V(x + 0.25, f.h * 0.92, 1.15), V(x, f.h * 0.86, 0)); }
  else if (n === 7) aim(cam, V(0.4, 0.55, 3.0), V(-1.2, 0.36, 1.0));
  else if (n === 10) aim(cam, V(-2.4, 0.5, 2.6), V(-1.2, 0.36, 1.0));
  else if (n === 11) aim(cam, V(0, 1.0, 4.6), V(0, 0.95, 0));
  else if (n === 12) aim(cam, V(-0.1, 0.4, 1.9), V(0.3, 0.04, 1.1));
  else if (n === 8) aim(cam, V(0.62, 0.16, 1.5), V(0.3, 0.04, 1.1));
  else aim(cam, V(0, 1.2, 9.5), V(0, 0.95, 0));
  paint(S, cam); finish(t, { caps: n === 0, overlay: () => { if (n === 0) { headline(['A SHOE WALKED', 'INTO MY ROOM'], t); chip('FICTION', W / 2, 520); } if (n === 9) endCard(1, "THE DOG'S COLLAR"); } });
};
window.DUR = 13; window.ready = true;
