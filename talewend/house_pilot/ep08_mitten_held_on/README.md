# The House That Keeps Things, story 8: The Mitten That Held On (Talewend, fiction)

Built and hosted on 2026-12-10 by the recurring task "Talewend: house story daily" (15:07 Prague run) for 2026-12-12 03:30 Europe/Budapest on Talewend (Instagram Reel, TikTok, YouTube Short), no review step (owner order of 2026-12-05, CONCEPT.md F7). Written on story 5's package (root STATE.md read-first line TALEWEND: STORY 5 IS A WINNER) with ONE named change: the length test of the TODAY line of 2026-12-10 and LEAD PLAN 30j a (30 to 45 s, 105 to 170 words). The post identifier sits in the private project doc, not here.

Hosted file: `media/talewend_house_ep08_mitten_held_on.mp4` on the media branch (commit e2131bc). 42.00 s, 1080x1920, 30 fps, 1,260 frames, H.264 + AAC stereo 44.1 kHz, 25,003,045 bytes.
sha256 `682df8dbf55cb2a1ae8237235d8562705a4f9e327d5bc966a44ac70cbd454706`. The raw link returned 200 with the same byte count and sha256 after the push.

A pass on the file checks below is not a claim that the film is good. What this run could not judge is listed at the end.

## The story in three lines
In a town where eleven-year-olds walk to school alone and Miss Snip at the crossing sends anyone holding hands back to the baby rope, the house gives back a red mitten that holds the narrator's hand every morning and tugs her toward the hedge, where something sniffles. On Monday Miss Snip raises her whistle; the mitten lets go, dives into the hedge and comes out holding Mom, who has walked her to school every morning from the bushes. The mitten was Mom's, lost in this house when she was eleven; Miss Snip's own mother turns out to be in the next hedge, and the narrator walks alone while the hedge behind her sniffles.

## The heart and the share moment (LEAD PLAN 28 and 27b)
- Heart: letting go. Carried by Mom and the narrator; it lands in the turn (line 9, the hold on Mom in the hedge) and lines 10 and 11.
- Share moment: line 13 at 35.8 s, "I thought I was learning to let go. So was Mom.", over the two of them with the mitten round both their hands, then their hands parting. A viewer sends it to their mother.

## Gate 2
Both reviewers answered (ChatGPT 9.1, fix first; Grok 8, build). One revision round; Grok replied Agreed to the merge, ChatGPT gave one short fix to line 11, adopted. Record, adopted and rejected with reasons: `script_final.md`. Final script 148 words (gate draft 151). Copy check: `copycheck.txt`.

## Voice
- ElevenLabs eleven_v4, series key `house` (Emily). No TTS fallback. `engine/voices.json` unchanged.
- Settings: stability 0.30, style 0.55, similarity 0.80, bracket directions per line (`voice.json`); lines 6 and 8 at gain 0.92.
- Pace: tempo 1.22, inner silences capped at 0.07 s, gaps 0.06 s, lead 0.03 s, ONE hold after line 9 (pause 1.12 s; 1.37 s of silence measured).
- Whisper small.en: 148 of 148 words ("eleven" written as digits twice). Retakes with a "clearly" direction: line 6 twice ("tugging" heard as "hugging" until the third take), line 12 once ("Miss" not heard). No word changed.
- Credits: about 560 for this story. Nothing bought, no plan change.

## Picture
- Block cast from `../kit_block/cast.js` (F14), kit and kit_block untouched. New in this folder (`stage.js`): the mitten, the street by day with three hedges that rustle and drop leaves, the crossing, Miss Snip and her whistle, her mother, the baby rope, the ice tray, the backpack, the helmet, Dad's mug, the crayon, Mom at eleven and her mother. Shots: `shots.js`. Film: `film.js`.
- 33 pictures, mean 1.27 s, longest 1.89 s (L10a), none over 1.9 s; hold picture 1.41 s; last picture 1.76 s.
- First 3 s: the narrator (backpack) and her brother (bike helmet) on the sunny sidewalk in front of our hedge, faces to the camera, eyes wide, the big red mitten with its gold rim holding her hand between them; framed headline AGE ELEVEN? / WALK ALONE. with the FICTION chip until line 2. First word at 0.00 s.
- Captions: every word, 148 of 148.

## Sound
All synthesized in `audio.py`, no sample, no known tune. The series phrase at 0.0 s and at the loop (40.69 s), pizzicato under the funny lines, a hushed pad at the sniffle, a low pulse from Monday at the crossing to Mom rising, the phrase slowed under the sepia memory, the warm theme from the hold (7 bars), comic plucks, the hedge rustling, two sniffles (breath noise, no voice), the mitten's pop and grab, the freezer, ice cubes, a squeak for the nose, crayon on knit, a glint on the whistle (never blown), the leap and the dive, footsteps. Voice above the bed: 16.7 dB overall, worst 2 s window 12.7 dB. Mux: one linear gain to -15 LUFS, then a peak limiter at 0.62.

