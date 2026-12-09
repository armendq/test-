// engine/look/life.js: CHARACTER LIFE for the block cast (talewend/house_pilot/kit_block/cast.js stays untouched: this is a wrapper).
//     import { life } from './look/life.js';
//     life.wrap(kid, mom, dad, mabel);                 // figures made by kit_block's person() and dog()
//     life.speech(words, dad);                         // optional: word times [{t0, t1, w}] a figure speaks (mouth, and the others turn to him)
// What it adds, all from the film's time t alone (the same t always gives the same frame, so parts render and splice cleanly):
//   blinks every 2 to 5 s (none before 2.6 s: frame 0 and the opening keep the eyes open), small eye darts (from 0.8 s), a breathing idle (chest and shoulders), eyes toward whoever speaks and a head turn when the film does not aim the head itself,
//   the mouth opening and closing on the word times of the line a figure speaks, a small squash on landings and a settle after big moves.
// The film's own values win: a blink never fights a laugh or closed eyes, the mouth never overrides an acting mouth (gape), darts shrink
// while the film aims the eyes. Squash and settle read the figure's position frame to frame: they need sequential frames (a part that starts
// mid-shot begins without them); life.land(f, t0) marks a landing by hand when that matters.
// Time: life hooks window.frame(t) on import (no line needed); life.tick(t) does the same by hand.
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const HOOKS = (globalThis.__LOOK_HOOKS = globalThis.__LOOK_HOOKS || { before: [], look: null });
const FPS = 30, OFF = new URLSearchParams(location.search).get('look') === 'off';      // ?look=off: life does nothing either
let T = 0;
// hook window.frame so life always knows the film's time
if (!OFF) (() => {
  let inner = window.frame; const wrapped = (t) => { T = t; return inner(t); };
  try { Object.defineProperty(window, 'frame', { configurable: true, get: () => (inner ? wrapped : undefined), set: (fn) => { inner = fn; } }); } catch (e) {}
})();
function hash(n) { let s = (n * 2654435761) >>> 0; s ^= s >>> 15; s = Math.imul(s, 2246822519) >>> 0; s ^= s >>> 13; return (s >>> 0) / 4294967296; }
// a deterministic event track: event k starts at t_k, gaps between g0 and g1 seconds
function track(seed, g0, g1, until, from = 0) { const out = []; let t = from + hash(seed) * g1; for (let k = 0; t < until; k++) { out.push(t); t += g0 + (g1 - g0) * hash(seed * 31 + k * 7 + 3); } return out; }
function lastBefore(arr, t) { let lo = 0, hi = arr.length - 1, r = -1; while (lo <= hi) { const m = (lo + hi) >> 1; if (arr[m] <= t) { r = m; lo = m + 1; } else hi = m - 1; } return r; }

