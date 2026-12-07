// THE HOUSE THAT KEEPS THINGS, story 5: The Letter With No Stamp (Talewend, fiction). window.frame(t) paints one frame onto #out.
// Every shot is keyed to the word times of the voice through cuts.json (written by cuts.py from timing.json). The stage is stage.js,
// the shots are shots1.js (lines 1 to 11), shots2.js (lines 12 to 22) and shots3.js (lines 23 to 32). The look comes from ../kit/, the
// block cast from ../kit_block/ (CONCEPT.md F14). The framed headline is back on frame 0 (F15). No end card: from the last word a small
// lower third sits over the last picture, which repeats frame 0 (the loop).
import { W, H, ctx, seg, clamp, ease, finish, headline, chip, C, EV, NAMES, DUR, LAST, hide, everyone, look, LT, P, SERIF, SANS, cam, project, V, THREE, kid, kidN, bro, sis, mom, momN, dad, dadN, pry, mayor, boy, littleMom, town, mabel, DADFACE, DADRED, PO, LT3, PILE, ENV } from './stage.js';
import { S1 } from './shots1.js';
const S2 = await import('./shots2.js').then((m) => m.S2).catch((e) => { console.log('IMPORTERR2 ' + e.stack); return {}; });
const S3 = await import('./shots3.js').then((m) => m.S3).catch((e) => { console.log('IMPORTERR3 ' + e.stack); return {}; });
const FN = Object.assign({}, S1, S2, S3), STRICT = !new URLSearchParams(location.search).has('draft');
for (const n of NAMES) if (!FN[n]) { if (STRICT) throw new Error('no shot ' + n); FN[n] = () => { ctx.fillStyle = '#300'; ctx.fillRect(0, 0, W, H); return () => chip(n, W / 2, H / 2, { size: 60 }); }; }
const SHOTS = NAMES.map((n) => [C[n], FN[n], n]);
const FIGS = { kid, kidN, bro, sis, mom, momN, dad, dadN, pry, mayor, boy, littleMom }; town.forEach((f, i) => (FIGS['town' + i] = f));
function lowerThird(k) {                       // THE HOUSE THAT KEEPS THINGS · a Talewend story / NEXT: THE UMBRELLA THAT RAINS INSIDE / FOLLOW · FICTION
  if (k <= 0) return; const a = clamp(k), up = (1 - ease(a)) * 24; ctx.save(); ctx.globalAlpha = a;
  const g = ctx.createLinearGradient(0, 1380, 0, H); g.addColorStop(0, 'rgba(4,7,22,0)'); g.addColorStop(0.35, 'rgba(4,7,22,0.72)'); g.addColorStop(1, 'rgba(4,7,22,0.86)'); ctx.fillStyle = g; ctx.fillRect(0, 1380, W, H - 1380);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = `700 54px "${SERIF}"`; ctx.fillStyle = P.cream; ctx.fillText('THE HOUSE THAT KEEPS THINGS', W / 2, 1560 + up);
  ctx.font = `italic 600 40px "${SERIF}"`; ctx.fillStyle = 'rgba(244,235,221,0.85)'; ctx.fillText('a Talewend story', W / 2, 1616 + up);
  ctx.fillStyle = 'rgba(255,185,94,0.9)'; ctx.fillRect(W / 2 - 110, 1652 + up, 220, 3);
  ctx.font = `700 42px "${SERIF}"`; ctx.fillStyle = P.amberCss; ctx.fillText('NEXT: THE UMBRELLA THAT RAINS INSIDE', W / 2, 1708 + up); ctx.restore();
  chip('FOLLOW', W / 2 - 100, 1792 + up, { a, size: 30 }); ctx.save(); ctx.globalAlpha = a * 0.8; ctx.font = `600 28px "${SANS}"`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; try { ctx.letterSpacing = '5px'; } catch (e) {} ctx.fillStyle = P.cream; ctx.fillText('FICTION', W / 2 + 110, 1794 + up); ctx.restore();
}
function frame(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = 'none'; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  hide(...everyone); look.vig = 1; DADFACE.visible = false; DADRED.set(0); PO.desk.visible = false; PO.sold.rotation.x = 0; PO.sold.visible = t >= C.L14c; PO.SEATS.forEach((q) => (q.ch.visible = true)); for (const q of [LT, LT3, ENV, ...PILE]) q.s(1).rim(0); for (const f of Object.values(FIGS)) { f.legs(true); f.root.scale.setScalar(1); f.root.quaternion.identity(); } mabel.root.scale.setScalar(1);
  let i = 0; while (i + 1 < SHOTS.length && t >= SHOTS[i + 1][0]) i++;
  const post = SHOTS[i][1](t);                                   // a shot may return a function that draws over the picture (2D), under the captions
  finish(t, { caps: t < LAST + 0.3, vignette: look.vig > 0, overlay: () => {
    if (post) post();
    if (t < C.L02a + 0.1) { const a = 1 - seg(t, C.L02a - 0.25, C.L02a + 0.1); headline(['NO STAMP?', 'READ OUT LOUD.'], t, { a, y: 226, size: 104, hi: [1] }); chip('FICTION', W / 2, 478, { a, size: 32 }); }      // the framed headline (CONCEPT.md F15, as on The Dog's Collar)
    lowerThird(seg(t, EV.lowerThird, EV.lowerThird + 0.3));
  } });
}
function probe(t) {                           // development aid: where each figure's head lands on the screen in this frame (x, y in pixels, depth)
  frame(t); const out = { cam: cam.position.toArray().map((v) => +v.toFixed(2)) };
  for (const [n, o] of Object.entries(FIGS)) if (o.root.parent) { o.root.updateMatrixWorld(true); const p = project(o.headPos(), cam); out[n] = [Math.round(p[0]), Math.round(p[1]), +p[2].toFixed(3)]; }
  if (mabel.root.parent) { mabel.root.updateMatrixWorld(true); const h = mabel.head.getWorldPosition(V(0, 0, 0)), p = project(h, cam); out.mabel = [Math.round(p[0]), Math.round(p[1]), +p[2].toFixed(3)]; }
  if (LT.g.parent) { LT.g.updateMatrixWorld(true); const h = LT.g.getWorldPosition(V(0, 0, 0)), p = project(h, cam); out.letter = [Math.round(p[0]), Math.round(p[1]), +p[2].toFixed(3)]; }
  return JSON.stringify(out); }
