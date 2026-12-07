# Fault Frame 7: the Genesis sample return capsule, 2004 (FF-N1)

Built 2026-12-06 by the 16:38 run from faultframe/ep06_vasa (core.js, render.py, align.py unchanged; caps.py with this film's key words; film.js and the effect timeline of audio.py written new). Second Fault Frame film on the free Kokoro voice (LEAD PLAN 14a). film.js is film_base.js (the shared helpers taken from episode 6) plus film_main.js (this film); both stay in the folder so the next film can start from them.

1. Voice: `python3 ../../engine/voice3d.py faultframe` printed "engine: Kokoro by series setting (voices.json "engine": "kokoro"), no ElevenLabs credits used. This is not a fallback." bf_isabella narrator, bm_lewis for line 8. voice.json: speed 0.93 and the pauses; the pause after line 11 (the impact) is 0.7 s. 159 words, 59.24 s with the tail, 2.75 words/s. Whisper heard all 159 words (nobody/no body and two hundred/200 are spelling only). Last word ends 57.55 s (voice energy).
2. `python3 align.py`, then `python3 caps.py 60.45 57.65`: film 60.45 s, end card from 57.65 s, 93 caption chunks.
3. film.js: three sets. SKY: a helicopter (body, glass bubble with two pegs, rotor, tail, skids, an orange pole with a hook on the pilot-side skid), the capsule (blunt heat shield, orange ring, white back shell, a crack for the wreck), a desert floor with an orange grid that sits 14 units below the hover point in the sky shots (fog fades it into the sky) and at the impact site for shot 9, clouds, a dust ring and puffs. BEN: the bench with a spin table (ARM(t) integrates its speed: up at "spin", down when the schedule slips, still from "cut"), the avionics box, a peg engineer with two arm stubs for the lift, a lamp on a meter with a wire, the drawing sheet. ROOM: five peg managers in front of a sheet with the bullet. 2D: the dashed empty parachute (ghostChute), two lenses (collector plates, the pencil), the drawing card, the switch cut open (switchCut: contact, spring, weight; inv for the drawn orientation), the split screen of shot 12 (two renders cropped into two halves).
4. Contact sheets and frames with `python3 render.py sheet|frames ...`: seven rounds before the full render (layout above the caption band, the pegs made visible in the bubble, the far desert, the profile view and a second light position for the hand lift, the impact restaged, the switch moved inside the transparent capsule) and one after it (the drawing-check shot lengthened so the CHECKED stamp reads; shot 6b now starts at "someone").
5. `python3 render.py full 0 20 part1.mp4`, `20 40 part2.mp4`, `40 60.45 part3.mp4` (foreground, about 2.5 minutes each), concat: 1814 frames.
6. `python3 audio.py`: bed.wav and mix.wav (B minor bed, effects on visible events: rotor chop and a falling whistle in the sky shots, the spin table whir up and down, the stamp hits, three lift whooshes with the contact beep, projector hum in the review, entry roar and timer beeps, the impact boom, pops on the tags), voice 11.1 dB over the bed while speaking.
7. Two-pass encode as in episode 6 (`-b:v 1800k -maxrate 3600k -bufsize 9000k`, then `-af loudnorm=I=-15:TP=-1.5:LRA=11 -c:a aac -b:a 128k -ar 44100 -t 60.45 -movflags +faststart web.mp4`).

Do not commit node_modules, part1 to part3.mp4, video.mp4, bed.wav, mix.wav, voice.wav, sheets or frames. The hosted file is web.mp4. Real media: none; everything is drawn in three.js and the sound is synthesized.

## Checks on web.mp4 (sha256 75a083f9a3c612a78fce25fca6e8b1e2d6f4d76c74e00c0fd2d7239e8c4e9c83)

- ffprobe: h264, 1080x1920, 30 fps, 1814 frames, video 60.467 s, audio AAC 44.1 kHz stereo 60.450 s, 14,578,819 bytes.
- ebur128: integrated -15.2 LUFS, loudness range 1.8 LU, true peak -1.4 dBFS.
- blackdetect d=0.1 pix_th=0.06: 0. freezedetect n=0.001 d=2.0: nothing.
- End card: ERROR FOUND from 57.70 s, alone to 59.05 s; NEXT card and counter from 59.05 s; the film ends 2.9 s after the last word.
- Contact sheets of web.mp4 at 2 fps (121 frames, four sheets) read in full; every caption, tag and number checked against sources.md.
- Words 159, 2.76 words a second over the voice. Number words in the final captions: 3 (three, One, two hundred).

## Cold-viewer test (LEAD PLAN point 7) on web.mp4

- 0.00 s: the helicopter with two pegs in its bubble and the hook on its pole, the capsule tumbling beside its nose under a dashed empty parachute, the desert far below, headline NASA GENESIS CAPSULE, UTAH / THE CAPSULE IS FALLING. / NO PARACHUTE., caption "A helicopter". People, the thing in danger and the reason to stay are in the frame, and it moves from the first frame (rotor, tumble, fall). Pass. The top of the dashed parachute sits behind the headline card for the first second.
- 1.0 s: the capsule a quarter turn on; 1.2 s the ring and the tag on the hook; 2.0 s the capsule lower; 2.4 s NO PARACHUTE; 3.5 s the capsule beside the bubble.
- First 10 s, new elements: 0.0 frame 0; 1.2 hook ring and tag; 2.4 NO PARACHUTE; 4.1 the headline leaves; 4.26 cut (closer, the crew watching); 4.9 the lens with the collector plates; 5.2 DELICATE SAMPLES; 6.3 SOLAR WIND; 7.3 the arrow and the range tag; 8.68 cut (the plan); 9.1 the ghost drawing. Longest hold without a new element: 1.9 s (2.4 to 4.26, the capsule tumbling the whole time). No date and no number before 8 s.
- The end card promises British Airways 5390 (FF-P1) for tomorrow; its core fact was read again today in AAIB report 1/92 ("The commander was sucked halfway out of the windscreen aperture and was restrained by cabin crew"). Episode 8 belongs to the 16:38 run of 2026-12-07.
- Viewer signal (point 8): the last reads with a feed test on this channel (Fault Frame 1 and 2) lost viewers at the first cut, about 0:05. This film's first cut goes closer, to the crew, and nothing wide or numeric follows before 8 s. Fault Frame 4 and 5 got no feed test: sample too small, no lesson drawn.

## Where the picture differs from the planned beats

- Shot 2: the cutaway of the capsule became a lens on a leader line (the capsule tumbles, a cutaway would not read). The three-year tag fell out (gate 2) and a tag for the test range took its place at 7.3 s.
- Shot 6 split in two: the drawing inspection (gate 2: the board says drawing inspections replaced the spin test) and the hand lift in profile.
- Shots 10 to 12: the drawing shows what was drawn from the start (switches closing upward) and turns orange at "upside down"; the same switch then sits inside the transparent capsule (ChatGPT's shot), with the right way up as a small green inset; the split of hand lift against spin table (Grok's variant) is shot 12.
- The schematic opening puts the helicopter and the capsule in one frame. The record gives no distance between them; the caption says so.

## Build lessons

- Everything a viewer must read sits between 300 and 1,100 px or below 1,280 px: the caption bar owns 1,118 to 1,262. Aim bench cameras at y about 0.2 so the figures stand above the bar.
- A peg carrying something reads only in profile. From the front the box hides the figure.
- Toggling `material.transparent` at run time needs `needsUpdate = true`.
- A far ground plane with fog fills the lower third of a sky shot and gives the height.
- Check the length of every sub-shot against its stamp: the first render cut away 0.13 s after CHECKED landed.

Update 2026-12-07 02:28 (chat session, root STATE.md LEAD PLAN 16 and 17i): v2 opening without the frame-0 hook card. film.js no longer calls headline(t) in the overlay (the in-picture labels NO PARACHUTE and HOOK: READY TO CATCH IT stay). Only 0 to 4.4 s (frames 0 to 131) were re-rendered, then spliced onto the hosted film from frame 132, crf 21, the original audio copied (-15.2 LUFS, 60.47 s, 1814 frames, 20.3 MB). Hosted as media/faultframe_ep07_genesis_2004_v2.mp4 and swapped into the same Metricool post (2026-12-08 02:30).
