# The House That Keeps Things, story 7: The Tin Can That Whispered (Talewend, fiction)

Built and hosted on 2026-12-09 by the recurring task "Talewend: house story daily" (15:07 Prague run) for 2026-12-11 03:30 Europe/Budapest on Talewend (Instagram Reel, TikTok, YouTube Short), no review step (owner order of 2026-12-05, CONCEPT.md F7). Written on story 5's package (root STATE.md read-first line TALEWEND: STORY 5 IS A WINNER). The post identifier sits in the private project doc, not here.

Hosted file: `media/talewend_house_ep07_tin_can_whispered.mp4` on the media branch (commit 0d01a6e). 115.00 s, 1080x1920, 30 fps, 3,450 frames, H.264 + AAC stereo 44.1 kHz, 43,749,506 bytes.
sha256 `d810c898d18b5827de7c43895de7d8068289406428d4d59af8bf129346a26c89`. The raw link returned 200 with the same byte count and sha256 after the push.

A pass on the file checks below is not a claim that the film is good. What this run could not judge is listed at the end.

## The story in three lines
In a town where anything lost and unclaimed belongs to Mr. Pocket of the Lost and Found, the house gives back a dusty tin can that whispers at midnight, its string running under the narrator's door. Mr. Pocket claims whatever the house gives back and comes on Saturday night to follow the string himself; while the family stalls him, the narrator (they call her Mouse, nobody notices her) slips past and reaches the end first. It ends in her little sister's bed: Crayon made a tin-can phone on moving day, the narrator said she was too old for it and lost hers the same day, and every night since Crayon said goodnight into her end; the narrator claims her can ("It's mine. She made it for me.") and answers.

## The heart and the share moment (LEAD PLAN 28 and 27b)
- Heart: missing someone who sleeps right next door. Carried by the narrator and Crayon; it lands in the twist (lines 25 to 28, the hold on the two sisters' faces) and in the answer (lines 30 and 31).
- Share moment: line 34 at 107.4 s, "Little sisters never stop saying goodnight. Say it back.", over the two sisters with their cans, the little one lighting up. A viewer sends it to the sister or brother they once shared a room with.

## Gate 2
Both reviewers answered (ChatGPT 9.2, fix first; Grok 8, build). One revision round; both replied Agreed to the merge. Record, adopted and rejected with reasons: `script_final.md`. Final script 406 words (gate draft 422). Copy check: `copycheck.txt`.

## Voice
- ElevenLabs eleven_v4, series key `house` (Emily). No TTS fallback. `engine/voices.json` unchanged.
- Settings: stability 0.30, style 0.55, similarity 0.80, bracket directions per line (`voice.json`); hushed lines at gain 0.92.
- Pace: tempo 1.22, inner silences capped at 0.07 s, gaps 0.06 s (story 6: 0.085 and 0.08; at those values the film came to 3.46 words a second, under the rule), lead 0.03 s, ONE hold after line 28: 1.20 s measured.
- Whisper small.en: 406 of 406 words; "whose" written "who's" and "mayor" written "mare" twice. One retake each of lines 5 and 22 with a "clearly" direction was heard as "mare" again: "mayor" has a standard one-syllable pronunciation that sounds like "mare" (a homophone, as "tear/tier" on story 6), so the first takes stay and no timing moved.
- Credits: about 1,211 used by this story (782 for the film, 429 for the two test retakes). Nothing bought, no plan change.

## Picture
- Block cast from `../kit_block/cast.js` (F14), kit and kit_block untouched. New in this folder (`stage.js`): the two tin cans and the string, Mr. Pocket with his net, flashlight, tags and cap, the barn of lost things, Dad's glasses on three strings, Mom's labels, the bag of peas, the brother's bike helmet on his block head, the two bedroom papers (stars; Crayon's drawings) and her night-light, Mabel's bed and the drawings on Crayon's door, the school photo set, the mayor with a LOST tag.
- 87 pictures, mean 1.32 s, longest 1.88 s (L11a), none over 1.9 s; hold picture 1.20 s; last picture 1.64 s. Every picture: `beats.txt`.
- First 3 s: the narrator in her bed and her brother in his bike helmet beside it in warm lamp light, faces to the camera, the dusty can with its gold rim between their faces, its string running off the bed; framed headline LOSE IT? / IT'S HIS. (4 words) with the FICTION chip until line 2. First word at 0.00 s.
- Captions: every word, 406 of 406, no chunk under 0.2 s.

