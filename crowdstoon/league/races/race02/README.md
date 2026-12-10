# THE LEAGUE race 2 (2026-12-10, Crowdstoon 21:00)

Built by the task "Crowdstoon: THE LEAGUE daily (21:00)" on 2026-12-10 from about 15:43 Prague.

- Course credit: Mabel (the dog). The comments under race 1 were read at about 15:50 Prague (YouTube Studio Published and Held, the TikTok page; the Instagram page asked for a sign-in and was not read). No comment proposed an obstacle, so no comment was eligible (L9) and the dog picked the new one: a MUD PATCH in slot 1 (4 m). Her paw print is painted on the street in front of the mud and on the sign by the fence. No commenter is named or invented.
- Course: course.json, committed before the run (f403c57). Slot 1 mud (new, by Mabel), slot 2 the wet patch with two sprinklers, slot 3 the wooden crates, slot 4 the sheep crossing (all three since race 1, one slot down). No rule. Course sha256 in result.json.
- Course checks before the run: dry run (no seed) winning time 11.06 s, PASS (8 to 17). Balance on 120 practice seeds: wins by lane 27 25 14 21 21 12 (every lane over 5 %). Mud, a speed bump and a hedge gap were tried on practice seeds; the hedge gap gave lanes 1 and 6 one win or none in 120, so it was not used.
- Seed: `c595524f` = first 8 hex digits of sha256("league-2026-12-10-race-2"). Fixed by the formula before the run.
- Engine: league-kit 1.0.0, @dimforge/rapier3d-deterministic-compat 0.21.0, timestep 1/120 s, recorded at 30 frames a second, Node v22.23.5.
- The one run: recording sha256 `15d0dc3cf7a8d641f2e58027641e0b8883ff7b9f6d53acc75ef52781b386b872`, 554 frames, 4 slips (on the wet patch), 2 bumps. Ran once (2026-12-10 14:57:00 UTC).
- Determinism: `--part replay` in a second process start (two runs equal, same sha256) and a third start from another working directory (same sha256). PASS.
- Lanes rotate by L6: bib b starts in lane ((b - 1 + 2) mod 6) + 1.

| place | bib | lane | crossed the tape | points |
|---|---|---|---|---|
| 1 | 5 | 1 | 10.944 s | 10 |
| 2 | 1 | 3 | 11.228 s | 7 |
| 3 | 3 | 5 | 12.012 s | 5 |
| 4 | 2 | 4 | 12.382 s | 3 |
| 5 | 4 | 6 | 12.626 s | 2 |
| 6 | 6 | 2 | not within 6 s of the winner: slipped on the wet patch, then waited for the sheep and was nudged along by the flock; ranked by distance (L8) | 1 |

Standings after race 2 (../../standings.json): 5 = 20, 1 = 12, 2 = 10, 3 = 8, 4 = 4, 6 = 2.

## The one named change (root TODAY line of 2026-12-10, 17c; CONCEPT.md L2 race 2 exception)
Frame 0 is the race already running: course.json `film.open: running` starts the film at race time 0.8 s (all six off the line and sprinting toward the camera, faces and bibs readable, the mud in front, the paw print, PICK over the first second). The race runs on from there. The loop at the end shows race time -0.4 to 0.8 s (the start line, the green lamp and the GO beep, the burst off the line), so the last frame flows into frame 0. Nothing of the race is left out: its first 0.8 s sit in the loop. Kit: league.js (timeline), film.js (frameOpen), audio.py (the sound mixed on the lineup timeline, then cut the same way). Race 0 frames and sound were rendered with the old and the new kit: byte-equal.

## Picture repairs (same recording, picture only)
- The mud had a placeholder look (a flat brown strip). film.js now paints a puddly mud patch with ragged edges and brown splashes behind every racer that is in the mud in that recorded frame.
- Race 1's open craft point: the leader sat half out of frame at the edge of the tracking shot. The first render of race 2 showed the same flaw (leader 5 in lane 1 at the left edge from about 4 s to the tape). From race 2 (FIT, film.js) the tracking and close cameras follow the leader by offsets smoothed relative to the leader (no lag) at the smallest distance that keeps every racer of the shot inside the frame; the opening keeps the first camera and blends into it by race time 2.6 s. Races 0 and 1 keep the old camera. All three parts re-rendered from the same recording.

## Final file
16.13 s, 1080x1920, 30 fps, 484 frames, -15.22 LUFS, true peak -2.49 dBTP, 20.79 MB, no black or frozen frames (checks.txt). Loop: last frame against frame 0 mean difference 9.59 of 255, equal to the motion between any two neighbouring frames of the opening (frame 0 to 1: 10.0): the loop is continuous running, not a jump (checks.txt marks CHECK because its threshold was made for a still lineup). sha256 `5790c5c0c05e42653310aa55523429bc14ab1b14dc40ab388fb6ed6bc215a70e`.
Hosted: https://raw.githubusercontent.com/armendq/test-/media/media/league_race02.mp4 (answered 200, same sha256).

Cold read of the final file (by eye): 0, 0.5 and 1.0 s show the six running toward the camera, bibs 5 6 1 2 3 4 and the matching painted boards on the arch in colour, faces lit, the start line behind them, the paw print, the mud in front with splashes at 0.5 s, PICK the only word (held to 0.7 s, gone at 1.0 s). Both contact sheets (2 fps) read in full: mud 0 to 1.3 s, the wet patch at 2.5 to 4 s (four slip, sit and get up), crates tumbling at 5 to 7 s, the close shot on 5 and 1 from 7.5 s with the sheep behind, 5 breaks the tape at 10.1 s and throws both arms up, the winner card (5, WINNER, confetti, the final order board), the standings counting up to 20 12 10 8 4 2, back to the start line with PICK at 15.3 s. Phone-size frames at 4 a second for 0 to 4 s and 9 to 13 s: nothing rushed, the leader in frame to the tape.

Gate 2 (one round, both reviewers, suggestions only): ChatGPT 8.7, Grok 8. Adopted: the caption opens "Pick your racer before the mud." (ChatGPT: the race has started in frame 0); PICK held fully to 0.7 s (ChatGPT); the mud in the title (both). Not adopted: Grok's 0.4 s freeze on the mud splash (the race footage is never paused or edited, and the file check rejects frozen frames); ChatGPT's title without a question (the task keeps the question form, number last); Grok's "Survives the Mud" (nobody is knocked out by the mud).

Build time: course to checks about 25 minutes, plus one full re-render for the camera repair (about 4 minutes).
