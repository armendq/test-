# WHAT HAPPENS IF 1 (CutSignal HQ): What Happens If You Drop Buttered Toast? (card WHI-A2)

The first film of the WHAT HAPPENS IF test (LEAD PLAN 30b, read-first line NICHE SPRINT, owner order of 2026-12-09 09:38), built by the 12:38 sprint run of 2026-12-09.

Status: built, checked, hosted as `media/what_happens_if_ep01_buttered_toast.mp4` on the media branch (raw link 200, sha256 equal), scheduled for 2026-12-10 01:30 Europe/Budapest on CutSignal HQ, Instagram Reel and YouTube Short (LEAD PLAN 15). Metricool's own copy of the media downloaded with the same sha256. Post identifiers sit in the private project.

- Card and gates: 4 cards (WHI-A1 to A4), gate 1 with ChatGPT and Grok in the same session (A2 first, both agreed the merge). Gate 2 with both: ChatGPT "fix first" (8.8), Grok "build". One revision round. Never-seen shot: ChatGPT's (two slices, one table raised, both fall at once), with Grok's continuous grow.
- Copy check: `sources.md`. The top 20 are meme clips of falling toast without the reason and explainers under 1K views; none uses a recurring animated character, the growing table or the human-height step.
- Cast: the round clay cast of `talewend/house_pilot/kit` (WHI6), lead HUGO (oatmeal sweater, startled brows), invented. Never the block cast. Kitchen from the kit by day; a white-and-grey lab for the model (schematic).
- Look: CutSignal's black-on-yellow tape captions with red key words, white tags with a red rule, the red WHAT HAPPENS IF stamp, then NEXT: WHAT IF YOU SLEEP WITH THE LIGHT ON? and TOMORROW · SUBSCRIBE. No spoken ask.
- Voice: ElevenLabs, voice series `whereitgoes` (Matilda narrator), tempo 1.15, one take, no retake. 118 words (butter-down counted once), 11 lines, first word 0.14 s, last word ends 44.08 s, 2.68 words a second. No TTS fallback.
- Film: 46.95 s, 1,408 frames, 1080x1920, 30 fps, H.264 crf 19, AAC 192k 48 kHz stereo, 12,254,558 bytes, sha256 0b1578afe66185a4c6b1de950f3edcb8b922edb5efc8e8d89cc1f66db449f5be. -15.1 LUFS, peak -2.5 dBFS. blackdetect 0. freezedetect (-60 dB, 1 s): one hold, 44.43 to 45.70 s, the stamp standing alone on the end card (by design). The end card ends 2.87 s after the last word.
- Whisper small.en on the final mix: 118 of 118 words heard ("butterside" for "butter side", "75" and "3" as digits).
- Real media: none. All sound synthesized in `audio.py`.

Shots (keyed to word times in `film.js`): s01 frame 0 (Hugo horrified, hand to head, the slice tipping over the edge butter up), s02 the slice close at the edge, s03 the freeze (the part sticking out, HINGE, GRAVITY), s04 the slow spin off the edge, s05 and s06 the side view with the 75 cm ruler and the ghost trail, s07 butter down on the tiles, s08 and s08b the lab: the right table grows to about 3 m, both slices fall at once (BUTTER DOWN, BUTTER UP), s09 and s09b Hugo stretched to the theoretical height limit, s10 the tallest usable table about 1.5 m, STILL TOO SHORT, s11 and s11b his fix (the swipe, butter up), s12 the last line over frame 0's camera (the loop), end card.

Cold-viewer test (frames 0, 0.5, 1, 2, 3.5 s, script closed): a clay man in a sunny kitchen, eyes wide, mouth open, hand on his head; under him a buttered slice tips over the table edge toward the lens; HUGO'S TOAST on the tape. 3.5 s: the slice close, tilted over the edge, the tiles below. Pass.
Phone-size line: a stranger would likely stop on the horrified face over a slice mid-tip; the swipe fix and "you're the wrong height" give a reason to send it to the friend who always drops food. Unverified until the first read.

Weak pictures, named: the lab is plain; the 3 m table reads like a doorframe; s07 crops Hugo's face at the top; the fix shot shows the flight small.

Rebuild: repo root `sh engine/setup3d.sh`; here `npm i three@0.170.0`; `python3 ../../engine/voice3d.py whereitgoes` (never re-record: the voice is final); `python3 align.py`, `python3 fixwords.py`, `python3 caps.py 46.95`; `python3 render.py sheet <name> t...`; `python3 render.py full 0 16 part1.mp4`, `16 32 part2.mp4`, `32 46.95 part3.mp4` (foreground), concat to video.mp4 (1,408 frames); `python3 audio.py`; `sh mux.sh 46.95`.
Media and build outputs are not committed (final.mp4, video.mp4, parts, voice.wav, bed.wav, mix.wav, sheets, check frames, node_modules).
