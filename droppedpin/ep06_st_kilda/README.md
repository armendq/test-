# Odd Postcards 6: St Kilda, 1877 (scenario OP-D1)

Title: The Rescue Letter Posted Into the Atlantic. Slot: 2026-12-05 03:30 Europe/Budapest. File: media/odd_postcards_ep06_st_kilda.mp4 (media branch). Folder and file carry 06, the postcard carries no number.

Run of 2026-12-04 20:47 Prague. Sources, copy check, gate 2 and picture notes: sources.md. Shots as built: beats.txt. Review request and answers: gate2_request.txt, gate2_answers.md.

## What verification changed

The card had a toy boat leaving a cliff. The record has a lifebuoy from the wreck with a bottle lashed to it and a small sail, thrown into the sea. The log canoe left later and landed after the rescue. The film follows the record. The two spoken lines of the stranded man are his own printed words (1878). No name and no likeness.

## Viewer signal (LEAD PLAN point 8)

Last lesson, from the 48-hour read of the Baarle film: the steepest drop after second 3 fell at the cut from the people to an overhead street with a date and labels. A second step fell at a map with a counter.

What this film does about it: the men stay in the picture through second 9.8. The camera follows the lifebuoy for about one second, then pulls back to the men watching it go. The first map comes at 35.6 s and the second at 49.25 s, each after a shot with people, and the traveler stands on the second map.

## Final-file checks (step 6), all on the encoded file

- 63.33 s, 1080x1920, 30 fps, h264 yuv420p, AAC 48 kHz stereo, 36.2 MB. Encoded once at crf 19, preset slow.
- Loudness -15.1 LUFS integrated, true peak -1.2 dBFS, loudness range 1.9 LU.
- blackdetect: 0 black segments.
- Frames at 0, 0.5 and 1 s read at full size. A 2 fps contact sheet (127 frames) read in full. The night part of the hero move was rebuilt once after that read (moon and torn cloud brought into the frame). The rebuilt file was compared with the read one frame by frame at 2 fps: only 29.5 to 32.5 s differ, and those frames were read again.
- A speech recognizer hears all 163 script words in the final mix ("lifebuoy" as "life buoy", "too" as "two"; the captions show the script spelling).
- Every spoken line, caption and on-screen text checked against sources.md (the "Used" column lists each one).
- 163 words (bar: 145 to 165). 2.6 words a second. Spoken numbers: 3 (nine, nine, half an hour).
- Voice: ElevenLabs, narrator Liam at tempo 1.04, the stranded man's two lines Callum at tempo 1.0. No fallback.
- Last word ends at 61.88 s. The postcard is up from 60.34 s. The subscribe line fades in after the last word. The film ends 1.45 s after the last word.
- Faces against the caption band (60 percent of the height): checked on every shot. The surf watchers sit at about 70 percent.
- Postcard and subscribe line legible at full size: "Greetings from ST KILDA", "Post office: the Atlantic", "Scotland, 1877", postmark ST KILDA 1877, "NEXT POSTCARD TOMORROW · SUBSCRIBE".
- Mute test: the headline, the labels and the captions carry the story without sound. The traveler in the yellow raincoat is in frame 0, the row, the launch, the boarding, the surf, the map, 1885 and the last shot.
- No identifiable real person, logo, artwork or lyric on screen. No injury or body on screen. The seven men lost with the ship are stated in the caption.

## Cold-viewer test (LEAD PLAN point 7), frames at 0, 1, 2 and 3.5 s read with the script closed

- (a) Frame 0: a crowd of wet, worried men on dark rocks in the rain, a lifebuoy with a bottle and a sail held over their heads, the headline "STRANDED. HIS ONLY POSTBOX: THE SEA". People and the danger are in the frame. Pass.
- (b) First 10 s: the throw (0.3 s), the splash (1.2 s), the label (2.0 s), the pull back to the men (2.3 s), the cut to the row (4.45 s), two labels (about 4.9 and 6.4 s), the count badges 1 to 9 (from 7.4 s), the cut to the street (9.8 s). The longest stretch without a new element is about 1.5 s. Pass.
- (c) Number words in the final captions: 3 ("Now nine", "9 days", "Half an hour"). "One morning" is not counted: it states no figure.
- (d) End card: "NEXT POSTCARD TOMORROW · SUBSCRIBE". The cadence is one film a day; the next card in the bank is OP-D2 for 2026-12-06.

## Hero image

Designed before the script: the lifebuoy on a night swell, the island behind it with one signal fire, one continuous move from the landing to the Orkney shore with DAY 1 to DAY 9. It is in the film from 26.95 to 35.6 s.

Weaker than planned: the night part is dark at phone size and the lifebuoy is small in it (a dashed ring marks it). Frame 0 and the boarding shot at the ship's side are the stronger pictures of the sheet. The swell does not read "as tall as a church".

## Other weak points

- 1.0 to 2.3 s: the lifebuoy is alone on the water before the men come back into the frame.
- The stranded man's face touches the right edge in the telegraph shot.
- The last shot is wide: the traveler is small under the postcard.

## Build notes for the next film

- MeshToonMaterial has no flatShading. The sea and the land are non-indexed geometry with computed normals (sets.js: makeSea, makeLand).
- The far shore sits 1,000 units away (ORK) so the island never shares a frame with it. The sky domes, the moon and the clouds follow the camera (film.js: shoot).
- A camera that looks toward +z puts +x on the left of the screen.
- A group at a rock edge: offset the feet toward the camera (SD in the opening) so the sea shows in frame 0.
- Surf sprites near the lens read as grey fog: keep them small, without fog, or hide them per shot.
- Do not import align.py from another script: it runs and rewrites words.json.
- The recognizer cannot open a file path in this image (PyAV mismatch): read the wav with soundfile and pass the array, as align.py does.
- Two-pass loudnorm: measure with -hide_banner -nostats (not -v error) or the JSON does not print.
