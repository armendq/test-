# You Run This Town, Day 5: work order

One shot per line (start, length in seconds). cuts.py is the one source of the cut list and the sound events (cuts.json). ONE law per film (Y17): the pole carries LAW 5 and the empty LAW 6 sign only (film.js builds the town from today's law alone); no citizen carries an earlier law's prop (no stick, bulb, monitor, egg). TODAY line of 2026-12-11: Day 4's opening repeats: the first words are the law, Mr. Dill already caught by it in frame 0, no spoken "Day 5".

| Shot | From | Length | Line | Picture |
|---|---|---|---|---|
| S01 | 0.00 | 2.00 | 1 | FRAME 0. Daylight, the square. The town crosses it with loads on their heads (apples, books, a flower pot, a cake box, a teapot, a pillow, a lunchbox); Mr. Dill right of the pole under a swaying tower of paper, steadying it with one finger; Mabel by the pole with a biscuit on her head; the pole with LAW 5 (credit with a paw print) and the empty LAW 6 swinging. No card, no label at the top. |
| S02 | 2.00 | 4.58 | 2 | Dill close (head about 40% of the frame height), the tower above; he looks up at it, then at us (from 5.30). Walkers stay behind him. |
| S03 | 6.58 | 5.96 | 3, 4 | The pole, slow push: the empty LAW 6 swings; LAW 5 drops: TWO KNOCKS at 9.65 and 9.95. From 10.25 a slow tilt down the pole to Mabel the mayor, a biscuit on her head, proud at "mayor". |
| S04 | 12.54 | 2.04 | 5 | The chorus row under the sign, every citizen with a load on the head; one nod at "spoken", the loads wobble. |
| S05 | 14.58 | 5.63 | 6, 7 | GAG 1 setup, the camera inside the OFFICE doorway looking out: Dill walks up with the tower; the tower meets the lintel at 18.83 (thunk), sheets flutter down beside him, he steps back. |
| S06 | 20.21 | 2.52 | 8 | GAG 1 payoff: Dill on a stool at a little desk outside the OFFICE, the tower still on his head, stamping, content. |
| S07 | 22.74 | 2.54 | 9 | GAG 2 setup: Old Gus on the bench, a steaming cup and saucer on his head; he looks up at it. |
| S08 | 25.28 | 3.40 | 10 | GAG 2 payoff: a long red and white straw loops from the cup, past his head, into his mouth; he sips at 27.89, eyes shut. |
| S09 | 28.68 | 5.87 | 11, 12 | THE LOOPHOLE: the kid at the FRUIT stand hugs a huge watermelon; she lifts it to her chin (from 32.1), it wobbles, she lowers it; the brother beside her. |
| S10 | 34.55 | 3.26 | 13 | The brother crouches deep; she slides the watermelon from her chest onto his head; he stands, stiff. |
| S11 | 37.80 | 3.60 | 14 | THE LINE OF THE DAY "NOBODY SAID / WHOSE HEAD." large at the top from 37.88 to 41.38; the voice silent 1.55 s; the brother stiff under the watermelon, the kid beside him, arms out, grinning. SHARE MOMENT. |
| S12 | 41.40 | 2.98 | 15 | The kid skips toward us swinging her empty arms; the brother follows, balancing the watermelon. |
| S13 | 44.38 | 3.42 | 16 | The wide of frame 0 on the same clock (tau = t - 47.8); banner "Top comment writes Law 6" from 44.81, gone by 47.55. Last frame = frame 0. |

13 shots, mean 3.68 s, shortest 2.00 s (S01), no shot under 2.0 s. Camera: slow pushes, one slow tilt (S03) and drifts only.
Sound: the two knocks (the bed stops from the knocks to the end of the chorus), the chorus (three of the Y8 voices), the Day 1 bed figure at about 116 bpm (23 bars in 47.8 s), stopped for the line of the day; paper rustle and creak on each sway of the tower and careful steps in frame 0 and the last shot; the mayor's wag; Dill's steps, the lintel thunk, the falling sheets; the stamp; the tea's steam, the cup's chink, the straw's ping and the slurp; the watermelon hugged, lifted, set down and landing on the brother's head; the line of the day bells; the skipping steps; the handoff bell. Mux to -15 LUFS.

## Staging rules learned on Day 5 (they bind the next Days)
- A load on a block head: attach it to f.head at the top of the head box plus hair, measured once per citizen with Box3 (TOP in film.js); it then tilts with the head. A watermelon of radius 0.2 sits at TOP + 0.19.
- A thing taller than a doorway: from inside the doorway the wall above the lintel hides the top of the tower. The bump reads through a thunk, a stop and sheets falling beside the face, not through the tower itself.
- An object handed from a child to a taller person: crouch the taller one deep (drop about -0.7, knees about 2.1) so the object travels at the child's chest height and never crosses a face.
- Walkers in a wide drift with tau: in a close-up that reuses the wide's crowd, leave out the walkers whose path crosses the camera.
- A shot that opens on still figures freezes at -50 dB over 0.4 s: give the camera a linear part from the first frame and the figures a small sway.
- Ed at tempo 1.03 measures 2.52 words a second by Whisper on each block alone (2.48 at 1.00 on these lines).

## Checks on the final file (STEP 6 of the task)
checks.py: length, frame, rate, loudness, words, the narrator rate from Whisper word times on each voice block alone, the full-file figure and the sound onset to offset figure, tempo, first word, the law line done by 4.0 s, the silence after the line of the day, the pauses, shot count, mean and shortest, cuts seen, black and frozen frames, caption words and caption time on screen, Whisper on the final file, the two knocks, the chorus, the loop, the law book against the sign and POST.md, no earlier law in the narration and only today's sign on the pole.
By eye: the 2 fps contact sheets in full (96 pictures); frames at 0, 0.5, 1 and 2 s; the mute test; the sign and the credit; the line of the day; the handoff text; hands, heads and eyes; no label at the top of any frame; nothing of another channel (Y14). Never host or schedule a film that fails a check.
