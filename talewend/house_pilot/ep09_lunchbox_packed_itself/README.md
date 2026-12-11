# The House That Keeps Things, story 9: The Lunchbox That Packed Itself (Talewend, fiction)

Built and hosted on 2026-12-11 by the recurring task "Talewend: house story daily" (15:07 Prague run) for Talewend (Instagram Reel, TikTok, YouTube Short): first scheduled for 2026-12-13 03:30 Europe/Budapest by the task prompt, then moved in place to 2026-12-13 14:00 by the read-first line POSTING SLOTS (owner order of 2026-12-11 15:06, committed during this run), no review step (owner order of 2026-12-05, CONCEPT.md F7). Written on story 5's package (root STATE.md read-first line TALEWEND: STORY 5 IS A WINNER) with story 8's length by the TODAY line of 2026-12-11 (30 to 45 s, 105 to 170 words; H28 sample 2). The post identifier sits in the private project doc, not here.

SCRIPT REVIEW UNAVAILABLE: gate 2 could not reach ChatGPT or Grok (the server browser failed every action, two tries each). The run scored the script itself against the series rules; record in `script_final.md`.

Hosted file: `media/talewend_house_ep09_lunchbox_packed_itself.mp4` on the media branch (commit 8f15a4f). 42.67 s, 1080x1920, 30 fps, 1,280 frames, H.264 + AAC stereo 44.1 kHz, 20,573,237 bytes.
sha256 `d2c929cf1261e89d9bcb9fe17ac517bfdaf852ec08b5465bc10dcefcbfc7bac1`. The raw link returned 200 with the same byte count and sha256 after the push.

A pass on the file checks below is not a claim that the film is good. What this run could not judge is listed at the end.

## The story in three lines
In a town where Mr. Crumb tastes every lunch first (with big bites and a giant fork), the house gives back an old tin lunchbox that packs itself every night, with a note: For my boy. The brother calls dibs, it keeps hopping into Dad's bag, Mabel keeps carrying it to Dad's shoes, and Dad, who packs everyone's lunch, eats our crusts. On Monday Mr. Crumb raises his fork; the lunchbox snaps shut, leaps the gate and lands in Dad's arms: it was Dad's at ten, and his mother wrote the note. Nobody ever packed Dad's lunch, nor Mr. Crumb's; that night we pack both.

## The heart and the share moment (LEAD PLAN 28 and 27b)
- Heart: the one who packs every lunch and nobody packs theirs. Carried by Dad and the little sister (she writes his note); it lands at the hold (Dad reading "For my boy") and lines 11 and 12, acted in line 14.
- Share moment: line 15 at 36.3 s, "Someone in your house packs every lunch. Pack theirs.", over Dad laughing with the crayon note FOR MY BOY while the little sister hugs him. A viewer sends it to their dad or mom, or to a sibling.

## Voice
- ElevenLabs eleven_v4, series key `house` (Emily). No TTS fallback. `engine/voices.json` unchanged.
- Settings: stability 0.30, style 0.55, similarity 0.80, bracket directions per line (`voice.json`), "brisk" on ten lines that ran slow.
- Pace: tempo 1.22, inner silences capped at 0.05 s, gaps 0.04 s, lead 0.03 s, ONE hold after line 10 (pause 0.85 s; 0.94 s of silence measured).
- Whisper small.en: 150 of 150 words ("ten" written as digits). Retakes: lines 1, 2, 4, 6, 7, 8, 10, 12, 13, 15, 16 once or twice each for pace (lines 1, 5, 6 and 15 with shorter words), none over two; line 9's quick take was refused (Whisper heard "one day").
- Credits: about 1,094 for this story, under 1.6 times the script's characters. Nothing bought, no plan change.

## Picture
- Block cast from `../kit_block/cast.js` (F14), kit and kit_block untouched. New in this folder (`stage.js`): see WORKORDER point 5. Shots: `shots.js`. Film: `film.js`.
- 33 pictures, mean 1.29 s, longest 1.87 s (the last picture), none over 1.9 s; hold picture 1.22 s.
- First 3 s: the kitchen by day, the narrator and her brother (bike helmet) behind the table, faces to the camera, eyes wide, the teal tin lunchbox with its gold rim packing itself between them; then the school gate with Mr. Crumb biting a sandwich behind them; framed headline YOUR LUNCH? / HE TASTES FIRST. with the FICTION chip until line 2. First word at 0.00 s.
- Captions: every word, 150 of 150.

## Sound
All synthesized in `audio.py`, no sample, no known tune. The series phrase at 0.0 s and at the loop (41.3 s), pizzicato under the funny lines, a low pulse from Monday to the leap, the phrase slowed under the sepia memory, the warm theme from the hold (7 bars), comic plucks, tin knocks, the lid hinge and the snap, the freezer, steam, crayon, paws, the bag, a zip, a crunch, paper, a whoosh. Voice above the bed: 17.1 dB overall, worst 2 s window 12.7 dB. Mux: one linear gain to -15 LUFS, then a peak limiter at 0.62.

