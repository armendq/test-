# 3D build: Where It Goes ep 16, the bleached yogurt (scenario WIG-B1)

Story Short in the Where It Goes look (same engine and core.js as ep 15): a sealed yogurt pot with a face is the hero, small round people, white and grey daylight sets, one red accent, the dotted red route line, captions as black words on yellow tape at 0.66 of the height, end stamp WHERE IT GOES, then the NEXT tag (WIG-B2, the subway car dropped into the sea).

1. `npm i three@0.170.0`.
2. script.json (gate 2 done with ChatGPT and Grok), then `python3 ../../engine/voice3d.py whereitgoes` (ElevenLabs Matilda, the councillor line on Brian, tempo 1.2 in voice.json).
3. `python3 align.py`, `python3 caps.py 63.3`.
4. film.js keyed to word times with T(line, word). `python3 render.py sheet <name> t1 t2 ...` to check, `python3 render.py full a b partN.mp4` in parts of about 500 frames, then concat.
5. `python3 audio.py`, mux with loudnorm -15 LUFS, final.mp4 with libx264 crf 19.

Media and build outputs are not committed; the hosted file is media/where_it_goes_ep16_bleached_yogurt_3d.mp4 on the media branch.
