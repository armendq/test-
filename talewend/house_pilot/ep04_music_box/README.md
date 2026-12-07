# The House That Keeps Things, story 4: The Music Box Nobody Wound (Talewend, fiction)

Built, hosted and scheduled on 2026-12-06 by the one-off build task (about 10:05 to 13:05 Budapest). Scheduled in Metricool for 2026-12-08 03:30 Europe/Budapest on Talewend (Instagram Reel, TikTok, YouTube Short), no review step (owner order of 2026-12-05 about 12:00, CONCEPT.md F7). The post identifier sits in the private project doc, not here.

Hosted file: `media/talewend_house_ep04_music_box.mp4` on the media branch (commit d12ab4e). 118.20 s, 1080x1920, 30 fps, 3,546 frames, H.264 + AAC stereo 44.1 kHz, 46,844,503 bytes.
sha256 `bf267b7f304eebc9c20755ef3149d161a6f33338256263327fffda9e393fe9c3`. The raw link returned 200 with the same byte count and sha256 after the push; Metricool's own copy of the media downloaded with the same sha256.

A pass on the file checks below is not a claim that the film is good. Story 1 passed every file check and bored the owner. What this run could not judge is listed at the end.

## Gate 2
Both reviewers answered (ChatGPT 8.7, fix first; Grok 7, fix first). One revision round; both replied Agreed to the merge, ChatGPT with one more continuity fix (line 20), adopted. Full record, adopted and rejected with reasons: `script_final.md`. Final script 428 words (gate draft 421).

## Voice
- ElevenLabs eleven_v4, series key `house` (Emily). No TTS fallback. `engine/voices.json` unchanged.
- Settings: stability 0.30, style 0.55, similarity 0.80 (story 3's), a direction in square brackets per line (`say` in voice.json; voice_run.py refuses any word change): dry and amused on 1, 4 to 7, 9, 10, 12; hushed and quick on 2, 8, 11, 13 to 17; whispering on 18 and 19; soft and warm on 21 to 27 (Mom's words in 21 `[younger, softer]`); `[with a small smile]` on 28; `[quietly amused]` on 20; 3 storytelling, hushed.
- Pace: tempo 1.18 (under the 1.20 cap, so no rushed-voice exception was needed). Silences inside a line capped at 0.14 s, gaps between lines 0.15 s (0.06 s before line 28), ONE hold after line 23: 1.19 s measured. No other silence in the voice over 0.4 s.
- Retakes after Whisper: line 24 lost "She" (heard "He") and line 27 heard "winds" as "lines"; two alternative directions each were voiced with voice_try.py (try.json); picks: line 24 `[softly, warm, clearly]`, line 27 `[warm, clearly]`, both heard right. Line 10 got `[dry, amused, clearly]` (alternatives all heard right; "Owe" is a homophone of "Oh"). Line 20 "fine" is heard as "find" in every take: the same happens with three different free Kokoro voices saying "You can't fine what you can't hear", so it is Whisper's language model, not the voice; kept.
- Result: the voice ends at 117.29 s; 428 words; Whisper small.en 428 of 428 in count; differences "owe"/"oh" (homophone) and "fine"/"find" (above). "Mabel" 4 of 4, "Mr. Hush" and "Mouse" right.
- Credits: the month's counter read 27,426 before and 29,033 after this run (1,607 used, gate script voiced once plus eight single-line alternatives). Nothing bought, pay-as-you-go untouched, plan untouched.