## Checks on the final file (`checks.txt`)
| Check | Result |
|---|---|
| Length (30 to 45 s, the TODAY line), frame, rate | 42.00 s, 1080x1920, 30 fps, 1,260 frames, pass |
| Audio | -14.95 LUFS, true peak -3.62 dBTP, pass |
| Size (under 60 MB) | 25.0 MB, pass |
| Density (3.5 to 3.8) | 148 words / 42.0 s = 3.52 words a second, pass |
| Silences over 0.4 s in the voice | one: 1.37 s at 25.43 s, the hold, pass |
| Cut list | 33 pictures, none over 1.9 s, pass |
| Cuts seen by scene detection | 32, every list cut seen; longest stretch without a detected cut 1.87 s, pass |
| Black frames (d=0.1, pix_th 0.06 and 0.10) | 0, pass |
| Frozen frames | 0 at default, -60 dB/0.5 s and -50 dB/0.4 s, pass |
| Frames at 0, 1, 2, 3.5 s | read with the script closed: a girl with a backpack and a boy in a blue bike helmet on a sunny sidewalk, wide-eyed, a big glowing red mitten holding the girl's hand between them, under AGE ELEVEN? WALK ALONE.; the same; closer, the boy straining; the girl on a porch looking down at a red mitten on the step, pass |
| 2 fps contact sheet | 84 pictures read in full on the first cut; the five repaired ranges and the last second read again on the final file, pass with the weaker pictures named below |
| Caption words | 148 of 148 equal script_final.md, pass |
| Whisper small.en on the final file | 150 heard: "eleven-year-olds" as "11 year olds", "eleven" as "11"; Mabel 1 of 1, pass |
| Mute test | the card names the rule at 0 s; the mitten holding a hand, the baby rope, the whistle, the freezer and ice tray, the nose, the crayon face, Mom rising from the hedge with the mitten, the sepia gate, Miss Snip's mother waving, the parting hands and the lower third carry the story without sound, pass by reading the sheets |
| First 3 s bright, two family faces | mean luma at 0, 1, 2 and 2.9 s: 130.0, 127.4, 120.4, 141.8; the narrator spans 0.62 of the frame height, her brother 0.79, both faces to the camera, pass |
| First word inside 0.15 s | "In" at 0.00 s; first sound in the file at 0.009 s, pass |
| Hero size | the mitten's red knit spans 0.31 of the frame width in frame 0 (rule 0.20), pass |
| Loop | the last frame against frame 0: same camera, sidewalk, hedge, poses, mitten and brother; mean difference 7.9 of 255 in the band 560 to 1,380 px (6.3 % of its pixels differ by more than 40: the lower third, the mitten's face, the rustling leaves), pass |
| Number words in the captions (LEAD PLAN 7c) | eleven (as an age) twice |
| Hands, heads, eyes, backs | the mitten over the brother's nose (11.3 to 12.8 s) is the line itself, his eyes stay visible; heads cropped only in deliberate close-ups (Miss Snip at 7.1 s, the hands at 32.3 to 33.4 s and 37.0 to 38.2 s); open eyes on the turn and the hold (24.4 to 26.8 s); no beat only from behind, pass |
| No law pole, law sign, bulletin or chorus | none in any picture or line (the crossing has painted stripes and no sign), pass |

Repairs made before hosting: frame 0 restaged (figures closer, the camera back, the mitten broadside and larger, the brother pulling with both hands, Mabel tucked into the hedge so only the tail could show); the whistle moved from her mouth (it read as a moustache) to her hand; L01b, L03c (the big kid on the baby rope in frame), L04a, L05b (the crayon off the sister's face), L06b and L09b (the narrator's face whole), L09d and L13a (both faces in the hold and the share picture), L10a and L10b (Mom's eyes over the hedge), L14b and L14c (the mitten's arc below her face, the last frame on frame 0's camera) restaged before or after the first full render. The changed frame ranges (311 frames in two rounds) were rendered again and spliced frame-exactly (`splice.py`, 1,260 frames before and after); the final file was then muxed and checked again in full.

## Safety and originality
Campfire level. No child harmed or in danger on screen: the crossing is empty of cars, Miss Snip never touches anyone and never blows her whistle, the baby rope is a walk with a rope. No gore, no scream, no voice in the effects. No identifiable real people, no logos, no known character, no known tune, no clock imagery, no moving walls, nothing from another channel and nothing of You Run This Town. No real name, phone number, year or address on any prop: there are no words on any prop. An adult narrator. Fiction label on the headline card, the lower third and the caption.

## What this run could not judge
- Whether the film is moving or worth sending to a mother. No check measures that.
- The sound by ear. Nobody listened.
- The look inside each platform's player.
- Whether 42 s lifts percentage viewed (the test this film exists for: its first read against stories 5 and 6).
- Weaker pictures, named plainly: Mabel's face reads oddly from above (17.3 to 18.8 s); the tray in L04b is small behind the mitten (10.2 to 11.3 s); the sepia mitten falling is small (29.8 to 31.5 s); Mom's face is cropped in the hands insert (32.3 to 33.4 s) and in the parting hands (37.0 to 38.2 s); the hedge is empty for a moment before Miss Snip's mother rises (33.5 s); the narrator enters the last picture at the left edge (40.3 s).

## Steps to rebuild
1. Repo root: `sh engine/setup3d.sh`. Here: `npm i three@0.170.0`. The ElevenLabs key as the standing rule says. `PYTHONDONTWRITEBYTECODE=1`.
2. `python3 voice_run.py`, `python3 whisper_check.py`, `python3 align.py`, `python3 caps.py 42.0`, `python3 cuts.py`.
3. Stills: `python3 render.py sheet <name> $(python3 mids.py 0 40)`; mitten share and figure heights: `python3 render.py span 0`.
4. Full render in four foreground parts of 10.5 s, two at a time (about 5 minutes a pair): `python3 render.py full 0 10.5 part1.mp4` ... `31.5 42 part4.mp4`, then `ffmpeg -f concat -safe 0 -i parts.txt -c copy video.mp4` (1,260 frames).
5. `python3 audio.py`, `TRIM=0.2 sh mux.sh 22`, `python3 checks.py final.mp4`, `python3 sheets.py final.mp4 cs 2`.
