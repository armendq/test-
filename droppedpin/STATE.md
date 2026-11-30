# Odd Postcards: state

Brand: Odd Postcards (@oddpostcards), Metricool blogId 8449978, Instagram, TikTok and YouTube. Started 2026-11-30 on the owner's instruction of 2026-11-30 00:12 ("lets run multiple channels ... create another channel, and define a distinctive ... story telling series"). Production code for the series lives in this folder (the working title was Dropped Pin). Post IDs and analytics stay in the private Posting project, never here.

## Series

- One real place with one impossible-sounding fact, told as a 55 to 65 second cartoon story in 3D (three.js, the same engine as `whereitgoes/ep14_3d`).
- Signature: a toy globe, a pin drops, the camera dives into a miniature 3D world. The traveler in the yellow raincoat (Toon in core.js) is the recurring flat inked character.
- Frame 0: the place doing something unexpected, with the spoken hook from the first frame and the opening caption on frame 0.
- Ending: the most surprising concrete fact as the last spoken line, then the postcard card ("Greetings from PLACE", one odd line such as "Population: 0", "ODD POSTCARDS @oddpostcards"), drawn by postcard() in `ep01_point_nemo/film.js`. A real photo of the place may sit on the postcard when an accepted-license photo passes the PLAYBOOK point 12 gate (public domain, CC0 or CC BY only, credited on screen and in the caption).
- Voice: Kokoro af_bella at 1.0 (no owner pick yet). Captions: one or two words at 0.60 of the height (caps.py). Music and effects synthesized in audio.py. Loudness about -15 LUFS.
- Facts: every number from a primary source, saved in the episode's sources.md with date, unit and denominator. Drop any line no source confirms. Mark anything resting on secondary reports.
- Every film unique: no reused shots, no two films in a row with the same opening composition or palette, no title template.

## Schedule

- One Short a day at 03:30 Europe/Budapest (21:30 New York, the evening before), Instagram REEL, TikTok and YouTube Short.
- No scheduled task builds this series yet: creating one was blocked on 2026-11-30 03:05 and waits for the owner's approval. Until then a chat session builds each episode. A slot counts as filled if the brand already has a post at that time.

## Episodes

| Ep | Place | Slot | File | Notes |
|---|---|---|---|---|
| 1 | Point Nemo | 2026-11-30 03:30 | media/odd_postcards_ep01_point_nemo.mp4 | 55.5 s. Sources in ep01_point_nemo/sources.md (NOAA, NASA). Postcard: Population 0. |

## Topic queue (verify each against primary sources before writing)

1. Pheasant Island (Bidasoa river): run by Spain and France in turns, six months each.
2. The Diomede Islands: about 4 km apart, on either side of the International Date Line.
3. Hotel Arbez (La Cure): the French and Swiss border runs through the building.
4. Bir Tawil: land that neither Egypt nor Sudan claims.
5. Baarle-Nassau and Baarle-Hertog: Belgian enclaves inside the Netherlands.
6. Märket: the island lighthouse that moved the Finland and Sweden border.
7. Haskell Free Library and Opera House: a line on the floor between the US and Canada.
8. Tristan da Cunha: the most remote inhabited island.
9. Whittier, Alaska: a town that mostly lives in one building.
10. Coober Pedy: a town where many homes are underground.

## Build notes

- Start from the last episode folder: copy core.js, render.py, voice.py, align.py, caps.py, audio.py, film.html and the parts of sets.js you need, then write script.json, the shots in film.js and sources.md. Install three with `npm i three@0.170.0`.
- Steps and checks: `whereitgoes/ep14_3d/README.md` and STATE.md "3D engine". Full render of a 60-second film takes about 12 minutes. Render in two parts if a run risks a timeout.
