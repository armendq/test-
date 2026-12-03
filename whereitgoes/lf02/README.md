Where It Goes, long-form 2: the letter to Santa (16:9, 24 fps, 8:56). Built 2026-12-03 by the rerun of the 16:38 fire for 2026-12-05 02:50.

Final text: script.py (57 shots, 89 lines, 1,408 words). narration.md is the gate 2 draft with the source tags; sources.md lists what changed after gate 2.
Build (model: whereitgoes/lf01/README.md):
1. Work folder with whereitgoes/kit/lfkit.py, engine/lib.py, engine/make.py and every file of this folder.
2. `PYTHONPATH=. python3 engine/lfnarr.py af_heart 1.0` (lfnarr.py imports script.py from the work folder, so set PYTHONPATH). Writes narr.json, timing.json, voice_preview.wav.
3. Scenes: k2.py (props and sets of this film: env, page, mailroom, kitchen, sepia, north, browser, thumb, parcel, archive ...) and sc_a.py (cold open, part 1), sc_m.py, sc_s.py, sc_g.py, sc_n.py, sc_e.py. One function per shot id.
4. Stills: `STUDIO_W=1920 STUDIO_H=1080 STUDIO_FPS=24 python3 engine/lfstills.py sheet.jpg 6 o1,o2,... 0.0,0.25,0.5,0.7,0.85,0.97`.
5. Render in two parts at once (4 minutes in all), concat, `python3 audio.py`, `python3 mixvoice.py`, `bash engine/lfbuild.sh where_it_goes_lf02_letter_to_santa 1100` (5 minutes, 80 MB). `STUDIO_W=1280 STUDIO_H=720 python3 thumb.py`.

Notes from this build:
- mixvoice.py lays voice_preview.wav (the lfnarr take, every line once at speed 1.0) over audio.wav with the ducking of engine/narrate.py. It saves the second Kokoro pass of narrate.py (about 7 minutes).
- Kokoro reads "USPS" as one word ("usps"). The voice says "the Postal Service's Operation Santa"; the screen shows USPS OPERATION SANTA. "Yle" came out wrong too: the voice says "Finland's public broadcaster", the screen shows "Yle, 2017".
- faster-whisper fails on a file path here (PyAV mismatch): load the wav with soundfile, resample to 16 kHz and pass the array.
- A changed line means lfnarr again (cached lines are free), then render, audio, mix and encode again: 12 minutes.
- The envelope's face sits bottom left (facey 96), the address block top centre. Four-line addresses use the smaller size.
- A title at y=110 collides with the chapter pill during the first 3.6 s of a chapter: move it right (x=1200) or down (y=186).
