# You Run This Town, Day 2: LAW 2, "Everyone keeps a lightbulb in their pocket." by @Dragonithic

Series YOU RUN THIS TOWN on the channel Crowdstoon (root STATE.md LEAD PLAN 19, 21, 26g; CONCEPT.md Y1 to Y16; the TODAY line of 2026-12-08). Fiction: an invented town with no name. Built, hosted and scheduled on 2026-12-08 from 13:37 to about 14:45 Prague by the task "You Run This Town: daily", for 2026-12-08 18:00 Europe/Budapest. No cut went to the owner (order of 2026-12-05).

Hosted file: `media/yrtt_day02_lightbulb.mp4` on the media branch. 39.20 s, 1080x1920, 30 fps, 1,176 frames, H.264 + AAC stereo 44.1 kHz, 21,864,890 bytes.
sha256 `3968deefbe3523fd90fff3ceaef880ab6a838dcfbc8f775e5e749ebb40b027bd`
Raw link: https://raw.githubusercontent.com/armendq/test-/media/media/yrtt_day02_lightbulb.mp4 (returned 200 with the same byte count and sha256 after the push; Metricool's copy downloaded with the same sha256).

A pass on the file checks below is not a claim that the film is good. What this run could not judge is listed at the end.

## The pick (Y10)
Read first, before any plan (owner order of 2026-12-08 11:39): YouTube Studio comments of Day 1, Published and Held views, then TikTok and Facebook. The eligible comment with the most likes is a real viewer's "Law 2: Everyone must have a lightbulb in their pockets 24/7" (YouTube). Shortened to 7 words: "Everyone keeps a lightbulb in their pocket." The sign says "by @Dragonithic", the chorus says "The comments have spoken." Comments from the studio's own accounts were not counted; a comment naming a known character and a crude one were not eligible. The full tagged record is in the private build doc, never here.

## The ONE change against Day 1 (TODAY line, for the percentage viewed)
39.2 s instead of 47.6 s, three consequences instead of four (2.66 s, 3.04 s and 2.78 s), the loophole's line of the day at 22.98 s (by 28 s).