## Sound
All synthesized in `audio.py`, no sample, no known tune. The series phrase at 0.0 s and at the loop (113.46 s), the phrase slowed under the memory, pizzicato under the funny stretches, a hushed pad under the nights, a low pulse from Mr. Pocket at the gate to the memory, comic plucks, the warm theme from the hold (14 bars), the can's whisper as breath without words, the barn doors and padlock, the teeth, the flash, labels, digging, the crayon, a snore, doors, the freezer, the gate, Mabel's steps. Voice above the bed: 16.9 dB overall, worst 2 s window 12.6 dB. Mux: one linear gain to -15 LUFS, then a peak limiter at 0.62.

## Checks on the final file (`checks.txt`)
| Check | Result |
|---|---|
| Length (95 to 125 s), frame, rate | 115.00 s, 1080x1920, 30 fps, 3,450 frames, pass |
| Audio | -15.13 LUFS, true peak -3.08 dBTP, pass |
| Size (under 60 MB) | 43.7 MB, pass |
| Density (3.5 to 3.8) | 406 words / 115.0 s = 3.53 words a second, pass |
| Silences over 0.4 s in the voice | one: 1.20 s at 92.78 s, the hold, pass |
| Cut list | 87 pictures, none over 1.9 s, pass |
| Cuts seen by scene detection | 89, every list cut seen; longest stretch without a detected cut 1.90 s, pass |
| Black frames (d=0.1, pix_th 0.06 and 0.10) | 0, pass |
| Frozen frames | 0 at default, -60 dB/0.5 s and -50 dB/0.4 s, pass (after the repair below) |
| Frames at 0, 1, 2, 3.5 s | read with the script closed: a girl in a lavender robe and a boy in a blue bike helmet stare wide-eyed at a glowing tin can held between them on a bed, a string running off, under LOSE IT? IT'S HIS.; the same, closer; the boy gasps; a tall grinning man in a coat of pockets with LOST tags and a net, in a barn, pass |
| 2 fps contact sheet | 230 pictures read in full on the first cut (cs_01 to cs_08, not committed); the repaired ranges read again on the final file, pass with the weaker pictures named below |
| Caption words | 406 of 406 equal script_final.md, pass |
| Whisper small.en on the final file | 406 heard; "who's" for "whose", "mare" for "mayor" twice (homophones, see Voice); Mabel 3 of 3, pass |
| Mute test | the headline names the rule at 0 s; the can and its string, the LOST tags and the LOST AND FOUND sign, the net, the labels (PEAS, LABEL, TEETH), the drawings on Crayon's door, the sepia moving day, the two cans on one string and the lower third carry the story without sound, pass by reading the sheets |
| First 3 s bright, two family faces | mean luma at 0, 1, 2 and 2.9 s: 182.8, 177.6, 179.1, 119.6 (2.9 s is the barn by day); the narrator spans 0.60 of the frame height, her brother 0.84, both faces to the camera, pass |
| First word inside 0.15 s | "In" at 0.00 s; first sound in the file at 0.006 s, pass |
| Hero size | the can body spans 0.20 of the frame width in frame 0 (rule 0.20), pass at the limit |
| Loop | the last frame against frame 0: same camera, bed, lamp, narrator pose, can and brother; mean difference 13.1 of 255 in the band 560 to 1,380 px (11.6 % of its pixels differ by more than 40: Crayon asleep at the left edge, the can's tremble, the lower third's gradient), pass |
| Number words in the captions (LEAD PLAN 7c) | three (strings), two (soup cans); "one" four times, none a figure |
| Hands, heads, eyes, backs | no hand in front of a face except the narrator's "shh" on the landing (72.2 to 73.1 s, eyes visible); heads cropped only in deliberate close-ups; open eyes on the twist faces (Crayon 77.1 to 80.4, the narrator 80.4 to 81.9, the hold 92.6 to 93.9); Mr. Pocket's back is seen once over his shoulder (58.5 to 61.3) with the family's faces in view; no beat only from behind, pass |
| No law pole, law sign, bulletin or chorus | none in any picture or line, pass |

