# The House That Keeps Things, story 5: The Letter With No Stamp (Talewend, fiction)

Built, hosted and scheduled on 2026-12-07 by the recurring task "Talewend: house story daily". Scheduled in Metricool for 2026-12-09 03:30 Europe/Budapest on Talewend (Instagram Reel, TikTok, YouTube Short), no review step (owner order of 2026-12-05, CONCEPT.md F7). The post identifier sits in the private project doc, not here.

Hosted file: `media/talewend_house_ep05_letter_no_stamp.mp4` on the media branch (commit bbe0ed6). 121.10 s, 1080x1920, 30 fps, 3,633 frames, H.264 + AAC stereo 44.1 kHz, 52,422,562 bytes.
sha256 `67cd0c2692765f953bca6886ca77772a42a936ae100a92b7f8448c89d0f3e839`. The raw link returned 200 with the same byte count and sha256 after the push; Metricool's own copy of the media downloaded with the same sha256.

A pass on the file checks below is not a claim that the film is good. Story 1 passed every file check and bored the owner. What this run could not judge is listed at the end.

## The story in three lines
A town reads every unstamped letter aloud from the post office steps. The house gives back a letter addressed to "the girl in the upstairs window", and the postmistress, Mrs. Pry, smells it. The little sister (they call her Crayon) draws a stamp on it in the night, the town's own written rule cannot refuse it, and the letter delivers itself to Mom: Dad wrote it at ten and never had money for a stamp.

## Gate 2
Both reviewers answered (ChatGPT 9.1, fix first; Grok 7, fix first). One revision round; both replied Agreed to the merge. Full record, adopted and rejected with reasons: `script_final.md`. Final script 428 words (gate draft 443).

## Voice
- ElevenLabs eleven_v4, series key `house` (Emily). No TTS fallback. `engine/voices.json` unchanged.
- Settings: stability 0.30, style 0.55, similarity 0.80, bracket directions per line (`voice.json`). Lines 2 and 12 to 17 at gain 0.92.
- Pace: tempo 1.22, silences inside a line capped at 0.10 s, gaps between lines 0.10 s (0.02 s after line 13, 0.18 s after line 14), lead 0.03 s, ONE hold after line 25: 1.20 s measured. Tempo 1.18 gave 3.37 words a second, under the rule; 1.22 is the work order's cap. Nobody listened for a rushed voice.
- Whisper: lines 2, 20 and 24 were misheard on the first take ("a dress", "set", "take") and spoken once more with a "clearly" direction; all 32 lines then heard right. On the final file Whisper writes "passed" for "past" (homophone) and digits for ten and thirty.
- Credits: about 1,775 used by this story (32,698 before, 34,473 after). Nothing bought, no plan change.

## Picture
- Block cast from `../kit_block/cast.js` (F14), kit and kit_block untouched. New in this folder (`stage.js`): Mrs. Pry with her cap and tongs, the mayor with his chain, nine townspeople, the boy and the small girl of the memory, the letter with its flap, seal, address and crayon stamp, the note with its YES and NO boxes, the front door with a mail slot, the upstairs window seen from outside, the post office steps with the TOWN RULE sign, the STAMPS counter and the SOLD OUT sign.
- 107 pictures, mean 1.13 s, longest 1.86 s (L29a), none over 1.9 s; hold picture 1.07 s; last picture 1.76 s. Every picture: `beats.txt`.
- First 3 s (TODAY line of 2026-12-07): the bright kitchen by day, the narrator and her sister behind the table with their faces to the camera, the letter sliding toward them, then lifted between their faces. Framed headline NO STAMP? / READ OUT LOUD. (5 words) with the FICTION chip until line 2. The first word starts at 0.00 s.
- Captions: every word, 428 of 428.

## Sound
All synthesized in `audio.py`, no sample, no known tune. The series phrase (notes 1 to 5) at 0.0 s and at the loop; light pizzicato under the town and the family jokes; a D minor pad and a low pulse from the mail slot (line 12) to the moment Mrs. Pry stops (line 16); comic plucks; the warm theme (11 bars) from the hold; applause, chairs, paper, crayon, the mail slot, the freezer, tongs. Voice above the bed: 17.9 dB overall, worst 2 s window 12.7 dB (measured on the first mix; the repair moved one effect by 0.08 s). Mux: one linear gain to -15 LUFS, then a peak limiter at 0.62.

