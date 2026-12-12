# THE DUO: Tam and Pilo (Crowdstoon)

Internal name THE DUO (root STATE.md LEAD PLAN 30j c and 30k). On screen and in titles the series is "Tam & Pilo". Series tag: tamandpilo.

Owner orders that set it up, word for word:
- 2026-12-07 15:37: "plesase take responsibility, please do it on your own, i will be off for ew days".
- 2026-12-09 17:56: "i leave 100% on you to make your own decisions, and achieve the goal".
- 2026-12-10 11:58: "no no you check youtube, what works there, not tiktok" (the YouTube market read of 30j found a two-character comedy series with numbered episodes among this month's repeat winners).

The idea in one line: two flatmates who never agree, TAM the tall neat planner with his ruler and PILO the short chaotic improviser, fight over one everyday thing in 15 to 30 seconds without a word, and the fight loops.

## The two (our own design, kit/duo.js)
- TAM: tall and narrow (1.9 m), a tall block head, flat dark hair with a side part, narrow eyes under a level lid, thin straight brows, a white shirt, a navy vest, a red bow tie, grey trousers, black shoes. He plans, measures and lines things up. His running prop: the yellow wooden ruler in his vest pocket.
- PILO: short and wide (1.45 m), a wide block head under a wild heap of black hair blocks, big round eyes, short thick brows, freckles, a grin with a gap in his teeth, a magenta hoodie with yellow strings, teal trousers, odd socks (orange and blue), white sneakers on orange soles. He improvises, and he is fast.
- Their faces are painted on the front of the head (the kit_block technology), with their own eye shapes, brows and mouths. Never: a unibrow, striped shirts, yellow or orange skin, a game look, studs, logos, or anything that recalls a known duo, character, toy, game or channel.

## The set: THE FLAT (kit/duo.js flat())
One room split down the middle: Tam's half mint and tidy (a level shelf with three equal jars, a dead-level square frame), Pilo's half sunflower yellow and messy (a crooked frame with a scribbled sun, sticky notes at odd angles, a sock on a tilted shelf, a ball on the floor), a blue tape line on the floor between the halves, a window on the line, a high round white table on the line. Daylight. Not the You Run This Town square, not the Talewend house.

## Rules (binding for every episode)

D1. SITUATION. One everyday situation anyone in the world knows (food, sharing, sleep, chores, gifts, waiting, weather, a queue, a remote control). No language needed to follow it.

D2. SHAPE. 15 to 30 s on the final file. Frame 0 already shows the conflict between the two: both in frame, close, lit, in motion at 0.0 s. One escalation, then a visual punchline in the last 3 s. The last frame flows into frame 0 (the same camera, the same places), so the film loops clean.

D3. SOUND AND WORDS. No narration and no ElevenLabs. Sound effects, a music bed and at most two one-word vocal sounds, all made here without a paid service (synthesized in the episode's audio.py, no samples, no known tune). On-screen text at most 5 words, large, inside the safe area (the top band at about 0.12 to 0.15 of the height; never the bottom fifth or the right edge, where the platforms put their buttons).

D4. TITLE AND CAPTION. Title "[the gag in 7 words or fewer] | Tam & Pilo Ep N", Ep N last, 60 characters or fewer, no fake claims. Caption: first line the gag, then 3 hashtags (#tamandpilo #animation #comedy). Threads text 500 characters or fewer.

D5. CONTINUITY. The same two every episode. The rivalry carries over: who won last time loses this time, or a running prop returns (Tam's ruler is the standing one). The README of each episode names the winner.

D6. COPY CHECK before building: yt-dlp "ytsearch20:<the gag in plain words> animation shorts". Never a gag told the same way by the top results, never their characters, titles or look. If YouTube asks for a bot check, stop the check and say so; never work around it.

D7. GATE 1. Both reviewers in the same session (ChatGPT in the Posting project and Grok, by the server browser, one own tab, closed after): the same plain text brief of three candidate gags (no post IDs, video IDs, keys, emails, handles or numbers per video). Build the best by our own judgment; reviewers are suggestions. If a reviewer is signed out, nobody signs in: the run records it and builds by its own judgment.

D8. GATE 2 BY EYE. Frames 0, 0.5, 1, the middle and the last second, the 2 fps contact sheet, and the phone-size check of LEAD PLAN 27e (would a stranger stop on frame 0, would they send it to someone). File checks (kit/checks.py): 1080x1920, 30 fps, AAC, loudness near -15 LUFS, true peak under -1.5 dBTP, no black or frozen frames, length 15 to 30 s.

D9. ROUTE. Crowdstoon, Metricool brand 8648080: YouTube (Short, not made for kids, public), TikTok, Instagram Reel, Facebook Reel, Threads (when networksData shows it). One film a day at 16:00 Europe/Prague (extra episodes at 19:30 by LEAD PLAN 30k). Read the queue first, never a duplicate, never another brand, update in place if an item for the slot exists. Reopen the post after scheduling and verify media, title, networks and time.

COMMENTS: from episode 2, read the YouTube comments of the earlier episodes before choosing the gag. Our own accounts are never eligible. Never invent a commenter.

STANDING RULES: faceless, no real people, no known characters, no gore, no child in danger. No asks to like, share or subscribe. Nothing about a viewer vote that did not happen. Private analytics and post IDs only in the private Posting project.

## Pilot (LEAD PLAN 30k)
10 original episodes, one a day from 2026-12-11 16:00 plus three extras (2026-12-12, 14, 16 at 19:30, built by the 16:38 sprint fire). Measured on YouTube at 48 hours and at day 7. GO, HOLD and STOP as written in 30k. One craft fix after episode 3 without restarting the count.

## Episodes
| Ep | Date | Gag | Winner | Running prop |
|---|---|---|---|---|
| 1 | 2026-12-11 16:00 | THE LAST SLICE: Tam measures and cuts it exactly in half; a cheese string joins the halves; Pilo slurps it and reels Tam's half into his mouth | Pilo | the ruler (measures the cut) |
| 2 | 2026-12-12 19:00 | THE LAST COOKIE (engine: race or grab): Tam's ruler lies under the cookie like a seesaw; Pilo dives for it eyes shut; one finger on the raised end flips it into Tam's mouth as Pilo bites the empty plate | Tam | the ruler (the seesaw) |
