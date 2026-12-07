# Odd Postcards episode 12: the courthouse with two doors

Leszno Street 53/55, Warsaw, 1940 to 1942. Scenario OP-E4. Built by the 20:47 run of 2026-12-07 for the 03:30 slot of 2026-12-08 (the default film of lab night 2; the 01:00 film carries the lab narrator). File: media/odd_postcards_ep12_two_doors.mp4 on the media branch. Title: The Courthouse With a Door Into the Ghetto.

LAST LESSON AND WHAT THIS FILM DOES (LEAD PLAN 8): the last film with a retention read (St Kilda) lost most of its viewers at its first cut, a few seconds in, where the picture turned from the act to set-up (a track along a row of men with labels and a count). Here the same two people stay in the frame, closer, through two cuts to 9.3 s, a documented exchange carries seconds 4 to 9, the fourth shot is still the woman, and the first wide view comes at 12.45 s.

## What is in the film
- 58.03 s, 1080x1920, 30 fps, 1,741 frames, H.264 yuv420p and AAC 48 kHz stereo, encoded once at crf 19 preset slow.
- 154 words, 2.73 words a second over the spoken span, 2 spoken numbers (four hundred thousand, twelve). Number words in the final captions: 2 (the word "one" appears three times as "One June", "one door", "Polish one"). Last word at 56.56 s, the film ends 1.45 s later.
- Voice: ElevenLabs, the default narrator at tempo 1.05, two dialogue lines at tempo 1.0 (a man for the policeman, a woman for the woman), one take, 847 characters, no fallback.
- Opening: THE HOTEL OPENING with THE LINE AND BOTH SIDES NAMED. Two people in a physical block with no contact, about 37 and 39 percent of the frame height, daylight, the doorway and a dashed threshold line between them, COURTHOUSE and WARSAW GHETTO named, the brick wall with wire behind the policeman, no strip. Sentence one names who does what to whom in 13 words from 0.1 s.
- Dialogue: both lines are the woman's own printed account of the exchange (sources.md, W1), in our translation.
- Hero image: THE PASSAGE, one camera move from 35.15 to 51.81 s (door, corridor, far door, open street, rise, look back, both doors from above).
- Never-seen shot: ChatGPT's, the two routes through one building ("she went in", "he went out").
- Loop: the last shot is the frame-0 camera at the same door today. Share: the friend who is a lawyer.
- Tone: the traveler appears in the present-day shot only. The postcard header reads "Postcard from". No emblem, weapon or violence on screen.

## Checks on the final file
- Loudness -15.5 LUFS integrated, true peak -1.2 dBFS, range 2.1 LU. blackdetect 0 hits. freezedetect: one hit, the last 0.57 s (the postcard holds still).
- 2 fps contact sheets of the whole film (117 frames) read in full on the picture before the final render; the final file was then compared with those sheets frame by frame at 2 fps (largest mean difference 3.6 of 255, no frame over the threshold) and the changed stretch (the woman's mouth, 6.55 to 9.33 s) read again on the final file with the frames at 0, 0.5, 1, 2 and 3.5 s and the last frame.
- Cold-viewer test (LEAD PLAN 7), frames 0, 1, 2 and 3.5 s: a woman with a white armband stopped by a policeman's raised palm at a door, COURTHOUSE on her side, WARSAW GHETTO and a brick wall with wire on his, daylight, in motion. Pass. New elements in the first 10 s: 0.0, 1.4 (ring), 2.5 (plate), 3.89 (cut), 4.5 (speech ticks), 5.5, 6.55 (cut), 6.85 (label), 7.5 (her hand to the armband), 9.33 (cut). The end card promises tomorrow and the cadence delivers it.
- A speech recognizer (small.en) hears every script word in the final mix (400,000 and 12 as figures).
- Every spoken line, caption and word on screen checked against sources.md (sections "Final script" and "Words on screen and their claims").
- Postcard and subscribe line read at full size at 57.7 s, both legible.
- Mute test: captions, chip, labels in teal and paper, the traveler and the postcard in the last shot. The traveler is absent from the historical shots on purpose.

## Weak points
- The hero's corridor shows the two walkers very small, and they cross the building fast. Frame 0 and the view of both doors from above read better at phone size than the corridor.
- The course of the wall and the place of the two doors at the two ends of one block are schematic. The caption says so.
- The postcard covers the traveler's head.
- The notice shot and the note shot hold one picture for about 2.5 s each.
- Several labels are small (the armband label, the decree label).
- The stair corner, the queue, the banknote and the couple in the corridor are ours. The memoir says only "in a corner".
- Not checked against archive photographs: uniforms, the facade, the corridor.
- How the voice and the mix sound to a human ear.

## Rebuild
`sh engine/setup3d.sh` from the repo root, `npm i three@0.170.0` here, `python3 voice_run.py oddpostcards`, `python3 align.py`, `python3 caps.py`, `python3 audio.py`, `python3 render.py full` (three parts in parallel took 7 minutes on two cores), then one encode at crf 19 with `loudnorm=I=-15:TP=-1.5:LRA=11`.
