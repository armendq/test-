# 3D build: Where It Goes 22, why highways have grooves that make your car roar (scenario WIG-C5, shoulder rumble strips), the first film under LEAD PLAN 26d

Story Short told through ONE invented adult driver (no test crew, no contest, no counter board: TODAY line of 2026-12-08 and LEAD PLAN 26d). A woman in a denim jacket, drawn in ink, seen from the hood through the windshield of her white car on a new divided highway in daylight. She drifts, her left tires hit the shoulder rumble strips, the car roars and the wheel shakes, she wakes and eases back. Then the time jump (a plain milling machine cutting the grooves into fresh pavement), the question, the tire cutaway, the see-through car, the drift as the red route line, the one figure with its road type and source, and the loop back to the frame-0 view. Where It Goes look: white and grey daylight, black words on yellow tape captions at 0.66 of the height with red key words, the dotted red route line (s04b, s10, the end circle), the stamp WHERE IT GOES, then A NEW ONE TOMORROW and the red SUBSCRIBE pill (no case named: the TODAY line lets the NEXT card stay off, and the next 26d card comes from the refill of the 16:38 run).

Status (2026-12-08, 12:38 run): built, checked, hosted as media/where_it_goes_ep22_rumble_strips_3d.mp4 on the media branch (raw link 200, checksum matches, Metricool copy matches) and scheduled for 2026-12-09 01:30 Europe/Budapest on Instagram and YouTube (LEAD PLAN 15; no Threads post, TODAY line). Title "Why Highways Have Grooves That Make Your Car Roar".
- Gate 2: both reviewers, one round (gate2_answers.md). ChatGPT fix first, Grok build. Never-seen shot: ChatGPT's (the see-through car, s09), with Grok's cabin rings.
- Copy check: sources.md. 0 of the top 12 tell it through one animated driver, a tire cutaway or a loop; demand is low (best 67K, an FHWA clip).
- Last lesson (LEAD PLAN 8, from the read of Where It Goes 18 in the run of 2026-12-07: drop at about 4 to 7 s at the first cut away from the hero): the first cut (2.42 s) stays on the driver, closer; the second (3.64 s) goes to her own tire on the grooves, the cause of what we just saw.
- Loop (11b): line 11 plays over the frame-0 composition (the same hood view, the same zoom); the replay opens on the roar. Share moment (11c): anyone who drives long stretches and once got startled by the roar.
- Voice: ElevenLabs, Matilda narrator, tempo 1.15, one take, no retake, no dialogue line. Line 1 time-compressed 1.08 in post so it runs 0.005 to 2.255 s. 106 words, 11 lines, last word ends 39.255 s, 2.70 words a second. No TTS fallback.
- Film: 42.13 s, 1264 frames, 1080x1920, 30 fps, H.264 (crf 19, yuv420p), AAC 192k 48 kHz stereo (42.15 s), 15,705,791 bytes. -15.0 LUFS integrated (two-pass loudnorm, linear), LRA 3.4 LU, peak -1.9 dBFS. blackdetect 0, freezedetect (-60 dB, 1.0 s) 0. Whisper base.en on the final mix hears every word (it writes "Their" for "They're" and "17%" for "seventeen percent").
- End: the scene fades to white from 39.32 s, the stamp lands at about 39.75 s and stands alone until the card starts at 41.06 s; the film ends 2.9 s after the last word.
- Real media: none. Everything is drawn (three.js and canvas); the sound is synthesized in audio.py (the roar is a buzz at the groove rate, 12-inch spacing at 60 mph, with a rough low body).

Cold-viewer test on final.mp4 (check_0, check_0.5, check_1, check_2, check_3.5.jpg and the 2 fps sheets sheet2fps_1/2.jpg, read in full):
(a) Frame 0, sound off: the driver behind the windshield, face and both hands on the wheel, heavy-lidded, mouth open, shake marks at both sides of the wheel, bright daylight; behind her through the rear window the road with the yellow edge line and the groove band. She spans about 56% of the frame height (hair top about 215 px to the dash about 1320 px). DRAMATIZED chip. No headline card. Pass.
(b) First 10 s: cuts at 2.42, 3.64, 5.61, 7.31 and 9.33 s. Inside the shots: the lids jolt (0.12 to 0.42), the wheel, hands, head and hair shake every frame, the camera shakes; 2.42 closer, eyes wander; 3.64 the tire on the grooves, grit hopping; 6.02 eyes snap wide; 7.31 the chase view, the red route line grows back to the lane; 9.33 the shake dies, 9.9 she breathes out. Longest hold without a new element: about 1.9 s (5.61 to 7.31 holds on her face with the shake running; the snap lands at 6.02). Pass.
(c) Number words in the captions: SEVENTEEN, PERCENT (one figure). On screen: RUMBLE STRIPS, BRAND NEW, GROOVE, SEAT, WHEEL, YOU HEAR IT, YOU FEEL IT, RURAL FREEWAYS, RUN-OFF-ROAD CRASHES / FATAL AND INJURY, ONE VEHICLE / ABOUT 17% FEWER / SHOULDER STRIPS · NCHRP REPORT 641 (2009), FHWA, SCHEMATIC, DRAMATIZED, WHERE IT GOES, A NEW ONE TOMORROW, SUBSCRIBE.
(d) The end card promises only the next night's film, which the daily 01:30 cadence delivers.
Mute test: the yellow tape captions, the white and grey daylight world, the red route dots and the WHERE IT GOES stamp carry the series look.

Steps to rebuild:
1. `npm i three@0.170.0`.
2. The voice is final (voice.wav from voice_take.wav: line 1 cut at 0.118 to 2.66 s and sped 1.08 with atempo, the rest shifted; never re-record). Timing: `python3 align.py`, `python3 fixwords.py`, `python3 caps.py 42.15`.
3. film.js keyed to word times with T(line, word). `python3 render.py sheet <name> t1 t2 ...` to check.
4. `python3 render.py full 0 14 part1.mp4`, `14 28 part2.mp4`, `28 42.15 part3.mp4` (134, 61 and 122 s, foreground), concat to video.mp4 (1264 frames).
5. `python3 audio.py`, then `sh mux.sh 42.15`.

Engine notes:
- The driver, the cabin and the windshield frame are drawn on the 2D canvas (driver(), cabin(), frameCar()); the 3D world shows only through the rear window hole (an evenodd fill). hoodShot() zooms the 2D layer about a focus point and narrows the 3D fov to match.
- The world scrolls toward +z by (v t) mod each group's period (dashes 12 m, grooves 0.3 m, posts and trees 24 m); the car stays at z = 0. The top-down shot runs the scroll at 6 m/s so the trail fits the frame.
- Grooves are one InstancedMesh (4 bands, 1,000 each); the milling machine's cut band is a second InstancedMesh filled behind the machine.
- A camera low beside a box car sees the underside of the body: the tire shot looks along the groove band from in front of the wheel.

Open issues:
- The car is a plain box car (no wheel arches); the tire shot reads by the band leading to the tire, not by a wheel arch.
- The milling machine is a simple block with a red drum housing; the chips are small at phone size.
- In the top-down shot the car yaws while drifting; the tags sit right of the car, over the lanes.
- The see-through car and the cutaway are 2D schematics on the white page (labelled SCHEMATIC).
- The driver faces the camera in every hood shot (she looks at the road ahead, which is where the camera is).

Media and build outputs are not committed (final.mp4, video.mp4, part1 to part3.mp4, parts.txt, bed.wav, mix.wav, voice_take.wav, check frames, sheets, node_modules, package files).
