#!/usr/bin/env node
// THE LEAGUE: one race, start to finish (crowdstoon/league/README.md).
//   node league.js --date YYYY-MM-DD --race N --course <course.json> [--part P] [--from s --to s]
// Parts, in order (default: all of them in the foreground, one after the other):
//   seed    print the seed from the published formula (L3)
//   dry     the seedless course check: every draw at its middle, winning time must be 8 to 17 s (L4)
//   sim     THE ONE RUN: simulate with the seed, write rec.json and result.json. Refuses to run when result.json exists (L3).
//   data    standings and the film data (film_data.json) from the recording
//   render  the picture, in parts of up to 6 s (part_NN.mp4); --from/--to render one span
//   audio   mix.wav from the recording (audio.py)
//   mux     final.mp4 at -15 LUFS (mux.sh)
//   check   the file checks (checks.py) and the 2 fps contact sheets
//   replay  the determinism test: run the same seed again in this process and compare with result.json (never overwrites)
//   balance advice for the COURSE before the run: 120 races on practice seeds sha256("league-balance-K") (never the race seed), wins by lane
// The race folder is the folder of the course file. rec.json, film_data.json, parts, wav and mp4 stay out of git (.gitignore).
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, resolve, join, relative } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { run, seedFor, sha256, ENGINE } from './sim.js';
import { POINTS, layout } from './course.js';
import { RACERS } from './racers.js';

const KIT = dirname(fileURLToPath(import.meta.url)), ROOT = resolve(KIT, '../../..');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const date = arg('date'), race = Number(arg('race')), coursePath = resolve(arg('course', '')), part = arg('part', 'all');
if (!date || !Number.isInteger(race) || !existsSync(coursePath)) { console.error('usage: node league.js --date YYYY-MM-DD --race N --course <course.json> [--part seed|dry|sim|data|render|audio|mux|check|replay]'); process.exit(2); }
const DIR = dirname(coursePath), course = JSON.parse(readFileSync(coursePath, 'utf8'));
if (course.race !== race) { console.error(`course file says race ${course.race}, command says race ${race}`); process.exit(2); }
const S = seedFor(date, race), P = (f) => join(DIR, f), sh = (cmd, args, o = {}) => { const r = spawnSync(cmd, args, Object.assign({ stdio: 'inherit', cwd: KIT }, o)); if (r.status !== 0) { console.error('FAILED:', cmd, args.join(' ')); process.exit(1); } };
const GO = 1.8, TAIL = { card: 0.7, cardLen: 2.2, boardLen: 1.9, loopLen: 0.8 };
// course.film.open "running" (CONCEPT.md L2, the race 2 exception): no standing lineup. Frame 0 is race time `at` (everyone already running),
// the race runs on from there, and the loop at the end shows race time -pre to `at` (the start line, the GO lamp and beep, the burst off the line),
// so the last frame flows into frame 0. Nothing of the race is left out; the first `at` seconds sit in the loop. Without course.film: the lineup film (races 0 and 1).
const OPEN = course.film && course.film.open === 'running' ? { at: course.film.at ?? 0.8, pre: course.film.pre ?? 0.4 } : null;
const timeline = (W) => {
  if (OPEN) { const G = -OPEN.at, finish = G + W, card = finish + TAIL.card, board = card + TAIL.cardLen, loop = board + TAIL.boardLen;
    return { open: 'running', at: OPEN.at, pre: OPEN.pre, GO: G, beeps: [], close: finish - 3.0, finish, card, board, loop, dur: Math.round((loop + OPEN.pre + OPEN.at) * 30) / 30 }; }
  const finish = GO + W, card = finish + TAIL.card, board = card + TAIL.cardLen, loop = board + TAIL.boardLen; return { GO, beeps: [0.6, 1.2, 1.8], close: finish - 3.0, finish, card, board, loop, dur: Math.round((loop + TAIL.loopLen) * 30) / 30 }; };