// the letter's share of the frame width (hero size check): its slab projected. And a figure's share of the frame height (first 3 s check).
window.keySpan = (t) => { frame(t); LT.g.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(LT.slab); let x0 = 1e9, x1 = -1e9;
  for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) { const p = project(V(x, y, z), cam); x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); }
  const fig = {}; for (const [n, o] of Object.entries(FIGS)) if (o.root.parent) { o.root.updateMatrixWorld(true); const bb = new THREE.Box3().setFromObject(o.root); let y0 = 1e9, y1 = -1e9; for (const x of [bb.min.x, bb.max.x]) for (const y of [bb.min.y, bb.max.y]) for (const z of [bb.min.z, bb.max.z]) { const p = project(V(x, y, z), cam); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); } fig[n] = +((Math.min(H, y1) - Math.max(0, y0)) / H).toFixed(3); }
  return JSON.stringify({ x0: Math.round(x0), x1: Math.round(x1), share: +((Math.min(W, x1) - Math.max(0, x0)) / W).toFixed(3), figHeight: fig }); };
window.probe = probe; window.frame = frame; window.DUR = DUR; window.CUTLIST = C; window.CUTS = SHOTS.map((s) => s[0]); window.SHOTNAMES = NAMES; window.EVENTS = EV; window.ready = true;
