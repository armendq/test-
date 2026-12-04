# The House That Keeps Things, story 2: The Dog's Collar (Talewend, fiction pilot)

Built and hosted on 2026-12-04 by the one-off build task (18:44 to about 20:45 UTC). NOT scheduled: the owner sees the cut first (CONCEPT.md F7), then the chat session posts it (POST.md).

Hosted file: `media/talewend_house_ep02_dogs_collar.mp4` on the media branch (commit fc1c9e0). 97.7 s, 1080x1920, 30 fps, 2,931 frames, H.264 + AAC stereo 44.1 kHz, 46,381,250 bytes.
sha256 `b0cf00fad9c1c4521f3ad0e4002e9760cb1a8eb3d43e735e95aa08d030ac7b20`. The raw link returned 200, the same byte count and the same sha256 after the push.

A pass on the file checks below is not a claim that the film is good. Story 1 passed every file check and bored the owner. What this run could not judge is listed at the end.

## Why this film looks the way it does
Owner, 2026-12-04 19:11, on story 1: "lame, is lomg, not interesting, not twist, predictive, not fun to watch, not scary, nor damily". This build answers each word inside the picture and the sound:
- long: 332 words in 97.7 s, 3.40 words a second (story 1: 2.88). 79 pictures, one every 1.21 s, none over 2.0 s. Two holds only.
- not scary: the collar crawls from frame 0; a mist dog; a shadow moving under the door; the bed that slid; the freezer; the dark by sound.
- no twist, predictable: nobody says who Pepper is before the poster at 67.5 s (line 14). The mist dog of line 4 walks back at 79.3 s and is Mabel.
- not fun: the shoebox of chewed collars, the trap that catches Dad with the sausage in his hand, the note the collar crawls straight over, the cookie tin in the freezer, the family in single file with a hockey stick and a frying pan, Dad who "chose" the house.
- not family: all six act (the brother's trap and his theory, the sister's note and her flashlight, Mom's tin in the freezer, Dad at the knob, the child's belt, Mabel in every line). They are together in the pictures at 31.0, 43.9, 49.7, 58.5, 64.4, 91.4 and 92.8 s. The payoff is their own dog.

