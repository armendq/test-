# 3D build: Where It Goes ep 15, the burned life savings (scenario WIG-B3)

First Strategy v3 story Short of Where It Goes (60 s). Same engine as ep 14 (three.js 0.170 in headless Chrome), with the Where It Goes signature from STATE.md: captions as black words on yellow tape at 0.66 of the height (core.js `drawCaption`), white and grey daylight sets, one red accent, the hero object with a face (a banknote with a face in the oval, no portrait), small round people (examiner in orange), the dotted red route line, end stamp WHERE IT GOES.

1. `npm i three@0.170.0`.
2. script.json, then `python3 ../../engine/voice3d.py whereitgoes` (ElevenLabs Matilda, examiner line on Sarah, tempo 1.2 in voice.json).
3. `python3 align.py`, `python3 caps.py 63.8` (film length = last word + about 2.5 s end card).
4. film.js: 13 shots keyed to word times with T(line, word). `python3 render.py sheet <name> t1 t2 ...` to check, `python3 render.py full a b partN.mp4` in parts, then concat.
5. `python3 audio.py` (synthesized music and effects, ducked under the voice), mux with loudnorm -15 LUFS, encode final.mp4 with libx264 crf 19.

The media and the build outputs (voice.wav, video.mp4, mix.wav, final.mp4) are not committed; the hosted file is media/where_it_goes_ep15_burned_savings_3d.mp4 on the media branch.
