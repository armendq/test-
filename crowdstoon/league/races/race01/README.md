# THE LEAGUE race 1 (2026-12-09, Crowdstoon 21:00)

The first live race. Built by the task "Crowdstoon: THE LEAGUE daily (21:00)" on 2026-12-09 from about 15:43 Prague.

- Course credit: Mabel (the dog). No race had posted yet, so no comment existed to read (L5, L9). Her paw print is painted on the street in front of the wet patch and on the sign by the fence.
- Course: course.json, unchanged since the kit build of 2026-12-08 (commit before the run). Slot 1 wet patch with two sprinklers, slot 2 wooden crates, slot 3 the sheep crossing. No rule. Course sha256 in result.json.
- Course checks before the run: dry run (no seed) winning time 10.66 s, PASS (8 to 17). Balance on 120 practice seeds: wins by lane 28 16 17 17 20 22.
- Seed: `345dcee9` = first 8 hex digits of sha256("league-2026-12-09-race-1"). Fixed by the formula before the run.
- Engine: league-kit 1.0.0, @dimforge/rapier3d-deterministic-compat 0.21.0, timestep 1/120 s, recorded at 30 frames a second, Node v22.23.5.
- The one run: recording sha256 `a43423c165d31d845cba83853afbd2794fd03eb9055fc8677a6c8448bd3a048b`, 4 slips, 0 bumps. Ran once (2026-12-09 14:47:37 UTC).
- Determinism: `--part replay` in a second process start (two runs equal, same sha256) and a third start from /tmp (same sha256). PASS.
- Lanes rotate by L6: bib b starts in lane ((b - 1 + 1) mod 6) + 1.

| place | bib | lane | crossed the tape | points |
|---|---|---|---|---|
| 1 | 5 | 6 | 10.540 s | 10 |
| 2 | 2 | 3 | 10.857 s | 7 |
| 3 | 1 | 2 | 11.639 s | 5 |
| 4 | 3 | 4 | 11.765 s | 3 |
| 5 | 4 | 5 | 12.308 s | 2 |
| 6 | 6 | 1 | 14.449 s | 1 |

Standings after race 1 (../../standings.json): 5 = 10, 2 = 7, 1 = 5, 3 = 3, 4 = 2, 6 = 1.

Final file: 17.93 s, 1080x1920, 30 fps, 538 frames, -15.22 LUFS, true peak -2.65 dBTP, 22.19 MB, no black or frozen frames, last frame against frame 0 mean difference 1.83 of 255 (checks.txt). sha256 `621cbd61dc13d9a7c366166f8eb3e9282958dee77b079978d1eec82209a90aa2`.
Hosted: https://raw.githubusercontent.com/armendq/test-/media/media/league_race01.mp4 (answered 200, same sha256).

Cold read of the final file (by eye): frames 0, 0.5 and 1.0 s show PICK, the six painted boards 6 1 2 3 4 5 in their colours on the start arch, six faces, the start line, Mabel's paw print and the wet patch with sprinklers; the first lamp lights at 0.6 s; nothing covers a board or a face. Both contact sheets (2 fps) read in full: slips on the wet patch at 3 to 4 s (racers sit and get up), crates tumbling at 4.5 to 7 s, the sheep at 8 to 9 s, the close shot on 5 and 2 from 9.5 s, the tape at 12.3 s, the winner card (5, WINNER, confetti, the final order board), the standings board reaching its totals at about 16.9 s, back to PICK at 17.5 s.

Open craft point (picture only, the recording is fine): from about 4.5 s to 9.3 s the leader, bib 5 in lane 6, sits half out of frame at the right edge of the tracking shot. The order board shows 5 first the whole time and the close shot from 9.3 s holds 5 large. The fix is the tracking camera in kit/film.js (frame the width at the leader's depth, not at the look point). This run may not change the kit (task rule), so it is left for a session that may.

Gate 2 (one round, both reviewers, suggestions only): ChatGPT 9.0, Grok 7.5. Adopted: the concrete detail first in the title. Not adopted: picture changes that need a kit change (an expression per racer, all six in frame in the last seconds instead of the close shot; Grok's held last second on the winner with the order board already exists as the slow push in).

Build time: run to checks about 12 minutes (render 7.6 minutes).
