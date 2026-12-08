# Odd Postcards episode 14: the gate near Sopron

Hungarian-Austrian border between Sopron and Sankt Margarethen, 19 August 1989. Scenario OP-F3 (bank round 6, gate 1 passed in this run). Built by the 20:47 run of 2026-12-08 for the 03:30 slot of 2026-12-09, the default film of lab night 3 (the 01:00 film carries the 26e lab shape). File: media/odd_postcards_ep14_sopron_gate.mp4 on the media branch. Title: The Border Guard Who Looked the Other Way.

WHY THIS CARD AND NOT OP-E5: the TODAY line named OP-E5 (the 1947 Krimml pass) on the opening of episode 12. The sources read in this run give documented people (the innkeeper, the guide) but no face-to-face moment at a line in daylight: the pass was crossed at night and the groups "sent back" have no actor and no hour. A daylight block would be invented, so the TODAY line's fallback applied: the best reviewed card with a line and two named sides. OP-F3 passed gate 1 in this run (sources.md, "Why not OP-E5").

## What is in the film
- 58.53 s, 1080x1920, 30 fps, 1,756 frames, H.264 yuv420p and AAC 48 kHz stereo, encoded once at crf 21 preset slow (42.2 MB; crf 19 gave 62.5 MB with SSIM 0.992 against 0.990 at crf 21 versus the master).
- 154 words, 2.70 words a second over the spoken span (0.12 to 57.09 s), 2 spoken numbers (a hundred, six hundred). Last word at 57.09 s, the film ends 1.44 s later.
- Voice: ElevenLabs, the default narrator at tempo 1.05, the colonel's line in the male dialogue voice at 1.0, no fallback, 884 characters for the first take (161 words); the cut of line 9 ran from the local cache.
- Opening: THE HOTEL OPENING with THE LINE AND BOTH SIDES NAMED. A father in a summer shirt with a rucksack pushes a pram at the line, the officer's raised palm in front of the pram, no contact; about 34 to 36 percent of the frame height each; daylight; the dashed line on the road and the fence running away between them; HUNGARY and AUSTRIA by labels and both flags; no strip. Sentence one names who does what to whom in 13 words from 0.12 s. The same two stay closer through two cuts, to 11.36 s; the first wide view at 17.51 s.
- Dialogue: one line, the Austrian gendarmerie colonel's own words from his notes as the Austrian interior ministry quotes them, our translation.
- Hero image: THE TURNED BACKS, one camera move from 31.70 to 44.83 s.
- Never-seen shot: ChatGPT's, the passport and the stamp sharp in the foreground, the focus pulling to the guards and the stream behind them. Grok's pitch was our hero move.
- LOOP: the last shot is the frame-0 camera at the same gate that evening, shut with its new lock, the traveler alone at the line.
- SHARE (LEAD PLAN 27b): at about 33 to 36 s, guards stamping passports with their backs to a crowd pouring past them. Who a viewer sends it to: the friend who says "rules are rules".
- Tone: warm, no weapon on screen, nobody hurt. The traveler appears in the last shot only.

## Checks on the final file
- Loudness -15.6 LUFS integrated, true peak -1.3 dBFS, range 2.2 LU. blackdetect 0 hits. freezedetect (n 0.003, 0.5 s): two holds of 0.57 s, at 12.17 s (the padlock close-up) and 33.57 s (the guards right after the stamp, before the rise).
- 2 fps contact sheet of the final file (118 frames) read in full; frames at 0, 0.5 and 1 s read at full size. Earlier sheets drove these repairs before the full render: frame 0 closer (the pram above the caption band, both flags in), the officer close-up re-aimed so the crowd stands behind him, the turn shot without the visitors' heads, the hero turn re-pathed (one frame looked straight down at the road), the stream made denser, the pram given a hood and a baby, the gate leaf opening toward Austria.
- Two repairs after the full render, spliced in by frame number and read again: the chip "days before the picnic" became "during the preparations" (the source says only that), 11.3 to 17.6 s; the caption "find the key" became "find a key" (what the voice says), 14.9 to 15.5 s.
- A speech recognizer (small.en) hears every script word in the final mix (100 and 600 as figures).
- Every spoken line, caption and word on screen checked against sources.md.
- Cold-viewer test (LEAD PLAN 7), frames 0, 0.5 and 1 s: a man with a rucksack pushes a pram toward a uniformed officer who raises his palm, a dashed line under the pram, HUNGARY and AUSTRIA with their flags, a border fence running away between them, daylight, in motion. Pass.
- LEAD PLAN 27e, watched once at phone size: a stranger stops on frame 0 (a pram against a raised palm at a border reads in one second); the passport-stamping shot is the one a viewer would send.
- Mute test: captions, chip, teal and paper labels, the postcard, the traveler in the last shot.
- Postcard and subscribe line legible at 57.7 s.

## Weak points
- Figures are about 34 to 36 percent of the frame height in frame 0, at the low edge of the rule; the bottom third of frame 0 is road and grass.
- The stamp arm in the hero start is a plain sleeve; the stream is thin in places; one crowd head crosses the bottom edge at 36.5 s.
- The mechanism views from above are olive and plain; the evening grade is light.
- The gate, the fence, the picnic and the uniforms are schematic and not checked against archive photographs.
- How the voice and the mix sound to a human ear.

## Rebuild
`sh engine/setup3d.sh` from the repo root, `npm i three@0.170.0` here, `python3 voice_run.py oddpostcards`, `python3 align.py`, `python3 caps.py` (then words.json line 3 carries "a" for "the", as spoken), `python3 audio.py`, `python3 render.py full 0 29.3 partA.mp4` and `python3 render.py full 29.3 58.54 partB.mp4` in parallel (about 7 minutes on two cores), concat, one encode at crf 21 with `loudnorm=I=-15:TP=-1.5:LRA=11`.
