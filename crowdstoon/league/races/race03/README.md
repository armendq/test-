# THE LEAGUE race 3 (2026-12-11, Crowdstoon 21:00)

Built by the task "Crowdstoon: THE LEAGUE daily (21:00)" on 2026-12-11 from about 15:44 Prague.

- Course credit: Mabel (the dog). The comments under race 2 were read at about 15:47 to 15:50 Prague, the deadline (L9): the public YouTube page (yt-dlp, 0 comments), the public TikTok page (0 comments) and the public Instagram page (0 comments). YouTube Studio (Published and Held) was NOT read: the server browser failed every action from 15:45 to 16:08. No comment existed to pick, so the dog picked the new one: a SPEED BUMP in slot 1 (4 m). Her paw print is painted on the street and on the sign by the fence. No commenter is named or invented.
- Course: course.json, committed before the run (cd46230). Slot 1 speed bump (new, by Mabel, r 1.6 m, h 0.2 m, look hazard), slot 2 mud (since race 2), slot 3 the wet patch with two sprinklers, slot 4 the wooden crates, slot 5 the sheep crossing (since race 1). No rule. Course sha256 in result.json.
- Why the bump: of the kit types the course did not have, only the bump passed the balance check (a centred hedge gap with gap 3.2 or 4.2 m gave lanes 1 and 6 between 0 and 6 wins in 120). The default bump (0.16 m) changed almost nothing (0.8 stumbles a race, all from the crates); at 0.2 m high and 1.6 m radius some racers stumble at it on practice seeds (about one a race), at 0.22 m or more nearly all six do. Its default pale stripes did not read on the cobbles in frame 0, so the kit got an opt-in look `hazard` (dark and yellow stripes, film.js, picture only); races 0 to 2 keep the old look and render as before.
- Course checks before the run: dry run (no seed) winning time 11.08 s, PASS (8 to 17). Balance on 120 practice seeds: wins by lane 21 18 14 26 18 23 (every lane over 5 %).
- Seed: `212a1b79` = first 8 hex digits of sha256("league-2026-12-11-race-3"). Fixed by the formula before the run.
- Engine: league-kit 1.0.0, @dimforge/rapier3d-deterministic-compat 0.21.0, timestep 1/120 s, recorded at 30 frames a second, Node v22.23.5.
- The one run: recording sha256 `9d7998ac675bfb45fcd274978254a010bc336ce7a56e329ce268ffffe9e6e2af`, 486 frames, 4 slips (on the wet patch), 0 bumps (nobody stumbled at the speed bump in this run). Ran once (2026-12-11 15:08:31 UTC). A second `--part sim` was refused by the one-run guard (exit 1).
- Determinism: `--part replay` in a second process start (two runs equal, same sha256) and a third start from /tmp (same sha256). PASS.
- Lanes rotate by L6: bib b starts in lane ((b - 1 + 3) mod 6) + 1 (left to right: 4 5 6 1 2 3).

| place | bib | lane | crossed the tape | points |
|---|---|---|---|---|
| 1 | 1 | 4 | 10.993 s | 10 |
| 2 | 2 | 5 | 11.058 s | 7 |
| 3 | 6 | 3 | 12.280 s | 5 |
| 4 | 5 | 2 | 12.328 s | 3 |
| 5 | 3 | 6 | 12.352 s | 2 |
| 6 | 4 | 1 | 14.673 s | 1 |

Bib 2 led from the wet patch; bib 1 drew level at race time 9.8 s and broke the tape 0.065 s ahead. The live order board keeps 2 first until 1 crosses (the board changes order only at a 0.35 m lead or at the tape, film.js; 1 led by 0.32 m at most before the tape).

Standings after race 3 (../../standings.json): 5 = 23, 1 = 22, 2 = 17, 3 = 10, 6 = 7, 4 = 5.

## Opening
Race 2's running frame 0 repeats (root TODAY line of 2026-12-11: no new change): course.json `film.open: running`, frame 0 = race time 0.8 s, the loop shows race time -0.4 to 0.8 s.

## Final file
16.20 s, 1080x1920, 30 fps, 486 frames, -15.09 LUFS, true peak -2.81 dBTP, 22.30 MB, no black or frozen frames (checks.txt). Loop: last frame against frame 0 mean difference 16.29 of 255, equal to the motion between neighbouring frames of the opening (frame 0 to 1: 15.25; last frames 16.3 to 18.0): continuous running, not a jump (checks.txt marks CHECK because its threshold was made for a still lineup). sha256 `2bf7b4917a68c82f0ce2034bcd2730a251b1fe911f1e7ee8d8c9d98b45cdb878`.
Hosted: https://raw.githubusercontent.com/armendq/test-/media/media/league_race03.mp4 (answered 200, same sha256).

Cold read of the final file (by eye): 0, 0.5 and 1.0 s show the six running toward the camera, bibs 4 5 6 1 2 3 and the matching painted boards on the arch in colour, faces lit, the start line, the paw print, the dark and yellow speed bump in front (at their feet at 0.5 s, behind them at 1.0 s), PICK the only word (gone at 1.0 s). At 0.5 s bib 3 at the right edge is cut by the frame edge (face and bib readable); at 0 and 1.0 s all six are whole. Both contact sheets (2 fps) read in full: mud 1.5 to 3 s, the wet patch 3.5 to 6 s (four slip, sit and get up), crates tumbling 6 to 9 s, the close shot on 1 and 2 from about 7.5 s, 1 breaks the tape at 10.2 s and throws both arms up, the winner card (1, WINNER, confetti, the final order board), the standings counting up to 23 22 17 10 7 5, back to the start line with PICK at 15.5 s. Phone-size frames at 4 a second for 3.5 to 6.5 s and 8.5 to 11.5 s: nothing rushed, the leaders in frame to the tape.

Gate 2: not held. The server browser failed every action from 15:54 to 16:08 (the fifteen-minute window): neither ChatGPT nor Grok was reached. Script review unavailable; self-scored in the private build doc. No change adopted.

Build time: course to checks about 35 minutes (render 6.1 minutes).
