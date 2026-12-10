# You Run This Town, Day 4: LAW 4, "No one can crack." by @EnglandAintJumping-vro

Series YOU RUN THIS TOWN on the channel Crowdstoon (root STATE.md LEAD PLAN 19, 21, 26; CONCEPT.md YOU RUN THIS TOWN page, Y1 to Y17; the TODAY line of 2026-12-10). Fiction: an invented town with no name. Built, hosted and scheduled on 2026-12-10 from 13:37 Prague by the task "You Run This Town: daily", for 2026-12-10 18:00 Europe/Budapest. No cut went to the owner (order of 2026-12-05). Second Day at the Y17 pace. The one named change of the day (TODAY line, 17c): the first words are the law, not the Day, with Dad already caught by it in frame 0; the Day number stays on the sign and last in the title.

Hosted file: `media/yrtt_day04_crack.mp4` on the media branch. 45.30 s, 1080x1920, 30 fps, 1,359 frames, H.264 + AAC stereo 44.1 kHz, 19,861,401 bytes.
sha256 `6976dacb8bae9f592523321cab633d81b462da28aa8ffd1488034d054913404e`
Raw link: https://raw.githubusercontent.com/armendq/test-/media/media/yrtt_day04_crack.mp4 (returned 200 with the same byte count and sha256 after the push).

A pass on the file checks below is not a claim that the film is good.

## The pick (Y10)
Read first, before any plan (owner order of 2026-12-08 11:39): YouTube Studio comments of Day 3 (Published and Held views, Unresponded filter removed) and the channel's comment page for every earlier Day; then the public TikTok, Instagram and Facebook pages. The eligible comment with the most viewer likes under Day 3 is a real viewer's "In this town no one can crack" (YouTube, 3 likes; the next eligible law proposal had 1; one proposal named a game brand and is not eligible). The law keeps the commenter's own four words: "No one can crack." The sign says "by @EnglandAintJumping-vro" with a comment bubble, the chorus says "The comments have spoken." The full tagged record is in the private build doc, never here.

## Y17 pace and focus (the numbers)
- Voice: narrator `el:dHd5gvgSOzSfduK4CvEg` (Ed - Late Night Announcer), eleven_v4, "[dry, serious news anchor, calm, unhurried]", stability 0.5, style 0.15, similarity 0.8, TEMPO 1.00. Each block split at its sentence ends and joined with 0.32 s; pauses inside a sentence capped at 0.16 s; 0.32 to 0.8 s between blocks; 1.55 s of silence after the line of the day.
- Measured words a second: 2.55 by Whisper word times on each narrator block alone (92 narrator words over 36.04 s, first word start to last word end); 2.77 from each block's sound onset to offset; 2.12 over the whole film (96 words in 45.3 s; Day 3: 2.23). Whisper run on the whole voice file reads 2.96, because it places the first word of several blocks late after a long pause (for example "Gravity" about 0.5 s after the block's sound starts); the per-block figure is the one this film is checked on. The first cut at tempo 1.05 and inner pauses 0.12 s measured 2.68 per block and 2.92 by sound, so the voice was slowed to tempo 1.00 and re-cut from the same takes (no new credits) before hosting.
- Pictures: 12 shots in 45.3 s, mean 3.77 s, shortest 2.00 s (S01, the frame-0 wide), longest 8.74 s (S09, the loophole with a slow crane). Slow pushes only.
- One law: the pole shows LAW 4 and the empty LAW 5 only; eggs, a pan, a bowl and a carton are the only props in hands; no earlier law named or shown; no "Laws in force" line.
- Two gags with a setup and a payoff (Mrs. Pell ices the whole eggs into little birthday cakes; Old Gus's best joke meets a square of dead-straight faces, and for once the silence is not his fault), then the loophole (the sister lets go of her egg from the bench over Dad's pan: gravity cracked it, no one did).

## For the next Days: the cast, props and what is new
- Law book: `../laws.json` keeps LAW 1 to LAW 4; the film shows only today's.
- New props in film.js: eggs (a big one for Dad), the breakfast stall (striped BREAKFAST cloth, a camp stove with a glowing ring, a carton), the frying pan with the fried egg and its sizzle bubbles, two shell halves, Mrs. Pell's pink table, the bowl, the iced eggs with candles (six colours, sprinkles, flickering flames), Old Gus's crate, Dad's carton. The kit's bench is placed beside the stall.
- Staging rules learned today: WORKORDER.md, last section before the checks.

## Gate 2
ChatGPT 8.9 "fix first" and Grok 8 "build". One revision round before the voice. Adopted, rejected and why: script_final.md.

## Voice and credits
- One recording of the gate script (14 blocks, 480 characters kept) and the three chorus voices; re-cut twice from the cache at other pauses and tempo (no credits). Whisper small.en on the final file: 96 heard of 96, no difference.
- Credits: the month's counter read 42,031 before the run and 42,538 after the recording: 507 used, 1.06 times the characters the film keeps (under 1.6). Nothing bought, pay-as-you-go untouched, plan untouched.