## Picture
- 94 shots in 118.2 s, mean 1.26 s, shortest 0.70 s (L06e, Mabel's howl), longest 1.90 s (L26b, hand in hand); the hold shot after line 23 runs 1.17 s; the last picture 1.76 s. No end card. beats.txt lists every shot with its second and what it shows; cuts.py is the one source of the cut list, the melody phrases and the sound events.
- Files: stage.js (sets, cast, props, light states), shots1.js (lines 1 to 9), shots2.js (lines 10 to 19), shots3.js (lines 20 to 28), film.js (frame loop, headline, lower third, probe and box-span aids).
- Kit additions (appended, nothing above them changed except a new hair style value): `cast.js` musicBox() (walnut, brass corners, pinned cylinder and comb, no figurine, gold rim, `open`, `spin`, `wind`, `frost`), earHorn(), notebook(), pencil(), trumpet(), the hair style `braid`, and CAST entries hush (Mr. Hush: tall, thin, long grey coat, narrow eyes), neighbor, teacher, classmate, grandma, littleMom; `sets.js` townSign() (QUIET AFTER MIDNIGHT / $1 A NOTE) and streetLamp(). Stories 1, 2 and 3 each rendered three frames (1, 30, 60 s) without error after the change.
- New sets in stage.js: the kitchen window made into glass with the night outside (a street lamp, a far house) so Mr. Hush can stand at it; a sink; a doorway in the kitchen wall; a street of six houses (five identical tidy ones with HUSH plaques, ours at the end without); a classroom (desks, chairs, a chalkboard with doodles and no words); a small apartment with a crib for the memory; the list of fines (NOTE ... $1 lines, the last one HOUSE circled); Mr. Hush's tally pages.
- Captions: one or two words, Crimson Text bold, white with amber key words, centred at 0.62 of the height. All 428 caption words equal script_final.md in order ("Mr." shows as "Mr").
- Frame 0 (LEAD PLAN 11 a): the box on the kitchen table at midnight, lid already rising at 0.0 s and still rising at 1.5 s, gold rim; behind it the dark window with Mr. Hush's brass horn pressed to the glass and his narrow-eyed face; headline EVERY NOTE COSTS A DOLLAR, chip FICTION; the melody's first note at 0.0 s.
- Lower third over the last picture from the word "mouse" (116.73 s): THE HOUSE THAT KEEPS THINGS · a Talewend story / NEXT: THE LETTER WITH NO STAMP / FOLLOW · FICTION. The film ends 1.20 s after the last word, on the window.

## Sound (audio.py, all synthesized, story 3's helpers and palette)
- The melody (F13): eight notes written for this film, A F G A C | B-flat G F, on a struck-tine music-box timbre. Every midnight phrase plays notes 1 to 5 and stops before the last three: 0.0 s and 1.86 s (frame 0 and line 1), 6.76 (the lid opens), 15.99 (in the freezer: two semitones lower, slower, dull), 20.13 (through the socks: muffled), 21.84 (far), 25.59 (Mabel howls the high notes), 54.88 (downstairs, far), 56.23 (the cylinder halts), 66.95 (Friday: slow notes; the sixth never comes, line 17). The last three notes come for the first time at 74.50 s (line 18), as a soft hummed tone under her whisper. After the twist the ending is sung: little Mom (90.87, sepia), Mom over the crib (100.04, sepia), the narrator at one minute to midnight (112.38, before the lamp's night glow). The loop: the box starts its phrase again at 116.52 s, so the replay into frame 0 hears one phrase after another.
- Music: an F minor tension bed with a low pulse from 1.4 s to the moment the song stops (71.46 s, 88 beats tightening from 0.98 to 0.58 s apart), lighter pizzicato under the funny stretches (lines 4 to 7 and 12); comic plucks after "colder", "all of them", "extra" and "left the room"; silence when the song stops; a hushed D minor then F pad from line 18; the warm theme from the hold (97.58 s), eight bars F Dm Bb C F Gm Csus F with the melody's notes as soft bells, a small high note for the tear, resolving before the last picture, then F held low under the box.
- Effects (seconds): trumpet note 2.93, coin into the tin 3.38, the lid's hinge 6.69 and 66.65, the kept things 11.68, the box set down in the freezer 15.07 and its hum 15.94, socks 18.26 on, twirl 24.38, Mabel's soft sliding howl 25.74 (no growl), pencil scratch 27.25, Mabel's steps out 30.85, the stamp FINE 41.12, the list unrolling 41.84 to 46.21, the teacher's A 52.89, the pencil licked 65.87, tally ticks 66.85 on, the cylinder catching and stopping 71.71, the lid closing by itself 78.75, the horn shaken 79.60 and tapped 81.08, the winding key turned by hand 89.72 and 109.97, the street lamp 111.46. No growl, no scream, no voice in the effects.
- Levels: the voice sits 15.3 dB above the bed while she speaks; the tightest 2 s window is 12.7 dB (rule 12). Mux: mux.sh `-t 118.2`, x264 slow crf 26, one gain and a peak limiter, TRIM 0.2: -14.98 LUFS, true peak -2.60 dBTP.

## Checks on the final encoded file (story 3's work order point 9 plus this work order point 11; checks.txt holds the script's output)
| Check | Result |
|---|---|
| Length (105 to 125 s), frame, rate | 118.20 s, 1080x1920, 30 fps, 3,546 frames, pass |
| Audio | present, -14.98 LUFS, true peak -2.60 dBTP, pass |
| Size (under 60 MB) | 46.8 MB, pass |
| Density (3.5 to 3.8) | 428 words / 118.2 s = 3.62 words a second, pass |
| Silences over 0.4 s in the voice | one: 1.19 s at 97.65 s, the hold, pass |
| Cut list | 94 pictures, none over 1.9 s (longest 1.90), hold shot 1.17 s, pass |
| Cuts seen by ffmpeg scene detection | 89; 4 list cuts not seen (L13d push-in on the same cylinder, L14b push-in on the same face, L23c the matched window now after then, L24c sepia face after sepia crib); each shows a new picture on the contact sheet |
| Black frames (d=0.1, pix_th 0.06 and 0.10) | 0, pass |
| Frozen frames | 0 at default, -60 dB/0.5 s and -50 dB/0.4 s, pass (after the repair below) |
| Beat sheet | beats.txt; fear or laugh beat in every line to line 17; longest stretch without one: 35.74 to 40.56 s (Mr. Hush's street, his rule), pass |
| Frames at 0, 1, 2, 3.5 s | read with the script closed: the box with its lid rising and the horn at the window under the headline; the same, lid higher, "town"; the town sign QUIET AFTER MIDNIGHT $1 A NOTE; the porch trumpet and Mr. Hush with his tin, pass |
| 2 fps contact sheet | 237 pictures of the final file read in full (cs_01 to cs_08, not committed), and the five repaired shots read again after the splice, pass with the weaker pictures named below |
| Caption words | 428 of 428 equal script_final.md, pass |
| Whisper small.en on the final file | 428 heard; "owe" as "oh" (homophone), "fine" as "find" (Whisper's language model, see Voice); Mabel 4 of 4, pass |
| Mute test | the headline names the rule at 0 s; the sign, the HUSH plaques, the FINE stamp, the $1 list with HOUSE circled, the FRIDAY chip, the tally one line short of HOUSE, the faces and the sepia memory carry the story without sound; the lower third reads; pass by reading the sheets |
| (a) FIRST 2 SECONDS | frames at 0.0, 0.5, 1.0, 1.5 s (first2s.jpg, not committed): the lid rises between every pair (lid edge region differs by 7.8, 78.2 and 63.0 of 255) and the headline EVERY NOTE COSTS A DOLLAR with FICTION reads in all four, pass |
| (b) LOOP | the last frame against frame 0 (loop_pair.jpg, not committed): same camera, table, box, window, horn and face; the lid at the same angle. Mean pixel difference 1.9 of 255 in the band between the headline and the lower third (0.2 % of pixels differ by more than 40); whole frame 22.6, which is the headline against the lower third, pass |
| (c) HERO SIZE | the box's meshes projected in frame 0 span x 197 to 967 of 1080: 0.71 of the width (rule 0.20), pass |
| (d) HANDS, HEADS, EYES, BACKS | no hand in front of a face in the frames checked: 28.5 to 30.5 (Mom singing, hands low), 41.0 to 41.5 (Mr. Hush's hands at the notebook under his face), 66.0 to 66.5 (the pencil held below his mouth), 70.0 to 71.0 (the brother's hands at the helmet's sides), 81.0 to 81.5 (his hand at the horn's bell beside his head), 85.0 to 88.0 and 95.5 to 96.0 (Mom's hand on her chest), 96.5 to 97.5 (the box at her chest after the repair), 108 to 109.5 and 112.5 to 113 (hands held at hip and table height). Heads: every head inside the frame; close-ups crop the top of the hair, the whole face is in (19.0 to 20.0, 29.0 to 30.5, 48.0 to 49.0, 59.5 to 61.5, 69.0 to 69.5, 74.5 to 75.3). Open eyes on the twist faces: 85.0 to 88.0, 92.5 to 93.5, 95.5 to 96.0, 97.5 to 99.5 (Mom), 102.5 to 104.0 (the narrator). Backs: no story beat seen only from behind; the sister passes her back mid-twirl (24.5 to 25.5 starts and ends on her face); Mabel's howl close-up (26.3 to 27.0) is a profile with the muzzle up, pass |
| (e) MELODY | every midnight phrase plays notes 1 to 5 and stops (11 phrases, list above); the box never plays notes 6 to 8; the ending first sounds at 74.50 s (line 18) as her hummed tone, pass. After the twist the ending is sung in the memory (22, 24), at one minute to midnight (27, before midnight) and woven into the warm theme |

Repairs made before hosting: a 0.45 s silence before line 28 (gap after line 27 cut from 0.15 to 0.06 s; lines 1 to 27 kept the first alignment, so only the last three shots moved by 0.09 s); frozen-frame detections at -60 dB/0.5 s and -50 dB/0.4 s on nine still close-ups (a slow camera drift added to L14a, L14b, L16b, L16d, L18d, L20d, L22c, L24a, L24d); five shots reframed after the contact sheet (L18b her face at the lid, L23e the box away from Mom's face, L25a and L25b Dad's arm, L27a and L27c both faces in). The changed frame ranges were rendered again and spliced frame-exactly into the film (3,546 frames before and after); the final file was then muxed and checked again in full.

## Cold-viewer test (LEAD PLAN point 7)
- (a) Frame 0, sound off: a music box opening by itself on a table at night, a man outside the window with a horn pressed to the glass, EVERY NOTE COSTS A DOLLAR. The danger (the listener) and the object are in the frame and in motion.
- (b) First 10 s: cuts at 1.74, 2.68, 3.66, 4.70, 5.70, 6.64, 7.58, 8.47 and 9.82 s; no picture longer than 1.74 s.
- (c) Number words in the final captions: "one" four times ("one thing", "the last one", "one finished song", "one minute"), of which two are figures; "a dollar" is the third spoken figure; "an A" is a grade. $1 appears on the sign and the list, not spoken.
- (d) The lower third promises THE LETTER WITH NO STAMP (story 5, 2026-12-09 03:30, built by the recurring task "Talewend: house story daily" two days ahead, LEAD PLAN 12 d). No script for it exists in this folder.
- Viewer signal (point 8): no house story has a 48-hour read yet (The Dog's Collar reads 2026-12-07 08:30). The newest lesson in the project (the first cut loses viewers; keep the frame-0 subject in the second shot, closer) was not applied: the work order sets line 1's second picture on the town sign. Named here as a risk at 1.74 s.

## Safety and originality
Campfire level. No child harmed or in danger on screen. Mr. Hush never touches anyone and carries no weapon (a horn, a notebook, a pencil, a tin, a stamp). Mabel is never held: Dad offers a biscuit. No gore, no growl, no scream. No identifiable real people, no logos, no known character, no known tune (the melody was written for this film; worldwide originality not verified), no clock imagery (the street lamp marks one minute to midnight), no moving walls, nothing from another channel. No real name, phone number, year or address on any prop; the only figure is the story's rule, $1. The plaques say HUSH, the paper says FINE, the list says NOTE, $1 and HOUSE.

## What changed against the work order, and why
1. Script: gate 2 changes (lines 7, 11, 12, 16, 20, 23), see script_final.md.
2. Line 4: Mom puts the box into the open freezer and it plays there (frost on its lid); the freezer is not shut on screen, so the "colder" picture stays readable.
3. Line 6: Mr. Hush writes his second line under our window outside (not at the kitchen window).
4. Line 10: he stamps FINE on a page at our gate (an earlier version on our front door hid his face behind his arm).
5. Line 11: the list hangs over the table's far edge and is seen from under the table; the HOUSE line is a close-up of its end on the floor.
6. Line 12: the teacher's A is written on the paper on her desk; at phone size the letter itself is too small to read.
7. Line 13: she is propped up on her pillow, so her open eyes face the camera.
8. Line 15: the pencil is licked with the pencil held below his mouth, seen through the glass from the room.
9. Line 16: the Friday phrase plays slowly (one note every 0.85 s) so the stop falls on line 17.
10. Lines 17 and 20: the tally page is a close-up of the notebook and pencil without his hands (his round hands hid the page in every framing).
11. Line 18: the singing close-up is from the front with her lips hidden behind the lid's edge, not in profile (her bob covers the side of her face).
12. Line 23: the window then and now are two matched shots of the bedroom window; "It hurt to hear" shows the first night (Mom hearing the box downstairs, a hand on her chest).
13. Line 24: the third picture is young Mom's humming face over the crib (the baby's hand on her finger read as a white blur at phone size).
14. Line 25: Dad's arm is raised toward the house; it reads closer to a wave than a point.
15. Pipeline: cuts.py carries the melody phrases; audio.py's helpers are story 3's, its music and effects are new; render.py, caps.py, align.py, whisper_check.py, sheets.py unchanged apart from comments; checks.py names this film's hold and last shot; mux.sh `-t 118.2`.

## What this run could not judge
- Whether the film is fun, scary, moving or worth sending to a mother. No check here measures that.
- The sound by ear. Nobody listened: the voice's acting, the melody, the hum, Mabel's howl, the music and every effect are known only by measurement. Whether the melody resembles an existing tune was not checked against any catalogue.
- The look inside each platform's player.
- Weaker pictures, named plainly: Dad's head partly under the pendant lamp's shade (18.0 to 18.8 s); the frosted box in the freezer reads pale (15.9 to 17.9); the brother's headphones barely read under the helmet (21.6 to 24.2); Mabel's howl close-up reads as the top of her head with the muzzle up (26.3 to 27.0); round hands read as balls next to Mr. Hush's notebook (27.0 to 28.0, 41.0 to 42.0), Dad's socks (20.1 to 21.6) and the held hands (107.8 to 109.7, 112.3 to 113.3); the town sign is half hidden behind Mr. Hush (43.3 to 45.0); the grandmother's close-up is partly covered by a dark shape (89.6 to 90.6); young Mom's close-up is washed out (100.9 to 102.5); the notebook insert floats without hands (72.2 to 73.5, 81.6 to 83.4); the second shot leaves frame 0's subject (1.74 s).

## Steps to rebuild
1. Repo root: `sh engine/setup3d.sh`. Here: `npm i three@0.170.0`. ElevenLabs key as the standing rule says. Use `PYTHONDONTWRITEBYTECODE=1` so engine/__pycache__ stays untouched.
2. `python3 voice_run.py` (raw takes cached in .ttscache, not committed), `python3 whisper_check.py`, `python3 align.py`, `python3 caps.py 118.2`, `python3 cuts.py`. (This build kept the first alignment for lines 1 to 27 after the gap change; a fresh align may move a few words by 0.02 s.)
3. Stills: `python3 render.py sheet <name> t1 t2 ...`; positions: `python3 render.py probe t1 ...`; box share: `python3 render.py span 0`.
4. Full render in ten foreground parts of 12 s, two at a time (about 4 to 6 minutes a pair): `python3 render.py full 0 12 part01.mp4` ... `108 118.2 part10.mp4`, then `ffmpeg -f concat -safe 0 -i parts.txt -c copy video.mp4` (3,546 frames).
5. `python3 audio.py`, `TRIM=0.2 sh mux.sh 26`, `python3 checks.py final.mp4`, `python3 sheets.py final.mp4 cs 2`.

Update 2026-12-07 02:25 (chat session, root STATE.md LEAD PLAN 16 and 17i, CONCEPT.md F15): v2 opening without the headline EVERY NOTE / COSTS A DOLLAR. film.js line 30 keeps the FICTION chip with its fade. Only 0 to 1.77 s (frames 0 to 52, shot L01a) were re-rendered, then spliced onto the hosted film from frame 53 (the cut to L01b), hqdn3d and crf 25, the original audio copied (-14.9 LUFS, 118.2 s, 3546 frames, 46.5 MB). Hosted as media/talewend_house_ep04_music_box_v2.mp4 and swapped into the same Metricool post (2026-12-08 03:30).
