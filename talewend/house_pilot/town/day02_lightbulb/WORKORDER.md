# You Run This Town, Day 2: work order

One shot per line. cuts.py is the one source of the cut list and the sound events (cuts.json). Every citizen carries a stick in every shot (LAW 1) and a lightbulb in a chest pocket (LAW 2). Dad's bulb never lights. Mabel's bulb sits in a pocket on her mayor's sash.

| Shot | From (s) | Line | Picture |
|---|---|---|---|
| S01 | 0.00 | 1 | FRAME 0. Daylight, the square, wide. The crowd walks at us, sticks up, bulbs pop on and off (painted rays on lit bulbs that the camera sees). The pole: LAW 1, LAW 2 by @Dragonithic, and LAW 3 / YOUR COMMENT swinging. No card, no label at the top. |
| S02 | 1.75 | 1 | Mom, close (head about 45% of the frame height), looking at us. Her bulb pops on at 2.08 under her chin, eyebrows up. |
| S03 | 3.16 | 2 | The empty sign LAW 3 / YOUR COMMENT swinging, the LAW 2 credit above it. |
| S04 | 4.99 | 2 | LAW 2 drops onto the pole in front of LAW 1: TWO KNOCKS at 5.70 and 6.00. |
| S05 | 6.06 | 3 | The chorus row under the pole, flat. Every bulb but Dad's snaps on after "spoken". |
| S06 | 7.80 | 4 | Mrs. Pell and Old Gus: her bulb lights at "lights", his at "idea". |
| S07 | 10.40 | 5 | GAG 1: the bush lights up (12.20), the sister points, the brother's head comes up out of the leaves. |
| S08 | 13.06 | 6 | GAG 2: Mr. Dill taps Dad's dark bulb with his pen. Dad holds his whole branch. |
| S09 | 14.28 | 6 | The form: NAME DAD, STICK ticked, BULB ticked, IDEAS empty, stamp NONE at 15.50. |
| S10 | 16.10 | 7 | GAG 3: Mabel on her desk, the sash bulb flashes twelve times, the bowl slides in at "dinner", her bulb stays on. |
| S11 | 18.88 | 8 | The brother, close, deadpan, looking at us. |
| S12 | 21.32 | 8 | The brother under the pole, looking up at LAW 2. |
| S13 | 22.90 | 9 | THE LINE OF THE DAY: "A DEAD BULB / STILL COUNTS." large, yellow, top; he holds up a grey bulb by his face; the bed stops; the beat (0.72 s). |
| S14 | 25.02 | 10 | The swap at the pocket: the working bulb out, the grey one in. |
| S15 | 26.22 | 10 | Mr. Dill squints at the grey bulb. |
| S16 | 27.82 | 10 | The form: NAME BROTHER, STICK ticked, BULB ticked, IDEAS "?", stamp LEGAL at 29.18. |
| S17 | 29.91 | 11 | The sister and the kid search the square, bulbs lit. |
| S18 | 31.12 | 11 | The brother's face over the hedge, deadpan, his twig, looking at us. |
| S19 | 32.80 | 12 | Dad, close, proud, thumb to his own dark bulb. |
| S20 | 34.38 | 12 | Dad and Mom: his bulb stays dark, she raises an eyebrow, hers lights at 34.89. |
| S21 | 35.86 | 13 | The pole: LAW 1, LAW 2, the empty LAW 3 swinging (above the caption line); banner "Top comment writes Law 3". |
| S22 | 37.86 | 13 | The wide of frame 0 on the same clock (tau = t - 39.2): the last frame matches frame 0. |

Sound: the two knocks, the chorus, the Day 1 bed (19 bars at 116 bpm in 39.2 s, stopped for the line of the day), bulb clicks and dings, the bush, the pen taps, two stamps, twelve clicks, the bowl, the swap, the handoff bell. Mux to -15 LUFS.

## Staging rules learned on Day 2 (they bind the next Days)
- A chest pocket bulb sits on the caption line (0.60 to 0.68 of the height) in a head-and-chest close-up unless the camera aims a little below the face (orbit offset about -0.07 m): then the face fills the upper half and the bulb sits near 0.75.
- Painted rays read at phone size where the 3D glow does not. Draw them only for bulbs the camera can see (a ray cast from the camera), or they land on the faces in front.
- In a two-shot, give a stick to the hand away from the other person, or it crosses a face.
- A dog's chest is under its head: a sash pocket needs to sit forward and low (body y -0.2, z 0.36) to be seen.
- Whisper can hear "Dad" as "dead" in this voice after a short clause: test a line with Whisper before building on it.

## Checks on the final file (STEP 6 of the task)
checks.py: length (38 to 45 s by the TODAY line), frame, rate, loudness, words a second, first word, the bulletin line done by 3.0 s, speech gaps, shot count and mean length, cuts seen, black and frozen frames, caption words, Whisper, the two knocks, the chorus, the loop, the law book against the sign and POST.md.
By eye: the 2 fps contact sheets in full; frames at 0, 0.5, 1 and 2 s with the script closed; the mute test; the sign and the credit; the line of the day once; the handoff text; hands, heads and eyes; no label at the top of any frame; nothing of another channel (Y14). An agent that never saw the script reads the sheets cold before hosting.
Never host or schedule a film that fails a check.
