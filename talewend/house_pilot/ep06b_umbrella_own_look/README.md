# The House That Keeps Things, story 6: The Umbrella That Rains Inside, in Talewend's own look (ep06b, Talewend, fiction)

Built and hosted on 2026-12-09 by a one-off task (owner order of 2026-12-09 03:43; root STATE.md TALEWEND AND CROWDSTOON NEVER LOOK ALIKE, ../CONCEPT.md TALEWEND OWN LOOK). It replaces the media, caption and titles of story 6's existing queue item for 2026-12-10 03:30 Europe/Budapest on Talewend (Instagram Reel, TikTok, YouTube Short), updated in place. The post identifiers sit in the private project doc, not here. Story 6's own folder (`../ep06_umbrella_rains_inside`) and its block-figure file stay as they were.

Hosted file: `media/talewend_house_ep06b_umbrella.mp4` on the media branch. 116.50 s, 1080x1920, 30 fps, 3,495 frames, H.264 + AAC stereo 44.1 kHz, 53,760,516 bytes.
sha256 `d3d468739a9e44f331368e9d06c936f64ad3d86b51e631bc61bd66a19f5815c8`. The raw link returned 200 with the same byte count and sha256; Metricool's own copy of the media downloaded with the same sha256.

A pass on the file checks below is not a claim that the film is good. What this run could not judge is listed at the end.

## Why
Talewend story 5 played on the block figures that Crowdstoon's You Run This Town uses and opened "In our town", so the owner took it for a Crowdstoon film and removed it. Story 6 had been built the same way. This version uses ONLY Talewend's own cast and sets (`../kit/cast.js`, `../kit/sets.js`, the look of stories 1 to 4), says "In our house", and shows no town square, law pole, sign with a law, bulletin or crowd chorus.

## The words (`script_final.md`, `words_changed.json`)
Five lines changed, only where the story tied itself to a town. The rule now belongs to Mr. Gleam, the landlord who owns our street, so "In our house" holds and the threat (your family moves out) stays logical. The twist, every other word and the timing stay.
- 1: "In our town, nobody was allowed to cry in public." -> "In our house, nobody was allowed to cry. Landlord's rule."
- 4: "Mr. Gleam kept our town cheerful. ..." -> "Mr. Gleam owned our whole street. He checked every face with a smile ruler."
- 5: "... Three, and your family left town." -> "... Three, and your family moved out."
- 17: "... The whole town in the square. ..." -> "Saturday was Smile Day. The whole street out front. Every face checked."
- 32: "... Then the mayor. ..." -> "Then the baker wrote her own name under it. Then the neighbors. By sunset, the board was full."
- Card: NO CRYING / IN THIS HOUSE. (5 words) with the FICTION chip. 411 words, 3.53 words a second on the final file.

## Voice
- Only lines 1, 4, 5, 17 and 32 were spoken again: ElevenLabs eleven_v4, series key `house` (Emily), story 6's settings (stability 0.30, style 0.55, similarity 0.80, the same bracket directions), tempo 1.22, inner silences 0.085 s, gaps 0.08 s, the hold after line 27 (1.20 s measured). One take each, no retake: Whisper heard every word ("Landlord's" written "landlords", "Gleam" written "Gleem": the same sounds). About 200 credits (38,477 used before, 38,677 after, of 131,000). Nothing bought, no plan change.
- The other 30 lines are story 6's own takes, taken back out of story 6's hosted final file at zero credits (`voice_reuse.py`): story 6's bed is synthesized and seeded, so it was rendered again sample for sample and subtracted (limiter look-ahead 87 samples, gain 1.395, ducking and the 12 dB rule computed again). Residual against the speaking level: -29 dB in the 80 ms gaps between lines, -48 dB in the hold. The raw takes themselves were cached in a session that no longer exists and the studio key cannot read the ElevenLabs history. `voice_run.py` takes the reused lines from `reuse.wav` (one level factor for all 30, measured spread within 5 %) and speaks only the lines in voice.json "new".

