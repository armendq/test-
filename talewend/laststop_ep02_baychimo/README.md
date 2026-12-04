# LAST STOP 2 (Talewend): the SS Baychimo, 1931 (card LS-B1)

Second LAST STOP film, slot 2026-12-08 01:50. It reuses the series kit `core.js` of episode 1 unchanged and adds its own pieces in `film.js`: the faceless parka figure (`figure`), pack ice with a height function (`iceField`), instanced ice rubble and the growing ridge (`rubble`, `makeRidge`), a generic steel steamer (`steamer`), the house of tarpaulin and lumber (`makeHouse`), wind-driven snow that wraps (`wrapMove`), the island of record in the void (`isle`, `voidMask`), the dashed hull outline that asks a question (`hullOutline`). New opening composition: the men at the house on the beach, the ship beyond (episode 1 opened on the boat at a wharf).

1. `npm i three@0.170.0`.
2. script.json (gate 2 done), `python3 ../../engine/voice3d.py laststop` (ElevenLabs George, tempo 1.10 in voice.json, "Baychimo" spoken as "Bay-CHIME-oh", the archive's own pronunciation note "Bay chigh mow"). Check the take with Whisper small.en before the picture: one take said "botanist" wrong and was retaken.
3. `python3 align.py`, `python3 caps.py 62.4`.
4. film.js keyed to word times; contact sheets with `python3 render.py sheet <name> t1 t2 ...`; full render in two parts (`python3 render.py full 0 31.2 partA.mp4`, `31.2 62.4 partB.mp4`, about 4.6 and 3.2 minutes), concat to video.mp4 (1872 frames).
5. `python3 audio.py` (no music bed: the held hush of the frozen night, the storm, ice groans and cracks, boots on snow, water, stamps, one bus bell at the flip), mux: libx264 crf 26 preset slow, AAC 192k, two-pass `loudnorm=I=-15:TP=-2.0:LRA=11` (the filter's TP is set half a decibel under the -1.5 target because AAC overshoots; measured -15.1 LUFS, true peak -1.8 dBFS).

Hosted file: media/laststop_ep02_baychimo.mp4 on the media branch.

Cold-viewer test (LEAD PLAN point 7), on the encoded file:
- (a) Frame 0 with the sound off: three men outside a lit hut on a snowy beach at night, a steamer in the ice beyond them, the board ARCTIC ALASKA · NIGHT / 26 NOVEMBER 1931 and the headline THEIR SHIP VANISHED OVERNIGHT. People and their trouble are in the frame.
- (b) First 10 s: a new element at 0 (board, headline), 1.6 (17 MEN ASHORE), 3.4 (ICEBOUND SINCE OCTOBER), 5.2 (S.S. BAYCHIMO), 6.8 (FURS IN HER HOLD), 8.7 s (STANDING BY UNTIL SUMMER); the camera moves throughout. Largest gap 1.9 s.
- (c) Number words in the final captions: 3 (Three, forty-five, thirty-eight). "one last sighting" and "no one" are not figures. Every other figure sits on screen.
- (d) The end board promises BASS STRAIT 1978: card LS-L8 (Valentich), Short 3, 2026-12-10 01:50, inside the cadence. Its card says "primary source first": the build run reads the Department of Transport file before anything else.

Viewer signal (LEAD PLAN point 8): no LAST STOP film is published yet, so there is no lesson to apply. The first 48-hour read of episode 1 falls on 2026-12-08.

Gate 2 changes are in sources.md and in the episode row of STATE.md. Render speed: about 0.2 to 0.3 s a frame.
