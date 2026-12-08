# The House That Keeps Things, story 6: The Umbrella That Rains Inside (Talewend, fiction)

Built, hosted and scheduled on 2026-12-08 by the recurring task "Talewend: house story daily" (the TODAY line of 2026-12-08 ordered story 6 for this run). Scheduled in Metricool for 2026-12-10 03:30 Europe/Budapest on Talewend (Instagram Reel, TikTok, YouTube Short), no review step (owner order of 2026-12-05, CONCEPT.md F7). The post identifier sits in the private project doc, not here.

Hosted file: `media/talewend_house_ep06_umbrella_rains_inside.mp4` on the media branch (commit c2d6d93). 116.30 s, 1080x1920, 30 fps, 3,489 frames, H.264 + AAC stereo 44.1 kHz, 53,894,313 bytes.
sha256 `2f1dda63de5fef94432b40ac75f33070f12fa8a0ebeca13c86e0d855b9b4d8cf`. The raw link returned 200 with the same byte count and sha256 after the push; Metricool's own copy of the media downloaded with the same sha256.

A pass on the file checks below is not a claim that the film is good. Story 1 passed every file check and bored the owner. What this run could not judge is listed at the end.

## The story in three lines
A town forbids crying in public: one tear puts your name on Mr. Gleam's Frown Board, three and your family leaves town. The house gives back an umbrella that rains on the inside, and the brother they call Drip, two marks already, cries at everything. On Smile Day the narrator opens it over him; Mr. Gleam hears a sniff, and it is Dad's: the umbrella was his, he was the first Drip, every "allergy" was a tear, and his mark empties the rule.

## TODAY line of 2026-12-08, as built
- The opening of story 4: sentence one "In our town, nobody was allowed to cry in public." (10 words, flat) from 0.00 s; sentence two the catch (an umbrella that rains on the inside); the framed card NO CRYING / IN PUBLIC. (4 words) with the FICTION chip until line 2.
- ONE change: frame 0 is the narrator's face and hands, close and lit, under the open umbrella with the rain falling inside it onto her face in the sunny kitchen, in motion at 0.0 s. Her figure spans 0.695 of the frame height at 0.0 s (0.72 at 1 s, 0.90 at 2 s). The second picture is the same face, closer. The wide kitchen comes at 2.83 s.
- Title, micro-story with the concrete noun first: "Tears Were Banned in Our Town. Our Umbrella Rained Inside".
- Lower third and caption: "Next: a new tale", no title.

## Copy check and gate 2
Copy check: `copycheck.txt` (no film with this premise in the top 20 of four searches). Gate 2: ChatGPT 9.0 fix first, Grok 7 fix first; one revision round; both replied Agreed to the merge. Full record, adopted and rejected with reasons: `script_final.md`. Final script 412 words (gate draft 377).

## Voice
- ElevenLabs eleven_v4, series key `house` (Emily). No TTS fallback. `engine/voices.json` unchanged. (Emily is a Default voice that ends on 2026-12-31; the fables start on a permanent voice, CONCEPT.md FB8.)
- Settings: stability 0.30, style 0.55, similarity 0.80, bracket directions per line (`voice.json`). Nine fear lines at gain 0.92.
- Pace: tempo 1.22, silences inside a line capped at 0.085 s, gaps 0.08 s, lead 0.03 s, ONE hold after line 27: 1.20 s measured. Voice ends at 115.30 s.
- Whisper: line 10 heard "hearing midnight" on the first take; spoken once more with a "clearly" direction (`try.json`), then all 35 lines heard right. On the final file Whisper writes "Gleem" for the invented name Gleam (the same sound).
- Credits: about 1,716 used by this story (36,372 before, 38,088 after), including two alternative takes of lines 5 and 14 that were not used. Nothing bought, no plan change.

## Picture
- Block cast from `../kit_block/cast.js` (F14), kit and kit_block untouched. New in this folder (`stage.js`): the umbrella (opening canopy, rain and snow inside it, the carved D, the gold rim), water on faces, Mr. Gleam with his boater and smile ruler, the baker, the mayor, the town, three puppies, the square on Smile Day with the Frown Board and a GOODBYE road, Dad's armchairs, the tablet, the backpack, soup, tissues, suitcases, the swimming cap and goggles, a sunset kitchen window.
- 91 pictures, mean 1.28 s, longest 1.88 s (L10a), none over 1.9 s; hold picture 1.21 s; last picture 1.74 s. Every picture: `beats.txt`.
- Captions: every word, 412 of 412.