## For the next Days: the cast, the voice, the running gags
- Law book: `../laws.json`. LAW 1 (a stick in every hand) and LAW 2 (a lightbulb in every chest pocket) are in force: every later film shows both on every citizen. Mabel's bulb sits in a pocket on her sash.
- New running gags: a lit bulb is an idea; Dad's bulb has never lit; the brother keeps a dead (grey) bulb, so nobody can tell when he thinks, and nobody has found him in hide and seek since lunch; Mabel's only idea is dinner; Mr. Dill's TOWN FORM now checks every law in force (NAME, STICK, BULB, IDEAS) and stamps it (NONE, LEGAL); Mrs. Pell carries a real stick now (her baguette was filed under bread on Day 1).
- The voice (Y8): narrator `el:dHd5gvgSOzSfduK4CvEg` (Ed - Late Night Announcer, the owner's pick), model eleven_v4, direction "[dry, serious news anchor, brisk]", stability 0.5, style 0.15, similarity 0.8, TEMPO 1.25 (the ceiling: Ed at 1.22 gave only 3.0 words a second over the film), silences inside a line capped at 0.055 s, gaps 0.07 s. The chorus: el:jSuBIjxMKhqIfb0wCK1F, el:BFd5oBc2DDna33pSi4Gf, el:FrS6cKLB1wg4WYgPa9GW, el:22N9cF8z0o7y23njdyaY, "[flat, deadpan]", stretched to 1.45 s and layered (checked with `voice.py chorus`: Whisper heard "The comments have spoken.").
- The look: ../kit/town.js unchanged. New props in film.js: the bulb (off, on, dead), chest pockets, the two bushes, the dog's bowl, the two-law form.
- Staging rules learned today: WORKORDER.md, last section before the checks.

## Gate 2
ChatGPT 8.9 and Grok 7, both "fix first". One revision round before the voice. Adopted, rejected and why: script_final.md. Final script 131 words.

## Voice
- No audition: Y8 names the voice. Line timing by tempo and capped silences (voice.json).
- Takes: block 5 (Dad and the mayor) take 1, take 2 and one reworded take ("checked on Dad"); block 10 (the handoff) take 1 and take 2. Whisper heard "Dad" as "dead" in take 1 and in the reworded take, and "Laws in force" as "laws enforce" in take 1 of block 10. The film uses take 2 of both blocks. Block 5 is cut at two measured silences (block-local 1.213 to 2.270 s) to drop "Stick, enormous." (voice.json "cut"; voice.py applies it): the gag runs 3.04 s and Whisper hears "checked Dad".
- Whisper small.en on the final file: 131 heard of 131, no difference ("lightbulb" heard as "light bulb" and "twelve" as "12" count as the same words).
- Credits: the month's counter read 35,387 used before this run and 36,372 after: 985 used, 1.41 times the 697 characters sent as script text (under 1.6). Nothing bought, pay-as-you-go untouched, plan untouched. 94,628 left.

## Picture
- 22 shots in 39.2 s, mean 1.78 s, shortest 1.07 s (S04, the sign), longest 2.78 s (S10, the mayor). WORKORDER.md lists every shot.
- Captions: one word at a time, Inter 800, white with yellow key words, at 0.64 of the height. 131 caption words equal the script; the five words of the line of the day show as the one large line instead.
- No FICTION chip and no label at the top of any frame (owner, 2026-12-07 19:10). The post caption carries "Fiction: an invented town."

## Sound (audio.py, all synthesized here but the voices)
The two knocks at 5.70 and 6.00 s. The Day 1 bed (19 bars, 116 bpm) 18.4 dB under the voice while he speaks, ducked under the knocks and the chorus, stopped for the line of the day. Bulb clicks and dings, the bush, the pen taps, the stamps NONE and LEGAL, twelve clicks for the mayor, the bowl, the swap, the handoff bell. Mux: -15.05 LUFS, true peak -3.14 dBTP.

## Checks on the final encoded file (checks.txt holds the script's output)
| Check | Result |
|---|---|
| Length (38 to 45 s, TODAY line), frame, rate | 39.20 s, 1080x1920, 30 fps, 1,176 frames, pass |
| Audio | present, -15.05 LUFS, true peak -3.14 dBTP, pass |
| Size (under 60 MB) | 21.9 MB, pass |
| Words, pace (3.3 to 3.7) | 131 words, 3.34 words a second, pass |
| First word inside 0.15 s | voice starts at 0.007 s, Whisper puts "Day" at 0.00 s, pass |
| Bulletin line done by 3.0 s | "... their pocket." ends at 2.20 s, pass |
| Speech gaps over 0.6 s | one: 0.72 s from 24.44 s, the beat, pass |
| Shots, mean length (1.7 to 2.8 s) | 22 shots, 1.78 s, all 21 cuts seen by scene detection, pass |
| Black frames | 0 at both thresholds, pass |
| Frozen frames | 0 at default, -60 dB/0.5 s and -50 dB/0.4 s, pass (a first cut had two at -50 dB in the line of the day; the camera now moves through it) |
| Caption words | 131 of 131 equal the script, one word each, pass |
| Whisper small.en on the final file | 131 of 131, no difference, pass (a first mix lost "have spoken" under the bulb clicks; the clicks now come after the chorus and the bed ducks under it) |
| The two knocks and the chorus | knocks at -13.7 and -13.0 dB against -35.2 dB before them; "the comments have spoken" heard at 6.06 s, pass |
| The sign against the law book | LAW 2 / EVERYONE KEEPS A LIGHTBULB IN THEIR POCKET / by @Dragonithic on the pole equals laws.json and POST.md; the pick record names the same comment; pass |
| The bulletin and the credit | the chorus says "The comments have spoken."; a real comment picked, so that is true; "dog has spoken" is not in the film; pass |
| Every earlier law in force | a stick in every hand in every shot (Mabel's in her mouth, Mrs. Pell's a real stick); the LAW 1 sign on the pole; pass |
| The line of the day | "A DEAD BULB STILL COUNTS." 5 words, large, once, 22.98 to 25.0 s, pass |
| The handoff text | banner "Top comment writes Law 3", 36.0 to 37.8 s, above the empty sign LAW 3 / YOUR COMMENT, read on the sheets, pass |
| The loop | the last picture (from 37.86 s) is the wide of frame 0 on the same clock; the last frame against frame 0: mean difference 6.35 of 255, 4.72 % of pixels over 40 (one frame of walking, the caption "DAY" at frame 0) |
| Frames at 0, 0.5, 1 and 2 s | read with the script closed: daylight, the square, the crowd walking at us with sticks up and bulbs lit and unlit, the pole with LAW 1, LAW 2 and the empty LAW 3, no card; at 2.0 s Mom's face close (the head about 45% of the frame height), looking at us, her bulb lit by 2.5 s; pass |
| 2 fps contact sheets | 79 pictures read in full, three times (first cut, after the repairs, final), pass |
| No label at the top | none on any of the 79 pictures, pass |
| Mute test | the signs carry both laws and the credit; lit bulbs carry the ideas (rays, glow); the forms carry the checks (NONE, ?, LEGAL); the large line and the banner carry the loophole and the handoff; pass by reading the sheets and by the cold read below |
| Hands, heads, eyes | after the repairs no hand, stick, ray or bulb over an eye or a mouth; Mabel's own stick is in her mouth by design, under her eyes; pass |
| Y14 | nothing of another channel: no story, chant, sign or character of theirs; no game logo, name, model or interface; no real law, place, brand or person; pass |

## Cold read by an agent that never saw the script (on the sheets of the cut before the last repairs)
It read the place, both laws, both credits and the invitation of the empty LAW 3 sign from frame 0, the face at 2 s, and told the whole story from the pictures: the town where comments make laws, bulbs that light with ideas, the hider found by his glowing bush, Dad's form stamped NONE, the mayor's twelve dinner ideas, the brother's dead bulb approved as LEGAL, his win at hide and seek, and the handoff. No black frame, no ask to like, share, follow or subscribe, nothing unsafe. Defects it named and this run repaired before hosting: the caption over the brother's face under the pole (S12 reframed), the grey bulb passing over his cheek in the swap (new path), the caption over YOUR COMMENT in the handoff (S21 reframed). Named and NOT changed:
- Frame 0's credits and the empty LAW 3 sign are small at phone size (the pole is the series' wide; S03 and S21 show the empty sign large).
- The rule "a lit bulb is an idea" comes through the narration and small flashes; the ending (Dad's claim, Mom's bulb) leans on the voice.
- The block figures read as "voxel toys, broadly like" two block games, with no specific character matched (the kit_block look of CONCEPT.md F14, as on Day 1).
- Old Gus's and Mrs. Pell's sticks run close beside their heads (the torch carry of Day 1).