## Checks on the final file (`checks.txt`)
| Check | Result |
|---|---|
| Length (95 to 125 s), frame, rate | 121.10 s, 1080x1920, 30 fps, 3,633 frames, pass |
| Audio | present, -15.11 LUFS, true peak -3.15 dBTP, pass (after the repair below) |
| Size (under 60 MB) | 52.4 MB, pass |
| Density (3.5 to 3.8) | 428 words / 121.1 s = 3.53 words a second, pass |
| Silences over 0.4 s in the voice | one: 1.20 s at 93.58 s, the hold, pass (after the repair below) |
| Cut list | 107 pictures, none over 1.9 s (longest 1.86), hold picture 1.07 s, pass |
| Cuts seen by ffmpeg scene detection | 104; 3 list cuts not seen (L01b the same two faces closer at 1.30 s, L06d the wall after the wall, L16d Mrs. Pry's face after her face). Longest stretch without a detected cut 2.93 s: the opening, where the letter moves through the whole stretch |
| Black frames (d=0.1, pix_th 0.06 and 0.10) | 0, pass |
| Frozen frames | 0 at default, -60 dB/0.5 s and -50 dB/0.4 s, pass (after the repair below) |
| Beat sheet | beats.txt; 33 marked fear or laugh beats up to the twist; longest stretches without one: 64.80 to 71.84 s (the sister drew it, Mrs. Pry's "not a stamp") and 75.72 to 82.35 s (the letter delivers itself) |
| Frames at 0, 1, 2, 3.5 s | read with the script closed: two girls behind a kitchen table stare at a glowing letter sliding toward them under NO STAMP? READ OUT LOUD.; the same, the letter closer; the older girl lifts it between their faces; she holds it up, flap side to us, pass |
| 2 fps contact sheet | 243 pictures read in full on the first cut (cs_01 to cs_09, not committed); the ten repaired ranges read again on the final file, pass with the weaker pictures named below |
| Caption words | 428 of 428 equal script_final.md, pass |
| Whisper small.en on the final file | 428 heard; "past" as "passed", ten and thirty as digits; Mabel 3 of 3, pass |
| Mute test | the headline names the rule at 0 s; the TOWN RULE sign, the address on the letter, the eyes in the mail slot, SOLD OUT, the crayon stamp, the note with YES and NO, Dad's red face, the purple tick and the sepia memory carry the story without sound; the lower third reads; pass by reading the sheets |
| First 3 s bright | mean luma at 0, 1, 2 and 2.9 s: 157.9, 160.7, 169.8, 177.0 of 255, pass |
| A family face at least a third of the frame height | frame 0: the narrator's figure spans 0.855 of the frame height, her sister's 0.784 (the table hides them below the chest; head and chest visible over about 0.41), both faces to the camera, pass |
| First word inside 0.15 s | "In" starts at 0.00 s; first sound in the file at 0.009 s, pass |
| First 2 seconds move | lower half of the frame differs by 18.4, 11.3 and 21.1 of 255 between 0.0, 0.5, 1.0 and 1.5 s (the letter slides, then rises); the headline reads in all four, pass |
| LOOP | the last frame against frame 0: same camera, table, window and both faces; mean difference 2.5 of 255 in the band between the headline and the lower third (0.8 % of its pixels differ by more than 40); whole frame 52.9, which is the headline against the lower third and its dark gradient over the letter, pass |
| HERO SIZE | the letter spans x 241 to 908 of 1080 in frame 0: 0.62 of the width (rule 0.20), pass |
| HANDS, HEADS, EYES, BACKS | no hand in front of a face except where the line asks for it (Dad biting the letter, 34.0 to 34.5 and 99.5 to 102.0: his eyes stay visible above it). Heads: whole faces in every close-up; cropped hair or a cropped side on Mrs. Pry laughing (60.0 to 61.0), Dad behind Mom (81.5 to 82.0) and Dad over the sister's crayon (117.0 to 117.5). Open eyes on the twist faces: Mom 81.5 to 85.0, Dad 92.0 to 94.5, the boy 95.0 to 96.5. Backs: the town is seen from behind in the two wide shots of the steps (7.0 to 7.5 and 54.5 to 55.0) with Mrs. Pry facing us; no story beat is seen only from behind, pass |

Repairs made before hosting: the true peak (-1.30 dBTP on the first encode; limiter lowered from 0.68 to 0.62); a 0.40 s silence before line 14 (gap after line 13 cut to 0.02 s, gap after line 14 raised to 0.18 s, so only line 14 moved, by 0.08 s; lines 1 to 13 and 15 to 32 kept the first alignment); frozen-frame detections on seven still pictures (a slow push added to L06b, L16d, L21e, L25c and L26b, the last picture's camera now settles into frame 0's place until the last frame); four pictures restaged after the contact sheet (L10b the letter droops toward us as it slides out of the freezer and the camera follows it to the floor; L14b Dad and the narrator both inside the frame; L15c a shorter climb with the camera following her face; L30a closer on the two hands). The changed frame ranges were rendered again and spliced frame-exactly into the film (3,633 frames before and after; a frame-by-frame comparison shows changes only inside those ranges); the final file was then muxed and checked again in full.

## Cold-viewer test (LEAD PLAN point 7)
- (a) Frame 0, sound off: two girls stare at a glowing letter that slides by itself across a sunny kitchen table toward them, NO STAMP? READ OUT LOUD. The object, the family and the rule are in the frame and in motion.
- (b) First 10 s: cuts at 1.30, 2.91, 4.46, 6.10, 6.86, 7.90 and 8.84 s; no picture longer than 1.64 s. The cut at 1.30 s stays on frame 0's subject, closer (the project lesson that the first cut loses viewers).
- (c) Number words in the captions: three (stamps, twice), ten (twice), thirty, two (eyes); "one" five times, none of them a figure.
- (d) The lower third promises THE UMBRELLA THAT RAINS INSIDE (story 6, 2026-12-10 03:30, built by the next run of this task). No script for it exists in this folder.
- Viewer signal: this run read no analytics. The TODAY line of 2026-12-07 set the changes (bright first 3 s with a family face, the framed headline back, a flat first sentence from 0.0 s).

## Safety and originality
Campfire level. No child harmed or in danger on screen: the threat is embarrassment (a letter read aloud). Mrs. Pry never touches anyone; she holds tongs and a sheet of stamps. No gore, no scream. No identifiable real people, no logos, no known character, no known tune (the series phrase and the warm theme were written for this series; worldwide originality not verified), no clock imagery, no moving walls, nothing from another channel, nothing from You Run This Town. No real name, phone number, year or address on any prop: the letter says "To the girl in the upstairs window", the signs say POST OFFICE, STAMPS, SOLD OUT and TOWN RULE / LETTERS WITH NO STAMP WILL BE READ ALOUD, the note says "Will you sit with me at lunch? YES NO", the report card shows a D. An adult narrator. Fiction label on the headline card, the lower third and the caption.

## What changed against the work order, and why
1. Script: gate 2 changes (lines 8, 13, 14, 20, 27; 443 to 428 words), see script_final.md.
2. Line 6: the sister walks along the wall with her face turned to us and the crayon line trailing behind her (a first version showed her back).
3. Line 8: the narrator sits up in bed and the letter is seen from the foot of the bed (a top-down view of the pillow did not read).
4. Line 10: Mom puts the letter in as seen from inside the freezer; the slide back out is its own picture.
5. Line 13: the hall pictures play inside the hall with the door closed and the brother on the stairs (the open door leaf and the coat rack hid the faces).
6. Line 19: one picture less (L19e merged into L19d) so "I licked it" stays on her face.
7. Line 30: the family picture hides the folding chairs, which stood in front of the faces.
8. Pipeline: `voice_run.py` reads a `lead` value (0.03 s) so the first word starts at 0.00 s; `checks.py` adds the first-word and first-3-s brightness checks; `caps.py`, `cuts.py`, `audio.py`, `stage.js`, the three shot files and `film.js` are this story's; `render.py`, `sheets.py`, `align.py`, `whisper_check.py`, `voice_try.py` unchanged; `mids.py` is a small helper (mid times of shots); `mux.sh` `-t 121.1` and the lower limiter.

## What this run could not judge
- Whether the film is funny, moving or worth sending to a parent. No check here measures that.
- The sound by ear. Nobody listened: the voice's acting at tempo 1.22, the music and every effect are known only by measurement.
- The look inside each platform's player, and whether the headline card sits clear of each app's own interface.
- Weaker pictures, named plainly: the stamp close-up has Dad's hands as blurred shapes in front (15.2 to 16.2 s); the sister's night drawing shows her face small under her hair (65.8 to 67.3); Mrs. Pry reads her rule from the lower left corner with part of her head outside the frame (73.1 to 74.7); Dad is half hidden behind the family when he first goes red (90.3 to 91.5); the kept letter on the hall floor is small and pale in the sepia picture (98.1 to 99.1); the held hands read as two round fists (108.7 to 109.5); the counter picture leaves the lower third of the frame empty (52.8 to 53.5); the sister behind the stamp desk is small (111.4 to 112.8); round hands hide part of the letter whenever it is held.
- The two reviewers judged the script, not the film.

## Steps to rebuild
1. Repo root: `sh engine/setup3d.sh`. Here: `npm i three@0.170.0`. ElevenLabs key as the standing rule says. Use `PYTHONDONTWRITEBYTECODE=1` so engine/__pycache__ stays untouched.
2. `python3 voice_run.py` (raw takes cached in .ttscache, not committed), `python3 whisper_check.py`, `python3 align.py`, `python3 caps.py 121.1`, `python3 cuts.py`. (This build kept the first alignment and moved only line 14's words by -0.08 s after the gap change; a fresh align may move a few words by 0.02 s.)
3. Stills: `python3 render.py sheet <name> t1 t2 ...` (`Q='&draft'` for fast drafts); letter share and figure heights: `python3 render.py span 0`.
4. Full render in ten foreground parts of 12 s, two at a time (about 4 minutes a pair): `python3 render.py full 0 12 part01.mp4` ... `108 121.1 part10.mp4`, then `ffmpeg -f concat -safe 0 -i parts.txt -c copy video.mp4` (3,633 frames).
5. `python3 audio.py`, `TRIM=0.2 sh mux.sh 26`, `python3 checks.py final.mp4`, `python3 sheets.py final.mp4 cs 2`.
