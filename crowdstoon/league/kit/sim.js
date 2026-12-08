// THE LEAGUE: the deterministic race (CONCEPT.md L3). Node only.
// A Rapier world (@dimforge/rapier3d-deterministic-compat, the cross-platform deterministic build) stepped at a fixed 1/120 s.
// Every random choice of every racer is drawn from ONE seeded sfc32 stream at setup, in a fixed order, before the first step.
// The simulation uses + - * / and Math.sqrt, Math.abs, Math.min, Math.max, Math.floor only: no Math.random, no clock, no trig.
// The recording (30 frames a second) and its sha256 are the result. One run per race; the result stands.
import RAPIER from '@dimforge/rapier3d-deterministic-compat';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { layout, laneOf, sheepAt, KIT_VERSION } from './course.js';

const PKG = JSON.parse(readFileSync(new URL('./node_modules/@dimforge/rapier3d-deterministic-compat/package.json', import.meta.url)));
export const ENGINE = { kit: KIT_VERSION, physics: `${PKG.name} ${PKG.version}`, timestep: '1/120 s', record: '30 frames a second', node: process.version };
export const DT = 1 / 120, SUB = 4;                       // 4 steps per recorded frame
export const ST = { READY: 0, RUN: 1, SLIP: 2, GETUP: 3, STUMBLE: 4, WAIT: 5, DONE: 6 };

export const sha256 = (s) => createHash('sha256').update(s).digest('hex');
// the published seed formula (L3): first 8 hex digits of sha256("league-YYYY-MM-DD-race-N")
export function seedFor(date, race) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error('date must be YYYY-MM-DD');
  const text = `league-${date}-race-${Number(race)}`, hex = sha256(text).slice(0, 8);
  return { text, hex, seed: parseInt(hex, 16) };
}
// sfc32, seeded through splitmix32 from the 32-bit seed. Integer arithmetic only.
export function prng(seed) {
  let s = seed >>> 0; const sm = () => { s = (s + 0x9E3779B9) | 0; let z = s; z = Math.imul(z ^ (z >>> 16), 0x85EBCA6B); z = Math.imul(z ^ (z >>> 13), 0xC2B2AE35); return (z ^ (z >>> 16)) >>> 0; };
  let a = sm(), b = sm(), c = sm(), d = sm();
  const next = () => { a >>>= 0; b >>>= 0; c >>>= 0; d >>>= 0; let t = (a + b) | 0; a = b ^ (b >>> 9); b = (c + (c << 3)) | 0; c = (c << 21) | (c >>> 11); d = (d + 1) | 0; t = (t + d) | 0; c = (c + t) | 0; return (t >>> 0) / 4294967296; };
  for (let i = 0; i < 12; i++) next(); return next;
}
const neutral = () => 0.5;                                 // the seedless dry run (L4): every draw at its middle

let ready = null;
export async function initPhysics() { if (!ready) ready = RAPIER.init(); await ready; return RAPIER; }

