# You Run This Town, Day 1: LAW 1, "Everyone must carry a stick." by Mabel (the dog)

Series YOU RUN THIS TOWN on the channel Crowdstoon (root STATE.md LEAD PLAN 19 and 21, CONCEPT.md Y1 to Y16). Fiction: an invented town with no name. Built, hosted and scheduled on 2026-12-07 from 13:38 to 15:05 Prague by the task "You Run This Town: daily", for 2026-12-07 18:00 Europe/Budapest. No cut went to the owner (order of 2026-12-05).

Hosted file: `media/yrtt_day01_stick.mp4` on the media branch (commit 374b097). 47.60 s, 1080x1920, 30 fps, 1,428 frames, H.264 + AAC stereo 44.1 kHz, 26,726,991 bytes.
sha256 `e5ffe5d4483c5829a31fea041627a6195ee1d7c039bbacd5990e5bbfb39aa732`
Raw link: https://raw.githubusercontent.com/armendq/test-/media/media/yrtt_day01_stick.mp4 (returned 200 with the same byte count and sha256 after the push).

A pass on the file checks below is not a claim that the film is good. What this run could not judge is listed at the end.

## The pick (Y10, Y11)
The dog picked. Day 1: nothing was published, so no comment existed. Five candidate laws were scored (script_gate.md); "Everyone must carry a stick." won (19 of 20): it reads in a second, a dog would choose it, and a stick in every hand collides with almost any later law. The sign, the chorus ("The dog has spoken.") and the bulletin ("No comments yet, so the dog went first.") all say the dog picked. Nobody is credited as a commenter.

