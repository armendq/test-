Dropped Pin: pilot of a second series in the "v3" production class. Not a posted series yet.

Idea: one real place with one impossible-sounding fact, told as a 55 to 65 second cartoon story.
Signature: a toy globe, a pin drops, the camera dives into a miniature 3D world. A traveler in a yellow raincoat is the recurring flat inked character.

Build (ep01_point_nemo)
- npm i three@0.170 in the film folder. Needs Google Chrome, playwright (Python), kokoro-onnx, faster-whisper, scipy, soundfile, Pillow, ffmpeg, the Inter font.
- python3 voice.py af_bella 1.0     narration per line, voice.wav and lines.json
- python3 align.py                  word times from speech recognition, words.json
- python3 caps.py                   captions.json (one or two words) and timing.json (word times for picture beats)
- python3 audio.py                  bed.wav (synthesized music and effects) and mix.wav
- python3 render.py sheet name t1 t2 ...   contact sheet of single frames
- python3 render.py full 0 28 part1.mp4, then 28 55.5 part2.mp4, concat, mux with mix.wav (loudnorm I=-15, TP=-1.5)
- Rendering: three.js in headless Chrome on SwiftShader, about 0.4 s per 1080 x 1920 frame on 2 CPUs.

Files: core.js (renderer, toy materials, character rig, captions), sets.js (globe, ocean, spacecraft, seabed), film.js (shots and timeline), sources.md (facts).
Rules: own cast, own stories, own shots. Facts from primary sources. Captions at 60% height, faces above 52% or below 66%.