## Voice
- ElevenLabs, model eleven_v4, series key `house` in engine/voices.json: the series narrator "Emily" (ID LcfcDJNUP1GQjkzn1xUU), the same voice as story 1. No TTS fallback in this film.
- Settings: stability 0.30, style 0.55, similarity 0.80 (story 1: 0.45, 0.25, 0.80). Tested first on lines 7 and 10 with three settings (0.45/0.25, 0.30/0.55, 0.18/0.75): the pitch movement measured the same (line 7: 13.1 to 14.0 semitones, line 10: 9.4 to 10.2), so settings alone do not make her act.
- Delivery directions: each line carries a direction in square brackets in voice.json `say` (for example `[hushed, quick, scared]` on line 10, `[amused] ... [laughing] He caught Dad.` on line 7, `[softly]` on line 15, `[fierce]` on the last sentence of line 9). The model acts on them and does not speak them: tested on lines 7, 10 and 15 and checked with Whisper. Measured on line 10: voiced share 0.43 hushed against 0.57 plain, level 2.4 dB lower. voice_run.py stops if a `say` line differs from script.json by anything but the brackets, so no word can change.
- Pace: tempo 1.16 (the top of the work order's range). Every silence inside a line capped at 0.14 s (the order allows up to 0.18). Gaps between lines 0.17 to 0.28 s. The two holds measure 0.93 s (after "Then a click.") and 1.21 s (after line 15). No other silence in the voice exceeds 0.4 s (longest 0.35 s).
- Level per line: the hushed lines (5, 6, 10, 11, 12, 15) sit 0.7 to 1.3 dB lower, line 7 a little higher.
- Takes: the first direction for line 14 made the voice repeat a phrase ("ran out this door ran out this door"), and one take of line 19 was heard as "you never": both were replaced by another direction. Lines 1, 6, 10, 13 and 18 use a quicker direction than the first one tried (measured).
- Result: the voice ends at 94.08 s, 332 words, 3.53 words a second on the voice. Whisper small.en on the take: 332 of 332 words, "Pepper" and "Mabel" right every time.
- Credits: the month's counter read 19,164 before and 21,295 after this run. Nothing bought, pay-as-you-go untouched, plan untouched.

## Picture
- 79 shots and the end card in 97.7 s. Mean 1.21 s, shortest 0.52 s ("Pepper."), longest 1.93 s (the drag line to the moved bed). beats.txt lists every shot with its second. cuts.py is the one source of the cut list and of the sound events; film.js and audio.py both read cuts.json.
- Files: stage.js (sets, cast, props, light states), shots1.js (lines 1 to 6), shots2.js (lines 7 to 12), shots3.js (lines 13 to 20), film.js (the frame loop, headline, end card).
- New in the kit (`../kit/`, story 1 still renders: checked with six frames of its film): faces that act (`wide`, `gape`, `round`, `joy`, cheeks in a smile, `tear`, `tongue`, brows up to 2.2, `shrug`), `reach()` (a hand goes to a point: hand to the mouth, a hand on the knob, arms round the dog), Mabel's `lie`, `earUp`, `wide`, `tongue` and a mount for her collar, the collar itself (`collar()`: worn red leather with stitching and punched holes, a brass buckle, a round brass tag stamped PEPPER, the faint gold rim; `crawl()` moves it like an inchworm, `ring()` closes it in a loose circle), night clothes for the child, Mom and Dad, a second line on the end card. Test page: `FILM=../kit/test_acts.js python3 render.py sheet acts 0 1 2 ... 20`.
- New in this film: the kitchen at night with tiles, the fridge and freezer, the camp of quilts; Mabel's bed; the framed photo by the door at the end of the hall (rendered from the gate scene of line 17, so the photo and the memory match); the back porch behind that door with its broken pane, rail, yard, moon and sunrise; the poster; the shelter pen; the trap, the note, the tin, the flashlight, the hockey stick, the frying pan, the bathrobe belt.
- The collar never tightens, drags or pulls. On Mabel it is a fixed loose ring. The belt is a soft loop round her chest behind the front legs, never the neck.
- Captions: one or two words, Crimson Text bold, white with amber key words, centred at 0.62 of the height. All 332 caption words equal script_final.md in order.
- End card at 95.38 s, 1.30 s after the last word: THE HOUSE THAT KEEPS THINGS / a Talewend story / NEXT / THE KEY THAT / FITS NO LOCK / FOLLOW / FICTION. No spoken ask, no arrow.

## Sound (audio.py, all synthesized, written by a second agent of this run from the work order)
- Music bed. 0 to 52.2 s: tension in A minor, a low pulse (1.02 s apart at the start, 0.88 s at line 9, 0.48 s before the dark), a drone and 40 sparse plucks; two pale held notes under the mist dog; lighter under lines 7 and 8 with the two comic touches at 36.5 s (after "Dad") and 39.9 s (after "dog"). 52.16 to 55.2 s, the dark beat: music and room tone are exactly zero. 55.2 to 76.5 s: a thin tension, a walking pulse to the knob, porch wind, three falling plucks under the poster. From 76.48 s: the warm theme (the F, C, E, A chord of story 1 rolled open into a rising tune over F, C, Dm, Bb, Csus), resolving on F at the last picture (94.16 s), two soft bells under the end card.
- Effects: the collar's jingle on each of its 23 hops and fuller on the tag close-ups; the kept things stirring; the scratching behind the door (dry paper on wood, the same sound as the poster flapping at 65.5 s); the drag of the bed; the spoon, the basket dropping (35.18 s) and lifting; the crayon; the collar dropped in the tin, the lid, the rattle; the freezer door slam; cloth; the freezer opening with its hum; the lid popping; the flashlight flicker and its click off; in the dark five jingles that come closer (52.52 to 53.32 s), then nothing, ONE soft click at 54.2 s, claws on tile; the flashlight shaken and clicked on; paws, tiptoe, a floorboard; the knob, the door creak, a glass tick; four tail thumps (74.3 to 75.1 s); rain; a pen gate; the shoebox sliding; one jingle on the last picture. No growl, yelp, whine or scream anywhere.
- Levels: the voice sits 16.8 dB above the bed while she speaks; the tightest 2 s window is 12.7 dB (rule: 12).

## Beat sheet (seconds on the final file)
FEAR: 0.0 the collar crawls toward the bed, child and dog wide-eyed | 3.6, 4.7, 5.4 three places, each closer | 10.0 the kept things wake | 19.6 the mist dog | 21.4 it stands behind Mabel | 25.6 something scratches, a shadow moves under the door | 27.5 Mabel backs away | 29.1 the bed has slid, 31.0 the family sees it | 39.3 the collar crawls over the note | 47.7 "nothing was taking her" | 50.5 the freezer opens | 51.5 the flashlight dies | 52.4 to 55.0 the dark: jingle, click at 54.2 | 55.6 the collar is on | 61.2 she sits at that door | 62.0 Dad's hand on the knob | 64.4 all of us round the door frame.
LAUGH: 16.3 the shoebox of chewed collars | 17.2 one still in her mouth | 18.2 the brother's flashlight face | 32.6 the trap | 35.2 the basket drops, he cheers | 36.0 he caught Dad (sausage in hand) | 37.2 the note, tongue out | 39.3 the collar crawls straight over PLEASE PICK A DIFFERENT DOG | 42.4 the cookie tin, 43.2 into the freezer | 43.9 the camp with hockey stick and frying pan | 58.5 the family in single file | 64.4 the stack of faces | 86.9 Mabel's side-eye at Dad | 89.9 the brother, smug.
TWIST: 67.5 the poster (line 14, the first time it is said) | 72.6 "Pepper." | 73.1 her head lifts | 76.5 the hold, tear at 77.0, the warm theme | 79.3 the mist dog is Mabel | 81.0 the memory.
Longest stretch without a fear or laugh beat before line 15 (71.1 s): 6.3 s (10.0 to 16.3 s, which holds the tag PEPPER at 12.65 s). Rule: none over 12 s.

## Steps to rebuild
1. Repo root: `sh engine/setup3d.sh`. Here: `npm i three@0.170.0`.
2. `python3 voice_run.py` (script.json, voice.json; raw takes are cached in .ttscache, not committed), `python3 whisper_check.py`, `python3 align.py`, `python3 caps.py 97.7`, `python3 cuts.py`.
3. Stills: `python3 render.py sheet <name> t1 t2 ...`.
4. Full render in eight foreground parts of 12.2 s, two at a time (about 4 minutes a pair): `python3 render.py full 0 12.2 part1.mp4`, `12.2 24.4`, `24.4 36.6`, `36.6 48.8`, `48.8 61.0`, `61.0 73.2`, `73.2 85.4`, `85.4 97.7`, then `ffmpeg -f concat -safe 0 -i parts.txt -c copy video.mp4` (2,931 frames).
5. `python3 audio.py`, `./mux.sh 26` (x264 slow crf 26 after a light hqdn3d, AAC 192k, one gain to -15 LUFS and a peak limiter), `python3 checks.py final.mp4`, `python3 sheets.py final.mp4 final 2`.

## Checks on the final encoded file (work order point 10; checks.txt holds the script's output)
| Check | Result |
|---|---|
| a. Length (92 to 100 s) | 97.70 s, pass |
| a. Frame and rate | 1080x1920, 30 fps, 2,931 frames, pass |
| a. Audio | present, -15.0 LUFS integrated, true peak -2.3 dBTP, pass |
| a. Size (under 60 MB) | 46.4 MB, pass |
| b. Density | 332 words / 97.7 s = 3.40 words a second, pass |
| b. Silences in the voice over 0.4 s | two: 0.93 s at 54.1 s and 1.21 s at 76.4 s, the two holds, pass |
| b. Cut list | 79 pictures, none over 2.0 s (longest 1.93 s); hold shot 1.52 s; last picture 1.22 s before the end card, pass |
| b. Cuts seen by ffmpeg scene detection | 86 changes; 4 list cuts not seen by the detector (L05b, a push-in on the same door, and L10e, L10f, L11a inside the dark) |
| c. Black frames (d=0.1, pix_th 0.06 and 0.10) | 0, the dark beat included (17 to 22 % of its pixels lie above the threshold), pass |
| c. Frozen frames | 0 at the detector's default and at -60 dB over 0.5 s; at -50 dB over 0.4 s it marks the held end card (95.9 s), pass |
| d. Beat sheet | above; longest gap before line 15 is 6.3 s, pass |
| e. Frames at 0, 1, 2, 3.5 s | read with the script closed, pass (below) |
| e. 2 fps contact sheet | 196 pictures on 7 sheets of the final file, read in full, pass (below) |
| f. Caption words | 332 of 332 equal script_final.md, pass |
| f. Whisper on the final file | base.en: 332 of 332. small.en: 332 script words right and one extra word, "but", at 67.5 s between lines 13 and 14, where the poster flaps and a pluck plays; on the voice alone small.en hears no such word. Pepper 6 times, Mabel 7 times |
| g. Mute test | the headline names the threat at second 0; captions, the note and the poster carry the story; the end card names the series; pass by reading the sheets |

Contact sheet, what was read: faces act in 0.0 s (child: wide eyes, open mouth; Mabel's eyes wide), 31.0 to 32.0 s (the family: Dad's jaw down, the child's hands on her cheeks, the sister pointing), 35.0 s (the brother cheering, mouth wide), 36.5 s (Dad caught, eyes wide), 62.0 s (Dad at the knob), 64.5 s (five faces round the door frame), 72.5 s (the sister saying "Pepper"). The tear: 77.0 to 77.5 s on the child's cheek, again at 78 s. The framed photo is visible before line 13 at 19.6 to 22.9 s, 23.0 to 25.5 s, 29.5 to 30.5 s and 60.0 to 61.0 s. Mabel wears no collar in any picture before 54.1 s (the click sounds at 54.2 s); from then on the red collar is on. The belt is a pale loop round her chest behind the front legs (45.5, 55.6, 60.0, 61.2 s).

## Cold-viewer test (LEAD PLAN point 7)
- (a) Frame 0, sound off: a child with her arms round a brown dog in a dog bed, both wide-eyed, and in front of them on moonlit tiles a red collar arched mid-crawl with its brass tag. Headline A COLLAR CAME FOR OUR DOG, chip FICTION. Who is in trouble and what threatens them are both in the frame.
- (b) First 10 s: cuts at 1.58, 2.74, 3.58, 4.72, 5.44, 6.66, 8.20 and 10.02 s. No picture holds longer than 1.82 s.
- (c) Number words in the final captions: 1 ("Nine years"). "One midnight", "one thing" and "one nail" are not figures.
- (d) The end card promises THE KEY THAT FITS NO LOCK. No script, work order or build task for story 3 exists in the repo at the end of this run; the private ops doc plans it for the slot of 2026-12-08.
- Viewer signal (point 8): story 1 was published on 2026-12-04 18:52 and has no 48-hour read yet. The only signal is the owner's verdict, and this film is written and built against it.

## Safety and originality
Campfire level. The dog is never hurt, choked, dragged or shown in pain: the collar is a loose ring, the belt lies round her chest, in the dark beat nobody struggles and she simply stands up. No child harmed or in danger. No gore. The ghost dog is mist and an outline with no eyes and no teeth. No growl or yelp in the sound. No identifiable real people, logos or known characters, no clock, no moving walls, nothing from another channel. Props: the tag says PEPPER (the story's own pet name), the poster carries no phone number, year, address or real name, the note is the sister's crayon.

## What changed against the work order, and why
1. 79 pictures, not "about 60 to 75": the 2.0 s limit and "every spoken detail gets its own shot" give 79. The mean is 1.21 s, inside the asked 1.2 to 1.8 s.
2. Voice: delivery directions in square brackets were added (the order asked for settings only), tempo sits at the top of the range (1.16) and inner silences are capped at 0.14 s. Reason: the settings alone measured no change, and 332 words did not fit under 100 s at 1.12 with 0.18 s.
3. cuts.py replaces export_cuts.py: one file gives the cut list and the sound events to the picture, the sound and the checks.
4. mux.sh: one gain and a peak limiter instead of loudnorm's second pass (the first encode measured a true peak of +1.3 dBTP). crf 26 (crf 24 gave 66 MB).
5. The hold after line 15 is ONE picture of 1.52 s (the child's tear, Mom behind her with her hand going to her mouth) after Mabel's face, not two quick ones.
6. Last picture: the folded poster lies on the DOOR sill, beside the open door (a second copy lies on the window sill, outside this frame). A vertical frame cannot hold the door, the window and the dog at once.
7. The framed photo hangs on the end wall right beside the door, seen from the front in every door shot (the order said "on the hall wall").
8. The dark beat: for about 0.3 s before the click the collar's own gold light falls on Mabel's face (54.0 s) and shows her calm; the picture is dark again at the click. Everything else is deep blue silhouettes, two pairs of eye-shine and the gold glint.
9. The cellar steps are the house's staircase set, lit cold and seen from above. No separate cellar set was built.
10. Line 19: Mabel pushes the shoebox away herself, with her nose.
11. Line 13: Dad's hand and face are one picture (his face, wide-eyed, the frying pan up); the knob is heard.
12. Kit: `endCard` takes an optional second line for a long title; three night-clothes entries joined CAST; README updated.

## What this run could not judge
- Whether the film is fun, scary or moving to a person. No check here measures that.
- The sound by ear. Nobody listened: the voice's acting, the music and every effect are known only by measurement. The bracket directions may add small breaths or a laugh that no check hears.
- The look inside each platform's player.
- Weaker pictures, named plainly: the scratching door (25.6 s) is mostly a brown door with a moving shadow; hands are round, so a hand to the mouth reads as a ball in front of the face (27.0, 41.0 s); crossed arms read as two balls (90 s); the broken pane is a star-shaped hole; the brother's hoodie burns out white under his flashlight (18.2 s); at 17.5 s the chewed collar hangs from Mabel's mouth as a blue hoop.
