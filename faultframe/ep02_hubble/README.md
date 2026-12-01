# Fault Frame 2: the Hubble mirror, 1990

Built from faultframe/ep01_mco (core.js, render.py, align.py, audio.py helpers). Same pipeline: script.json, `python3 ../../engine/voice3d.py faultframe` (voice.json: tempo 1.02), `python3 align.py`, `python3 caps.py 63.5` (writes timing.json with `end`, the end-card start), film.js shots keyed to word and line times, `python3 render.py sheet ...`, `python3 render.py full a b partN.mp4` in three parts, concat, `python3 audio.py`, mux with loudnorm -15 LUFS.
Sets: the graphite bench with the mirror on its rig, the two warning tests, the schematic reflective null corrector (two mirrors, a lens, the metering rod with its field cap, the interferometer beam, the spacers), and orbit. Source: sources.md (Allen Report, NASA TM-103443).
