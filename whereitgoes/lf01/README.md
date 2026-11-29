Where It Goes, long-form 1: the Rockefeller Center Christmas tree (16:9, 24 fps, 8:38). Built 2026-11-29 by the 16:38 run for 2026-12-02 01:00.

How a long-form is built (use this folder as the model, never reuse its scenes):
1. Research first, then `script.py`: one entry per shot, `(shot id, chapter title or None, [spoken lines])`. Numbers as words.
2. `python3 engine/lfnarr.py af_heart 1.0` in the work folder: speaks every line once (cache in vcache/), lays the lines end to end and writes `narr.json` and `timing.json`. It prints the length and the chapter times. Under 8:00 means more script, not slower speech.
3. Scenes: `whereitgoes/kit/lfkit.py` (copy it into the work folder with `engine/lib.py` and `engine/make.py`). One function per shot id, `fn(c, t, f, g)`, grouped in `sc_*.py` by chapter, each exporting `FN`. `scenes.py` joins them. `L(sid, j)` gives the start of spoken line j inside its shot, so captions land on the word. A shot id with no function renders a placeholder card with its id: read the contact sheet for those before encoding.
4. Stills: `STUDIO_W=1920 STUDIO_H=1080 STUDIO_FPS=24 python3 engine/lfstills.py sheet.jpg 6 o1,o2,...` (three frames per shot).
5. Render in parts, two at a time (two cores): `STUDIO_W=1920 STUDIO_H=1080 STUDIO_FPS=24 python3 make.py render <first frame> <last frame> partN.mp4`, then `ffmpeg -f concat -safe 0 -i parts.txt -c copy video.mp4`. A full render takes about 4 minutes. A changed shot needs only its part again.
6. `python3 audio.py` (bed and effects from timing.json), `python3 engine/narrate.py . af_heart 1.0 <duration>` (about 5 minutes, every line must print speed 1.00), `bash engine/lfbuild.sh <name> 1100` (about 3 minutes; start it with nohup and poll, a foreground call can hit the tool time limit).
7. Checks on the encoded file: ffprobe, ebur128, blackdetect, frames 0, 12 and 24, and `fps=1/4` contact sheets (6x6 tiles) read in full. Look at every real-photo frame at full size.
8. `python3 thumb.py` writes the 1280x720 thumbnail.

Notes from this build:
- A drawing helper called with scale 0 stops the render (cairo "invalid matrix"). `spruce`, `minitree`, `house`, `oldfir` and `owl` return early for a scale near 0. New helpers need the same guard.
- Changing one spoken line: keep `timing.json`, set the new line end, change the text in `narr.json`, and the rest of the film keeps its times (the new line must be no longer than the old one plus the pause).
- The first cut said "a crane will lay" the tree down. No source read that day says a crane lowers the trunk at the takedown, so the line and the opening picture changed before hosting (see sources.md, "Not used").
- Photos sit on the media branch under media/real/lf01/ (credits in photos.json). Put them in photos/ as tree2021.jpg, snow2020.jpg and owl.jpg to rebuild.
