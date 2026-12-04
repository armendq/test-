# The House That Keeps Things, story 1: The Little Shoe (Talewend, fiction pilot)

Built and hosted on 2026-12-04 by the one-off build task (owner order of 14:37: "why not post one now"). NOT scheduled: the chat session inspects the hosted file and posts it (caption and platform data in POST.md, Instagram and TikTok only).

Hosted file: `media/talewend_house_ep01_little_shoe.mp4` on the media branch. 113.4 s, 1080x1920, 30 fps, H.264 + AAC, 51,303,696 bytes.
sha256 `5163d2f913f8b9cb6ead4feac556ddf406b00ef88856b982db61509d52a57fb8`. The raw link returned 200 and the same sha256 after the push.

## Voice
- ElevenLabs, model eleven_v4, series key `house` in engine/voices.json. ONE narrator: the premade voice "Emily" (ID LcfcDJNUP1GQjkzn1xUU), an adult woman, warm and calm. No other key in voices.json uses it. Kokoro fallback af_sarah was not needed: no TTS fallback in this film.
- Why not one of the three IDs the task named: Matilda (XrExE9yKIg1WjnnlVkGX) is the Where It Goes narrator, Sarah (EXAVITQu4vr4xnSDxMaL) its second voice, Laura (FGY2WhTYpPnrIDTdsKH5) the second voice of Fault Frame and Animal Docket. All three sit in voices.json, so the rule "no voice on two channels" skipped them. Tested instead, one line of 77 characters each: Rachel, Serena, Aria, Emily. All four spoke every word right, "Mabel" included. Emily measured the calmest (smallest pitch movement, 4.2 semitones against 4.6 to 5.0) and the warmest (darkest spectrum, centroid 760 Hz against 1,040 to 1,130 Hz), and was not the slowest.
- Tempo 1.04 (limit 1.05). The script has 318 words, not about 300, so two things keep the film inside 100 to 115 s without one changed word: tempo 1.04, and `inner: 0.55` in voice.json, which shortens every silence between two sentences of one line to 0.55 s (voice_run.py; no speech is cut). Pauses after the lines as script_final.md asks: after 4 1.75 s (the taps play alone), after 9 0.75, after 13 1.0, after 15 0.8, after 17 1.6 (the longest), after 20 0.8.
- One retake: line 10. The first take said "name" as "mame" (three Whisper models agreed). `take: {"10": 2}` in voice.json fetched a new take of that line only.
- Result: voice 111.16 s, 318 words, 2.88 words a second. Whisper small.en on the take and again on the final file: 318 of 318 words, the one difference is "eleven" written as "11". "Mabel" heard three times.
- Credits: the month's counter went from 17,890 to 19,164 during this run (four test lines, one full take, one line retaken). Nothing bought, pay-as-you-go untouched.

## Picture
- 60 shots and the end card in 113.4 s: a new picture every 1.85 s on average, the shortest 0.68 s ("turned"). Three run longer than 2.5 s on purpose: the photograph (2.6 s, slow push), the shelf with the other shoe (2.6 s, the hold after line 13) and the shoe at the front door through the seasons (6.1 s, the emotional peak of line 17, where the glass changes every 0.4 to 0.9 s). beats.txt lists every shot with its second.
- The look kit is new and lives in `../kit/` (core.js: light, finishing, captions, cards; cast.js: the family, Mabel, the shoe; sets.js: bedroom, stairs and front door, upstairs hall, kitchen, the house from outside, the keeping shelves). This film adds its own pieces in film.js: the old woman's house, the small house across town, the inside of the shoe, the phone book and map, the suitcases, the loose floorboard.
- Captions: one or two words, Crimson Text bold, white with amber key words, centred at 0.62 of the height. Amber: shoe, midnight, eleven, Tap, pipes, sock, Mabel, out (line 9), name, six, the other shoe, one shoe, anyway, angry, never angry, sixth place, boxes, let it, collar. All 318 caption words equal script_final.md in order (checked by script).
- End card: THE HOUSE THAT KEEPS THINGS / a Talewend story / NEXT / THE DOG'S COLLAR / small word FOLLOW / small word FICTION. It comes 0.1 s after the last word; the film ends 2.5 to 2.7 s after the last word. No spoken ask, no arrow.

## Sound
audio.py synthesizes everything: a soft low room tone, the shoe's taps on wood (42 in all: 36 steps, three under the spoken taps, and the three after line 4 that play alone and clear), one floorboard, Mabel's low growl, a door latch (the brother's door, the old woman's door), one quiet warm chord at the shelf (F, C, E, A), the same chord small at "never angry" and opened out under the seasons, three soft notes as the sixth plate goes down, a low breath under the last door. Small real-world touches beyond the work order's list, all quiet: cardboard and paper, the plate, footsteps of the family. No music bed, nothing playful. Voice about six times the level of the bed while she speaks.

