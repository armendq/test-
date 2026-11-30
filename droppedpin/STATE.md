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

Review gates (owner rule of 2026-11-30 16:39, method in `REVIEW.md`): gate 1, build only from a scenario marked reviewed in the scenario bank below. Gate 2, send the finished script with its timed visual beats to ChatGPT and Grok before the voice is recorded, adopt what keeps every fact inside sources.md, one revision round at most. Log the scenario ID and the gate 2 result in the episode row.

Tests, one variable at a time: week 1 (12-01 to 12-07) story format against episode 1. Week 2 (12-08 to 12-14) opening shape A (person does something wrong) against shape B (impossible rule with "but"), alternating days. Log the shape in the episode row.

## Schedule

- One Short a day at 03:30 Europe/Budapest (21:30 New York, the evening before), Instagram REEL, TikTok and YouTube Short, from 2026-12-01 to 2026-12-14. Two a day opens only under rule 4 of the private strategy doc.
- Built the evening before (20:47 Prague) by the scheduled task "Odd Postcards: daily episode", approved by the owner on 2026-11-30 10:22. A slot counts as filled if the brand already has a post at that time.

## Episodes

| Ep | Place | Slot | File | Notes |
|---|---|---|---|---|
| 1 | Point Nemo | published 2026-11-30 03:30 | media/odd_postcards_ep01_point_nemo.mp4 | 55.5 s, 152 words. Fact format (the baseline for the story format test). Sources in ep01_point_nemo/sources.md (NOAA, NASA). Postcard: Population 0. |
| 2 | Hotel Arbez, La Cure | scheduled 2026-12-01 03:30 | media/odd_postcards_ep02_hotel_arbez.mp4 | Title: Why German Soldiers Couldn't Climb This Hotel Staircase. 61.9 s, 182 words, 2.99 words a second. Story format, the first film of the week 1 test. Scenario OP-A1. Gate 2 ran with both reviewers (ChatGPT: fix first. Grok: fix three lines, then build). One revision round, what was adopted and what was not is in ep02_hotel_arbez/sources.md. Opening shape A (a person does something that looks wrong): the innkeeper's wife blocks a soldier on her stairs. Voice engine ElevenLabs (narrator Liam, the woman's line Jessica, tempo 1.15). Sources in ep02_hotel_arbez/sources.md (Swiss federal treaty text, the hotel's own history, Yad Vashem, Comité Français pour Yad Vashem, Le Temps, swissinfo). The caption says Dramatized. Postcard: Border: up the stairs. |

## Scenario bank (gate 1 of REVIEW.md: build only from a scenario marked reviewed)

Owner rule, 2026-11-30 16:39: every scenario goes to ChatGPT and Grok before anything gets built ("review, evaluate, rank, suggest changes"). The method, the card format and the browser steps are in `REVIEW.md` at the repo root. Read it before step 3 of any build.

Round 1, 2026-11-30: eight cards scored by ChatGPT and Grok alone, then both agreed to the merged order below. Score = mean (ChatGPT, Grok). Verify every fact against primary sources before writing, and drop what no source confirms. If a card's central fact fails, mark it parked and take the next one.

| ID | Slot | Scenario | Score | Agreed changes | Verify first | Status |
|---|---|---|---|---|---|---|
| OP-A1 | 2026-12-01 | Hotel Arbez, on the French-Swiss border at La Cure | 9.5 (9.5, 9.5) | Open in 1940 on the soldier at the foot of the stairs, stopped. Give the origin after it: a man builds on a line before the border treaty takes effect, and the treaty spares existing buildings. Line 1 options: "A German soldier enters a hotel, but the staircase stops him." or "German soldiers stop at the staircase and cannot climb." Last line options: "Freedom was halfway up the stairs." or "The border ran through the staircase." | Building date against the Treaty of Dappes (1862 to 1863) and its clause on existing buildings. The wartime staircase account (Yad Vashem file on the owner, the hotel's own history). A stair number only if a primary source gives one. No real person by name or likeness on screen. | used in episode 2. Verification changed the card: the treaty text holds no clause on existing buildings (article VII protects acquired rights, the hotel's history ties the house to it), the Yad Vashem file covers another rescue and not the stairs, the stair scene rests on the family's account, no stair number. |
| OP-A4 | 2026-12-02 | Baarle: the shop that closed half of itself | 8.55 (9.1, 8.0) | Tell it through one customer who cannot buy a shirt two metres away, because the shelf stands in Belgium. Then the back story: 22 Belgian pieces inside a Dutch town, and the front door decides a house's country. Last line: "Here you change country by moving your front door." | The March 2020 shop case (Omroep Brabant, VRT, the mayor's statement). The front-door rule and the count of enclaves from the two municipalities. | reviewed, open |
| OP-A2 | 2026-12-03 | Hans Island: the whisky war | 8.6 (8.2, 9.0) | Show the bottle swap as one continuous action. Last line: "Canada now has a land border with Denmark." (not "with Europe": the reviewers flagged it). | The 1973 boundary treaty, the first bottle (1984), the 2022 agreement (Government of Canada, Danish foreign ministry). | reviewed, open |
| OP-A3 | 2026-12-04 | Bir Tawil: the land nobody claims | 8.5 (8.5, 8.5) | Line 1: a father plants a flag in the desert so his daughter becomes a princess. Name the Hala'ib Triangle stakes in line 2. Last line: "It is the only land you lose by claiming it." | The 1899 and 1902 lines, the area, the 2014 flag event (no name, no likeness), and that no state recognizes any claim. | reviewed, open |
| OP-A5 | 2026-12-05 | Maerket: the lighthouse in the wrong country | 7.9 (8.8, 7.0) | Show the lighthouse on the wrong side of a straight border, then animate the border bending around it. Last line: "It was cheaper to move the border than the building." | 1885 construction, the 1985 border change, the equal swap of area, from Finnish or Swedish survey sources. | reviewed, open |
| OP-A6 | none | Haskell Library: a border through a reading room | 7.25 (7.0, 7.5) | Weak escalation. Needs a documented obstacle and a turn. | Access rules by year, the family meetings (Reuters 2018), what changed later. | fix needed, then a new review |
| OP-A8 | none | The Diomede Islands: tomorrow is 4 km away | 7.15 (7.8, 6.5) | Soft stakes. Needs one specific 1948 scene or drop it. | The 1948 closure and the emptying of the big island. | fix needed, then a new review |
| OP-A7 | none | Agloe: the town a mapmaker invented | 5.25 (6.5, 4.0) | Both reviewers: no build without a primary source for the store. | Locals dispute the store. Sources are secondary. | parked |

