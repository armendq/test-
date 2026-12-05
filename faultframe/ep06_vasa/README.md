# Fault Frame 6: the Vasa, 1628 (FF-V1)

Built 2026-12-05 by the 16:38 run from faultframe/ep05_millennium (core.js, render.py, align.py unchanged; caps.py with this film's key words; film.js and the effect timeline of audio.py written new). First Fault Frame film on the free Kokoro voice (LEAD PLAN 14a).

1. Voice: `python3 ../../engine/voice3d.py faultframe` printed "engine: Kokoro by series setting (voices.json "engine": "kokoro"), no ElevenLabs credits used. This is not a fallback." bf_isabella narrator, bm_lewis for line 5. The series speed 1.1 ran 50 s for 167 words (3.35 words/s, too fast for the 58 to 64 s range and for dubbing), so voice.json sets speed 0.93 for this film plus longer pauses at the turns: 57.88 s, 2.96 words/s. Whisper heard all 167 words (sails/sales, heels/heals and harbour/harbor are spelling only). Last word ends 56.28 s (voice energy).
2. `python3 align.py`, then `python3 caps.py 59.2 56.38`: film 59.2 s, end card from 56.38 s, 97 caption chunks.
3. film.js: three sets. HARBOUR: a miniature warship built from 45 hull stations of one midship profile (0.55 below the waterline, 1.05 above, a stern castle to 1.65), vertex colours (tar, wood, red upper works), 44 open gunports with lids and barrels, three masts, four sails that open, rigging; a stone quay with bollards and mooring lines; the harbour water as an opaque plane, so everything below the waterline is hidden while she sinks. INQ: a table with the ship's plan and seven peg witnesses. TANK: the same midship profile extruded as a section with guns, mast and ballast stones, floating in a glass tank; the 2D fills of shots 14 use the same profile points, so the drawing sits on the model at any heel. Pegs (makePeg/setPeg) run with a gait (run 0.85 s, turn 0.3 s, an arrival at a rail every 1.15 s, the fifth at "stop"); the roll follows the crowd with a 0.32 s lag and grows to 0.2 rad.
4. Contact sheets and frames with `python3 render.py sheet|frames ...`: four rounds before the full render (first look; cameras of shots 1, 2, 4, 9, 10, 11; the master's tag and the mechanism shot; the loop cut moved to "Thirty" so the tipped section stays on screen to 53.6 s).
5. `python3 render.py full 0 20 part1.mp4`, `20 40 part2.mp4`, `40 59.2 part3.mp4` (foreground, 3 min 8 s, 2 min 26 s, 2 min 13 s), concat: 1776 frames.
6. `python3 audio.py`: bed.wav and mix.wav (G minor bed, effects on visible events: running steps and rail thuds on the test schedule, creaks, the stamp, a salute boom, wind on each gust, water pouring in, the sinking rumble and bubbles, knocks at the inquest, paper and stamps on the testimony), voice 11.1 dB over the bed while speaking.
7. Two-pass encode: `ffmpeg -i video.mp4 -c:v libx264 -preset medium -tune animation -b:v 1800k -maxrate 3600k -bufsize 9000k -pass 1 -passlogfile p -pix_fmt yuv420p -an -f mp4 /dev/null`, then pass 2 with `-i mix.wav -af loudnorm=I=-15:TP=-1.5:LRA=11 -c:a aac -b:a 128k -ar 44100 -t 59.2 -movflags +faststart web.mp4`.

Do not commit node_modules, part1 to part3.mp4, video.mp4, bed.wav, mix.wav, voice.wav, sheets or frames. The hosted file is web.mp4. Real media: none; everything is drawn in three.js and the sound is synthesized.

## Checks on web.mp4 (sha256 435f64d5f097017715f91e5299365ec51ef09900b6644d050f8a31fca5da3f85)

- ffprobe: h264, 1080x1920, 30 fps, 1776 frames, video 59.200 s, audio AAC 44.1 kHz stereo 59.200 s, 14,157,963 bytes.
- ebur128: integrated -15.2 LUFS, loudness range 1.8 LU, true peak -1.2 dBFS.
- blackdetect d=0.1 pix_th=0.06: 0. freezedetect n=0.001 d=2.0: nothing.
- End card: ERROR FOUND from 56.43 s, alone to 57.78 s; NEXT card and counter from 57.78 s; the film ends 2.92 s after the last word.
- Contact sheets of web.mp4 at 2 fps (118 frames) read in full; every caption, tag and number checked against sources.md.
- Words 167, 2.96 words a second over the voice. Number words in the final captions: 3 (Thirty, thirty, Thirty).

## Cold-viewer test (LEAD PLAN point 7) on web.mp4, frames cold_0, cold_0.5, cold_1, cold_2, cold_3.5

- 0.00 s: the whole warship at a stone quay, thirty white pegs running across her deck, headline VASA, STOCKHOLM, 1628 / THE SAFETY TEST: / 30 MEN RUNNING, caption "Thirty men". People and the odd act are in the frame. The danger (she rolls) reads from 1.2 s on the ROLL dial and from the heel; a still frame alone shows the crowd on a moored ship. Pass.
- 0.5 and 1.0 s: the pegs mid-run; 1.2 s the ROLL dial pops; 2.0 s the needle swings; 2.4 s RAIL TO RAIL; 3.5 s the heel at its widest so far.
- First 10 s, new elements: 0.0 frame 0; 1.2 dial; 2.4 RAIL TO RAIL; 3.6 the crowd hits the rail, deepest heel so far; 4.21 cut (lower and closer); 5.1 rings on the gunports and GUNPORTS; 6.17 TEST STOPPED; 7.2 FEAR tag; 8.40 cut (wide, she comes upright); 8.8 THE KING'S NEWEST WARSHIP. Longest hold without a new element: 1.8 s (2.4 to 4.2, the crowd running the whole time). No date or number card before 9 s.
- The end card promises Genesis (FF-N1) for tomorrow; its core fact was read in the NASA Mishap Investigation Board report (sources.md). Episode 7 belongs to the 16:38 run of 2026-12-06.
- Viewer signal (point 8): the last read on this channel is Fault Frame 2 (steepest drop at about 0:05 to 0:09). This film keeps the running men and the rolling ship in the frame through 8.4 s and changes the picture at least every 1.8 s.

## Where the picture differs from the planned beats

- Shot 5 (the order) and shot 6 merged: one shot from above the quay with the card and the SAIL ANYWAY stamp.
- The cross-section shots (ChatGPT's) replaced the plan's separate "ship's plan" shot: the four testimony sheets sit around the floating section.
- The tipped section stays on screen into line 16 to 53.6 s; the loop starts at "Thirty".

## Build lessons

- A hull from one profile scaled per station (width, depth, sheer) gives a believable ship in 40 lines, and the same profile extruded gives the matching cross-section for the mechanism shot.
- An opaque water plane hides the hull below the waterline for free; the sinking needs no clipping.
- localToWorld after posing needs updateMatrixWorld(true) before the render, or the mooring lines lag a frame.
- A camera near the quay must stay outside the quay box once the ship has sailed off: the first render of shot 9 put the camera inside the stone.