const T0 = Date.now(), log = (...a) => console.log(`[league ${((Date.now() - T0) / 1000).toFixed(1)} s]`, ...a);

async function partSeed() { log(`seed text "${S.text}" -> sha256 first 8 hex ${S.hex} (${S.seed})`); }
async function partDry() {
  const r = await run(course, { neutral: true, race }), W = r.result.winnerTime, ok = W !== null && W >= 8 && W <= 17;
  log(`dry run (no seed, every draw at its middle): winning time ${W === null ? 'none' : W.toFixed(2) + ' s'} (8 to 17) ${ok ? 'PASS' : 'FAIL'}; film would be ${W === null ? '-' : timeline(W).dur.toFixed(2) + ' s'}`);
  if (!ok) { console.error('The course gives a film outside 15 to 25 s. Change the COURSE (before the seed run), never the result.'); process.exit(1); }
}
async function partSim() {
  if (existsSync(P('result.json'))) { console.error(`result.json exists in ${DIR}: this race has had its one run (L3). Use --part replay to test it.`); process.exit(1); }
  const t = Date.now(), r = await run(course, { seed: S.seed, race });
  writeFileSync(P('rec.json'), r.recJson);
  const result = { series: 'THE LEAGUE (Crowdstoon)', race, date, seed_text: S.text, seed: S.hex, engine: ENGINE, course_file: relative(ROOT, coursePath), course_sha256: sha256(readFileSync(coursePath, 'utf8')),
    recording_sha256: r.recSha, recording_frames: r.rec.frames.length, winner_time: r.result.winnerTime, order: r.result.order, slips: r.result.slips, bumps: r.result.bumps, sim_ms: Date.now() - t, ran_at: new Date().toISOString() };
  writeFileSync(P('result.json'), JSON.stringify(result, null, 2) + '\n');
  log(`THE RUN: seed ${S.hex}, winner ${result.order[0].bib} in ${result.winner_time.toFixed(3)} s, order ${result.order.map((o) => o.bib).join(' ')}, recording sha256 ${r.recSha}`);
}
async function partReplay() {
  const res = JSON.parse(readFileSync(P('result.json'), 'utf8')), a = await run(course, { seed: S.seed, race }), b = await run(course, { seed: S.seed, race });
  const same = a.recJson === b.recJson, match = a.recSha === res.recording_sha256;
  log(`replay in this process (pid ${process.pid}): two runs equal ${same ? 'YES' : 'NO'}; sha256 ${a.recSha}; equals result.json ${match ? 'YES' : 'NO'}; order ${a.result.order.map((o) => o.bib).join(' ')}`);
  if (!same || !match) process.exit(1);
}
// the standings (L8): totals are recomputed from every race in standings.json, so building the film twice never adds twice. Race 0 is a test: its own file.
function standings(res) {
  const file = race === 0 ? P('standings_test.json') : resolve(KIT, '../standings.json'), st = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : { series: 'THE LEAGUE (Crowdstoon)', points: POINTS, races: {} };
  const before = {}, after = {}, wins = {}, last = {}; for (let b = 1; b <= 6; b++) { before[b] = 0; after[b] = 0; wins[b] = 0; }
  st.races[String(race)] = { date, seed: S.hex, order: res.order.map((o) => o.bib), recording_sha256: res.recording_sha256 };
  for (const [n, rr] of Object.entries(st.races)) rr.order.forEach((b, k) => { after[b] += POINTS[k]; if (Number(n) !== race) before[b] += POINTS[k]; if (k === 0) wins[b]++; if (Number(n) === race) last[b] = k; });
  const rows = [1, 2, 3, 4, 5, 6].map((b) => ({ bib: b, before: before[b], total: after[b], today: POINTS[last[b]], wins: wins[b], lastPlace: last[b] + 1 }))
    .sort((a, b) => b.total - a.total || b.wins - a.wins || a.lastPlace - b.lastPlace);
  st.totals = Object.fromEntries(rows.map((r) => [r.bib, r.total])); writeFileSync(file, JSON.stringify(st, null, 2) + '\n'); return { file: relative(ROOT, file), rows };
}
async function partData() {
  const res = JSON.parse(readFileSync(P('result.json'), 'utf8')), rec = JSON.parse(readFileSync(P('rec.json'), 'utf8'));
  if (sha256(readFileSync(P('rec.json'), 'utf8')) !== res.recording_sha256) { console.error('rec.json does not match result.json'); process.exit(1); }
  const src = (course.obstacles.find((o) => o.slot === 1) || {}).source || { kind: 'dog' };
  const credit = src.kind === 'comment' ? { kind: 'comment', sign: src.sign || '@' + src.handle } : { kind: 'dog' };
  const flock = layout(course).obs.filter((o) => o.type === 'sheep').flatMap((o) => o.flock.map((s) => s.t0));
  const data = { race, date, seed: S.hex, course, rec, flock, strides: RACERS.map((r) => r.style.stride), result: { winnerTime: res.winner_time, order: res.order }, standings: standings(res), timeline: timeline(res.winner_time), credit };
  writeFileSync(P('film_data.json'), JSON.stringify(data)); log(`film_data.json: film ${data.timeline.dur.toFixed(2)} s, standings ${data.standings.file}: ${data.standings.rows.map((r) => `${r.bib}=${r.total}`).join(' ')}`);
}
function dur() { return JSON.parse(readFileSync(P('film_data.json'), 'utf8')).timeline.dur; }
async function partRender() {
  const D = dur(), from = arg('from'), to = arg('to'), rel = relative(KIT, P('film_data.json'));
  if (from !== undefined) { sh('python3', ['render.py', 'full', rel, from, to, P(`part_${String(Math.round(Number(from) * 10)).padStart(4, '0')}.mp4`)]); return; }
  const cuts = []; for (let a = 0; a < D - 1e-6; a += 6) cuts.push([a, Math.min(D, a + 6)]);
  for (const [a, b] of cuts) { const out = P(`part_${String(Math.round(a * 10)).padStart(4, '0')}.mp4`); if (existsSync(out) && !arg('force')) { log('have', out); continue; } sh('python3', ['render.py', 'full', rel, String(a), String(b), out]); }
}
async function partAudio() { sh('python3', ['audio.py', P('film_data.json'), P('mix.wav')]); }
async function partMux() { sh('sh', ['mux.sh', DIR]); }
async function partCheck() { sh('python3', ['checks.py', DIR]); sh('python3', ['sheets.py', P('final.mp4'), P('sheet')]); }

