Reference build, not an episode: Where It Goes ep 11 (wish plaque) rebuilt on 2026-11-29 with three real photos and a kicker ending. The owner approved this style the same day. It was never posted, because it reuses scenes of a published film.

What to copy for new films:
- scene3: a real photo pops in as a card over the animation (photo, real_tag, credit strip), while the hero plaque stays in the shot.
- scene6: a card over its own blurred, darkened copy, so the whole frame is real.
- scene7: the kicker as a full-screen real photo with a slow push-in, dark gradients behind the caption and the credit strip, the hero peeking in.
- narr.json: the last line is the held-back fact ("Long ago, the gift was a real horse."), no closing question.

Rebuild: copy engine/lib.py, engine/make.py, engine/edit.py, whereitgoes/kit/kit.py and whereitgoes/ep02/scenes.py (as base2.py) into a work folder with these files, put the photos from sources.json into photos/ (rack, wall, wall_bg, horse), then make.py render, audio.py, engine/narrate.py . af_heart 1.1 24.0, PHOTO=1 bash engine/vobuild.sh <name>.
