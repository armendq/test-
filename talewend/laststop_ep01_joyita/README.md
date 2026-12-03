# LAST STOP 1 (Talewend): the MV Joyita, 1955 (card LS-J1)

First LAST STOP film. It creates the series look kit in `core.js` (night scene, sodium lamps, the sea, faceless silhouette helper, particles, aged paper and typed documents, the stamp impression, the document fragment that flies in and stamps itself, the void scene, captions white on a black bar with amber key words, date chips, the evidence stamp, the dot-matrix destination board, grain and vignette). Later films copy `core.js` and build their own sets and a new opening composition.

1. `npm i three@0.170.0`.
2. script.json (gate 2 done), `python3 ../../engine/voice3d.py laststop` (ElevenLabs George, tempo 1.17 in voice.json, "Apia" spoken as "Ah-pee-ah").
3. `python3 align.py`, `python3 caps.py 63.6`.
4. film.js keyed to word times; contact sheets with `python3 render.py sheet <name> t1 t2 ...`; full render in parts (`python3 render.py full 0 31.9 partA.mp4`, then `31.9 63.9 partB.mp4`; the ending was re-rendered as `60.7 63.6 partC.mp4`), concat to video.mp4 (1908 frames).
5. `python3 audio.py` (no music bed: ambience, stamps, one bus bell at the flip), mux: libx264 crf 26 preset slow, AAC 192k, `loudnorm=I=-15:TP=-2.2:LRA=11,alimiter=limit=0.8`.

Render speed: about 0.32 to 0.37 s a frame. Hosted file: media/laststop_ep01_joyita.mp4 on the media branch.
