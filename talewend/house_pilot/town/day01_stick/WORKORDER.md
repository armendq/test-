# You Run This Town, Day 1: work order

One film, 45 to 60 s, 1080x1920, 30 fps, for 2026-12-07 18:00 Europe/Budapest. Rules: CONCEPT.md Y1 to Y16 and F14, root STATE.md LEAD PLAN 16f, 19 and 21. Script: script_final.md. Law book: ../laws.json. Town kit: ../kit/town.js.

## Order of work
1. `python3 voice.py audition` (three stock voices on line 1, Y8), choice into voice.json, then `python3 voice.py` (voice.wav, lines.json).
2. `python3 align.py` (words.json, Whisper small.en), `python3 caps.py` (captions.json, one word each), `python3 cuts.py` (cuts.json: cut list and sound events from the word times).
3. `python3 render.py sheet <name> t1 t2 ...` while staging, then `python3 render.py shots S01 ... S22` in the foreground, two processes side by side (seg_<shot>.mp4, one file per shot, so a repaired shot is rendered alone and spliced by parts.txt).
4. `python3 audio.py` (mix.wav), `ffmpeg -f concat -i parts.txt -c copy video.mp4`, `./mux.sh 20` (final.mp4, -15 LUFS).
5. `python3 checks.py` and `python3 sheets.py final.mp4 cs 2`, read every sheet, repair, repeat.

## Fixed parts (every Day)
- Frame 0: the square in daylight, wide, the citizens walking at the camera and living the law, the law pole in frame with one sign per law in force and the empty sign for the next law. The FICTION chip small at the top in every frame. One-word captions at 0.64 of the height. No headline card.
- By 2.0 s: one citizen's face, close, at least a third of the frame height, looking at the viewer.
- The sign goes up with TWO KNOCKS (audio.py knock, cuts.json knock1 and knock2), then the chorus in one flat voice under the sign.
- The line of the day: the one large on-screen text, 6 words or fewer, held through the one beat. The bed stops for it.
- The handoff: the pole close, the banner "Top comment writes Law N+1", then the wide of frame 0 again: the last frame equals frame 0 (the march and the swing of the empty sign run on tau = t - DUR).

## Shots (cuts.json holds the times; S = shot)
| Shot | From | Picture | Words |
|---|---|---|---|
| S01 | 0.00 | FRAME 0. Wide square, eleven citizens march at the camera with sticks held up like torches (Dad a whole leafy branch, the brother a twig), Mabel with a stick in her mouth, the pole with LAW 1 and LAW 2 / YOUR COMMENT | Day 1. Everyone must carry a |
| S02 | 1.85 | The brother, close, deadpan, looks at us and lifts his one-leaf twig | stick. This town lets the |
| S03 | 3.20 | The empty sign swings: LAW 1 / YOUR COMMENT (before the dog's pick) | comments write its laws. |
| S04 | 4.39 | Mabel, the mayor, on her desk (plate MAYOR), drops her stick on the paper | No comments yet, so the dog went first. |
| S05 | 6.08 | The LAW 1 sign falls into place: KNOCK, bounce, KNOCK | (the two knocks) |
| S06 | 6.78 | The chorus under the sign, flat faces, sticks up on "spoken" | The dog has spoken. |
| S07 | 8.58 | From inside Dad's hall: he walks at his own door with the branch crosswise, it hits both posts, twice | By breakfast, Dad could not fit through his own front door. |
| S08 | 11.22 | Closer, sunset light, he is still there | He is still out there. |
| S09 | 12.24 | Mom and Old Gus wave their sticks over their heads, the sticks lock | Mom waved at Old Gus. Their sticks locked. |
| S10a | 14.18 | Mom close, a polite smile, the sticks going up and down | They have been shaking hands, |
| S10b | 15.20 | Old Gus close, the same | very politely, for three hours. |
| S11 | 17.28 | Mrs. Pell under BAKERY, the baguette held like a stick, then presented | Mrs. Pell, the baker, claimed a baguette is a stick. |
| S12a | 20.33 | Mr. Dill with his clipboard, he looks up over his glasses | Mr. Dill, the town clerk, |
| S12b | 21.70 | TOWN FORM / ITEM: BAGUETTE / IS IT A STICK? / NO ticked, the stamp: BREAD | filed it under bread. |
| S13 | 22.77 | Mabel trots at us with a stick, two citizens stare at their empty hands | Then the mayor did what dogs do. |
| S14 | 24.42 | Mabel proud on top, pull back: a mountain of sticks under MAYOR, the clerk writing in front | By noon, Mabel had fetched every stick in town. |
| S15a | 26.98 | Mr. Dill hands out slips: FINE / 1 STICK | So Mr. Dill fined everyone. Pay by sunset. |
| S15b | 29.38 | Dad holds his slip under his face | The fine is one stick. |
| S16 | 30.78 | The little sister at the sweet cart, calm, looks up at the law, then one coin | Only the little sister stayed calm. She had one coin, |
| S17 | 33.45 | The LAW 1 sign, a yellow ring drawn round STICK | and she had actually read the law. |
| S18 | 35.20 | She lifts a lollipop, Mr. Dill peers at it. LARGE: A LOLLIPOP HAS A STICK. Held through the beat | A lollipop has a stick. |
| S19 | 37.40 | Mr. Dill: the form, the lollipop, the form | Mr. Dill checked the form. Then the lollipop. Then the form again. |
| S19d | 40.26 | TOWN FORM / ITEM: LOLLIPOP / HAS A STICK? / YES ticked, the stamp: APPROVED | Approved. By |
| S20a | 40.92 | Sunset. The town under the sign, every hand holds up a lollipop | sunset the whole town was legal. |
| S20b | 42.29 | Dad, one lollipop stuck to his palm, one in his beard | And very sticky. |
| S21 | 43.78 | The pole: LAW 1 and the swinging LAW 2 / YOUR COMMENT. Banner: Top comment writes Law 2 | Laws in force: one. Law 2 is yours. |
| S22 | 46.06 | The wide of frame 0 again, to the last frame | (the bed) |

## Staging rules learned on Day 1 (they bind the next Days)
- The frame is narrow: a head 0.42 m wide fills it at 1.25 m. A single face sits 1.5 to 1.75 m from the camera (fov 36 to 40), a two-shot needs 4.8 m.
- Faces toward the camera: walk at the camera, never across it (kit_block README: no profiles).
- A stick reads when it is held up like a torch: forearm upright, the stick along it (`TORCH`, `UP` in film.js).
- Nothing to read and no face on the caption line (0.60 to 0.68 of the height). The chip sits at 0.09: keep signs below it.
- A waving arm goes over the head, not across the face.
- Paper forms: the answer boxes above the caption line, the stamp below it.

## Checks on the final file (STEP 6 of the task)
checks.py: length, frame, rate, loudness, words a second, first word, bulletin line done by 3.0 s, speech gaps, shot count and mean length, cuts seen, black and frozen frames, caption words, Whisper, the two knocks, the chorus, the loop, the law book against the sign and POST.md.
By eye: the 2 fps contact sheets in full; frames at 0, 0.5, 1 and 2 s with the script closed; the mute test; the sign and the credit; the line of the day once; the handoff text; hands, heads and eyes; nothing of another channel (Y14). An agent that never saw the script reads the file cold before hosting.
Never host or schedule a film that fails a check.