// run(course, { seed, race, neutral }) -> { rec, result }. rec is the recording, result the finish order.
export async function run(course, o = {}) {
  await initPhysics();
  const L = layout(course), F = L.F, race = o.race ?? course.race ?? 0, rnd = o.neutral ? neutral : prng(o.seed);
  const grip0 = L.rules.reduce((g, r) => (r.type === 'slippery' ? g * r.p.grip : g), 1);
  const gScale = L.rules.reduce((g, r) => (r.type === 'gravity' ? g * r.p.scale : g), 1);
  const wind = L.rules.reduce((w, r) => (r.type === 'wind' ? w + r.p.accel : w), 0);
  // ---------- every random draw, in a fixed order, before the world exists (racers 1..6, then their obstacle choices)
  const NSEC = Math.floor(F / 6) + 2, R = [];
  for (let b = 1; b <= 6; b++) {
    const r = { bib: b, lane: laneOf(b, race) };
    r.react = 0.08 + 0.24 * rnd();                         // reaction to GO, s
    r.base = 5.25 + 0.3 * rnd();                           // top speed on a dry street, m/s
    r.form = []; for (let k = 0; k < NSEC; k++) r.form.push(0.93 + 0.13 * rnd());   // form per 6 m section
    r.kickZ = F - 16 + 10 * rnd(); r.kick = 1.02 + 0.07 * rnd();                     // the final kick: where, how strong
    r.obs = L.obs.map((ob) => ({ aware: rnd() < 0.62, side: rnd() < 0.5 ? -1 : 1, slip: rnd() < 0.45, slipK: rnd() }));
    R.push(r);
  }
  // ---------- the world
  const world = new RAPIER.World({ x: 0, y: -9.81 * gScale, z: 0 }); world.timestep = DT;
  const fixed = (x, y, z, hx, hy, hz, fr = 0.9) => world.createCollider(RAPIER.ColliderDesc.cuboid(hx, hy, hz).setTranslation(x, y, z).setFriction(fr));
  fixed(0, -0.5, F / 2, 40, 0.5, F / 2 + 30);                                        // the street
  for (const s of [-1, 1]) fixed(s * (L.fenceX + 0.1), 0.6, F / 2, 0.1, 0.6, F / 2 + 30, 0.2);    // the fences, both sides
  const crates = [], flock = [];
  for (const ob of L.obs) {
    if (ob.type === 'hedges') for (const b of ob.boxes) fixed((b.x0 + b.x1) / 2, 0.6, ob.z, (b.x1 - b.x0) / 2, 0.6, ob.p.len / 2, 0.3);
    if (ob.type === 'bump') { const q = Math.sqrt(0.5); world.createCollider(RAPIER.ColliderDesc.capsule(L.fenceX, ob.p.r).setTranslation(0, ob.p.h - ob.p.r, ob.z).setRotation({ x: 0, y: 0, z: q, w: q }).setFriction(0.9)); }
    if (ob.type === 'crates') for (const c of ob.crates) {
      const body = world.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(c.x, c.y, c.z).setCanSleep(false));
      world.createCollider(RAPIER.ColliderDesc.cuboid(c.s / 2, c.s / 2, c.s / 2).setMass(5).setFriction(0.6).setRestitution(0.1), body); crates.push(body);
    }
    if (ob.type === 'sheep') for (const s of ob.flock) {
      const body = world.createRigidBody(RAPIER.RigidBodyDesc.kinematicPositionBased().setTranslation(s.x0, 0.42, s.z));
      world.createCollider(RAPIER.ColliderDesc.cuboid(0.38, 0.32, 0.24).setFriction(0.3), body); flock.push({ body, s, ob });
    }
  }
  const M = 70, A = 8.0, RAD = 0.27, HH = 0.55, Y0 = RAD + HH + 0.005;
  for (const r of R) {
    r.body = world.createRigidBody(RAPIER.RigidBodyDesc.dynamic().lockRotations().setTranslation(L.laneX[r.lane - 1], Y0, 0).setCanSleep(false));
    world.createCollider(RAPIER.ColliderDesc.capsule(HH, RAD).setMass(M).setFriction(0).setFrictionCombineRule(RAPIER.CoefficientCombineRule.Min).setRestitution(0.05), r.body);
    r.state = ST.READY; r.t0 = 0; r.dist = 0; r.finish = null; r.tx = L.laneX[r.lane - 1]; r.px = r.tx; r.pz = 0; r.done = [];
  }
  const sec = (z) => Math.max(0, Math.min(NSEC - 1, Math.floor(z / 6)));
  const inZone = (ob, z) => z >= ob.z0 && z <= ob.z1;
  const set = (r, s, t) => { r.state = s; r.t0 = t; };
  const frames = [], events = [];
  const snap = (t) => frames.push({
    t, r: R.map((r) => { const p = r.body.translation(), v = r.body.linvel(); return [p.x, p.y, p.z, v.x, v.z, r.state, t - r.t0, r.dist]; }),
    c: crates.map((b) => { const p = b.translation(), q = b.rotation(); return [p.x, p.y, p.z, q.x, q.y, q.z, q.w]; }),
    s: flock.map((f) => { const p = f.body.translation(); return [p.x, p.z]; }),
  });
  let step = 0, t = 0, winner = null, endT = 40;
  snap(0);
  while (t < endT) {
    // ---------- the racers decide (before the step)
    for (const r of R) {
      const p = r.body.translation(), v = r.body.linvel();
      let vmax = 0, grip = grip0, tx = r.tx;
      if (r.state === ST.READY && t >= r.react) set(r, ST.RUN, t);
      if (r.state === ST.SLIP && t - r.t0 >= 1.0) set(r, ST.GETUP, t);
      if (r.state === ST.GETUP && t - r.t0 >= 0.6) set(r, ST.RUN, t);
      if (r.state === ST.STUMBLE && t - r.t0 >= 0.55) set(r, ST.RUN, t);
      const runLike = r.state === ST.RUN || r.state === ST.WAIT;
      if (runLike) {
        vmax = r.base * r.form[sec(p.z)] * (p.z >= r.kickZ ? r.kick : 1);
        tx = L.laneX[r.lane - 1];
        let waiting = false, escape = false, stopAt = 9;
        L.obs.forEach((ob, i) => {
          const me = r.obs[i];
          if ((ob.type === 'wet') && inZone(ob, p.z)) grip *= 0.15;
          if (ob.type === 'mud' && inZone(ob, p.z)) vmax *= ob.p.slow;
          if (ob.block && p.z < ob.z1 && p.z > ob.z0 - (me.aware || ob.type === 'hedges' ? 5.5 : 1.2)) {      // a static block ahead: steer to the nearest gap
            const hit = ob.block.find(([a, b]) => tx > a - 0.42 && tx < b + 0.42);
            if (hit) { const left = hit[0] - 0.45, right = hit[1] + 0.45, okL = left > -L.half + 0.2 && !ob.block.some(([a, b]) => left > a - 0.42 && left < b + 0.42), okR = right < L.half - 0.2 && !ob.block.some(([a, b]) => right > a - 0.42 && right < b + 0.42);
              tx = okL && okR ? (me.side < 0 ? left : right) : okL ? left : okR ? right : tx; }
          }
          if (ob.type === 'sheep') for (const f of flock) {            // a sheep about to cross in front: stop short of its path and let it pass
            const sp = sheepAt(f.s, t, ob.xEnd); if (!sp) continue;
            const look = me.aware ? 2.6 : 1.0, gap = sp.z - p.z, rel = (p.x - sp.x) * f.s.dir;      // rel > 0: the sheep walks toward this racer
            if (gap > 0.62 && gap < look && rel > -0.72 && rel < 1.5) { waiting = true; stopAt = Math.min(stopAt, gap - 0.62); }
            if (gap <= 0.62 && gap > -0.62 && rel > -0.72 && rel < 2.5) escape = true;              // caught in its path: run on
          }
        });
        if (escape) waiting = false;
        if (waiting) { vmax = Math.min(vmax, Math.max(0, 1.6 * stopAt)); if (r.state !== ST.WAIT) set(r, ST.WAIT, t); } else if (r.state === ST.WAIT) set(r, ST.RUN, t);
      }
      if (r.state === ST.STUMBLE) { vmax = 1.6; grip *= 0.35; tx = p.x; }
      if (r.state === ST.SLIP) { vmax = 0; grip = grip0 * (L.obs.some((ob) => ob.type === 'wet' && inZone(ob, p.z)) ? 0.09 : 0.6); tx = p.x; }
      if (r.state === ST.GETUP) { vmax = 0; tx = p.x; }
      if (r.state === ST.DONE) { const k = Math.max(0, 1 - (p.z - F) / 5); vmax = 3.2 * k; tx = p.x; }
      r.tx = tx;
      let vx = Math.max(-1.7, Math.min(1.7, 2.2 * (tx - p.x)));
      if (vx * vx > vmax * vmax) vx = vx < 0 ? -vmax : vmax;
      const vz = Math.sqrt(Math.max(0, vmax * vmax - vx * vx));
      let dx = vx - v.x, dz = vz - v.z; const lim = grip * A * DT, m = Math.sqrt(dx * dx + dz * dz);
      if (m > lim) { dx = dx * lim / m; dz = dz * lim / m; }
      const w = r.state === ST.READY || r.state === ST.DONE ? 0 : wind * DT;
      r.body.applyImpulse({ x: M * (dx + w), y: 0, z: M * dz }, true);
      r.ex = v.x + dx + w; r.ez = v.z + dz;
    }
    for (const f of flock) { const sp = sheepAt(f.s, t + DT, f.ob.xEnd); if (sp) f.body.setNextKinematicTranslation({ x: sp.x, y: 0.42, z: sp.z }); else if (t + DT > f.s.t0) f.body.setNextKinematicTranslation({ x: f.ob.xEnd + (f.s.dir > 0 ? 3 : -3), y: 0.42, z: f.s.z }); }
    world.step(); step++; t = step * DT;
    // ---------- what the step did to them
    for (const r of R) {
      const p = r.body.translation(), v = r.body.linvel(), ddx = p.x - r.px, ddz = p.z - r.pz;
      r.dist += Math.sqrt(ddx * ddx + ddz * ddz);
      const jx = v.x - r.ex, jz = v.z - r.ez, jolt = Math.sqrt(jx * jx + jz * jz);
      const wetHere = L.obs.find((ob) => ob.type === 'wet' && inZone(ob, p.z));
      if ((r.state === ST.RUN || r.state === ST.WAIT) && jolt > 1.25) { const s = wetHere ? ST.SLIP : ST.STUMBLE; set(r, s, t); events.push([t, r.bib, s === ST.SLIP ? 'slip' : 'bump', jolt]); }
      L.obs.forEach((ob, i) => {                                  // the slip on the wet stretch, drawn at setup (L3)
        const me = r.obs[i]; if (ob.type !== 'wet' || !me.slip || r.state !== ST.RUN) return;
        const at = ob.z0 + 0.4 + me.slipK * (ob.z1 - ob.z0 - 0.8), sp = Math.sqrt(v.x * v.x + v.z * v.z);
        if (r.pz < at && p.z >= at && sp > 3.0) { set(r, ST.SLIP, t); events.push([t, r.bib, 'slip', sp]); }
      });
      if (r.finish === null && p.z >= F) {                        // the tape: the crossing time between two steps, by linear interpolation
        r.finish = t - DT + DT * (F - r.pz) / (p.z - r.pz); set(r, ST.DONE, t); events.push([r.finish, r.bib, 'finish', 0]);
        if (winner === null) { winner = r.finish; endT = Math.min(40, winner + 6 + 1.5); }
      }
      r.px = p.x; r.pz = p.z;
    }
    if (winner !== null && R.every((r) => r.finish !== null)) endT = Math.min(endT, Math.max(...R.map((r) => r.finish)) + 1.5);
    if (step % SUB === 0) snap(t);
  }
  // ---------- the result (L8): crossed in order of time; not crossed 6 s after the winner: by distance to the tape
  const cut = winner === null ? endT : winner + 6, atCut = frames.reduce((best, f) => (Math.abs(f.t - cut) < Math.abs(best.t - cut) ? f : best), frames[0]);
  const order = R.map((r, i) => ({ bib: r.bib, lane: r.lane, finish: r.finish !== null && r.finish <= cut ? r.finish : null, zAtCut: atCut.r[i][2] }))
    .sort((a, b) => (a.finish !== null && b.finish !== null ? a.finish - b.finish || a.bib - b.bib : a.finish !== null ? -1 : b.finish !== null ? 1 : b.zAtCut - a.zAtCut || a.bib - b.bib));
  const rec = { kit: ENGINE.kit, physics: ENGINE.physics, F, fps: 30, dt: DT, lanes: R.map((r) => r.lane), frames, events };
  const recJson = JSON.stringify(rec);
  world.free();
  return { rec, recJson, recSha: sha256(recJson), result: { winnerTime: winner, order: order.map((o, i) => Object.assign(o, { place: i + 1 })), slips: events.filter((e) => e[2] === 'slip').length, bumps: events.filter((e) => e[2] === 'bump').length, simEnd: t } };
}
