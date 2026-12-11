// THE DUO: the cast sheet. Tam and Pilo side by side, then their faces. t picks the cell: 0 standing, 1 faces neutral, 2 glare, 3 shock, 4 glee, 5 puffed cheeks.
import { THREE, W, H, ctx, V, camera, aim, flat, tam, pilo, paintScene, plateProp, sliceProp, pizzaBox, D } from './duo.js';
await document.fonts.load('900 100px "Inter"');
const SET = flat(), T = tam(), P = pilo(); SET.scene.add(T.root, P.root);
const plate = plateProp(); plate.position.set(0, SET.TY, 0.05); SET.scene.add(plate); const sl = sliceProp(); sl.L.position.set(0, SET.TY + 0.025, 0.05); sl.R.position.set(0, SET.TY + 0.025, 0.05); SET.scene.add(sl.L, sl.R);
const box = pizzaBox(); box.position.set(0.05, SET.TY, -0.25); box.rotation.y = 0.2; SET.scene.add(box);
const cam = camera(40);
const FACES = [{}, {}, { browIn: 0.9, lid: 0.45, smile: -0.4, look: [1, 0] }, { wide: 1, round: 0.8, brow: 1.4 }, { joy: 1, smile: 1, open: 0.7, brow: 0.8 }, { puff: 1, joy: 1, smile: 0.6, chew: 1 }];
window.frame = (t) => {
  const i = Math.round(t), f = FACES[i] ?? {};
  T.at(-0.42, 0, 0.1, 0.75).pose({ ...f, look: f.look ?? [0.3, 0] }); P.at(0.42, 0, 0.1, -0.75).pose({ ...f, look: f.look ? [-1, 0] : [-0.3, 0] });
  if (i === 0) aim(cam, V(0, 1.25, 4.1), V(0, 1.05, 0)); else if (i % 2) aim(cam, V(-0.1, T.headPos().y, T.headPos().z + 1.2), T.headPos()); else aim(cam, V(0.1, P.headPos().y, P.headPos().z + 1.1), P.headPos());
  paintScene(SET.scene, cam);
};
window.DUR = 6; window.ready = true;