Repairs made before hosting: eleven held close-ups tripped the frozen-frame detector (a slow push-in and a small drift added, `PUSH` in stage.js); eight pictures restaged after the contact sheet (L11a the bed flop starts with her on the bed, L13b Mabel's empty bed in place of a dog seen from above, L16a the can stays clear of the lens inside the freezer, L21a Mr. Pocket moved clear of the door frame, L28d and L33a the can lowered off Crayon's chin, L34b the camera on the can side). The changed frame ranges (845 frames in two rounds) were rendered again and spliced frame-exactly (`splice.py`, 3,450 frames before and after); the final file was then muxed and checked again in full.

## Safety and originality
Campfire level. No child harmed or in danger on screen: Mr. Pocket never touches anyone, his net only comes down over the can. No gore, no scream, no voice in the effects. No identifiable real people, no logos, no known character, no known tune, no clock imagery, no moving walls, nothing from another channel and nothing of You Run This Town. No real name, phone number, year or address on any prop: the signs say LOST AND FOUND, LOST, TEETH, PEAS, LABEL, TABLE, WINDOW, WALL, LIGHT, FRIDGE, FREEZER, JAM, SALT, TEA. The opponent's first name idea was dropped before the gate because it echoed a known horror villain. An adult narrator. Fiction label on the headline card, the lower third and the caption.

## What this run could not judge
- Whether the film is moving or worth sending to a sibling. No check measures that.
- The sound by ear. Nobody listened.
- The look inside each platform's player.
- Weaker pictures, named plainly: the narrator's face is cut at the left edge at midnight (5.4 to 6.7 s); Mabel digs with her face down (24.1 to 25.8); Dad's hands at his toe are out of frame (52.8 to 54.6); the stall shots are tight on single faces (66.0 to 70.6); the narrator's face is half behind the door edge as she remembers (80.4 to 81.9); "Nothing here was lost anymore" is a wide of the doorway, the fading gold rims are small (102.8 to 104.3); Mabel's muzzle points up at the door and reads oddly (106.1 to 107.4); Crayon's sleeping face is tilted and cropped (111.9 to 113.4).

## Steps to rebuild
1. Repo root: `sh engine/setup3d.sh`. Here: `npm i three@0.170.0`. The ElevenLabs key as the standing rule says. `PYTHONDONTWRITEBYTECODE=1`.
2. `python3 voice_run.py`, `python3 whisper_check.py`, `python3 align.py` (then one word time set by hand: line 25 "Whispering" 78.82 to 79.10 s, Whisper gave it no length), `python3 caps.py 115.0`, `python3 cuts.py`.
3. Stills: `Q='&draft' python3 render.py sheet <name> t1 t2 ...`; can share and figure heights: `python3 render.py span 0`.
4. Full render in ten foreground parts of 11.5 s, two at a time (about 4 minutes a pair): `python3 render.py full 0 11.5 part01.mp4` ... `103.5 115 part10.mp4`, then `ffmpeg -f concat -safe 0 -i parts.txt -c copy video.mp4` (3,450 frames).
5. `python3 audio.py`, `TRIM=0.2 sh mux.sh 26`, `python3 checks.py final.mp4`, `python3 sheets.py final.mp4 cs 2`.
