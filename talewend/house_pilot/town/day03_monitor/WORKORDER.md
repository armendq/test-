# You Run This Town, Day 3: work order

One shot per line (start, length in seconds). cuts.py is the one source of the cut list and the sound events (cuts.json). ONE law per film (Y17): the pole carries LAW 3 and the empty LAW 4 sign only (film.js builds the town from today's law alone); no citizen carries an earlier law's prop; Mabel does not appear.

| Shot | From | Length | Line | Picture |
|---|---|---|---|---|
| S01 | 0.00 | 2.00 | 1 | FRAME 0. Daylight, the square, wide. The crowd walks at us, each holding a small glowing monitor; Old Gus behind them with his huge one over his head; the pole with LAW 3 (credit and comment bubble) and the empty LAW 4 swinging. No card, no label at the top. |
| S02 | 2.00 | 2.10 | 1 | Mom close (head about 40% of the frame height), looking at us over her small monitor, eyebrow up at 2.35. |
| S03 | 4.10 | 4.60 | 2 | The pole, slow push: the empty LAW 4 sign swinging; LAW 3 drops onto the pole: TWO KNOCKS at 8.34 and 8.64. |
| S04 | 8.70 | 2.04 | 3 | The chorus row under the sign, each with a monitor; every screen turns to a comment bubble after "spoken". |
| S05 | 10.74 | 6.76 | 4, 5 | GAG 1 setup: Gus pats his huge monitor; Mr. Dill holds his ruler across it, far too short; "Too big", Dill shakes his head. Slow push. |
| S06 | 17.50 | 3.30 | 5 | GAG 1 payoff: Gus turns it sideways; the ruler goes against the edge, which fits inside the green SMALL zone; Gus beams at "Approved". Slow push to the ruler. |
| S07 | 20.80 | 4.80 | 6 | GAG 2 setup: Dad close, proud, holds up a stamp-sized monitor beside his face, then squints at it. |
| S08 | 25.60 | 3.05 | 7 | GAG 2 payoff: the enormous magnifying glass rises; the lens shows the tiny screen big; Dad pleased. |
| S09 | 28.65 | 4.81 | 8 | The brother under the pole, looks up at LAW 3, then back at us. |
| S10 | 33.46 | 6.44 | 9, 10 | THE LINE OF THE DAY "THE LAW NEVER SAID / WHICH MONITOR." large at the top; the voice silent 1.55 s; the lizard climbs to his shoulder at the end of the silence and licks his cheek at "lizard"; he smiles. |
| S11 | 39.90 | 2.55 | 11 | The town form: NAME BROTHER, MONITOR ticked, SMALL ticked, stamp LEGAL at 41.56; the lizard's head peeks in. |
| S12 | 42.45 | 3.45 | 12 | Mom reads the law sheet, frowning; the lizard crosses to her shoulder at shoulder height; her hand strokes it at "lizard stays", a small smile. SHARE MOMENT. |
| S13 | 45.90 | 2.50 | 13 | The wide of frame 0 on the same clock (tau = t - 48.4); banner "Top comment writes Law 4" from 46.07, gone by 48.15. Last frame = frame 0. |

13 shots, mean 3.72 s, shortest 2.00 s, no insert under 2.0 s. Camera: slow pushes and drifts only.
Sound: the two knocks (the bed stops for the knocks and the chorus), the chorus (three of the Y8 voices), the Day 1 bed at 114 bpm (23 bars in 48.4 s, 18 dB under the voice, stopped for the line of the day), screen blips, the ruler ticks, the turn, the bells for "Approved" and LEGAL, the glass, claws and a lick for the lizard, the stamp, the handoff bell. Mux to -15 LUFS.

## Staging rules learned on Day 3 (they bind the next Days)
- A hand that holds a small prop beside a face: use the arm on the prop's side (a prop at the figure's local +x is held by the LEFT hand), or the arm crosses the face.
- A held prop smaller than the block hand disappears behind it: put the hand under the prop.
- A label painted on a thin box: the textured plane must sit outside the box face (front at depth / 2), or it is hidden.
- A layered chorus of four voices can vanish for Whisper in the full mix: three voices at gain 1.6 with the bed stopped under it are heard.
- Ed with "[dry, serious news anchor, calm, unhurried]" at tempo 1.05 speaks about 2.8 words a second inside a block. With 0.32 s sentence pauses and the 1.5 s beat the film runs about 2.2 words a second over its length. Fewer, longer sentences keep the film under 50 s.

## Checks on the final file (STEP 6 of the task)
checks.py: length, frame, rate, loudness, words, the narrator speaking rate from Whisper word times and the rate over the film, tempo, first word, the bulletin line done by 4.0 s, the silence after the line of the day, the pauses, shot count, mean and shortest, cuts seen, black and frozen frames, caption words and caption time on screen, Whisper on the final file, the two knocks, the chorus, the loop, the law book against the sign and POST.md, no earlier law in the narration and only today's sign on the pole.
By eye: the 2 fps contact sheets in full; frames at 0, 0.5, 1 and 2 s; the mute test; the sign and the credit; the line of the day once; the handoff text; hands, heads and eyes; no label at the top of any frame; nothing of another channel (Y14). Never host or schedule a film that fails a check.
