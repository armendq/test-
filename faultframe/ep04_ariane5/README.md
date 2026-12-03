# Fault Frame 4: Ariane 5 flight 501, 1996 (FF-A5)

Built 2026-12-03 by the rerun of the 16:38 fire from faultframe/ep03_gimli (core.js, render.py, align.py unchanged; caps.py with this film's key words).
1. `python3 ../../engine/voice3d.py faultframe` (ElevenLabs Alice, tempo 1.14, no fallback): 152 words, last word ends 59.06 s, 2.58 words/s. The take ran in the window at once, so no pause trim.
2. `python3 align.py`, `python3 caps.py 62.0` (end card from 59.16 s, film 62.0 s, 2.94 s after the last word).
3. film.js: one 3D set (makeBench, makeRocket with three nozzle pivots and flames, makeStand, the break-up pieces) and 2D overlays drawn on the canvas (unit, hud, ruleCard, slots, rulerKm, ghost, the cards of shots 4 to 6 and 10 to 12, endCard). `backdrop()` paints the model on its stand behind every card.
4. `python3 render.py full 0 21 part1.mp4`, 21-42, 42-62 (two at once: under 3 minutes each), concat, `python3 audio.py`, mux and the two-pass web.mp4 as in episode 3 (1800k, 15.0 MB).
Lighter than episode 3: the cards are 2D, so film.js is a third of the size and renders at 0.25 s a frame.
Do not commit node_modules, video.mp4, final.mp4, bed.wav, mix.wav or voice.wav.