## Sound (audio.py, all synthesized here but the voices)
The two knocks at 9.31 and 9.61 s, the bed stopped for the knocks and the chorus. The Day 1 bed figure at about 117 bpm (22 bars in 45.3 s) about 16 dB under the voice, stopped for the line of the day. Ticks at each stop of Dad's egg, the pan's hiss, Pell's tick, bells for the iced eggs, Gus's wordless patter, held-in snorts, the bow, the pan, the bench, the drop, the splat and shells, the sizzle through the silence, the queue's splat, the handoff bell. Mux: -15.28 LUFS, true peak -2.94 dBTP.

## Checks on the final encoded file (checks.txt holds the script's output)
| Check | Result |
|---|---|
| Length (40 to 50 s), frame, rate | 45.30 s, 1080x1920, 30 fps, 1,359 frames, pass |
| Audio | -15.28 LUFS, true peak -2.94 dBTP, pass |
| Words (95 to 125) | 96, pass |
| Words a second (2.5 to 2.9) | 2.55 by Whisper word times per block, pass; 2.77 by sound onset to offset; 2.12 over the film; 2.96 by Whisper on the whole voice file (late first words, reported) |
| Voice tempo (1.00 to 1.05) | 1.00, pass |
| First word inside 0.15 s | voice starts 0.006 s, Whisper "No" at 0.00 s, pass |
| The law line done by 4.0 s | "No one can crack." ends at 1.36 s, pass |
| The line of the day held 1.5 s with the voice silent | 1.55 s by the line times, 1.69 s measured, pass |
| Pauses between sentences | 0.32 s inside blocks; 0.32 to 0.8 s between blocks |
| Shots (8 to 13), mean (3.5 to 5 s), none under 2.0 s | 12, 3.77 s, shortest 2.00 s, pass; scene detection found every listed cut but S05 to S06 (same table, same light: the camera moves in and the iced eggs replace the bowl) |
| Black and frozen frames | 0 black at both thresholds; 0 frozen at all three settings (two first cuts froze 0.4 s in S07 and S08: the camera now drifts and Gus sways) |
| Captions | 96 caption words equal the script; 55 captions of one or two words, each on screen 0.60 s or more; the three words of the line of the day show as the one large line |
| Whisper small.en on the final file | 96 of 96, no difference |
| The two knocks and the chorus | knocks -13.7 and -13.7 dB against -36.4 dB before them; "the comments have spoken" heard at 9.98 s |
| The sign against the law book | LAW 4 / NO ONE CAN CRACK / by @EnglandAintJumping-vro equals laws.json and POST.md; the chorus credits the comments, true for a real comment |
| One law per film | no earlier law named in the narration; only today's sign on the pole; no earlier prop in any of the 91 pictures |
| The loop | last frame against frame 0: mean difference 4.42 of 255, 3.16 % of pixels over 40 |
| Frames at 0, 0.5, 1 and 2 s | daylight, the square, the pole with LAW 4 and the credit at the top, the BREAKFAST stall, Dad with the egg over the pan, Mom and the queue with eggs, no card; at 2.0 s Dad's face close (about 35 to 40% of the frame height) looking at us, the egg by his face |
| 2 fps contact sheets | 91 pictures read in full |
| No label at the top | none on any picture |
| Mute test | the sign carries the law and the credit; the egg stops over the pan; the iced eggs; the straight faces with tears; the large line; the queue on the bench; the banner |
| Hands, heads, eyes | no hand or prop over an eye; the sister's raised egg passes beside her head; her hand stays clear of the pan |
| Y14 | our own block town, stall and eggs; no logo, game interface, known character, real law, place or person |

Phone size, once as a stranger: no moment reads as rushed; every shot holds 2 s or more and every caption 0.6 s or more. The quickest stretch is line 7 ("Old Gus told his best joke in the square.", 3.0 words a second in its block) and the splat itself (0.4 s before the cut), which the 1.55 s hold on the fried egg lets land. Would a stranger stop on frame 0: a man frozen with an egg over a hot pan under a sign NO ONE CAN CRACK reads at once. Would they send it: the share moment is the sister's grin over the fried egg under GRAVITY CRACKED IT.

## Post data (POST.md in full)
- Slot: 2026-12-10 18:00 Europe/Budapest, Metricool brand crowdstoon (8648080), ONE post with every network connected there with the new accounts.
- YouTube title (45 characters): Cracking Eggs Is Illegal in This Town | Day 4. Short, public, not made for kids, ENTERTAINMENT, not AI-declared. Tags: you run this town, top comment decides, animation, comedy, animated story.
- TikTok title (32 characters): Cracking Eggs Is Illegal | Day 4 (AI-generated label on).
- Instagram: Reel, shown on the feed, not AI-declared. Facebook Reel title: Cracking Eggs Is Illegal in This Town | Day 4.
- Caption: "Law 4: No one can crack. / By EnglandAintJumping-vro, the top comment under Day 3 on YouTube. / Fiction: an invented town. / Law 5: the top comment decides. / #yourunthistown #animation #comedy". No @ in the caption, so no other network tags a stranger with the same handle.

## What this run could not judge
- How it sounds. Voice, chorus, knocks and bed were measured, never heard.
- Whether it is funny to a stranger, and whether strangers send Law 5.
