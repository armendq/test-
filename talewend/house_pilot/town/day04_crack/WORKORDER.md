# You Run This Town, Day 4: work order

One shot per line (start, length in seconds). cuts.py is the one source of the cut list and the sound events (cuts.json). ONE law per film (Y17): the pole carries LAW 4 and the empty LAW 5 sign only (film.js builds the town from today's law alone); no citizen carries an earlier law's prop; nobody holds anything but eggs, a pan, a bowl or a carton. TODAY line (17c): the first words are the law, with Dad already caught by it in frame 0; no spoken "Day 4".

| Shot | From | Length | Line | Picture |
|---|---|---|---|---|
| S01 | 0.00 | 2.00 | 1 | FRAME 0. Daylight, the square. The breakfast stall in front of the law pole; Dad behind it holds an egg over the hot pan and stops an inch from the rim, again and again; Mom and the queue behind her each hold a whole egg; the pole with LAW 4 (credit with a comment bubble) and the empty LAW 5 swinging. No card, no label at the top. |
| S02 | 2.00 | 3.21 | 2 | Dad close (head about 35 to 40% of the frame height), the egg by his face, looks at it, then at us, mouth dead flat. |
| S03 | 5.21 | 4.61 | 3 | The pole, slow push: the empty LAW 5 "YOUR COMMENT" sign swinging under "your top comment becomes tomorrow's law"; LAW 4 drops onto the pole: TWO KNOCKS at 9.31 and 9.61. |
| S04 | 9.81 | 2.06 | 4 | The chorus row under the sign, each with a whole egg; the eggs rise together after "spoken". |
| S05 | 11.88 | 4.28 | 5 | GAG 1 setup: Mrs. Pell at her table, the bowl and a carton; her egg rises over the bowl's rim and stops; she frowns at us at "bake". |
| S06 | 16.15 | 2.67 | 6 | GAG 1 payoff: six whole eggs iced like little birthday cakes, a lit candle on each; Pell proud. The eggs sit above the caption band. |
| S07 | 18.82 | 4.93 | 7, 8 | GAG 2: Old Gus on a crate, arms wide, mouth going; the crowd listens; at the punchline every face holds dead straight, cheeks trembling, eyes watering; slow push to the crowd at "Nobody cracked". |
| S08 | 23.75 | 2.89 | 9 | GAG 2 payoff: Gus close, beaming, bows into the silence (eyes shut with joy). |
| S09 | 26.64 | 8.74 | 10, 11 | THE LOOPHOLE: the sister with her egg; Dad lifts the pan off the stove and holds it out; she climbs onto the bench, holds the egg high, lets go; the egg drops into Dad's pan (splat at 35.00, two shell halves fly). Slow crane up. |
| S10 | 35.38 | 2.99 | 12 | THE LINE OF THE DAY "GRAVITY / CRACKED IT." large at the top from 35.48 to 38.35; the voice silent 1.55 s; the fried egg sizzles in Dad's pan; the sister grins at us, fist up. SHARE MOMENT. |
| S11 | 38.37 | 3.21 | 13 | Three citizens standing on the bench with eggs held high, Pell holds the pan, the queue behind, Dad last with a whole carton; Mom's egg drops at "bench", splat. |
| S12 | 41.58 | 3.72 | 14 | The wide of frame 0 on the same clock (tau = t - 45.3); banner "Top comment writes Law 5" from 41.97, gone by 45.05. Last frame = frame 0. |

12 shots, mean 3.77 s, shortest 2.00 s, no insert under 2.0 s. Camera: slow pushes, a slow crane and drifts only.
Sound: the two knocks (the bed stops for the knocks and the chorus), the chorus (three of the Y8 voices), the Day 1 bed figure at about 117 bpm (22 bars in 45.3 s, about 16 dB under the voice, stopped for the line of the day), a tick of nerves at each stop of Dad's egg and a low hiss of the pan in frame 0, Pell's tick, bells for the iced eggs, Gus's wordless patter and held-in snorts, the bow, the pan lifted, the step onto the bench, the drop, the splat and shells, the sizzle through the silence, the queue's splat, the handoff bell. Mux to -15 LUFS.

## Staging rules learned on Day 4 (they bind the next Days)
- The caption band sits at 61 to 67% of the frame height. Frame the hero prop above it (the iced eggs at about 48%, the pan at about 55%) or clearly below it (the egg over the stall pan at about 68%); a face at 52 to 58% stays readable over a short caption.
- A frame-0 wide with a sign at the top and a prop at table height: camera low (about 1.45 m) at about 8 m, aimed at 2.35 m: the sign sits in the top fifth, faces above the caption band, the prop below it.
- Two heads side by side at the same height read as one blob: move the adult half a metre aside when a child stands on a bench next to him.
- A child near a hot pan: the adult holds and cooks; the child's hands stay above the shoulder line or at her side.
- A crowd member between the camera and a close-up subject shows as a brown block in the corner: drop the near ones from the close shot.
- Ed with "[dry, serious news anchor, calm, unhurried]" at tempo 1.00 and inner pauses capped at 0.16 s: 2.55 words a second by Whisper on each block alone, 2.77 from sound onset to offset, 2.12 over the whole film. Whisper on the whole voice file places the first word of a block late after a long pause and reads 2.96: measure each block alone.

## Checks on the final file (STEP 6 of the task)
checks.py: length, frame, rate, loudness, words, the narrator rate from Whisper word times on each voice block alone, the full-file figure and the sound onset to offset figure, tempo, first word, the law line done by 4.0 s, the silence after the line of the day, the pauses, shot count, mean and shortest, cuts seen, black and frozen frames, caption words and caption time on screen, Whisper on the final file, the two knocks, the chorus, the loop, the law book against the sign and POST.md, no earlier law in the narration and only today's sign on the pole.
By eye: the 2 fps contact sheets in full (91 pictures); frames at 0, 0.5, 1 and 2 s; the mute test; the sign and the credit; the line of the day; the handoff text; hands, heads and eyes; no label at the top of any frame; nothing of another channel (Y14). Never host or schedule a film that fails a check.