Next round (write a full card first, then gate 1):
- Kiruna, Sweden: a town moves its church 5 km on trailers because the mine eats the ground (August 2025). ChatGPT 9.6, Grok 8.5 on the idea alone. Planned slot 2026-12-06 if the card passes.
- Add five more cards with a person in the act, a stake and a documented obstacle. Places from the old queue that still lack a card: Pheasant Island, Whittier, Coober Pedy, Tristan da Cunha.

What round 1 taught (all three agreed): a card that describes a place is trivia. Open on the strongest moment and give the origin after it. Never invent an opponent: use the documented obstacle (a rule, a rival, a clock, an official, a mistake). The last line is a claim people argue with, never a summary.

## Build notes

- Fresh session: `sh engine/setup3d.sh` from the repo root first.
- Start from the last episode folder: copy core.js, render.py, voice.py, align.py, caps.py, audio.py, film.html and the parts of sets.js you need, then write script.json, the shots in film.js and sources.md. Install three with `npm i three@0.170.0`.
- Steps and checks: `whereitgoes/ep14_3d/README.md` and STATE.md "3D engine". Full render of a 60-second film takes about 12 minutes. Render in two parts if a run risks a timeout.

### Notes from episode 2 (Hotel Arbez, run of 2026-11-30 20:47)

- core.js of episode 2 adds character kinds to Toon: `soldier`, `woman`, `man`, `child` (options hair, cap, scarf, apron, stache, hat), and a raised leg (`stepL`, `stepR`). The traveler is unchanged. Copy this core.js for the next film.
- A staircase reads best from the side. Figures stand just in front of the side face of the stairs (`ZF` in sets.js), at the height of the step top. Inside the stair block the steps hide their legs.
- The episode folder holds `voice_run.py`: it runs engine/voice3d.py and keeps the raw ElevenLabs audio in `.ttscache/` (never committed). A second run with another tempo or pause costs no credits. Only a changed line is recorded again.
- Length: 191 words ran 67.8 s at tempo 1.12. The film lost one line first (182 words), then took tempo 1.15: 61.9 s. Plan 180 to 185 words for this narrator.
- caps.py puts the opening caption on frame 0 (the first chunk starts at 0.0 and joins a lone first word to the next one).
- render.py has a `frames` mode for full-size stills. Faces stay above 52 percent or below 66 percent of the height: check this on every shot, the first pass of this film broke it in three shots.
- Labels sit at 300 to 450 px from the top or at 1345 px. Nothing below 1450 px (the apps cover it).
- The final file is encoded once at crf 19, preset slow (29 MB). The crf 14 render is the intermediate and stays out of the repo.
- Gate 2 took 12 minutes for both reviewers in one own tab. Both asked for changes: plan one revision round into every run.
- Verification can overturn a card. Read the primary text of the central rule before the script exists.

## Visual signature (locked 2026-11-30, see STATE.md Strategy v3)

Cast: the tall traveler in the yellow raincoat. Palette: ocean teal, sand and warm paper. Captions: one or two words, white with yellow key words, at 0.60 of the height. Camera: dives from the globe into a miniature place, map-like overheads. Signature: pin drop and postcard end card. Never use the Where It Goes object heroes, the orange workers, the yellow tape captions or the Night Bus cast.
