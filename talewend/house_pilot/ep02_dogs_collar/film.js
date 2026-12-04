// THE HOUSE THAT KEEPS THINGS, story 2: The Dog's Collar (Talewend, fiction). window.frame(t) paints one frame onto #out.
// Every shot is keyed to the word times of the voice through cuts.json (written by cuts.py from timing.json). The stage is stage.js,
// the shots are shots1.js (lines 1 to 6), shots2.js (lines 7 to 12) and shots3.js (lines 13 to 20). The look comes from ../kit/.
import { W, H, ctx, seg, clamp, finish, headline, chip, endCard, C, EV, NAMES, DUR, END, LAST, hide, everyone, chestLoop, bareNeck, mabel, KT, PO, FR } from './stage.js';
import { S1 } from './shots1.js';
import { S2 } from './shots2.js';
import { S3 } from './shots3.js';
const FN = Object.assign({}, S1, S2, S3);
for (const n of NAMES) if (!FN[n]) throw new Error('no shot ' + n);
const SHOTS = NAMES.map((n) => [C[n], FN[n], n]);
function frame(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = 'none'; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  hide(...everyone); bareNeck(); chestLoop.visible = false; mabel.root.rotation.set(0, 0, 0); mabel.root.scale.setScalar(1);
  let i = 0; while (i + 1 < SHOTS.length && t >= SHOTS[i + 1][0]) i++;
  const post = SHOTS[i][1](t);                                   // a shot may return a function that draws over the picture (2D), under the captions
  const end = seg(t, END, END + 0.45);
  finish(t, { caps: t < LAST + 0.3, overlay: () => {
    if (post) post();
    if (t < C.L01c + 0.1) { const a = 1 - seg(t, C.L01c - 0.3, C.L01c + 0.1); headline(['A COLLAR CAME', 'FOR OUR DOG'], t, { a, y: 226, size: 104 }); chip('FICTION', W / 2, 478, { a, size: 32 }); }
    if (end > 0) endCard(end, 'THE KEY THAT', { next2: 'FITS NO LOCK' });
  } });
}
window.frame = frame; window.DUR = DUR; window.CUTLIST = C; window.CUTS = SHOTS.map((s) => s[0]); window.SHOTNAMES = NAMES; window.EVENTS = EV; window.ready = true;
