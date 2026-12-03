# FOOLED 3 (Talewend): the Captain of Köpenick, 1906 (scenario FD-K1), the LAST FOOLED film

Same world as fooled_ep01_moon and fooled_ep02_cardiff (core.js, fworld.js): ivory newsprint and burgundy, flat ink cutouts with shadowed faces, white captions on a burgundy bar at 0.62 of the height with gold key words. Device of this film: ORDER slips (HALT, TICKETS: THIRD CLASS, FIX BAYONETS, LUNCH, NOBODY IN OR OUT) that file into a pile. Co-creation shot (ChatGPT): the circle of obedience as paper gears MAYOR, POLICE, SOLDIERS passing an authority seal around an empty coat; Grok's addition: the EXPOSED stamp lands on the empty coat. End: EXPOSED alone 1.4 s, HOAXES EXPOSED: 3, then "NEXT ON TALEWEND / LAST STOP / The Joyita, 1955 / SUBSCRIBE". Beats as built: beats.txt.

Status 2026-12-03: BUILT and checked, not hosted, not scheduled (the parent run hosts and schedules).
- final.mp4: 63.60 s, 1,908 frames (= 63.6 x 30), 1080x1920, 30 fps, H.264 crf 19 yuv420p, AAC 192k 44.1 kHz, audio 63.60 s, -15.4 LUFS integrated, true peak -1.4 dBFS, no black frames. Contact sheets of the final file: sheet_final_a.jpg (0 to 35 s), sheet_final_b.jpg (35 to 63.6 s).
- Voice: ElevenLabs George (narrator) and Bill (the captain's two lines), tempo 1.17 (dialogue at the series dialogue tempo 1.02), no TTS fallback. 156 words, speech 0.07 to 60.81 s, 2.57 words/s. "Köpenick" sent as "Kerpenick" (whisper small.en hears "Kerpenik"). "Voigt" comes out as the German-style "Foykt" (whisper hears "Feucht"), recognisable, left unchanged.
- Trims from the gate 2 script (script_gate2.json, 161 words; the first take ran to 63.2 s): line 5 "They fix bayonets" to "Fix bayonets", line 6 "At the town hall:" to "Town hall:", line 9 "refuses, until he's threatened" to "refuses until threatened", line 15 "a shoemaker" to "shoemaker". Pauses after lines 1, 8, 11 and 17 shortened by 0.04 s each.
- Captions: captions.json was rebuilt by hand-chosen chunks (caps.py split "Köpenick"/"Next"/"the town's" etc. badly); core.js drawCaption now shrinks chunks over the bar width. Inter renders "ö" (caption "Köpenick", tags "KÖPENICK TOWN HALL", "KÖPENICK · 16 OCT 1906").

Rebuild:
1. `npm i three@0.170.0`.
2. `python3 ../../engine/voice3d.py fooled` (writes voice.wav, lines.json; a new take changes the timing), `python3 align.py`, `python3 caps.py 63.6` (KEY set already this film's), then redo the caption chunks by hand.
3. `python3 render.py sheet <name> t1 t2 ...` for contact sheets; full render in foreground parts of 480 frames: `python3 render.py full 0 16 part1.mp4`, `16 32 part2.mp4`, `32 48 part3.mp4`, `48 63.6 part4.mp4` (about 3 minutes each at 0.37 s a frame), concat to video.mp4.
4. `python3 audio.py` (bed.wav, mix.wav), then `ffmpeg -i video.mp4 -i mix.wav -map 0:v -map 1:a -c:v libx264 -preset slow -crf 19 -pix_fmt yuv420p -r 30 -af "loudnorm=I=-15:TP=-1.5:LRA=11" -c:a aac -b:a 192k -ar 44100 -shortest -movflags +faststart final.mp4`.

Title: Ten Real Soldiers Obeyed a Fake Captain, 1906 | Fooled 3. Caption, tags and TikTok title: caption.txt (3 hashtags: #fooled #captainofkopenick #history).