const FIGS = [];            // wrapped figures, in wrap order (that order seeds each figure's rhythm)
const SPEECH = [];          // { f (figure or null for an off-screen voice), words: [{t0, t1, w}] }
const LANDS = new Map();    // figure -> [t] marked by hand
function wrapOne(f) {
  if (OFF || !f || !f.pose || f.__life) return; const i = FIGS.length, isDog = !f.aL, h = f.h ?? 0.6;
  const L = f.__life = { i, isDog, h, blinks: track(101 + i * 17, 2, 5, 600, 2.6), darts: track(211 + i * 29, 0.7, 2.4, 600, 0.8), breathT: 3.4 + hash(i + 5) * 1.2, breathPh: hash(i + 9) * 6.283,
    applied: { by: 0, sh: 0, hy: 0, lean: 0 }, hist: new Map(), landAt: -1, settleAt: -1, settleDir: 0, moveFast: 0 };
  const orig = f.pose.bind(f);
  f.pose = (p = {}) => {
    const t = T, q = { ...p };
    // blink: a 0.16 s close and open, never during laughing eyes or when the film already holds the lids low
    const bi = lastBefore(L.blinks, t), bt = bi >= 0 ? t - L.blinks[bi] : 9, bk = bt < 0.16 ? Math.sin(Math.PI * bt / 0.16) : 0;
    if (isDog) { if (bk > 0 && (q.lid ?? 0.25) < 0.7) q.lid = Math.max(q.lid ?? 0.25, 0.25 + 0.85 * bk); }
    else if (!(q.joy > 0.5) && (q.lid ?? 0.12) < 0.75 && bk > 0) q.lid = Math.max(q.lid ?? 0.12, 0.12 + 0.95 * bk);
    if (!isDog) {
      // eye darts: hold a small offset, jump to the next in 0.05 s; smaller while the film aims the eyes
      const di = lastBefore(L.darts, t), dk = di >= 0 ? clamp((t - L.darts[di]) / 0.05) : 1, off = (k) => k < 0 ? [0, 0] : [(hash(k * 13 + i * 101) - 0.5) * 0.42, (hash(k * 17 + i * 103) - 0.5) * 0.2];
      const a = off(di - 1), b = off(di), aim = (p.look && (Math.abs(p.look[0]) + Math.abs(p.look[1]) > 0.05)) ? 0.2 : 1;
      let lx = (a[0] + (b[0] - a[0]) * dk) * aim, ly = (a[1] + (b[1] - a[1]) * dk) * aim;
      // toward the speaker
      const s = speakerAt(t, f); if (s && s.f && s.f !== f && s.f.root && s.f.root.parent) { const d = towards(f, s.f); lx += clamp(d * 1.2, -0.5, 0.5) * s.env; }
      q.look = [clamp((p.look?.[0] ?? 0) + lx, -1, 1), clamp((p.look?.[1] ?? 0) + ly, -1, 1)];
      // the mouth on the word times this figure speaks
      const m = mouthAt(t, f); if (m > 0 && !((p.gape ?? 0) >= 0.12)) q.open = Math.max(p.open ?? 0, m);
    }
    L.applied = { by: 0, sh: 0, hy: 0, lean: 0 };       // pose() just set these parts absolutely
    L.headSet = !!p.head;                                // the film aims the head itself: no automatic head turn
    orig(q); return f;
  };
  FIGS.push(f); (HOOKS.figs = HOOKS.figs || []).push(f); if (HOOKS.look && HOOKS.look.characters) HOOKS.look.characters(f);
}
function speakerAt(t, me) {
  for (const s of SPEECH) { if (t < s.t0 - 0.2 || t > s.t1 + 0.4) continue; const env = clamp((t - s.t0 + 0.2) / 0.25) * clamp((s.t1 + 0.4 - t) / 0.3); if (env > 0) return { f: s.f, env }; }
  return null;
}
function mouthAt(t, f) {
  for (const s of SPEECH) { if (s.f !== f && !(Array.isArray(s.f) && s.f.includes(f))) continue; if (t < s.t0 || t > s.t1) continue;
    for (const w of s.words) { if (t < w.t0 || t > w.t1) continue; const syl = Math.max(1, Math.round(String(w.w ?? 'aa').replace(/[^a-z]/gi, '').length / 3)), d = (w.t1 - w.t0) / syl, k = ((t - w.t0) % d) / d;
      return 0.18 + 0.5 * Math.sin(Math.PI * clamp(k)); } }
  return 0;
}
const V3 = () => ({ x: 0, y: 0, z: 0 });
function wpos(o) { const e = o.matrixWorld.elements; return { x: e[12], y: e[13], z: e[14] }; }
// yaw from figure a's facing to figure b (radians, + = to a's left)
function towards(a, b) {
  const pa = wpos(a.root), pb = wpos(b.root), ry = a.root.rotation.y, dx = pb.x - pa.x, dz = pb.z - pa.z;
  const lx = dx * Math.cos(ry) - dz * Math.sin(ry), lz = dx * Math.sin(ry) + dz * Math.cos(ry); return Math.atan2(lx, lz);
}
// before each render: breathing, the head turn, squash and settle. Offsets are tracked so a figure not re-posed this frame never drifts.
function beforeRender() {
  const t = T, n = Math.round(t * FPS);
  for (const f of FIGS) {
    const L = f.__life; if (!f.root || !f.root.parent) continue;
    f.root.updateMatrixWorld(true); const p = wpos(f.root);
    // history for squash and settle (sequential frames only)
    L.hist.set(n, p); L.hist.delete(n - 12);
    const p1 = L.hist.get(n - 1), p2 = L.hist.get(n - 2), p6 = L.hist.get(n - 6);
    if (p1 && p2) { const vy0 = (p1.y - p2.y) * FPS, vy1 = (p.y - p1.y) * FPS; if (vy0 < -0.6 && vy1 > -0.15 && t - L.landAt > 0.3) L.landAt = t - 1 / FPS; }
    if (p1 && p6) { const sp = Math.hypot(p1.x - p6.x, p1.z - p6.z) * FPS / 5, now = Math.hypot(p.x - p1.x, p.z - p1.z) * FPS;
      if (sp > 1.1 && now < 0.2 && t - L.settleAt > 0.5) { L.settleAt = t; const ry = f.root.rotation.y; L.settleDir = Math.sign((p1.x - p6.x) * Math.sin(ry) + (p1.z - p6.z) * Math.cos(ry)) || 1; } }
    for (const lt of LANDS.get(f) ?? []) if (t >= lt && t - lt < 0.6 && lt > L.landAt) L.landAt = lt;
    const A = L.applied, body = f.body; if (!body) continue;
    // remove last frame's offsets if pose() did not reset them
    body.position.y -= A.by; body.rotation.x -= A.lean; if (f.head) f.head.rotation.y -= A.hy; if (f.aL) { f.aL.sh.position.y -= A.sh; f.aR.sh.position.y -= A.sh; }
    const br = Math.sin(t * 6.2832 / L.breathT + L.breathPh), by = br * 0.0035 * L.h * (L.isDog ? 0.6 : 1), sh = br * 0.0028 * L.h;
    let hy = 0; const s = speakerAt(t, f); if (!L.isDog && !L.headSet && s && s.f && s.f !== f && !Array.isArray(s.f) && s.f.root && s.f.root.parent) { const cur = f.head ? f.head.rotation.y : 0; hy = clamp(towards(f, s.f) - cur, -0.42, 0.42) * 0.55 * s.env; }
    const st = t - L.settleAt, lean = st >= 0 && st < 0.9 ? 0.07 * L.settleDir * Math.sin(st * 11) * Math.exp(-st * 4.5) : 0;
    const lt = t - L.landAt, sq = lt >= 0 && lt < 0.45 ? 0.09 * Math.exp(-lt * 9) * Math.cos(lt * 22) : 0;
    body.position.y += by; body.rotation.x += lean; if (f.head) f.head.rotation.y += hy; if (f.aL) { f.aL.sh.position.y += sh; f.aR.sh.position.y += sh; }
    body.scale.set(1 + sq * 0.5, 1 - sq, 1 + sq * 0.5);
    L.applied = { by, sh: f.aL ? sh : 0, hy, lean };
  }
}
if (!OFF) HOOKS.before.push(beforeRender);
let attached = null;
export const life = {
  wrap(...figs) { figs.flat().forEach(wrapOne); return life; },
  // words: [{t0, t1, w}] from words.json; who: one figure, an array (a chorus), or null (a voice off screen the others listen to)
  speech(words, who) { if (OFF || !words || !words.length) return life; SPEECH.push({ f: who ?? null, words, t0: words[0].t0, t1: words[words.length - 1].t1 }); return life; },
  land(f, t0) { const a = LANDS.get(f) ?? []; a.push(t0); LANDS.set(f, a); return life; },
  tick(t) { T = t; return life; },
  // without engine/look installed, life.attach(R) runs the before-render step itself
  attach(R) { if (OFF || attached || HOOKS.look) return life; const raw = R.render.bind(R); attached = raw; R.render = (s, c) => { if (R.getRenderTarget() === null) beforeRender(); return raw(s, c); }; return life; },
  get t() { return T; }, figures: FIGS,
};
