# The Night Bus, rides 1 to 12 (one film)

Built 2026-11-30 by the 16:38 run for Talewend, YouTube only, 2026-12-01 01:00 Europe/Budapest. General audience (owner decision of 2026-11-30 08:03). A compilation of published films needs no scenario review (REVIEW.md).

What it is: the twelve 2D episodes back to back, rendered again from source at 1080x1920 and 30 fps, each with the calm narrator. 5:26.6, a regular video (longer than a Short), vertical so a phone shows it full screen and a television pillarboxes it.

Changes against the single episodes:
- Every ride carries a spoken voice-over. Episodes 1 to 9 were silent: their `narr.json` now sits in `nightbus/ep01` to `ep09`, written from the captions. Episodes 10 and 11 keep their narr.json. Episode 12 uses `narr_ep12_comp.json` (the film ends on the clue "It is still lit." and not on a question).
- The old vote lines under the cliffhanger captions ("Fox, owl or ghost? You pick.") are not drawn: the next ride answers the question two seconds later, and no vote decides anything.
- A ride marker ("Ride 3 of 12 · the owl") shows for the first 3.2 seconds of each ride. Ride 1 shows "The Night Bus · Ride 1 of 12" from frame 0.
- Ride 12's closing caption reads "A lantern, left on the bench."
- The last frame holds 1.6 seconds and fades to navy.

Steps (work folder per ride with engine/lib.py, make.py, edit.py, nightbus/base.py, ep02/scenes.py as ep2.py, ep05/scenes.py as ep5.py, the kit files and the ride's own files; ride 1 uses `scenes.py` = `from base import *` plus `from base import SCENES, draw`):
1. `python3 audio.py` in each folder (music and effects).
2. `python3 crender.py <ride no> "<ride name>" render` in each folder (names in names.txt). About 35 seconds a ride on two cores.
3. `python3 engine/narrate.py <folder> af_bella 0.95 <30.0 or 25.0>`: Kokoro. Most lines run at 0.95. Six lines run faster to fit their slot, the fastest at 1.15 (ride 11, unchanged from the published episode).
4. `assemble.sh`: gain per ride to -15 LUFS with a limiter, concat picture (stream copy) and sound.
5. `encode.sh`: soft landing, loudnorm to -15 LUFS, two-pass x264 at 1400 kbit/s, AAC 160 kbit/s.
6. `STUDIO_W=1280 STUDIO_H=720 python3 thumb.py out.png` inside a ride-12 work folder draws the thumbnail (bus, Otto, ghost, snowman, fox cub, snail, "12 rides home").

Chapters: 0:00, 0:30, 1:00, 1:30, 2:00, 2:30, 2:55, 3:20, 3:45, 4:10, 4:35, 5:00.

Checks on the final file (`checks.sh`, `asr.py`): 326.6 s, 9,798 frames, 1080x1920, 30 fps, 64.0 MB, -15.0 LUFS, peak -1.1 dBFS, no black segment, no silence over 2 seconds, frames at 0, 0.5 and 1 s, contact sheets at one frame every 4 seconds read in full, two frames at full size. The speech-to-text pass matched 96 percent of the narration words.

Files: `media/night_bus_rides_01_12.mp4` and `media/night_bus_rides_01_12_thumb.jpg` on the media branch.

Status on 2026-11-30 17:15: a draft in Metricool for 2026-12-01 01:00 (see STATE.md). The scripts hold the work-folder paths of the run that built it (`/home/claude/work/comp`): change them before a rebuild.
