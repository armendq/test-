# You Run This Town, Day 3: LAW 3, "Everyone must own a small monitor." by @redheadhar29

Series YOU RUN THIS TOWN on the channel Crowdstoon (root STATE.md LEAD PLAN 19, 21, 26; CONCEPT.md YOU RUN THIS TOWN page, Y1 to Y17; the TODAY line and NICHE SPRINT of 2026-12-09). Fiction: an invented town with no name. Built, hosted and scheduled on 2026-12-09 from 13:37 Prague by the task "You Run This Town: daily", for 2026-12-09 18:00 Europe/Budapest. No cut went to the owner (order of 2026-12-05). First Day at the Y17 pace (owner order of 2026-12-08 18:49).

Hosted file: `media/yrtt_day03_monitor.mp4` on the media branch. 48.40 s, 1080x1920, 30 fps, 1,452 frames, H.264 + AAC stereo 44.1 kHz, 21,897,260 bytes.
sha256 `9c7a06a5f2810e8312326369b1bb2685bd92eacad767c144526b721ea712fc77`
Raw link: https://raw.githubusercontent.com/armendq/test-/media/media/yrtt_day03_monitor.mp4 (returned 200 with the same byte count and sha256 after the push).

A pass on the file checks below is not a claim that the film is good.

## The pick (Y10)
Read first, before any plan (owner order of 2026-12-08 11:39): YouTube Studio comments of Day 2 (Published and Held views, Unresponded filter removed) and the channel's comment page for Day 1; then the public TikTok, Instagram and Facebook pages. The eligible comment with the most viewer likes under Day 2 is a real viewer's "You have to own a small monitor" (YouTube, 1 like, also the earliest of the three law proposals). Shortened to 6 words: "Everyone must own a small monitor." The sign says "by @redheadhar29" with a comment bubble, the chorus says "The comments have spoken." The full tagged record is in the private build doc, never here.