## Picture
- Talewend's own round cast from `../kit/cast.js` and sets from `../kit/sets.js`; kit, kit_block and town untouched. Changed in this folder (`stage.js`, the shot files): head props for the round head (Mr. Gleam's boater, the baker's hat, the sister's swimming cap and goggles, water on faces as a thin shell over the face), story 6's camera distances brought in for the smaller round head (`ROUND()` in stage.js), frame 0 closer so the face sits under the card and above the captions.
- The town square is gone: Smile Day, Mr. Gleam's rounds, the puppy parade, the board and the ending happen on OUR STREET in front of our house (the kit's house in its own colours in the middle of a row of houses, picket fences and gates, round trees). A handful of neighbours stand at their own gates, never in rows. No banner, no sign, no pole, no mayor, no GOODBYE sign: the family moving out walks off down the street with suitcases.
- The Frown Board is a chalk slate on an easel: "Frown Board" and names (trades and nicknames) with tally marks in chalk handwriting, no rule written on it. "Then he erased the rule": Mr. Gleam wipes the whole slate clean.
- 91 pictures (story 6's shot list; one cut moved: L04b starts in the pause before "He"), mean 1.28 s, longest 1.89 s, hold picture 1.20 s, last picture 1.78 s. Every picture: `beats.txt`. Captions: 411 of 411 words.
- Rendered in foreground parts (`parts.txt`), then 10 ranges rendered again and spliced frame-exactly after reading the contact sheet (`splice.txt`).

## Sound
Story 6's score and effects (`audio.py`, all synthesized) on the new word times. One change: the ruler's tap moved after "puddle" and the bed steps back 4 dB under "our puddle" (Whisper heard "bottle" in the first mix). Voice above the bed 16.9 dB overall, worst 2 s window 12.7 dB. Mux: one linear gain to -15 LUFS, then a peak limiter at 0.62.

## LOOK-APART CHECK (CONCEPT.md TALEWEND OWN LOOK, point 3)
Frame 0, 55.3 s (Smile Day on our street) and 66.5 s (the brother's chin wobbles) read next to frame 0 of media/yrtt_day02_lightbulb.mp4 (Crowdstoon Day 2). Crowdstoon: square block figures with painted faces, a pole with LAW 1 and LAW 2 signs and a YOUR COMMENT board, cube trees, a bright cartoon square, bold white sans captions in capitals. ep06b: round clay figures with acting eyes and mouths, a red-and-cream umbrella raining inside a kitchen, the framed serif card with the FICTION chip, a weatherboard house and picket fences, serif captions. No block figure, no town square, no law pole or sign, no "In our town" in the voice (Whisper), the captions or the card. A stranger cannot mix them up. Pass.

## Checks on the final file (`checks.txt`)
| Check | Result |
|---|---|
| Length, frame, rate | 116.50 s, 1080x1920, 30 fps, 3,495 frames, pass |
| Audio | present, -15.01 LUFS, true peak -3.28 dBTP, pass |
| Size (under 60 MB) | 53.8 MB, pass |
| Density | 411 words / 116.5 s = 3.53 words a second, pass |
| Silences over 0.4 s in the voice | one: 1.20 s at 87.46 s, the hold, pass |
| Cut list | 91 pictures, none over 1.9 s, pass |
| Cuts seen by scene detection | every list cut seen; longest stretch without a detected cut 1.87 s, pass (after the repairs) |
| Black frames (pix_th 0.06 and 0.10) | 0, pass |
| Frozen frames (default, -60 dB/0.5 s, -50 dB/0.4 s) | 0, pass (after the repairs) |
| Frames at 0, 1, 2 and 3.5 s, read cold | a girl stares wide-eyed, mouth open, under a red-and-cream umbrella in a sunny kitchen while rain falls INSIDE it onto her face, under NO CRYING IN THIS HOUSE.; the same, the rain moving; at 2 s her face closer, water down her cheeks; at 3.5 s the wide kitchen: the rain only under the umbrella, a puddle, Mabel looking up. Pass |
| First 3 s bright | mean luma at 0, 1, 2, 2.9 s: 139.3, 138.5, 147.7, 152.9, pass |
| 2 fps contact sheet | 233 pictures read in full on the first cut and again on the final file, pass with the weaker pictures named below |
| Caption words | 411 of 411 equal script_final.md, pass |
| Whisper small.en on the final file | 411 heard; only "landlords" and "Gleem" (same sounds); Mabel 3 of 3; no "town", pass |
| Mute test | the card names the rule; the rain inside the umbrella, the slate with names and marks, the smile ruler, the suitcases, the D on the handle, the tears, the sepia boy under the same umbrella, Dad's name on the slate, the full slate and the wiped slate carry the story without sound; the lower third reads. Pass by reading the sheets |
| First word | "In" at 0.00 s; first sound 0.009 s, pass |
| Loop | the last frame against frame 0: same camera, kitchen, pose and umbrella; mean difference 7.8 of 255 in the band 500 to 1,380 px (5.9 % of its pixels differ by more than 40), pass |
| Hands, heads, eyes | no hand, arm or shaft across a face in a story beat after the repairs (the smile ruler ends at the cheek; Mabel's umbrella hangs above her; Dad's hand on the D seen from the front right); faces cropped at the top only in close-ups; open eyes on Dad's twist face (82 to 85 s), pass |

## What this run could not judge
- Whether the film is funny or moving. No check measures that.
- The sound by ear. The reused lines are story 6's takes; the five new takes were measured, not heard. The seam between a new take and the reused ones is known only by measurement (same voice, settings and level factor).
- The look inside each platform's player.
- Weaker pictures, named plainly: the look up into the canopy shows her face at the bottom (5 to 5.6 s); the stairs at midnight still show the back of an armchair in the lower half (31.5 to 33.4 s); Mom at the freezer is seen from inside it with the folded umbrella low in the frame (38.4 to 40.3 s); the knocking hand behind the door's pane reads as a shape (48.4 to 49.2 s); the puddle reads as a grey disc (51 to 52 s); the brother's hoodie and face read very light in the sunny hall (52 to 53 s); the back of the brother's head fills the foreground while Mr. Gleam raises his ruler (67.5 to 68.9 s); Dad's navy jumper reads light blue on moving day (89.8 to 91.2 s); the neighbour writing his name shows no chalk in hand (102.4 to 103.1 s).
- No new gate 2 round: the order fixed the scope to the town words, and the gated story stays.

## Steps to rebuild
1. Repo root: `sh engine/setup3d.sh`. Here: `npm i three@0.170.0`. ElevenLabs key as the standing rule says. Use `PYTHONDONTWRITEBYTECODE=1`.
2. `python3 voice_reuse.py <path to media/talewend_house_ep06_umbrella_rains_inside.mp4>` (reuse.wav, reuse.json), `python3 voice_run.py` (new takes cached in .ttscache, never committed), `python3 whisper_check.py`, `python3 align.py`, `python3 caps.py 116.5`, `python3 cuts.py`.
3. Stills: `python3 render.py sheet <name> t1 t2 ...`; world positions: `python3 render.py wprobe t`.
4. Full render in foreground parts, two at a time inside one command (12 s parts in the house, 8 s parts on the street): `python3 render.py full 0 12 part01.mp4` ..., then `ffmpeg -f concat -safe 0 -i parts.txt -c copy video.mp4` (3,495 frames). Repairs: render the changed frame ranges as `fix_NNNN.mp4` and run `python3 splice.py` (video_fixed.mp4 becomes video.mp4).
5. `python3 audio.py`, `TRIM=0.2 sh mux.sh 26`, `python3 checks.py final.mp4`, `python3 sheets.py final.mp4 cs 2`.
