# Fault Frame 5: the London Millennium Bridge, 2000 (FF-M1)

Built 2026-12-04 by the 16:38 run from faultframe/ep04_ariane5 (core.js, render.py, align.py unchanged; caps.py with this film's key words; film.js and the effect timeline of audio.py written new). Script, voice, lines.json, words.json, captions.json and timing.json were final before the build and were not touched.

1. Voice: ElevenLabs Alice, tempo 1.14, final take 59.95 s, 146 words, 13 lines. Last spoken word ends 58.35 s (energy of voice.wav: last sample above 1 % of the peak at 58.355 s; Whisper puts the end of "upright" at 57.92 s).
2. `python3 caps.py 61.3 58.45`: film 61.3 s, end card from 58.45 s, 90 caption chunks, 28 orange (31 %). Not rerun in the build: the key set already gives about a third.
3. film.js: one 3D set (bench river with two banks and ramps, makeDeck: a slim deck in 32 segments that bows sideways as a half sine, low orange side cables and rails, two Y piers that lean with it, a pool of 44 white peg walkers, two gates with the sign BRIDGE CLOSED, sensor boxes with orange leads, dampers) and a second small set for the 1975 film (a box-girder road bridge on slab piers with 58 pegs). 2D overlays on the canvas: headline, masthead, SWAY dial, the two check cards, film strip, manuals, chart, footprints and arrows drawn on the deck plane (`onDeck`), the two panels of shot 12, stamp, end card. `swayCrowd` (people being shaken: lean, legs astride, an arm to the rail) and `walk` (a real gait: footfall k of a walker lands at `footfallT`, prints and sounds use the same times).
4. Contact sheets and full-size frames with `python3 render.py sheet|frames ...`: five rounds (first look, cameras and layout, shots 11 and 12, the half-second sheets of the whole film, the encoded file). A first full render was replaced after its cold-viewer read: at the left end of the swing the crowd of shot 1 ran out of the frame and the tag HOLDING THE RAIL crossed x 1020, so parts 1 and 2 were rendered again.
5. `python3 render.py full 0 21 part1.mp4`, `21 42 part2.mp4`, `42 61.3 part3.mp4` (foreground, 4 min 15 s, 4 min 24 s, 4 min 48 s; 0.40 to 0.50 s a frame, shot 12 0.9 s a frame because it renders the set twice), `ffmpeg -f concat -safe 0 -i parts.txt -c copy video.mp4`: 1839 frames.
6. `python3 audio.py`: bed.wav and mix.wav (A minor bed, effects on visible events, voice 11.1 dB over the bed while speaking).
7. Mux as in episodes 3 and 4:
   `ffmpeg -i video.mp4 -i mix.wav -c:v copy -af loudnorm=I=-15:TP=-1.5:LRA=11 -c:a aac -b:a 192k -ar 44100 -t 61.3 -movflags +faststart final.mp4`
   `ffmpeg -i video.mp4 -c:v libx264 -preset veryslow -tune animation -b:v 1800k -maxrate 3600k -bufsize 9000k -pass 1 -passlogfile p -pix_fmt yuv420p -an -f mp4 /dev/null` (68 s)
   the same with `-pass 2`, `-i mix.wav`, `-af loudnorm=I=-15:TP=-1.5:LRA=11 -c:a aac -b:a 128k -ar 44100 -t 61.3 -movflags +faststart web.mp4` (3 min 50 s).

Do not commit node_modules, part1 to part3.mp4, video.mp4, final.mp4, bed.wav, mix.wav or voice.wav. The hosted file is web.mp4. Real media: none; everything is drawn in three.js and the sound is synthesized.

## Cuts (0.12 s before each line start)

s01 0.00 · s02 4.895 · s03 9.616 · s04 14.543 · s05 18.647 · s06 24.898 · s07 28.456 · s08 31.943 · s09 35.515 · s10 40.279 · s11 44.103 · s12 49.686 · s13 54.225 · end card 58.45 · end 61.30.

## Checks on web.mp4 (sha256 3b78a306a571d85cc58241a111aae81d444b0faaaad72047bf3ed91a350c0d0c)

- ffprobe: h264, yuv420p, 1080x1920, 30 fps, 1839 frames, video 61.300 s, audio (AAC, 44.1 kHz, stereo) 61.300 s, 14,795,646 bytes (14.8 MB), 1.93 Mbit/s.
- ebur128: integrated -15.4 LUFS, loudness range 1.3 LU, true peak -1.4 dBFS.
- blackdetect d=0.1 pix_th=0.06: 0.
- freezedetect n=0.001 d=2.0: nothing, in the first 10 s or anywhere else.
- End card, measured on the frames of web.mp4: the dimmed model from 58.467 s, the stamp ERROR FOUND with its two lines first visible at 58.533 s and at rest from 58.667 s, alone until 59.833 s; the NEXT card first visible at 59.867 s, the counter bar at 59.933 s, both at rest from 60.2 s. The film ends 2.95 s after the last word (58.35 s).
- final.mp4 (video copied at crf 14) is 101.8 MB: over 95 MB, so only web.mp4 is a file to host.

## Cold-viewer test (LEAD PLAN point 7) on web.mp4, frames cold_0.00, cold_0.50, cold_1.00, cold_2.00, cold_3.50.jpg

- 0.00 s: a footbridge deck with orange rails seen along its length from above, pushed to the right of its dashed white rest outline over a blue river; about thirty white peg walkers on it, leaning, legs astride, several with an arm stretched to the rail; the orange double arrow SIDEWAYS across the deck under the caption; headline MILLENNIUM BRIDGE, 2000 / IT SWAYS UNDER / ITS OWN WALKERS; caption "A brand-new". People in trouble and the reason to stay are in the frame. Pass.
- 0.50 s: the deck passes through its rest line on the way left, the crowd comes upright, arms still on the rails.
- 1.00 s: the deck far to the left of its outline, the whole crowd leaning; caption "bridge is".
- 2.00 s: the deck back to the right; a walker at the right rail with an arm out, an orange ring on the hand and the tag HOLDING THE RAIL; caption "sideways".
- 3.50 s: both tags: HOLDING THE RAIL and FEET WIDE with a white ring round a walker's spread feet; caption "gripping the".
- First 10 s, new elements: 0.00 frame 0; 0.86 to 1.20 a walker steps to the rail and grips it, tag HOLDING THE RAIL 1.20; 2.25 to 2.55 a walker's stance widens, tag FEET WIDE 2.40; 3.50 the swing widens, the SIDEWAYS arrow grows 3.60; cut 4.895 (lower and closer at the ramp), SWAY dial 4.975; group 1 steps on and the needle climbs 5.85; tag UP TO 2,000 ON THE DECK AT ONCE 6.95; group 2 and the needle 7.45; tag OPENING DAY, 10 JUNE 2000 8.30; group 3 and the needle into the red 8.85; cut 9.616. Longest hold without a new element: 1.30 s (3.60 to 4.895). The deck swings the whole time (one swing in 1.7 s).
- Number words in the final captions: 2 (nineteen seventy-five, two). "few" and "enough" are not numbers.
- The end card promises the Vasa (FF-V1) for tomorrow; its stability-test account was confirmed on the Vasa Museum's pages (sources.md).
- Viewer signal (point 8): the last lesson is the read of episode 1 (the steepest drop at about second 5, at the cut from the opening picture to a wide shot with a date and a number). This film keeps the walkers and the swaying deck in the frame through 9.6 s, brings the date only as a small tag at 8.3 s and holds no picture longer than 1.3 s without a new element in the first 10 s.

## Every text on screen, shot by shot (checked on full-size frames of web.mp4 against beats.txt)

Masthead from 4.9 to 58.45 s: FAULT FRAME No. 5 (series furniture, as in episode 4).
- s01: MILLENNIUM BRIDGE, 2000 / IT SWAYS UNDER / ITS OWN WALKERS (headline, to 5.0 s); SIDEWAYS; HOLDING THE RAIL (1.2 s); FEET WIDE (2.4 s).
- s02: SWAY (dial, no figures); UP TO 2,000 ON THE DECK AT ONCE (6.95 s); OPENING DAY, 10 JUNE 2000 (8.3 s).
- s03: DESIGN PREDICTION: UP AND DOWN; AS PREDICTED with a green tick (13.56 s).
- s04: SIDEWAYS PUSH OF A CROWD with an empty dashed red box; NO CALCULATION (16.50 s).
- s05: AUCKLAND HARBOUR BRIDGE, 1975 (19.88 s); FILMED: SWAYING SIDEWAYS UNDER A CROWD (22.60 s).
- s06: BRIDGE DESIGN (three spines); NOT WIDELY PUBLISHED (25.34 s); NOT KNOWN TO PRACTISING / BRIDGE ENGINEERS (ARUP, 2001) (26.32 s).
- s07: BRIDGE CLOSED (the sign on the gate); OPENED 10 JUNE, CLOSED 12 JUNE 2000 (28.84 s).
- s08: CROWD TESTS ON THE DECK, FROM JULY 2000 (33.16 s).
- s09: SWAY; WALKERS ON THE DECK; ENOUGH WALKERS; A CRITICAL NUMBER, ARUP; SCHEMATIC. No figures on the axes.
- s10: none.
- s11: BALANCE STEPS PUSH WITH THE SWAY (46.72 s); ARUP, 2001: WALKERS FALL INTO STEP WITH THE DECK (47.5 s).
- s12: IN STEP; OUT OF STEP; 2021 STUDY (MODEL): / IN STEP OR NOT, THE SWAY GROWS (50.58 s); SCHEMATIC.
- s13: FIXED BY 2002: 37 VISCOUS DAMPERS / PLUS TUNED MASS DAMPERS (57.29 s).
- End card: ERROR FOUND; UP-AND-DOWN STEPS: / PREDICTED; SIDEWAYS CROWD FEEDBACK: / NOT ACCOUNTED FOR; FAULTS FOUND: 5; NEXT FAULT TOMORROW; A WARSHIP THAT SAILED / AFTER FAILING ITS TEST; 1628; SUBSCRIBE.
Nothing else is written on screen: no millimetres, no 166, no money, no 0.7 Hz, no "resonance", no count of test walkers. The bench carries no title block in this film.

## Where the picture differs from beats.txt

- s01: the SIDEWAYS arrow lies across the near deck under the caption bar (y about 1380), not beneath the deck.
- s04: the deck is seen from above and behind (steep), not straight down, so the walkers keep a body.
- s05 and s06: the film strip and the manuals are 2D drawings over the graphite grid; the road bridge inside the frame is a 3D model. In s06 a faint grey dotted line shows where the link would have led; the orange dashes stop half way and three of them drop off.
- s08: "counted" is a dashed white bracket round a group of twelve pegs; no count on screen. The gate is out of this frame.
- s11: the camera is tipped about 15 degrees from the vertical. The sum arrow sits in a dark strip under the caption bar, points the way the deck is moving and grows through the shot. An orange arrow fades when the deck turns round, so the arrows on screen agree with the deck's motion. The step phases of the five walkers were searched so that every half swing has three to five balance steps.
- s12: two renders of the same model in two panels. Six step lights in each panel (one per front walker, lit at each footfall) show the rhythm without a word: together above, scattered below.
- s13: the dampers come in at 57.19 s ("stay"), 0.47 s before "upright", so the tag stands 1.2 s before the end card.

## Build lessons

- A deck that bows as a half sine (fixed at the banks, widest at midspan) reads as sideways from any camera that looks along it; a dashed white rest outline drawn in 2D from projected points makes the offset readable in a still frame. Pick the swing so that both ends of it stay in the frame: with the camera 0.9 beside the axis and a swing of 0.42 the crowd left the frame on one side; 0.5 beside and 0.38 holds.
- White pegs need a dark deck (#566170); on a light deck they vanish from above.
- A walker seen from straight above is a disc. Tip the camera 15 degrees and use a long lens (fov 24) and it stays a figure while the deck still runs straight up the screen.
- Arrows that outlive the half swing they belong to contradict the picture. End them at the reversal.
- Footprints and arrows drawn with a canvas transform built from three projected points (`onDeck`) lie on the deck in any camera, at the cost of three projections per mark.
- Two panels from one set: render, `drawImage` the middle band of the WebGL canvas into the panel, pose the set again, render again. The band has the aspect of the panel, so nothing is scaled up.
- `ctx.filter` on five film frames a frame cost nothing measurable; the second scene render in shot 12 doubled that shot's time.
- Tags anchored to a figure on a swinging deck swing too: clamp their x and y (HOLDING THE RAIL crossed x 1020, FEET WIDE went under the caption bar before the clamp).
- Check the encoded file at the far ends of every swing, not at round seconds.

## Not checked

- Nobody listened to the sound. Levels are measured; the effect times come from the same constants as film.js.
- Motion was read from frame strips (every 0.2 to 0.5 s), not played back.
- The detail that the wider footprint lands on the side the deck is moving to follows beats.txt; it was not checked against the 2021 paper beyond the direction of the net push (with the deck's motion, sources S1 and S6).
- At the left end of the swing (about 0.95, 2.65 and 4.35 s) one or two pegs below the caption bar touch the left edge of the frame. The stamp ERROR FOUND spans about x 47 to 1033, as in episode 4.

## Main session, after the build (2026-12-04, about 18:16 to 18:25 Prague)

- Measured again on web.mp4: 61.300 s, 1,839 frames, 1080x1920, 30 fps, audio 61.300 s, 14,795,646 bytes, -15.4 LUFS, true peak -1.4 dBFS, 0 black frames, freezedetect (2 s) nothing. sha256 3b78a306a571d85cc58241a111aae81d444b0faaaad72047bf3ed91a350c0d0c.
- Frames at 0, 1, 2 and 3.5 s pulled fresh from web.mp4 and read with the script closed, then a 2 fps sheet of the whole file (123 tiles) and nine full-size frames (7.5, 12, 27, 38.8, 47.8, 52.5, 57.7, 59.3, 60.8 s). Frame 0 passes the cold-viewer test: a crowd of pegs leaning on a deck pushed off its dashed rest line, the SIDEWAYS arrow, the headline. Every tag and card on the sheet sits in beats.txt and sources.md. The end card sits where episode 4's sits (compared frame against frame).
- Sound: nobody listened. Whisper (base.en) on the mixed audio of web.mp4 heard all 146 script words (142 exact tokens; the three differences are "brand-new", "up-and-down" and "1975" written another way).
- Hosted as media/faultframe_ep05_millennium_bridge_2000.mp4 (media branch): raw link 200, same sha256. Metricool's copy: same sha256.
- The caption gained one sentence after scheduling (the post was updated in place, same media and time): the footprint pattern is schematic and shows the direction of the net push, not measured steps.
- Weak spots kept as they are: shot 6 leaves the lower half of the frame empty; in shot 11 the pegs are small from above and the prints and arrows carry the picture.
