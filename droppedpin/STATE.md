# Odd Postcards: state

Brand: Odd Postcards (@oddpostcards), Metricool blogId 8449978, Instagram, TikTok and YouTube. Started 2026-11-30 on the owner's instruction of 2026-11-30 00:12 ("lets run multiple channels ... create another channel, and define a distinctive ... story telling series"). Production code for the series lives in this folder (the working title was Dropped Pin). Post IDs and analytics stay in the private Posting project, never here.

## Series (strategy v1, 2026-11-30, from episode 2)

Owner, 2026-11-30 09:52: "create a full strategy as similar to the youtube channel i sent ... we need to find what that person did". The benchmark read (public pages and five transcripts) found a story engine, not volume: a human conflict in second 0, the explanation held back, an ending people argue with. Full evidence and the decision rules sit in the private Posting project (odd-postcards-strategy-v1).

Positioning: true stories from odd places, told as 60-second 3D cartoons, ending on a postcard. Every fact real and sourced. Own cast (the traveler in the yellow raincoat, Toon in core.js), own ending (postcard() in `ep01_point_nemo/film.js`).

Script rules
1. 58 to 65 seconds, 180 to 205 words, about 3.0 to 3.3 words a second. Voice: `python3 ../../engine/voice3d.py oddpostcards` (ElevenLabs voices from engine/voices.json, automatic Kokoro fallback for the whole film, pauses 0.15 to 0.3 s in voice.json). The narrator is a young American man (Liam), decided on 2026-11-30 by Claude, ChatGPT and Grok: the energetic storyteller this genre runs on. The traveler never speaks and carries no gender.
2. Sentence one, 14 words or fewer, spoken on frame 0: a person doing something that looks wrong, or an impossible rule with a "but". The person and the odd act are visible in the first frame, with the opening caption. The globe and pin drop is a one-second cut after sentence one, or left out.
3. Sentence two sets the stakes: who wins, who loses, what it costs.
4. Seconds 10 to 45: an opponent (official, rival, crowd) and two turns. One or two lines of dialogue in a second voice that fits the speaker: `{"text": "...", "who": "dialogue_m"}` when a man speaks, `"dialogue_f"` when a woman speaks (`"dialogue"` is the default, a man). Draw the speaker to match the voice.
5. A time jump, then the reversal.
6. The real mechanism or rule comes in the last 10 to 15 seconds.
7. Last line: a short, concrete claim a viewer wants to answer. No question, no "comment", no "follow". The postcard card appears over the last words and holds 1.5 s at most.
8. Truth rule: the place, the rule and every number come from a primary source in sources.md, with date and unit. A story may use an unnamed character or "imagine you ..." to carry real facts. Then the caption says "Dramatized" and lists the facts and sources. No invented events presented as history. No identifiable real people.
9. Titles: 4 to 8 words, a concrete noun plus a contradiction, no numbers, no "The Science Behind", no two films in a row with the same title shape.
10. Mute test: with the sound off and the channel name hidden, a viewer still knows the film is ours (the yellow raincoat traveler, our palette, the postcard). Public checks on 2026-11-30 showed look-alike copies of other channels stuck near 1,000 views, while small channels with their own world and story reached millions.
11. Never retell a story, shot or line from another channel. Every film unique: no reused shots, no two films in a row with the same opening composition or palette.

Topic gate: score each candidate 1 to 3 on a stake everyone feels (money, work, law, borders, survival, cheating), a built-in opponent, a mechanism a picture shows, and a primary source. Build only 10 of 12 or better.

Tests, one variable at a time: week 1 (12-01 to 12-07) story format against episode 1. Week 2 (12-08 to 12-14) opening shape A (person does something wrong) against shape B (impossible rule with "but"), alternating days. Log the shape in the episode row.

## Schedule

- One Short a day at 03:30 Europe/Budapest (21:30 New York, the evening before), Instagram REEL, TikTok and YouTube Short, from 2026-12-01 to 2026-12-14. Two a day opens only under rule 4 of the private strategy doc.
- Built the evening before (20:47 Prague) by the scheduled task "Odd Postcards: daily episode", approved by the owner on 2026-11-30 10:22. A slot counts as filled if the brand already has a post at that time.

## Episodes

| Ep | Place | Slot | File | Notes |
|---|---|---|---|---|
| 1 | Point Nemo | published 2026-11-30 03:30 | media/odd_postcards_ep01_point_nemo.mp4 | 55.5 s, 152 words. Fact format (the baseline for the story format test). Sources in ep01_point_nemo/sources.md (NOAA, NASA). Postcard: Population 0. |

## Topic queue (rescored 2026-11-30; verify every claim against primary sources before writing, drop what no source confirms)

1. Hotel Arbez (La Cure): a border through a hotel.
2. Märket: the lighthouse built in the wrong country, and the border redrawn around it.
3. Baarle-Nassau and Baarle-Hertog: the front door decides the country.
4. Pheasant Island (Bidasoa river): the island that changes country every six months.
5. Bir Tawil: the land neither Egypt nor Sudan claims.
6. Whittier, Alaska: a town that mostly lives in one building.
7. The Diomede Islands: about 4 km apart, on either side of the International Date Line.
8. Haskell Free Library and Opera House: a line on the floor between two countries.
9. Coober Pedy: a town where many homes are underground.
10. Tristan da Cunha: the most remote inhabited island.

## Build notes

- Fresh session: `sh engine/setup3d.sh` from the repo root first.
- Start from the last episode folder: copy core.js, render.py, voice.py, align.py, caps.py, audio.py, film.html and the parts of sets.js you need, then write script.json, the shots in film.js and sources.md. Install three with `npm i three@0.170.0`.
- Steps and checks: `whereitgoes/ep14_3d/README.md` and STATE.md "3D engine". Full render of a 60-second film takes about 12 minutes. Render in two parts if a run risks a timeout.

## Visual signature (locked 2026-11-30, see STATE.md Strategy v3)

Cast: the tall traveler in the yellow raincoat. Palette: ocean teal, sand and warm paper. Captions: one or two words, white with yellow key words, at 0.60 of the height. Camera: dives from the globe into a miniature place, map-like overheads. Signature: pin drop and postcard end card. Never use the Where It Goes object heroes, the orange workers, the yellow tape captions or the Night Bus cast.