## Checks on the final file (`checks.txt`)
| Check | Result |
|---|---|
| Length (30 to 45 s, the TODAY line), frame, rate | 42.67 s, 1080x1920, 30 fps, 1,280 frames, pass |
| Audio | -15.13 LUFS, true peak -3.20 dBTP, pass |
| Size (under 60 MB) | 20.6 MB, pass |
| Density (3.5 to 3.8) | 150 words / 42.67 s = 3.52 words a second, pass |
| Silences over 0.4 s in the voice | one: 0.94 s at 25.0 s, the hold, pass |
| Cut list | 33 pictures, none over 1.9 s, pass |
| Cuts seen by scene detection | 32, every list cut seen; longest stretch without a detected cut 1.87 s, pass |
| Black frames (d=0.1, pix_th 0.06 and 0.10) | 0, pass |
| Frozen frames | 0 at default, -60 dB/0.5 s and -50 dB/0.4 s, pass |
| Frames at 0, 1, 2, 3.5 s | read with the script closed: a girl and a boy in a blue bike helmet in a sunny kitchen, wide-eyed behind a table, a glowing teal tin lunchbox open between them with a slice of bread hopping in, under YOUR LUNCH? HE TASTES FIRST.; the same; a school gate: a big man in a white coat and red bow tie biting a sandwich off a giant fork, a glum boy at his table, the two kids in front; the girl and a little sister gasping as a glowing lunchbox pops onto the table, pass |
| 2 fps contact sheet | 86 pictures read in full on the first cut; the three repaired ranges and the last second read again on the final file, pass with the weaker pictures named below |
| Caption words | 150 of 150 equal script_final.md, pass |
| Whisper small.en on the final file | 150 heard: "ten" as "10"; Mabel 1 of 1, pass |
| Mute test | the card names the rule at 0 s; the self-packing lunchbox, the note, Mr. Crumb's bite and fork, the steaming freezer, the crayon mustache, Mabel carrying it, the bag, Dad's crusts, the snap and the leap into Dad's arms, the sepia mother and her note, the night packing, the crayon note and the two laughing faces carry the story without sound, pass by reading the sheets |
| First 3 s bright, two family faces | mean luma at 0, 1, 2 and 2.9 s: 149.1, 147.0, 140.0, 167.3; the narrator spans 0.65 of the frame height, her brother 0.79, both faces to the camera, pass |
| First word inside 0.15 s | "In" at 0.00 s; first sound in the file at 0.009 s, pass |
| Hero size | the lunchbox spans 0.39 of the frame width in frame 0 (rule 0.20), pass |
| Loop | the last frame against frame 0: same camera, poses and packing phase; mean difference 6.9 of 255 in the band 560 to 1,380 px (5.3 % of its pixels differ by more than 40: the caption, the slice and the note), pass |
| Number words in the captions (LEAD PLAN 7c) | ten (an age), once |
| Hands, heads, eyes, backs | heads cropped only in deliberate close-ups (the narrator over the note, Dad with the crust, Dad at 30 s, Mr. Crumb); open eyes on the turn and the hold; the narrator in three-quarter view as Dad slips the box into her backpack; no beat only from behind, pass |
| No law pole, law sign, bulletin or chorus | none in any picture or line (the school gate has no sign), pass |

Repairs made before hosting: frame 0 and every school-gate shot restaged after test sheets (the tasting table moved into the gate so the brick posts no longer hide Mr. Crumb); the lunchbox rebuilt with walls so its lunch shows when open; forks, notes and heads brought into frame; the lamp shade hidden in the night kitchen; then after the first full render three ranges rendered again and spliced frame-exactly (`splice.py`, 1,280 frames before and after): Mabel kept in frame at the end of line 6 and Dad's bag moved onto the table (frames 416 to 494), Mr. Crumb's fork lowering on line 13 (935 to 979), the last picture in step with frame 0 (1,224 to 1,279). The final file was then muxed and checked again in full.

## Safety and originality
Campfire level. No child harmed or in danger on screen: Mr. Crumb's fork only ever touches food, nobody is touched. No gore, no scream, no voice in the effects. No identifiable real people, no logos, no known character, no known tune, no clock imagery, no moving walls, nothing from another channel and nothing of You Run This Town. No real name, phone number, year or address on any prop: the only words on props are "For my boy". An adult narrator. Fiction label on the headline card, the lower third and the caption.

## What this run could not judge
- Whether the film is moving or worth sending to a parent. No check measures that. Gate 2 did not run.
- The sound by ear. Nobody listened.
- The look inside each platform's player.
- Whether a second 42 s story confirms story 8's length test (its first read against stories 5, 6 and 8).
- Weaker pictures, named plainly: the hot soup is barely visible in the freezer (11.0 to 12.2 s); Dad's bag on the table reads as a brown block (15.3 to 16.5 s); Mr. Crumb is out of frame when the lid snaps (22.1 to 23.2 s); the notes in the two-shot of Dad and Mr. Crumb are small (39.0 to 40.8 s); the night kitchen is strongly orange and Mom sits at the left edge (33.8 to 35.1 s).

## Steps to rebuild
1. Repo root: `sh engine/setup3d.sh`. Here: `npm i three@0.170.0`. The ElevenLabs key as the standing rule says. `PYTHONDONTWRITEBYTECODE=1`.
2. `python3 voice_run.py`, `python3 whisper_check.py`, `python3 align.py`, `python3 caps.py 42.667`, `python3 cuts.py`.
3. Stills: `python3 render.py sheet <name> $(python3 mids.py 0 33)`; lunchbox share and figure heights: `python3 render.py span 0`.
4. Full render in four foreground parts of 10.67 s, two at a time (about 7 minutes a pair): `python3 render.py full 0 10.6667 part1.mp4` ... `32.0 42.6667 part4.mp4`, then `ffmpeg -f concat -safe 0 -i parts.txt -c copy video.mp4` (1,280 frames).
5. `python3 audio.py`, `TRIM=0.2 sh mux.sh 22`, `python3 checks.py final.mp4`, `python3 sheets.py final.mp4 cs 2`.