## For the next Days: the cast, the voice, the running gags
- Law book: `../laws.json`. LAW 1 is in force, so in every later film every citizen carries a stick in every shot (`ST` and `carry()` in film.js; the pole shows the sign by itself).
- The family (the house cast as blocks, in the town's day clothes, `TOWNCAST` in ../kit/town.js): Dad (blue jumper, beard, his stick is a whole leafy branch), Mom (sunflower jumper), the brother (teal hoodie, headphones, deadpan, the smallest stick in town: a one-leaf twig), the kid (green jumper), the little sister (red, two buns, the one who reads the law), Mabel the dog, who is the mayor (blue sash, a desk with the plate MAYOR, the office with the sign MAYOR).
- Neighbours who return: Old Gus (white hair and beard, moss cardigan, very polite), Mrs. Pell the baker (white cap, the BAKERY), Mr. Dill the town clerk (glasses, blue jacket, red tie, a clipboard, a TOWN FORM and a stamp for everything). Three walkers without names (n1 to n3).
- Running gags to build on: Dad's stick is far too big. The brother obeys with the least possible effort and looks at us. Mr. Dill settles every question with a form and a stamp (BREAD, APPROVED). Mabel does what dogs do with whatever the law gives her. The sister reads the law. Old Gus and Mom are still polite.
- The voice (Y8): narrator `el:nPczCjzI2devNBz1zQrb` (Brian, ElevenLabs stock), model eleven_v4, direction "[dry, serious news anchor, brisk]", stability 0.5, style 0.15, tempo 1.18, silences inside a line capped at 0.13 s. It stays for the series. The chorus: four stock voices in unison, the same ones every Day (voice.json "chorus": Charlie, Alice, Bill, Lily), direction "[flat, deadpan]", each stretched to one length and layered.
- The fixed sounds: the two knocks when the sign goes up, the bed (C, G, A minor, F at 116 bpm, 23 bars in the film's length), the bed stops for the line of the day.
- The look: ../kit/town.js. The pole stands at the middle of the square. The empty sign under the last law reads LAW N+1 / YOUR COMMENT (gate 2, ChatGPT: the audience's part must show from frame 0).
- Staging rules learned today: WORKORDER.md, last section before the checks.

## Gate 2
Both reviewers answered: ChatGPT 8.8, fix first; Grok 7, fix first. One revision round before the voice. Adopted, rejected and why: script_final.md. Final script 162 words (gate draft 160).

## Voice
- Audition of line 1 ("Day 1. Everyone must carry a stick.") on the three voices of Y8, direction and settings as above, Whisper small.en on each take:

| Voice | Length at tempo 1.0 | Words a second | at tempo 1.12 | Pitch movement | Whisper |
|---|---|---|---|---|---|
| Daniel `onwK4e9ZLuTAKqWW03F9` | 2.58 s | 2.72 | 2.97 | 8.0 to 8.5 semitones | exact |
| Brian `nPczCjzI2devNBz1zQrb` | 2.39 s | 2.92 | 3.21 | 6.9 to 7.1 | exact |
| George `JBFqnCBsd6RMkjVDRZzb` | 2.41 s | 2.90 | 3.17 | 7.6 to 7.7 | exact |

  All three were read exactly. Brian is the steadiest (least pitch movement) and the quickest, so he needs the least tempo to reach the pace. George is already the narrator of another series of the studio. Taken: Brian. Not judged by ear: no run can listen.
- The film: ten voice blocks (script.json), tempo 1.18, gaps 0.14 s, 0.42 s before the chorus (the two knocks), ONE beat after the line of the day (0.89 s measured). The voice ends at 46.30 s. No retake.
- Whisper small.en on the voice: 162 of 162 words ("Day 1" heard as "day one", "Law 2" as "law two").
- Credits: the month's counter read 31,015 before and 32,121 after this run: 1,106 used (the audition 207, the film 899, which is 1.06 times the script's 845 characters). Nothing bought, pay-as-you-go untouched, plan untouched. 98,879 left.

## Picture
- 27 shots in 47.6 s, mean 1.76 s, shortest 0.66 s (S19d, the APPROVED stamp), longest 3.05 s (S11, Mrs. Pell). WORKORDER.md lists every shot; cuts.py is the one source of the cut list and the sound events (cuts.json).
- Files: film.js (the stage of Day 1 and its shots), ../kit/town.js (the town), render.py (`shots` renders one file per shot, so a repaired shot is spliced frame-exactly), caps.py, cuts.py, align.py, voice.py, audio.py, mux.sh, checks.py, sheets.py.
- New in ../kit/town.js (Day 1 built the kit): the square in daylight (`buildTown`, `light(k)` for sunset), the law pole (`lawPole`, one sign per law in force from laws.json, the empty sign), `signTex`, houses, the bakery, the mayor's office, the sweet cart, trees, benches, the citizens (`citizens`, `TOWNCAST`), `walk`, `give`, sticks, the baguette, lollipops, the heap of sticks, the one-word caption and the FICTION chip (`finishTown`). ../../kit and ../../kit_block are imported and not changed.
- Captions: one word at a time, Inter 800, white with yellow key words, at 0.64 of the height. 162 caption words equal the script; the five words of the line of the day show as the one large line instead.
- The FICTION chip is in every frame.

## Sound (audio.py, all synthesized here but the voices)
The two knocks at 6.33 and 6.63 s. The bed 19 dB under the voice while he speaks, ducked under the knocks and stopped for the line of the day. Effects: the mayor's stick on the desk, the door (three thuds), the sticks locking and seven polite clacks, the stamps, paws, the mountain, the slips, the coin, the ring round STICK, two bells for the line of the day, two squelches for "sticky", a bell at the handoff. Mux: -15.07 LUFS, true peak -2.90 dBTP.

## Checks on the final encoded file (checks.txt holds the script's output)
| Check | Result |
|---|---|
| Length (45 to 60 s), frame, rate | 47.60 s, 1080x1920, 30 fps, 1,428 frames, pass |
| Audio | present, -15.07 LUFS, true peak -2.90 dBTP, pass |
| Size (under 60 MB) | 26.7 MB, pass |
| Words, pace (150 to 210, 3.3 to 3.7) | 162 words, 3.40 words a second, pass |
| First word inside 0.15 s | voice starts at 0.006 s, Whisper puts "Day" at 0.00 s, pass |
| Bulletin line done by 3.0 s | "... a stick." ends at 1.90 s, pass |
| Speech gaps over 0.6 s | one: 0.89 s from 36.51 s, the beat, pass |
| Shots, mean length (1.7 to 2.8 s) | 27 shots, 1.76 s, all 26 cuts seen by scene detection, pass |
| Black frames | 0 at both thresholds, pass |
| Frozen frames | 0 at default, -60 dB/0.5 s and -50 dB/0.4 s, pass |
| Caption words | 162 of 162 equal the script, one word each, pass |
| Whisper small.en on the final file | 162 heard of 162, no difference, pass |
| The two knocks and the chorus | knocks 8 dB over the sound before them, 19 dB over the gap between them; "the dog has spoken" heard, pass |
| The sign against the law book | the pole reads laws.json: LAW 1 / EVERYONE MUST CARRY A STICK / by Mabel (the dog); POST.md carries the same; pass |
| The bulletin never credits the comments | the chorus says "The dog has spoken.", line 2 says the dog went first; "The comments have spoken" is not in the film; pass |
| Every earlier law in force | none exists before LAW 1 |
| The line of the day | "A LOLLIPOP HAS A STICK." 5 words, large, once, 35.27 to 37.37 s, pass |
| The handoff text | banner "Top comment writes Law 2", 43.9 to 46.0 s, read on the sheets, pass |
| The loop | the last picture (from 46.06 s) is the wide of frame 0 on the same march and swing; the last frame against frame 0: mean difference 6.2 of 255 (4.8 outside the caption line). The differences are one frame of walking and the caption "DAY", which frame 0 carries and the last frame does not |
| Frames at 0, 0.5, 1 and 2 s | read from the final file: daylight, the square, the crowd walking at us with sticks, the pole with LAW 1 and LAW 2 / YOUR COMMENT, no card; at 2.0 s the brother's face, head 47 % and face 38 % of the frame height, looking at us; pass |
| 2 fps contact sheets | 96 pictures read in full, twice (before and after the repairs), pass with the weaker pictures named below |
| Mute test | the sign names the law at 0 s, every hand holds a stick; the door, the locked sticks, the forms and stamps (BREAD, APPROVED), the FINE / 1 STICK slips, the ring round STICK, the large line and the banner carry the film without sound; pass by reading the sheets and by the cold read below |
| Hands, heads, eyes | after the repairs no hand or prop in front of an eye or a mouth on the sheets; close-ups crop hair, never the face; pass |
| Y14 | nothing of another channel: no story, chant, sign or character of theirs; no game logo, name, model or interface; no real law, place, brand or person; see the cold read on the look |

## Cold read by an agent that never saw the script (before hosting, on the first full cut)
It read the law, the dog's credit and the empty Law 2 slot from frame 0 alone, told the whole story from the pictures, found no black frame, no ask to like, share, follow or subscribe, and no unsafe picture. It named these defects, all repaired before the hosted file: arms and sticks across both faces in the wave (S09 restaged, hands over the heads, away from the pole); the answer on both forms hidden by the caption (forms laid out again, a hand on the stamp); the clerk a cropped profile and slips too small in the fines shot (S15a restaged); captions on the baker's and the sister's faces (framing); the banner over faces in the last wide (the banner now leaves at the cut); a two-frame sign drop (S05 starts earlier, the sign falls for a quarter second); a 0.33 s near-freeze on the mountain (the camera moves from the first frame); the cart wheel unreadable (redrawn); two lollipop colours (one lollipop now); cut figures at frame edges (moved or removed); the empty sign snapping level at the loop (the swing runs on the loop's clock).
Named and NOT changed:
- The block figures remind a cold viewer of game avatars (it named Roblox first, Minecraft second) although nothing of either is used: no logo, name, model, texture, interface, stud or pixel face. This is the kit_block look that CONCEPT.md F14 chose and its README already lists as a risk. The owner or the daily review decides if the look needs more distance.
- The hall behind Dad's door is purple by day and maroon in the sunset shot: the same wall under the evening light.
- The film ends at sunset with lollipops and loops into daylight with sticks.

## Weaker pictures, named
- S15a, the fines: three citizens and the clerk; the slips are small until S15b.
- S19, the clerk's check: the head turns are small at phone size.
- S07, the door from inside: Dad is small in the frame; the branch across both posts and the impact marks carry it.

## Safety and originality
Campfire level. Nobody is hit or hurt: two sticks tangle, a branch bumps a door frame. The child buys a lollipop with a coin. The dog is never mishandled. No real name, phone number, address, brand or place on any prop: the signs say LAW 1, LAW 2, YOUR COMMENT, MAYOR, BAKERY, SWEETS, TOWN FORM, FINE. The names Mabel, Gus, Pell and Dill are invented. The bed and the knocks were written for this series (worldwide originality not verified). No sponsor read, no ask to like, share, follow or subscribe.

## Post data (POST.md in full)
- Slot: 2026-12-07 18:00 Europe/Budapest, on the Metricool brand of the new channel: YouTube, TikTok and Instagram only. Never the old Fault Frame YouTube channel.
- YouTube title (49 characters): This Town Lets the Comments Write Its Laws | Day 1. Short, public, not made for kids, category ENTERTAINMENT. Tags: you run this town, top comment decides, animation, comedy, animated story.
- TikTok title (39 characters): Comments Write This Town's Laws | Day 1
- Caption: "Law 1: Everyone must carry a stick. / By Mabel (the dog). Nobody had commented yet, so the dog went first. / Fiction: an invented town. / Law 2: the top comment decides. / #yourunthistown #animation #comedy"
- Scheduling state at the end of this run (15:05 Prague): SCHEDULED for 2026-12-07 18:00 Europe/Budapest on the Crowdstoon brand (root STATE.md read-first line CROWDSTOON and the HOME line of CONCEPT.md), on Instagram (Reel), TikTok and YouTube (Short), the three networks that carry the new accounts. Facebook and Threads are connected in that brand and got no post: they are not on the route. Metricool's copy of the media downloaded with the same sha256. One post in the 17:30 to 18:30 window. Not published at the time of writing. Identifiers: the private build doc of the Posting project, never here.

## What this run could not judge
- How it sounds. Voice, chorus, knocks and bed were measured, never heard.
- Whether it is funny to a stranger, and whether strangers send laws.
- Whether a new channel gets a Shorts-feed test at all (LEAD PLAN 21d).
