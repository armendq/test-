# THE LEAGUE: the race kit (Crowdstoon, wave candidate 2)

Status 2026-12-08: KIT BUILT AND TESTED. Race 0 (the kit test) built, checked and hosted as a test file. Nothing posted, nothing scheduled. Rules: CONCEPT.md L1 to L12 (gate 1 with both reviewers, record inside). Root STATE.md LEAD PLAN 19e and 26g.

If You Run This Town ends at its verdict (LEAD PLAN 19d), a daily run builds race 1 from this kit for the Crowdstoon 18:00 slot. The race 1 course file waits in `races/race01/course.json` (the dog's first set of L5, dry run and balance checked, its seed NOT run).

## What a race is
Six numbered citizens of our block town race down the high street, 15 to 25 s, almost wordless. Frame 0: the six at the start line under the wooden arch with its six painted number boards, the word PICK, today's new obstacle in front of them and the commenter's handle (or Mabel's paw print) painted on the street. A real physics run decides. Winner card, standings board, back to frame 0 (the loop).

## The truth rule in code (L3)
- Seed formula: `seed = first 8 hex digits of sha256("league-YYYY-MM-DD-race-N")`, date in Europe/Budapest, N without padding. Race 0 on 2026-12-08: `sha256("league-2026-12-08-race-0")` -> `710a640d`.
- The simulation (`kit/sim.js`): Rapier, `@dimforge/rapier3d-deterministic-compat` 0.21.0 (the cross-platform deterministic build), fixed timestep 1/120 s, recorded at 30 frames a second. Every random choice of every racer (reaction, top speed, form per 6 m, the final kick, whether it sees an obstacle early, which side it passes, whether it slips on the wet patch and where) is drawn from ONE sfc32 stream at setup, in a fixed order, before the first step. No Math.random, no clock, no trig in the simulation (only + - * / and sqrt, abs, min, max, floor).
- Every racer has the same body in the simulation. Looks and running styles (`kit/racers.js`) are drawn by the renderer only.
- ONE RUN: `--part sim` refuses to run when the race folder already holds `result.json`. Never delete a result.json to run again, never run a race's own seed before its one run, never change the course file after it, never trim or reorder race footage. A crash BEFORE result.json exists is a failed build: fix the code and run (the result is not known yet). Rendering again (picture, sound, cards) is allowed: it reads the recording and never changes it.
- The renderer (`kit/film.js`) paints the recording: every racer, crate and sheep stands where the simulation put it in that frame.
- Anyone reruns a race: `cd crowdstoon/league/kit && npm ci && node league.js --date <date> --race <N> --course ../races/raceNN/course.json --part replay`. It prints the recording sha256, which must equal `recording_sha256` in that race's `result.json`.

## Determinism test (race 0, 2026-12-08)
- The one run: seed `710a640d`, recording sha256 `66c9aefeed443bc818ba5115328ac77d2b89299802b103f43aad308791b8004e`, 548 recorded frames, winner 2 in 10.736 s, order 2 4 3 5 6 1.
- Same seed twice in one process: byte-equal recordings (every position of every frame equal). Done in two separate process starts (`--part replay`, pids 1788 and 1795) and a third start from another working directory (/tmp, pid 1802), all three equal to the recording written by the run. PASS.
- Not tested: a second machine or another Node version (the deterministic Rapier build is made for it; the JS side uses only exactly rounded arithmetic).

## How a daily run builds race N (target under 3 hours; the kit part takes about 8 minutes)
1. Setup: `sh engine/setup3d.sh` from the repo root, then `cd crowdstoon/league/kit && npm ci` (exact versions from package-lock.json).
2. Read the comments under the newest posted race (YouTube Studio first, then TikTok and Instagram) at one moment, the deadline (L9). Pick the top eligible comment by likes, earliest on a tie, never our own accounts, never a brand or known character. Write platform, handle, text, likes and the read time into the private build doc. None eligible: Mabel picks (rotate through the kit types the course does not have).
3. Make `races/raceNN/course.json`: copy the previous race's course, move every obstacle one slot down (slot k to k+1), drop the one that would land in slot 6, put the new obstacle in slot 1 with `"since": N` and its source: `{ "kind": "comment", "platform": "youtube", "handle": "name", "sign": "@name" }` or `{ "kind": "dog" }`. A course-wide rule goes into `rules` (one at a time; the oldest rule leaves when a new one comes). Set `"race": N`.
4. The new obstacle: map it onto a kit type (table below) with its parameters. If no type fits, write a new one in `kit/course.js` (layout), `kit/sim.js` (bodies or zone effects, deterministic, no trig) and `kit/film.js` (the look), and test it on a scratch copy of the course under `races/_preview/` (git-ignored) with a NON-race seed. Never run the race's own seed in a test.
5. Course checks, before the seed: `node league.js --date D --race N --course ../races/raceNN/course.json --part dry` (winning time 8 to 17 s, else change the course) and `--part balance` (wins by lane on 120 practice seeds; a lane under 5 % of wins means the new obstacle needs other parameters, for example an offset hedge gap). Commit the course file and any kit change to the studio branch BEFORE the run.
6. The one run and the film, in foreground parts: `--part seed`, `--part sim` (THE RUN), `--part replay` (determinism), `--part data`, `--part render` (parts of 6 s; about 2.3 minutes each on the cloud machine), `--part audio`, `--part mux`, `--part check`. Or `--part all` for seed to check in one go (about 8 minutes, close to a 10-minute tool limit: use parts).
7. Read by eye: `cold_0.00.png`, `cold_0.50.png`, `cold_1.00.png` (six numbers and colours, the start line, PICK only, nothing covers a board or a face), `card.png`, `board.png`, both `sheet_NN.jpg` in full, and `checks.txt` (length, size, fps, loudness, black, frozen, loop). Watch the file once at phone size (LEAD PLAN 27e): would a stranger stop on frame 0, would they send it.
8. Host `final.mp4` as `media/league_raceNN.mp4` on the media branch (pull with rebase first), confirm the raw link answers 200 with the same sha256.
9. Commit `races/raceNN/` (course.json, result.json, checks.txt, README.md) and `standings.json` to the studio branch. No mp4, no wav, no post id.
10. Title, caption and tags (L11), then the post on the Crowdstoon route of root STATE.md (the series' daily task decides the slot). Caption: "Pick a number before GO." / the credit / "Real physics run, seed <seed>, rerun it: github.com/armendq/test- branch studio, crowdstoon/league" / "Fiction: an invented town." / "Race N+1: the top comment adds the next obstacle." Tags: #crowdstoonrace #animation #pickone.

## Kit obstacle types (kit/course.js TYPES and RULES, parameters overridable per course)
| type | what it does in the simulation | how it looks |
|---|---|---|
| wet | grip drops to 15 %; each racer has a drawn chance (45 %) to slip at a drawn point; a slip slides, spins, sits 1.0 s and gets up 0.6 s; a hard bump on it is a slip too | dark wet cobbles, puddles, two garden sprinklers spraying across |
| crates | stacks of light wooden crates (5 kg each, real bodies) in the listed lanes; racers that see them early steer round, the others hit them and the crates tumble | plank crates |
| sheep | a single-file flock crosses on a fixed timetable (kinematic bodies; it enters at z / 5 s after GO unless the course sets `start`); racers stop short and let a sheep pass, a racer caught in its path runs on | block sheep with legs that walk, a gap in the fence |
| mud | top speed times `slow` | brown strip |
| bump | a low curved bump across the street (a real collider) | yellow and white stripes |
| hedges | two hedges leave one gap (`gap`, centred at `at`); everyone funnels through | green block hedges |
| rule wind / gravity / slippery | side push, lower gravity, less grip for everyone | not drawn yet (a new rule needs its picture: flags or leaves for wind) |

## Files
- `CONCEPT.md`: the rules L1 to L12 and the gate 1 record.
- `kit/league.js`: the race from start to finish, in parts. `kit/sim.js`: the deterministic run. `kit/course.js`: the street, the slots, the obstacle types, the colours, the points. `kit/racers.js`: the six racers' looks and strides. `kit/film.js` and `kit/film.html`: the renderer (three.js 0.170, the town kit and the block cast of `talewend/house_pilot/`, imported read only). `kit/render.py`: frames, sheets and video parts in headless Chrome. `kit/audio.py`: the synthesized sound. `kit/mux.sh`: the final file at -15 LUFS. `kit/checks.py`, `kit/sheets.py`: the file checks and the contact sheets.
- `standings.json` (created by race 1): every race's order; totals are recomputed from it, so building a film twice never adds twice. Race 0 keeps its own `races/race00_test/standings_test.json`.
- `races/raceNN/`: course.json, result.json (seed, engine, recording sha256, order, times), checks.txt, README.md. Recordings, film data and media stay out of git (`.gitignore`); the recording is rebuilt by `--part replay`.

## Run time (race 0, 2026-12-08, cloud machine)
Seed, dry run, the run, determinism, film data: under 5 s. Render 544 frames: 6.1 minutes (0.45 to 0.8 s a frame in swiftshader). Sound 1 s, mux 14 s, checks and sheets 19 s. Seed to checks: 7.0 minutes, plus 1.5 minutes for one 6 s part rendered again after a fix.

## What is left (open)
- Gate 2 of a real race and a stranger's watch: race 0 is a kit test; nobody outside the run has seen it.
- The caption's rerun link points to this studio repository, which is public and holds STATE.md and every series' working files. A small public repository with only `crowdstoon/league/` would keep the rest out of view; that is the owner's step (a new repository).
- Cross-machine determinism is by design, not yet by test (second machine, other Node versions).
- Mid-race the camera keeps all six lanes in a 9:16 frame, so the pack is small (about 200 px tall); the close shot in the last 3 s is large. A tighter middle (follow the leading four) is a craft option for a later race, not a rule change.
- The kit draws no picture for the three course-wide rules yet; a race that adds one needs its picture first.
- Points table, verdict and slot follow root STATE.md: LEAD PLAN 19d decides if and when race 1 airs.