## Y17 pace and focus (the numbers)
- Voice: narrator `el:dHd5gvgSOzSfduK4CvEg` (Ed - Late Night Announcer), eleven_v4, "[dry, serious news anchor, calm, unhurried]", stability 0.5, style 0.15, similarity 0.8, TEMPO 1.05. Each block is split at its sentence ends (Whisper word times) and joined with 0.32 s of silence; pauses inside a sentence capped at 0.12 s; 0.32 s between blocks; 1.55 s of silence after the line of the day.
- Measured words a second: 2.82, the narrator's speaking rate from Whisper word times (104 narrator words over 36.90 s, each voice block from its first to its last word; the way the Y8 audition measured Ed). Over the whole film: 108 words in 48.40 s = 2.23 (Day 2: 131 words in 39.2 s = 3.34). Ed with the calm direction cannot reach 2.5 over the whole film inside the tempo cap and the 0.3 s sentence pauses: the first recording ran 56.8 s.
- Pictures: 13 shots in 48.4 s, mean 3.72 s, shortest 2.00 s (S01, the frame-0 wide), longest 6.76 s (S05). Slow pushes only.
- One law: the pole shows LAW 3 and the empty LAW 4 only; no stick, bulb or earlier sign anywhere; no "Laws in force" line.
- Two gags with a setup and a payoff (Gus turns his huge monitor sideways to pass the ruler; Dad's tiny monitor needs an enormous magnifying glass), then the loophole (the brother reads the law to the letter: a small monitor lizard).

## For the next Days: the cast, props and what is new
- Law book: `../laws.json` keeps LAW 1 to LAW 3; the film shows only today's.
- New props in film.js: the monitor (bezel, glowing screen, stand) with six screens of our own (pulse line, colour bars, sun, fish, heart, star) and a comment-bubble screen; Gus's huge monitor; Mr. Dill's ruler with a green SMALL zone; the enormous magnifying glass; the small monitor lizard (block, olive with yellow spots, forked tongue); the town form for MONITOR and SMALL; Mom's law sheet.
- The voice pipeline: voice.py splits a block at its sentence ends and applies measured cuts [a, b, pad] (voice.json "cut"). The chorus uses three of the four Y8 voices (el:jSuBIjxMKhqIfb0wCK1F, el:BFd5oBc2DDna33pSi4Gf, el:FrS6cKLB1wg4WYgPa9GW) at gain 1.6: with four layered voices Whisper lost the line in the full mix.
- Staging rules learned today: WORKORDER.md, last section before the checks.

## Gate 2
ChatGPT 8.8 and Grok 7, both "fix first". One revision round before the voice. Adopted, rejected and why: script_final.md.

## Voice and credits
- Two recordings: the full gate script (116 words, 56.8 s, 2.04 words a second over the voice), then five blocks re-recorded with merged sentences; three phrases cut at measured pauses (script_final.md). Whisper small.en on the final file: 108 heard of 108, no difference ("3" and "4" heard as numbers count as the same words).
- Credits: the month's counter read 39,301 before the run and 40,075 after the second recording: 774 used, 1.33 times the 580 characters the film keeps (under 1.6). Another studio run used the account at the same time later, so the counter moved on to 40,167 without a call from this run. Nothing bought, pay-as-you-go untouched, plan untouched.

## Sound (audio.py, all synthesized here but the voices)
The two knocks at 8.34 and 8.64 s, the bed stopped for the knocks and the chorus. The Day 1 bed figure at 114 bpm (23 bars in 48.4 s) 18 dB under the voice, stopped for the line of the day. Screen blips, ruler ticks, the turn, bells for Approved and LEGAL, the glass, claws and a lick, the stamp, the handoff bell. Mux: -15.18 LUFS, true peak -2.47 dBTP.

## Checks on the final encoded file (checks.txt holds the script's output)
| Check | Result |
|---|---|
| Length (40 to 50 s), frame, rate | 48.40 s, 1080x1920, 30 fps, 1,452 frames, pass |
| Audio | -15.18 LUFS, true peak -2.47 dBTP, pass |
| Words (95 to 125) | 108, pass |
| Words a second (2.5 to 2.9) | speaking rate 2.82, pass; 2.23 over the film length, reported |
| Voice tempo (1.00 to 1.05) | 1.05, pass |
| First word inside 0.15 s | voice starts 0.012 s, Whisper "Day" at 0.00 s, pass |
| Bulletin line done by 4.0 s | "... small monitor." ends at 3.56 s, pass |
| The line of the day held 1.5 s with the voice silent | 1.55 s by the line times, 1.67 s measured, pass |
| Pauses between sentences | 0.32 s set; measured silences 0.61 s after "Day 3." and 0.65 s after the chorus include the fade of the clips |
| Shots (8 to 13), mean (3.5 to 5 s), none under 2.0 s | 13, 3.72 s, shortest 2.00 s, pass; all 12 cuts seen by scene detection |
| Black and frozen frames | 0 black at both thresholds; 0 frozen at all three settings (a first cut froze 0.4 s twice in S06: the camera now drifts) |
| Captions | 108 caption words equal the script; 61 captions of one or two words, each on screen 0.60 s or more; the six words of the line of the day show as the one large line |
| Whisper small.en on the final file | 108 of 108, no difference |
| The two knocks and the chorus | knocks -13.6 and -14.1 dB against -32.4 dB before them; "the comments have spoken" heard at 8.74 s |
| The sign against the law book | LAW 3 / EVERYONE MUST OWN A SMALL MONITOR / by @redheadhar29 equals laws.json and POST.md; the chorus credits the comments, true for a real comment |
| One law per film | no earlier law named in the narration; only today's sign on the pole; no earlier prop in any of the 97 pictures |
| The loop | last frame against frame 0: mean difference 5.74 of 255, 4.36 % of pixels over 40 |
| Frames at 0, 0.5, 1 and 2 s | daylight, the square, the crowd walking at us with glowing monitors, Gus's huge screen, the pole with LAW 3 and the credit, no card; at 2.0 s Mom's face close (about 40% of the frame height) looking at us |
| 2 fps contact sheets | 97 pictures read in full |
| No label at the top | none on any picture |
| Mute test | the sign carries the law and the credit; the ruler shows TOO BIG against SMALL; the lens shows the tiny screen; the large line, the form (MONITOR, SMALL, LEGAL) and the banner carry the loophole and the handoff |
| Hands, heads, eyes | no hand or prop over an eye; the lizard passes below the faces |
| Y14 | our own block town, screens and lizard; no logo, game interface, known character, real law, place or person |

Phone size, once as a stranger: no moment reads as rushed; every shot holds 2 s or more and every caption 0.6 s or more. Line 2 is the quickest (13 words in 4.3 s, captions trailing the voice by up to 0.7 s). Would a stranger stop on frame 0: the crowd with screens and the huge one reads at once. Would they send it: the share moment is Mom stroking the lizard she refused.

## Post data (POST.md in full)
- Slot: 2026-12-09 18:00 Europe/Budapest, Metricool brand crowdstoon (8648080), ONE post with every network connected there with the new accounts.
- YouTube title (55 characters): A Lizard Counts as a Small Monitor in This Town | Day 3. Short, public, not made for kids, ENTERTAINMENT, not AI-declared. Tags: you run this town, top comment decides, animation, comedy, animated story.
- TikTok title (42 characters): A Lizard Counts as a Small Monitor | Day 3 (AI-generated label on).
- Instagram: Reel, shown on the feed, not AI-declared. Facebook Reel title: A Lizard Counts as a Small Monitor in This Town | Day 3.
- Caption: "Law 3: Everyone must own a small monitor. / By redheadhar29, the top comment under Day 2 on YouTube. / Fiction: an invented town. / Law 4: the top comment decides. / #yourunthistown #animation #comedy". No @ in the caption, so no other network tags a stranger with the same handle.

## What this run could not judge
- How it sounds. Voice, chorus, knocks and bed were measured, never heard.
- Whether it is funny to a stranger, and whether strangers send Law 4.

## Scheduling state at the end of this run (about 14:45 Prague)
SCHEDULED for 2026-12-09 18:00 Europe/Budapest on Instagram, TikTok, YouTube and Facebook (brand 8648080; Threads not connected there, no post). Metricool's copy of the file downloaded with the same sha256. One You Run This Town post in the 17:30 to 18:30 window. Not published at the time of writing. Identifiers: the private build doc of the Posting project, never here.
