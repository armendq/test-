# The House That Keeps Things, story 3: The Key That Fits No Lock (Talewend, fiction)

Built and hosted on 2026-12-05 by the one-off build task (about 08:45 to 10:35 UTC). Scheduled for 2026-12-07 03:30 Europe/Budapest by the build session after the owner's "its good" (2026-12-05 about 12:00). No review step since then (CONCEPT.md F7).

Hosted file: `media/talewend_house_ep03_the_key.mp4` on the media branch (commit 88204dd). 95.50 s, 1080x1920, 30 fps, 2,865 frames, H.264 + AAC stereo 44.1 kHz, 36,717,429 bytes.
sha256 `57a6bd04bfe765b2d31082f12c532cf56256db5884817e04e285894895205e18`. The raw link returned 200, the same byte count and the same sha256 after the push.

A pass on the file checks below is not a claim that the film is good. Story 1 passed every file check and bored the owner. What this run could not judge is listed at the end.

## Voice
- ElevenLabs eleven_v4, series key `house` (Emily, the series narrator). No TTS fallback. `engine/voices.json` unchanged.
- Settings: stability 0.30, style 0.55, similarity 0.80 (story 2's), and a delivery direction in square brackets per line (`say` in voice.json; voice_run.py refuses any word change). Hushed and quick on 1, 5, 7 (second half), 10, 12, 13 (last sentence), 14, 15; amused on 3, 6, 7 (first half), 8, 13 (first half); soft on 16 to 22; the note in line 16 `[younger, plainly]`.
- Retakes after Whisper: line 11 first heard "Nobody" as "but he" (`[whispering]`), line 15 lost its first word "It" (`[hushed, quick]`). Three alternatives each were voiced with voice_try.py (try.json); the picks: line 11 `[quick] ... [quietly] Nobody ...`, line 15 `[hushed]`. Both heard right.
- Pace: tempo 1.14. Silences inside a line capped at 0.14 s (line 7 at 0.09 s). Gaps between lines measure 0.16 to 0.28 s. ONE hold after line 18: 1.11 s. No other silence in the voice over 0.4 s. One soft dip inside line 7 ("came back, ... closer") measures 0.20 s on a strict level meter; the cap's own detector sees it as speech.
- Result: the voice ends at 94.48 s; 330 words; Whisper small.en 330 of 330 ("fifteen" written as "15"), base.en the same plus "too" written as "to"; "Mabel" right both times.
- Credits: the month's counter read 24,746 before and 25,868 after this run (1,122 used). Nothing bought, pay-as-you-go untouched, plan untouched.

## Picture
- 73 shots in 95.5 s, mean 1.31 s, shortest 0.74 s (L10c, his eyes), longest 1.86 s (the last picture); the hold shot after line 18 runs 1.74 s. No end card. beats.txt lists every shot with its second and what it shows. cuts.py is the one source of the cut list and the sound events.
- Files: stage.js (sets, cast, props, light states), shots1.js (lines 1 to 7), shots2.js (lines 8 to 15), shots3.js (lines 16 to 22), film.js (frame loop, headline, lower third, a probe that prints where each figure lands on screen, used to fix cameras).
- Kit (`../kit/cast.js`): `key()` and `keyHop()` appended, nothing else changed. Stories 1 and 2 rendered three frames each without error after the change.
- New in this film: the brother's door (a lever handle, a brass keyhole plate whose scratches grow over three nights, a KNOCK FIRST door hanger on the lever, his sneakers); his room (old wallpaper, desk, poster of mountains, skateboard, a window with a latch, a wall socket, the bed, and behind its headboard a small wallpapered door with a button-sized keyhole and a niche); story 2's freezer with odd things (story 2's cookie tin, a slipper, a remote, peas, an ice tray); a cat flap and a keyhole on the front door; the shed with a padlock and Dad's car (no logo); an oil can, a bike helmet, the old night-light (plain, no brand), the folded note and its full-frame version (a boy's pencil capitals, "DARK" underlined, no name, no date); a grown-up room with a shelf (no face).
- Captions: one or two words, Crimson Text bold, white with amber key words, centred at 0.62 of the height. All 330 caption words equal script_final.md in order.
- Lower third over the last picture from the word "click" (94.07 s, on screen 1.43 s): THE HOUSE THAT KEEPS THINGS · a Talewend story / NEXT: THE MUSIC BOX NOBODY WOUND / FOLLOW · FICTION. The film ends 1.16 s after the last word, on the keyhole.

## Sound (audio.py, all synthesized, story 2's helpers and palette)
- Music: a D minor tension bed with a low pulse (0.98 s apart at the start, 0.60 s by line 13) to the end of line 15 (65.5 s), lighter pizzicato under the funny stretches; two comic plucks (31.52 s after "cat", 56.74 s after "helmet"); the bed thins to a high held note from 46.0 to 54.1 s (the handle, the empty hall, the slide); a hushed pad and five bell notes under the note (lines 16 to 18); from the hold (78.2 s) the warm theme F, C, Dm, Bb, Csus in five bars, resolving on F at the last picture and fading on one held chord, so the replay into frame 0 has no seam.
- Effects (seconds in audio.py's printout): the key's scratch (0.0, NIGHT 1 to 3 at 22.1, 23.6, 25.4 with rising level, 37.4 on the stairs, 56.7 at the wall, 60.6 at the keyhole), every hop of the key, the rim shimmer, the kept things, the lock that will not turn (13.5, 14.4, 15.4), the latch (19.3, 75.5, 88.7), the oil can (27.4, 28.5, 29.5), the cat flap, the key into the freezer, the freezer slam (34.6) and its seal and hum, the palm knocks, two polite knocks (40.0), his step, the handle (46.9), the slide on wood (52.9), the door bursting open, the bed dragged, the key turning in the little keyhole (63.6), the little door, the paper, the helmet, four tail thumps (79.5), the night-light switch (84.1), the last soft click (94.46). No growl, no scream, no voice in the effects.
- Levels: the voice sits 15.3 dB above the bed while she speaks; the tightest 2 s window is 12.6 dB (rule 12).
- Mux: mux.sh with `-t 95.5`, x264 slow crf 26, one gain and a peak limiter, TRIM 0.4: -15.05 LUFS, true peak -2.24 dBTP. (mux.sh's audio-only path measured -0.54 dBTP on this film and was not used.)

## Checks on the final encoded file (story 2's work order point 10 and this work order point 9; checks.txt holds the script's output)
| Check | Result |
|---|---|
| Length (92 to 98 s), frame, rate | 95.50 s, 1080x1920, 30 fps, 2,865 frames, pass |
| Audio | present, -15.05 LUFS, true peak -2.24 dBTP, pass |
| Size (under 60 MB) | 36.7 MB, pass |
| Density | 330 words / 95.5 s = 3.46 words a second, pass |
| Silences over 0.4 s in the voice | one: 1.11 s at 78.18 s, the hold, pass |
| Cut list | 73 pictures, none over 1.9 s except the hold shot (1.74 s, also under), pass |
| Cuts seen by ffmpeg scene detection | 61; 13 list cuts not seen (dark-to-dark cuts and push-ins: L01b, L01d, L07e, L08c, L10c, L11a, L11b, L12a, L12b, L15a, L16e, L18c, L20b); each of them shows a new picture on the contact sheet |
| Black frames (d=0.1, pix_th 0.06 and 0.10) | 0, pass |
| Frozen frames | 0 at default, -60 dB/0.5 s and -50 dB/0.4 s, pass |
| Beat sheet | beats.txt; longest stretch without a fear or laugh beat before line 15: 4.5 s (4.84 to 9.34 s, the house and the shelves stating the rule), pass |
| Frames at 0, 1, 2, 3.5 s | read with the script closed, pass (below) |
| 2 fps contact sheet | 191 pictures of the final file read in full (and the 95 pictures of the four re-rendered parts read again after the repairs), pass (below) |
| Caption words | 330 of 330 equal script_final.md, pass |
| Whisper small.en on the final file | 330 script words heard; "fifteen" written "15", "night-light" written "night light"; Mabel 2 of 2, pass |
| Mute test | the headline names who and what at second 0; the NIGHT 1 to 3 chips, the shrinking key, the note full frame and the faces carry the story without sound; the lower third reads; pass by reading the sheets |
| (a) FIRST 2 SECONDS | frames at 0.0, 0.5, 1.0, 1.5 s: the key twists and jitters in the keyhole and the KNOCK FIRST hanger swings between every pair; the headline A KEY CAME FOR MY BROTHER and the chip FICTION read in all four (first2s.jpg, not committed), pass |
| (b) LOOP | the last frame against frame 0 side by side (loop_pair.jpg, not committed): same camera, door, plate, hanger, key and light. Mean pixel difference 9.9 of 255 in the band between the headline and the lower third (7.9 % of pixels differ by more than 40, from the key's jitter and the hanger's swing); whole frame 15.1, the rest is the headline against the lower third. The key's motion is continuous across the cut (its jitter runs on t minus the film length), pass |
| (c) HERO SIZE | the key's meshes, projected in frame 0, span x 109 to 838 of 1080 (0.67 of the width); by eye on the encoded frame about 0.57. Rule: 0.20, pass |
| (d) HANDS, HEADS, EYES | no hand in front of a face in the frames checked: 11.0 to 12.0 s (Dad holds the key beside his face), 38.5 to 39.5 (the sister's hands at her chest), 68.0 to 69.0 (Dad's hands at the note, under his face), 74.0 (hands at the helmet's sides), 82.0 to 83.0 (Dad's hand at his chest), 86.0 to 87.0 (a hand at the sister's lips in profile, allowed). Heads: every head inside the frame after the repair of L20c (85.0 to 85.5 s); the close-ups at 48.0 to 48.5 and 76.5 to 79.0 s crop the top of the hair, the whole face is in. Open eyes on the twist faces: 74.0 to 75.0 (quiet face), 76.5 to 79.0 (tear, eyes open), 80.5 to 81.5 (smiling at Mabel), 90.0 to 90.5 (the brother and the sister at the window), pass |

Contact sheet, what was read: frame 0 (the key in the keyhole, the hanger, the headline); the hops at 2.5 to 4.5 s; the empty place of the key on the keeping shelf; Dad's squint (11.0 s), the shrug at the table (12.5 s); the yawn (18.0 s); the window check with the sisters (19.0 s); the burglar theory (21.0 s); the scratches growing NIGHT 1 to 3 (22.5 to 26.5 s); the oil can, the yawn, the cat flap, the family on the stairs (27.0 to 31.5 s); the freezer with the cookie tin (33.5 s) and its door opening at midnight (35.5 s); the key on the stairs (36.5 to 38.0 s); the knock and the bow (40.0 to 42.0 s); Mabel and the step-over (42.5 to 45.5 s); the handle (47.0 s), his wide eyes (48.0 s), the yell (49.0 s); the gold line under the door and the slide (52.0 to 54.0 s); the bike helmet on the bed (55.0 to 56.5 s); the wall, the button keyhole, the shrinking key, the little door (60.5 to 65.0 s); the family's faces (65.5 s); the night-light and note (67.0 s); the note (69.5 to 73.5 s); the helmet off, the quiet face, the reprise, the tear (74.0 to 79.0 s); Mabel (79.5 to 81.5 s); the night-light plugged in, the hand held, don't tell (82.0 to 87.0 s); the window (87.5 to 90.5 s); the light years later (91.0 s); the hall and the last picture with the lower third (92.5 to 95.0 s).

## Cold-viewer test (LEAD PLAN point 7)
- (a) Frame 0, sound off: a big brass key worked into the keyhole of a dark bedroom door with a KNOCK FIRST hanger; headline A KEY CAME FOR MY BROTHER, chip FICTION. The danger is in the frame and in motion (LEAD PLAN 11 a). No person is in frame 0: the work order sets frame 0 on the door, so the headline names the person.
- (b) First 10 s: cuts at 1.68, 2.58, 3.70, 4.84, 6.44, 8.16 and 9.34 s; no picture longer than 1.72 s.
- (c) Number words in the final captions: 2 ("fifteen", "two in the morning"). "One midnight", "one thing" and "one night" are not figures. The chips NIGHT 1, NIGHT 2, NIGHT 3 are on screen, not spoken.
- (d) The lower third promises THE MUSIC BOX NOBODY WOUND (story 4, planned for 2026-12-09 03:30 in LEAD PLAN 12 d). No script, work order or build task for story 4 exists in the repo at the end of this run.
- Viewer signal (point 8): The Dog's Collar was published 2026-12-05 08:30 and has no 48-hour read yet; this film follows LEAD PLAN 9 to 11 as written in the work order.

## Safety and originality
Campfire level. The brother is never hurt or in danger on screen: the room is his, the helmet is comic, no burglar appears, the handle turns and nobody is there. No gore, no growl, no scream. No identifiable real people, no logos (the car, the night-light, the oil can and the poster carry no brand), no known character, no clock imagery, no moving walls (the little door is a door in the wall), nothing from another channel. No real name, phone number, year or address on any prop; the note has no name and no date; the hanger says KNOCK FIRST.

## What changed against the work order, and why
1. Frame 0: the brother's sign is a KNOCK FIRST door hanger on his lever (not a sign higher on the door): it sits in frame 0 beside the key, it swings when the handle shivers, and it sets up "it knocked first". The lever itself sits under the headline card in frame 0: the picture was lifted after the first full render so the word captions clear the key's bow; the hanger's swing carries the handle's shiver. His sneakers stand by the door outside frame 0.
2. Voice: two lines got another direction after Whisper (above); line 7 got a tighter inner-silence cap (0.09 s) to keep its silences at or under 0.15 s.
3. Line 3: the car shot shows Dad crouched by his car door facing us with the key raised, puzzled; the key is not in the car's lock (the round hands blocked every angle of the key in the lock).
4. Line 6: "every lock" is the front door (seen from the stairs), the girls' window latch and the cat flap.
5. Line 8: the third picture ("Very polite") is the key giving a small bow at his door; the work order names no picture for it.
6. Line 9: a third picture, Mabel's eyes following him, then going back to his door.
7. Lines 10 and 11: his wide eyes are a close-up as he props himself up (a face lying flat read as a blob from every angle).
8. Line 14: the big key shrinks as it nears the button-sized keyhole, so "It fit" is shown, not only said.
9. Line 14 and on: the bed is pulled 1.4 m from the wall (the family has to fit in the gap).
10. Line 15: their faces are seen from beside the little door.
11. Line 18: the reprise of line 4 runs in a warm, faded filter with the memory vignette.
12. Line 19: second picture: he kneels with his hand on her head and she leans in; the work order names only the doorway picture.
13. Line 20: the "finger" is the kit's round hand at her lips in profile (a small finger is attached but reads only as part of the hand).
14. Line 21: the middle picture is a low view across the room (him at the latch, the sister beside him). Two close-ups of the latch were tried and dropped: one put his hand in front of his face, one showed only the top of the sister's head.
15. Sound: D minor for the tension bed (story 2: A minor), so the film opens in its own key; everything else is story 2's palette.
16. Pipeline: cuts.py has no end-card logic; film.js draws the lower third; render.py gained `probe` and `span` modes (figure positions on screen, the key's share of the width); checks.py reads this film's shot names; mux.sh `-t 95.5`.

## What this run could not judge
- Whether the film is fun, scary or moving to a person. No check here measures that.
- The sound by ear. Nobody listened: the voice's acting, the music and every effect are known only by measurement.
- The look inside each platform's player.
- Weaker pictures, named plainly: Dad's car (15.0 to 16.1 s) reads as Dad in front of a dark teal surface, the car is barely recognisable; the cat flap (29.0 to 30.3 s) is dark and shows mostly Dad's knee and the flap's frame; the front door lock from the stairs (26.8 to 27.6 s) shows Dad from behind; Dad's night-light check (81.9 to 83.3 s) hides the night-light behind his round hand; the middle window picture (88.2 to 89.6 s) is mostly the back of his hoodie; the reprise (75.0 to 76.4 s) is warm rather than clearly sepia; the hall floor reads pink-purple under the key's light; in L20c a small bright mark under the sister's eye can read as a tear.
- Hands are still round: next to faces they read as balls (Dad at 11 s, the hand on Mabel's head at 80.5 to 81.5 s, the hand at the sister's lips at 86 s).

## Steps to rebuild
1. Repo root: `sh engine/setup3d.sh`. Here: `npm i three@0.170.0`. ElevenLabs key as the standing rule says.
2. `python3 voice_run.py` (raw takes cached in .ttscache, not committed), `python3 whisper_check.py`, `python3 align.py`, `python3 caps.py 95.5`, `python3 cuts.py`.
3. Stills: `python3 render.py sheet <name> t1 t2 ...`; positions: `python3 render.py probe t1 t2 ...`.
4. Full render in eight foreground parts of 12 s, two at a time (about 3.5 minutes a pair): `python3 render.py full 0 12 part1.mp4` ... `84 95.5 part8.mp4`, then `ffmpeg -f concat -safe 0 -i parts.txt -c copy video.mp4` (2,865 frames).
5. `python3 audio.py`, `TRIM=0.4 sh mux.sh 26`, `python3 checks.py final.mp4`.

Update 2026-12-06 17:08 (chat session, root STATE.md LEAD PLAN 16, CONCEPT.md F15): v2 opening without the headline A KEY CAME / FOR MY BROTHER. film.js line 29 keeps the FICTION chip with its fade. Only 0 to 2.58 s (frames 0 to 77, shots L01a and L01b) were re-rendered, then spliced onto the hosted film from frame 78 (the cut to L01c), hqdn3d and crf 23 as in mux.sh, the original audio copied (-15.0 LUFS, 95.5 s, 2865 frames). Hosted as media/talewend_house_ep03_the_key_v2.mp4 and swapped into the same Metricool post (2026-12-07 03:30).
