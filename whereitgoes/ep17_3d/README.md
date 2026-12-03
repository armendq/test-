# 3D build: Where It Goes ep 17, subway cars to reefs (scenario WIG-B2), first contest-pilot film

Story Short in the Where It Goes look and the contest-pilot engine (STATE.md block "WHERE IT GOES CONTEST PILOT"): a stripped red subway car with a face is the hero (no MTA logo, no route sign, no car number), the Where It Goes test crew in yellow hazard tape (the inventor, a woman; the skeptic, a man with one spoken line), two lanes side by side with a big counter board, white and grey daylight sets, one red accent, the dotted red route line, captions as black words on yellow tape at 0.66 of the height, end stamp WHERE IT GOES, then the card NEXT: A RUNAWAY TRUCK, A GRAVEL TRAP · TOMORROW · SUBSCRIBE (episode 18 is WIG-C3). The sand lane shows no count and carries ILLUSTRATIVE; every other number on screen comes from sources.md.

Status (2026-12-03): built and checked, final.mp4 in this folder. Not hosted, not scheduled.
- Script: 16 lines, 162 words, gate 2 with ChatGPT and Grok done (gate2.txt holds the 17-line draft sent to them; line 8 "The study average" became the on-screen 323 counter).
- Voice: ElevenLabs Matilda, the skeptic's line 3 on Brian, tempo 1.2, tail 1.2, pauses of 0.3 s after line 6 (the question), line 8 (the sand lane), line 12 (before the mechanism) and line 15. Take 60.68 s with the tail; last word ends at 59.14 s; 2.74 words/s. Whisper missed the spoken "2008" (heard at 28.30 to 29.12 s by its energy): words.json carries that time by hand.
- Film: 62.0 s, 1860 frames, 1080x1920, 30 fps, libx264 crf 19, AAC 192k 48 kHz, -15.1 LUFS integrated (two-pass loudnorm), true peak -1.1 dBFS. Stamp alone from 59.2 s, NEXT card from 60.76 s, end 2.86 s after the last word.
- Real media: none. The EPA Redbird Reef photo (2011, public domain) failed the PLAYBOOK point 12 gate: murky green, the diver fills most of the frame, and the only diver-free crop is a dark roof band that does not show mussels or oysters.

Steps to rebuild:
1. `npm i three@0.170.0`.
2. `python3 ../../engine/voice3d.py whereitgoes`, then `python3 align.py` (check that "2008" in line 9 got a time; set it by hand if not), `python3 caps.py 62.0`.
3. film.js keyed to word times with T(line, word); shots in beats.txt. `python3 render.py sheet <name> t1 t2 ...` to check.
4. `python3 render.py full 0 15.5 part1.mp4`, `15.5 31 part2.mp4`, `31 46.5 part3.mp4`, `46.5 62 part4.mp4` (465 frames each, about 2.5 min each, foreground), concat with `ffmpeg -f concat -safe 0 -i parts.txt -c copy video.mp4`.
5. `python3 audio.py` (synthesized music and effects, ducked under the voice), then two-pass loudnorm: measure mix.wav with `loudnorm=I=-15:TP=-1.5:LRA=11:print_format=json`, mux with the measured values and `linear=true`, `-c:v libx264 -preset slow -crf 19 -pix_fmt yuv420p -r 30 -c:a aac -b:a 192k -t 62.0 -movflags +faststart final.mp4`.

Engine notes from this build (portrait frames are narrow, about 25 degrees across at fov 44):
- Anything low and near the camera lands under the caption band. Aim the camera below the subject (look target about 0.2 to 0.3 units under the face) so faces sit near 0.4 to 0.55 of the height.
- In the sea-floor arena the crew float at mid-water as divers, or stand between the lanes at the back, so their faces stay above the caption and never cover the car faces.
- The counter board sits low (center 1.78) so it reads above the cars from an arena camera at (0, 1.35, 7.4) looking at (0, 0.42, 0.5).

Media and build outputs are not committed; the hosted file will be media/where_it_goes_ep17_subway_reef_3d.mp4 on the media branch.
