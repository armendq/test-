# THE LEAGUE race 0: the kit test (2026-12-08)

A TEST. Never posted, never scheduled, never in the live standings (its points sit in standings_test.json).

- Seed: `710a640d` = first 8 hex digits of sha256("league-2026-12-08-race-0"). Fixed by the formula before the run.
- Course: course.json (5 obstacles, all the dog's: wet patch slot 1, crates slot 2, sheep slot 3, hedges with a 2.4 m centre gap slot 4, speed bump slot 5). Course sha256 `53997b45a1821c05123afbdb7523f5a63bd1ce1c822dca28df5f1a1eaca9995c`.
- Engine: league-kit 1.0.0, @dimforge/rapier3d-deterministic-compat 0.21.0, timestep 1/120 s, recorded at 30 frames a second, Node v22.23.5.
- The one run: recording sha256 `66c9aefeed443bc818ba5115328ac77d2b89299802b103f43aad308791b8004e`, 548 frames, 4 slips, 6 bumps. A second `--part sim` was refused by the one-run guard.
- Determinism: `--part replay` in two process starts and a third start from /tmp: byte-equal recordings, same sha256. Again after the sheep-timetable refactor of course.js (same numbers, same sha256).
- Course dry run (no seed): winning time 10.64 s. Balance on 120 practice seeds: wins by lane 2 25 31 29 31 2. The centred hedge gap punishes lanes 1 and 6: a real race course should offset the gap or skip hedges with a centred gap.

| place | bib | lane | crossed the tape |
|---|---|---|---|
| 1 | 2 | 2 | 10.736 s |
| 2 | 4 | 4 | 10.787 s |
| 3 | 3 | 3 | 11.798 s |
| 4 | 5 | 5 | 12.759 s |
| 5 | 6 | 6 | 13.324 s |
| 6 | 1 | 1 | not crossed 6 s after the winner, ranked by distance |

Final file: 18.13 s, 1080x1920, 30 fps, -15.15 LUFS, true peak -2.50 dBTP, 23.24 MB, no black or frozen frames, last frame against frame 0 mean difference 1.83 of 255 (checks.txt). sha256 `81de609988e3384b11408991cc2dc442dce8a5151eb091de5945b5d88e0108a5`.
Hosted as a test file: https://raw.githubusercontent.com/armendq/test-/media/media/league_race00_test.mp4 (answered 200, same sha256).

Cold read of the final file (by eye): frame 0, 0.5 and 1.0 s show the six racers facing the camera under six painted boards 1 to 6 in their colours, the start line, the wet patch with sprinklers, Mabel's paw print painted on the street, one word PICK; nothing covers a board or a face. The winner card (2, cheering, confetti, WINNER, the final order board) and the standings board read at phone size. The contact sheets at 2 frames a second were read in full: slips at 3 to 4 s, crates tumbling at 5 to 7 s, the sheep at 8 to 9.5 s, the close shot on 2 and 4 from 9.5 s, the tape at 12.5 s.
Fix made after the first read: the standings board stood still for 0.9 s (freeze check at -50 dB); the bars now grow over 1.4 s and the board pushes in slowly. Only that 6 s part was rendered again; the recording did not change.
Build time: seed to checks 7.0 minutes (render 6.1 minutes), plus 1.5 minutes for the one part rendered again.