## Steps to rebuild
1. Repo root: `sh engine/setup3d.sh`. Here: `npm i three@0.170.0`.
2. `python3 voice_run.py house` (script.json, voice.json; raw takes are cached in .ttscache, not committed), `python3 whisper_check.py`, `python3 align.py`, `python3 caps.py 113.4`.
3. film.js keyed to word times. Stills: `python3 render.py sheet <name> t1 t2 ...`. Kit test pages: `FILM=../kit/test_cast.js python3 render.py sheet t 0 1 2` and `FILM=../kit/test_sets.js ...`.
4. Full render in five foreground parts of 4 to 6 minutes (0.38 to 0.54 s a frame): `python3 render.py full 0 23.1 partA.mp4`, `23.1 44.7333 partB.mp4`, `44.7333 66.5 partC.mp4`, `66.5 92.2 partD.mp4`, `92.2 113.4 partE.mp4`, then concat to video.mp4 (3,402 frames).
5. `python3 export_cuts.py` (cuts.json: the film's own cut and step times), `python3 audio.py`, `./mux.sh 25` (x264 slow crf 25 after a light hqdn3d, AAC 192k, two-pass loudnorm).

## Checks on the final encoded file (work order point 9)
- Length 113.4 s (window 100 to 115). 1080x1920, 30 fps, 3,402 frames. Audio present: AAC stereo 44.1 kHz.
- Loudness -15.0 LUFS integrated, true peak -1.8 dBFS (target -15, peak under -1.5).
- Black frames: 0 (blackdetect d=0.1, pix_th 0.06 and 0.10). The darkest picture is the cold house of line 16, mean luma 11.8 of 255.
- Frozen frames: 0 with ffmpeg's freezedetect at its default and at -60 dB over 0.5 s. A second test that ignores grain (6 pictures a second, blurred) finds no run over 0.5 s without change. At -50 dB the detector marks 0.43 s of the end card, which is a held card by design.
- Frames at 0, 1, 2 and 3.5 s read with the script closed, and a 2 fps contact sheet of the final file (227 pictures) read in full: every shot shows what beats.txt says, no broken frame.
- Captions: 318 of 318 words equal the script. End card legible at phone size.
- Mute test: the headline names the story at second 0, the amber key words carry it, and the end card names the series and "a Talewend story".

## Cold-viewer test (LEAD PLAN point 7)
- (a) Frame 0, sound off: a child hides behind her blanket, a small shoe walks alone across her floor in a blade of light, the headline says A SHOE WALKED INTO MY ROOM. A person and the thing that frightens her are both in the frame.
- (b) First 10 s: cuts at 1.8, 3.6, 4.9, 6.2, 7.4, 8.8 and 10.2 s. No picture holds longer than 2 s.
- (c) Number words in the final captions: 2 (eleven, six). "One small brown shoe", "one shoe", "first" and "sixth" are not figures.
- (d) The end card promises THE DOG'S COLLAR. That story is named in script_final.md and CONCEPT.md. This run built story 1 only: no script, work order or slot for story 2 exists in the repo yet.
- Viewer signal (point 8): first film of the series, so no lesson exists to apply.

## Safety and originality
Campfire-level only: a shoe that walks, a dog that growls once, one closed door. No gore, no child harmed or in danger on screen, nothing aimed at small children. Our own cast and house. No block figures, no orange hoodie, no yellow raincoat, no logos, no known character, no moving walls, no clock anywhere. The name inside the shoe is an unreadable scrawl. The map and phone book show no real place or number.

## What changed against the work order, and why
1. Voice ID: none of the three named candidates was free (see Voice).
2. Line 10 retaken once; inner pauses capped at 0.55 s; tempo 1.04. Reason: 318 words in a 115 s window.
3. Five pictures added to the work order's list so every spoken detail has its own shot: the framed photograph and the old woman at her window (line 11), her face in the armchair with the shoe and the cold dark house (line 16), the two shoes side by side on her shelf ("It was never angry"). The seasons shot then carries the second sentence of line 17.
4. Sunday follows the order of the narration (gate, table, Mabel), not the order of the list (gate, Mabel, table).
5. The end card also carries the small word FICTION (CONCEPT rule 10).
6. Captions are set in a serif, so the series never looks like Odd Postcards (white and yellow sans at 0.60).
7. Encode: a light denoise before x264. With the full film grain the file was 137 MB at crf 23; the hosted file is 51 MB at crf 25.
8. A folder-local .gitignore keeps audio, video, stills, the TTS cache and node_modules out of commits.
