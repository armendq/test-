# Fault Frame 4: Ariane 5 flight 501, 1996 (FF-A5)

Built 2026-12-03 by the rerun of the 16:38 fire from faultframe/ep03_gimli (core.js, render.py, align.py unchanged; caps.py with this film's key words).
1. `python3 ../../engine/voice3d.py faultframe` (ElevenLabs Alice, tempo 1.14, no fallback): 152 words, last word ends 59.06 s, 2.58 words/s. The take ran in the window at once, so no pause trim.
2. `python3 align.py`, `python3 caps.py 62.0` (end card from 59.16 s, film 62.0 s, 2.94 s after the last word).
3. film.js: one 3D set (makeBench, makeRocket with three nozzle pivots and flames, makeStand, the break-up pieces) and 2D overlays drawn on the canvas (unit, hud, ruleCard, slots, rulerKm, ghost, the cards of shots 4 to 6 and 10 to 12, endCard). `backdrop()` paints the model on its stand behind every card.
4. `python3 render.py full 0 21 part1.mp4`, 21-42, 42-62 (two at once: under 3 minutes each), concat, `python3 audio.py`, mux and the two-pass web.mp4 as in episode 3 (1800k, 15.0 MB).
Lighter than episode 3: the cards are 2D, so film.js is a third of the size and renders at 0.25 s a frame.
Do not commit node_modules, video.mp4, final.mp4, bed.wav, mix.wav or voice.wav.

Cold-viewer test (LEAD PLAN point 7), on the encoded file:
- Frames at 0, 1, 2 and 3.5 s read with the script closed. Frame 0: a launcher in flight with all three nozzles hard over and the flames thrown sideways, the dashed PLANNED PATH straight up, the COMPUTER'S PICTURE of it leaning, REAL TILT: NONE, headline IT CORRECTED A TILT THAT NEVER HAPPENED. The thing in trouble and the reason to stay are both in the frame. Pass.
- First 10 s, new elements: 0 s; NOZZLES: HARD OVER 1.14 s; the model starts to veer and REAL TILT: NONE fades 2.98 to 3.08 s; NOW IT VEERS 3.18 s; cut 4.46 s; tags 4.7, 5.6, 5.9 s; the three boxes 6.75 to 7.25 s; the ring on the backup 8.64 s; cut 9.87 s. Longest gap 1.84 s. v1 had every tag of shot 1 in frame 0 and nothing new until 2.98 s: v2 fixed it (file media/faultframe_ep04_ariane5_1996_v2.mp4). An arc arrow added at 2.1 s sits under the caption bar and does not show: remove it or lift it if the shot is reused.
- Number words in the final captions: 3 (thirty, five, sixteen-bit). "Ariane 5" and "Ariane 4" are names (3 and 2 times); "one" twice as a pronoun.
- The end card names the Millennium Bridge for tomorrow: the 2026-12-04 16:38 fire builds it for 2026-12-06 02:30.
Viewer signal (point 8): Fault Frame 1 and 2 had under 600 views at their last read: sample too small, no lesson to name yet.