## Sound
All synthesized in `audio.py`, no sample, no known tune. The series phrase (notes 1 to 5) at 0.0 s and at the loop; pizzicato under the funny lines; a hushed pad for the house's rule and midnight; a low pulse from the knock (48.5 s) to "No. I'm crying." (86.1 s); the warm theme (14 bars) from the hold; rain inside the umbrella wherever it rains on screen, hops, the umbrella opening, the freezer, snow bells, knocks, drips, the ruler, chalk, a zip, paws, a lick, the sniff as noise, the slide, the sponge, suitcases, applause. Voice above the bed: 16.7 dB overall, worst 2 s window 12.7 dB. Mux: one linear gain to -15 LUFS, then a peak limiter at 0.62.

## Checks on the final file (`checks.txt`)
| Check | Result |
|---|---|
| Length (95 to 125 s), frame, rate | 116.30 s, 1080x1920, 30 fps, 3,489 frames, pass |
| Audio | present, -15.12 LUFS, true peak -3.33 dBTP, pass |
| Size (under 60 MB) | 53.9 MB, pass |
| Density (3.5 to 3.8) | 412 words / 116.3 s = 3.54 words a second, pass |
| Silences over 0.4 s in the voice | one: 1.20 s at 87.37 s, the hold, pass |
| Cut list | 91 pictures, none over 1.9 s, hold picture 1.21 s, pass |
| Cuts seen by ffmpeg scene detection | 91; every list cut seen; longest stretch without a detected cut 1.87 s |
| Black frames (d=0.1, pix_th 0.06 and 0.10) | 0, pass |
| Frozen frames | 0 at default, -60 dB/0.5 s and -50 dB/0.4 s, pass (after the repair below) |
| Frames at 0, 0.5, 1, 2 s | read with the script closed: a girl stares wide-eyed, mouth open, under a red-and-cream umbrella in a sunny kitchen while rain falls INSIDE it onto her face, the drops running like tears, under NO CRYING IN PUBLIC.; the same, the rain moving; at 2 s her face closer, water down both cheeks, pass |
| 2 fps contact sheet | 233 pictures read in full on the first cut (cs_01 to cs_08, not committed); the repaired shots read again from their new renders, pass with the weaker pictures named below |
| Caption words | 412 of 412 equal script_final.md, pass |
| Whisper small.en on the final file | 412 heard; "Gleam" written "Gleem" six times (same sound); Mabel 3 of 3, pass |
| Mute test | the card names the rule at 0 s; the rain inside the umbrella, the Frown Board with names and marks, the smile ruler, GOODBYE and the suitcases, the D on the handle, the tears and the sepia boy under the same umbrella, DAD on the board, the full board and the wiped rule carry the story without sound; the lower third reads, pass by reading the sheets |
| First 3 s bright | mean luma at 0, 1, 2 and 2.9 s: 147.6, 146.4, 175.7, 144.8 of 255, pass |
| Family face at least half the frame height | the narrator's figure spans 0.695 of the frame height at 0.0 s, face to the camera, pass |
| First word inside 0.15 s | "In" starts at 0.00 s; first sound in the file at 0.009 s, pass |
| LOOP | the last frame against frame 0: the same camera, kitchen, pose and umbrella; mean difference 17.0 of 255 in the band from 500 to 1,380 px (16 % of its pixels differ by more than 40: the rain streaks and her small head sway differ), whole frame 38.9 (the card against the lower third), pass |
| HERO SIZE | the umbrella's canopy spans the full frame width in frame 0, pass |
| Number words in the captions | one (tear), three, twice: 3, pass (LEAD PLAN 7c) |
| HANDS, HEADS, EYES, BACKS | no hand or shaft in front of a face in the story beats (Mr. Gleam cups his ear beside his face, Dad's tissue beside his cheek); faces cropped at the top only in the planned close-ups; open eyes on the twist faces (Dad 82 to 87 s, the brother 80 to 82 s); the brother's back of the head is in the foreground of L21b (Mr. Gleam's face carries that beat), pass |

Repairs made before hosting, after reading the contact sheet: frozen-frame detections at -60 dB and -50 dB on five still pictures (slow pushes added to L07c, L15b, L16c, L26a), and framing on L07d (the brother half outside the frame at the sunset), L07e (his eyes at the top edge), L11b (the camera behind a wall: Dad's second armchair moved in front of the stairs, the shot restaged), L12b (now inside the freezer: the little open umbrella snowing on the cookie tin), L16b (the camera behind the open door), L17b (the pan starts past the board), L19b, L22a, L27d, L28b, L30c, L35b and L35c. The changed frame ranges (13 ranges, 549 frames) were rendered again from the same scene code and spliced frame-exactly (`splice.py`: unchanged frames differ by 0.2 to 0.4 of 255 from re-encoding, 3,489 frames before and after); the final file was then muxed and checked again in full.

## Cold-viewer test (LEAD PLAN point 7)
- (a) Frame 0, sound off: a girl with a wet, shocked face under an umbrella that is raining on her indoors, NO CRYING IN PUBLIC. The person, the odd object and the rule are in the frame and in motion.
- (b) First 10 s: cuts at 1.36, 2.83, 4.50, 5.66, 7.12, 8.62 and 9.56 s; no picture longer than 1.67 s. The cut at 1.36 s stays on frame 0's face, closer.
- (c) Number words in the captions: 3 (one tear, three, twice).
- (d) The lower third promises "a new tale" (fable 1 or house story 7, decided by the TODAY line of 2026-12-09; the 15:07 run of 2026-12-09 builds it for 2026-12-11).

## Safety and originality
Campfire level. No child harmed or in danger on screen: the threat is a mark on a board and a family's move; crying is shown as rain and tears, warm, never bait. Mr. Gleam never touches anyone. No gore, no scream, no voice in the effects. No identifiable real people, no logos, no known character, no known tune (the series phrase and the warm theme were written for this series; worldwide originality not verified), no clock imagery, no moving walls, nothing from another channel, nothing from You Run This Town. No real name, phone number, year or address on any prop: the board names trades and nicknames (GARDENER, TAILOR, DRIP, DAD, BAKER, MAYOR, ... MR. GLEAM), the signs say SMILE DAY, GOODBYE, TOWN RULE / NO CRYING IN PUBLIC, FROWN BOARD, and the ruler says SMILE. An adult narrator. Fiction label on the card, the lower third and the caption.

## What changed against the work order, and why
1. Script: gate 2 changes (lines 6, 9, 13, 14, 22, 23, 32, 33; 377 to 412 words), see script_final.md.
2. Line 11: Dad "sneezes" as a puff of noise in the sound, never a voice.
3. Line 12: the snow is shown inside the freezer (the open umbrella small over the cookie tin); Mom's face is in the picture before it.
4. Line 22: the sister pulls a silly face with her tongue; the block faces cannot cross their eyes.
5. Line 27 hold: the father and son together under the rain with Dad smiling through his tears; their hands meet below the frame.
6. Line 35: the last picture keeps Dad and the brother at the table's ends so frame 0's framing holds the narrator alone.
7. Pipeline: `voice_run.py`, `voice_try.py`, `align.py`, `whisper_check.py`, `render.py`, `sheets.py`, `mids.py` as story 5; `caps.py`, `cuts.py`, `audio.py`, `stage.js`, the three shot files, `film.js` are this story's; `checks.py` and `mux.sh` with this story's shot names and length; `splice.py` is new (frame-exact repair of re-rendered ranges).

## What this run could not judge
- Whether the film is funny, moving or worth sending to a father. No check here measures that.
- The sound by ear. Nobody listened: the voice's acting at tempo 1.22, the music and every effect are known only by measurement.
- The look inside each platform's player, and whether the card sits clear of each app's own interface.
- Weaker pictures, named plainly: the look up into the canopy shows her face upside down at the bottom (4.5 to 5.7 s); the umbrella is small as it hops down the stairs (31.5 to 33.4 s) and its canopy is above the frame when it opens over Dad (33.4 to 35.0 s); from inside the freezer the folded umbrella fills the lower left (38.4 to 40.3 s); Mabel's eyes are hard to see under the rain (42.7 to 43.9 s); the puddle reads as a grey disc (51.1 to 52.1 s); the brother's dark hair block fills the foreground behind Mr. Gleam's raised ruler (67.5 to 68.9 s); the sister's silly face reads as a cheeky grin (69.8 to 71.4 s); Mabel's lick is small (71.4 to 72.4 s); Dad's navy jumper reads light blue in the sunny hall on moving day and the sliding umbrella is small (89.8 to 91.2 s); the square at sunset under one umbrella is busy (109.3 to 111.0 s).
- The two reviewers judged the script, not the film.

## Steps to rebuild
1. Repo root: `sh engine/setup3d.sh`. Here: `npm i three@0.170.0`. ElevenLabs key as the standing rule says. Use `PYTHONDONTWRITEBYTECODE=1` so engine/__pycache__ stays untouched.
2. `python3 voice_run.py` (raw takes cached in .ttscache, not committed), `python3 whisper_check.py`, `python3 align.py`, `python3 caps.py 116.3`, `python3 cuts.py`.
3. Stills: `python3 render.py sheet <name> t1 t2 ...` (`Q='&draft'` for fast drafts); figure heights: `python3 render.py span 0`.
4. Full render in foreground parts, two at a time inside one command (each pair under 10 minutes: 12 s parts for the house, 6 s parts for the square): `python3 render.py full 0 12 part01.mp4` ..., then `ffmpeg -f concat -safe 0 -i parts.txt -c copy video.mp4` (3,489 frames). Repairs: render the changed frame ranges as `fix_NNNN.mp4` (NNNN the first frame) and run `python3 splice.py`.
5. `python3 audio.py`, `TRIM=0.2 sh mux.sh 26`, `python3 checks.py final.mp4`, `python3 sheets.py final.mp4 cs 2`.