## Post data (POST.md in full)
- Slot: 2026-12-08 18:00 Europe/Budapest, Metricool brand crowdstoon (8648080), ONE post with every network connected there with the new accounts: Instagram (Reel, shown on the feed, not AI-declared), TikTok (AI-generated label on), YouTube (Short, public, not made for kids, ENTERTAINMENT, not AI-declared) and Facebook (Reel). Threads is not in the brand's connected networks today: no post there. Never the old Fault Frame YouTube channel.
- YouTube title (56 characters): A Lightbulb in Every Pocket Ruined Hide and Seek | Day 2. Tags: you run this town, top comment decides, animation, comedy, animated story.
- TikTok title (39 characters): Lightbulbs Ruined Hide and Seek | Day 2
- Facebook Reel title: A Lightbulb in Every Pocket Ruined Hide and Seek | Day 2
- Caption: "Law 2: Everyone keeps a lightbulb in their pocket. / By Dragonithic, the top comment under Day 1 on YouTube. / Fiction: an invented town. / Law 3: the top comment decides. / #yourunthistown #animation #comedy". The caption names the commenter without the @: on Instagram, TikTok and Facebook an @ would tag whoever holds that handle there.
- Scheduling state at the end of this run (about 14:40 Prague): SCHEDULED for 2026-12-08 18:00 on the four networks; Metricool's copy downloaded with the same sha256; one You Run This Town post in the 17:30 to 18:30 window. Not published at the time of writing. Identifiers: the private build doc of the Posting project, never here.

## What this run could not judge
- How it sounds. Voice, chorus, knocks, clicks and bed were measured, never heard.
- Whether it is funny to a stranger, and whether strangers send Law 3.
- Whether the shorter length lifts the percentage viewed (the first read of Day 2 decides, LEAD PLAN 17a).
