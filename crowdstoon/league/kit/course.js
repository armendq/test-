// THE LEAGUE: the course layout. Pure arithmetic, shared by the simulation (Node) and the renderer (browser), so both read the
// same street from the same course file. No randomness and no trig here: a course is the same street on every machine.
// Axes: x across the street (left to right as the frame-0 camera sees it), y up, z down the street from the start line (z = 0)
// to the finish tape (z = street.length). The racers run toward +z; the frame-0 camera stands at +z and looks back at them.

export const KIT_VERSION = 'league-kit 1.0.0';
export const SLOT_Z = [4, 15, 26, 37, 47];          // obstacle slots, metres from the start line (CONCEPT.md L4); slot 1 is in frame 0
export const MAX_OBSTACLES = 5;
export const BIB_COLORS = ['#D55E00', '#56B4E9', '#F0E442', '#009E73', '#CC79A7', '#0072B2'];   // Okabe-Ito, bibs 1 to 6 (L6)
export const BIB_LIGHT = [false, true, true, false, true, false];    // light colours take a dark number ring on cards
export const POINTS = [10, 7, 5, 3, 2, 1];                          // places 1 to 6 (L8)

// lane of bib b (1..6) in race n: lanes rotate every race (L6)
export const laneOf = (bib, race) => (((bib - 1 + race) % 6) + 6) % 6 + 1;

// the obstacle types the kit knows. Each has defaults; a course file may override any of them.
export const TYPES = {
  wet: { len: 3.2 },                                   // a wet stretch of cobbles: grip drops, some racers slip, spin, sit and get up
  crates: { lanes: [2, 3, 5], stack: 2, size: 0.5 },   // stacks of light wooden crates in the listed lanes: they tumble when hit
  sheep: { count: 3, start: null, every: 0.8, speed: 1.5, from: -1 },   // a flock crosses the street on a fixed timetable (start: sim seconds after GO; default z / 5, when the leaders arrive)
  mud: { len: 3.0, slow: 0.55 },                       // a mud strip: top speed times slow
  bump: { r: 2.2, h: 0.16 },                           // a gentle speed bump across the street (height h, radius r)
  hedges: { gap: 2.2, at: 0, len: 2.0 },               // two hedges leave one gap of width gap centred at x = at
};
export const RULES = {
  wind: { accel: 1.1 },          // a steady side wind, m/s^2 toward +x (negative: toward -x)
  gravity: { scale: 0.55 },      // low gravity
  slippery: { grip: 0.55 },      // a slippery day: every racer's grip times grip
};

export function layout(course) {
  const st = Object.assign({ length: 55, lanes: 6, laneWidth: 1.05 }, course.street || {});
  const LW = st.laneWidth, half = (st.lanes * LW) / 2, fenceX = half + 0.95;
  const laneX = []; for (let l = 1; l <= st.lanes; l++) laneX.push((l - 0.5) * LW - half);
  const obs = (course.obstacles || []).slice().sort((a, b) => a.slot - b.slot).map((o, i) => {
    const p = Object.assign({}, TYPES[o.type] || {}, o.params || {}), z = o.z ?? SLOT_Z[o.slot - 1];
    const ob = { i, type: o.type, slot: o.slot, z, p, source: o.source || { kind: 'dog' }, since: o.since ?? 0 };
    if (o.type === 'wet' || o.type === 'mud') { ob.z0 = z - p.len / 2; ob.z1 = z + p.len / 2; }
    if (o.type === 'crates') {             // crate positions: one stack per lane, `stack` crates high, a little staggered
      ob.crates = []; const s = p.size;
      for (const l of p.lanes) for (let k = 0; k < p.stack; k++) ob.crates.push({ x: laneX[l - 1] + (k % 2 ? 0.04 : -0.04), y: s / 2 + k * s + 0.002 * k, z: z + (l % 2 ? 0.12 : -0.12), s });
      ob.block = p.lanes.map((l) => [laneX[l - 1] - s / 2, laneX[l - 1] + s / 2]); ob.z0 = z - s / 2; ob.z1 = z + s / 2;
    }
    if (o.type === 'hedges') {
      const g0 = p.at - p.gap / 2, g1 = p.at + p.gap / 2; ob.z0 = z - p.len / 2; ob.z1 = z + p.len / 2;
      ob.boxes = [{ x0: -fenceX, x1: g0 }, { x0: g1, x1: fenceX }].filter((b) => b.x1 - b.x0 > 0.05);
      ob.block = ob.boxes.map((b) => [b.x0, b.x1]);
    }
    if (o.type === 'bump') { ob.z0 = z - p.r; ob.z1 = z + p.r; }
    if (o.type === 'sheep') {             // the timetable: sheep k enters at start + k * every from the `from` side and walks across
      ob.flock = []; const x0 = p.from < 0 ? -fenceX - 0.6 : fenceX + 0.6, dir = p.from < 0 ? 1 : -1;
      const start = p.start ?? z / 5; for (let k = 0; k < p.count; k++) ob.flock.push({ t0: start + k * p.every, x0, dir, z: z + (k % 2 ? 0.08 : -0.08), speed: p.speed });      // single file
      ob.z0 = z - 0.5; ob.z1 = z + 0.5; ob.xEnd = -x0;
    }
    return ob;
  });
  const rules = (course.rules || []).map((r) => ({ type: r.type, p: Object.assign({}, RULES[r.type] || {}, r.params || {}), source: r.source || { kind: 'dog' } }));
  return { st, F: st.length, LW, half, fenceX, laneX, obs, rules };
}

// where a sheep stands at sim time t (null before it enters and after it leaves)
export function sheepAt(s, t, xEnd) {
  if (t < s.t0) return null; const x = s.x0 + s.dir * s.speed * (t - s.t0);
  if ((s.dir > 0 && x > xEnd) || (s.dir < 0 && x < xEnd)) return null; return { x, z: s.z };
}
