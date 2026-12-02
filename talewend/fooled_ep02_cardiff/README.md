# FOOLED 2 (Talewend): the Cardiff Giant, 1869 (scenario FD-CG)

Same world as fooled_ep01_moon (core.js, fworld.js): ivory newsprint and burgundy, flat ink-engraving cutout figures, white captions on a burgundy bar with gold key words, EXPOSED stamp, counter HOAXES EXPOSED: 2, NEXT EDITION card (FD-K1, the Captain of Koepenick, 1906).

1. `npm i three@0.170.0`.
2. script.json (gate 2 done), `python3 ../../engine/voice3d.py fooled` (ElevenLabs George, judge line on Bill, tempo 1.17).
3. `python3 align.py`, `python3 caps.py 62.0`. Then patch captions.json by hand: caps.py splits "P. T. Barnum" into "P", "T", "Barnum offers"; join them into "P.T. Barnum" and "offers".
4. film.js keyed to word times, contact sheets with render.py sheet, full render in parts, `python3 audio.py`, mux with loudnorm -15 LUFS, final.mp4 crf 19.

Hosted file: media/fooled_ep02_cardiff_giant_1869.mp4 on the media branch.
