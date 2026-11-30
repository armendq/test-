# 3D build: Where It Goes ep 14 (model for later 3D Where It Goes Shorts)

Engine: three.js 0.170 in headless Google Chrome (Playwright, SwiftShader WebGL2), 1080x1920 at 30 fps, about 0.35 to 0.5 s a frame on two cores.

1. `npm i three@0.170.0` in the folder (core.js imports ./node_modules/three/build/three.module.js).
2. Write `script.json` (one string per spoken line). `python3 voice.py af_heart 1.1` writes voice.wav and lines.json. Edit PAUSE and the `say` substitutions (pronunciation fixes such as saw-whet to "saw wet") at the top.
3. `python3 align.py` writes words.json with faster-whisper word times. Expect 0 non-equal blocks.
4. `python3 caps.py` writes captions.json (one or two words at a time, KEY words in gold, NUM merges spoken numbers into figures) and timing.json (`w` maps "line:word" to its start time, `dur` is the film length).
5. Write film.js: one function per shot, cut times from timing.json, picture beats keyed to word times with T(line, word). Flat inked characters are canvas cards (Owl here, Toon in core.js), sets are toon-shaded boxes, cones and spheres.
6. `python3 render.py sheet s1 0 1.2 ...` renders a contact sheet of chosen times. Read it, fix, repeat. Then `python3 render.py full` writes video.mp4 (no audio).
7. `python3 audio.py` writes bed.wav (synthesized music and effects) and mix.wav (bed ducked under the voice).
8. Mux and normalize: `ffmpeg -i video.mp4 -i mix.wav -map 0:v -map 1:a -c:v copy -af "loudnorm=I=-15:TP=-1.5:LRA=11,aresample=48000" -c:a aac -b:a 192k -t <dur> -movflags +faststart out.mp4`, then the PLAYBOOK checks.