async function partBalance() {
  const winLane = Array(7).fill(0), lastLane = Array(7).fill(0), wt = [];
  for (let k = 0; k < 120; k++) { const s = sha256(`league-balance-${k}`).slice(0, 8), r = await run(course, { seed: parseInt(s, 16), race: k % 6 }); winLane[r.result.order[0].lane]++; lastLane[r.result.order[5].lane]++; wt.push(r.result.winnerTime); }
  wt.sort((a, b) => a - b);
  log(`balance (120 practice seeds, never the race seed): wins by lane 1..6 ${winLane.slice(1).join(' ')} | last by lane ${lastLane.slice(1).join(' ')} | winning time ${wt[0].toFixed(1)} to ${wt[119].toFixed(1)} s, median ${wt[60].toFixed(1)}`);
}
const PARTS = { balance: partBalance, seed: partSeed, dry: partDry, sim: partSim, data: partData, render: partRender, audio: partAudio, mux: partMux, check: partCheck, replay: partReplay };
if (part === 'all') { for (const k of ['seed', 'dry', 'sim', 'data', 'render', 'audio', 'mux', 'check']) { log('part', k); await PARTS[k](); } }
else if (PARTS[part]) await PARTS[part](); else { console.error('unknown part', part); process.exit(2); }
log('done', part);
