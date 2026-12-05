# Odd Postcards long-form 1: Hotel Arbez, two countries and a Christmas Eve escape

Step 4 of the long-form pilot (droppedpin/STATE.md, section LONG-FORM PILOT). Built by the one-off run of 2026-12-04 22:30 Prague. The final cut went to Armend first. He answered "yes post it" on 2026-12-05, and the film was scheduled for 2026-12-05 02:00 Europe/Budapest on YouTube only (type video, EDUCATION, not made for kids, custom thumbnail).

- Film: `media/odd_postcards_lf01_hotel.mp4` on the media branch. 6:07 (367.17 s), 1920x1080, 24 fps, 8,812 frames, h264 yuv420p, AAC 48 kHz stereo, 76.17 MB.
- Thumbnail: `media/odd_postcards_lf01_hotel_thumb.jpg`, 1280x720: the staircase split by a bright line, boots and a coat hem below it in cold blue, a hand on the rail above in warm light, SWITZERLAND SENT THEM BACK. No family on the stairs, no emblem.
- Title: Hotel Arbez: Two Countries and a Christmas Eve Escape. Description and chapters: `description.txt`. English captions from the script: `captions_en.srt`.
- The sha256 values and the raw link check are in the private project doc claude/odd-postcards-lf01-build.md.

## What changed against the work order, and why

1. LINE 6 CARRIES THE FALLBACK. The resistance museum record (sources.md G, key M1) loads. It gives: name Max ARBEZ, alias "le couvreur", age in 1940: 39, profession in 1940: Hotelier, home in 1940: La Cure. It does not show the birth date and place, the hotel-restaurant on the border or the escape line that section G reports from a search extract. The work order's rule applies: line 6 reads "But one rescue by the hotel's Max Arbez sits in an official record, with names and dates." No other word changed. Lines 1 to 62 are script_final.md word for word otherwise.
2. LENGTH 6:07, NOT 7:20. The final script has 850 words. At tempo 0.98 the narrator speaks them in about 297 s. Pauses add 70 s. Nothing was padded.
3. THE STAIRCASE MINIATURE IS OFF THE TABLE IN EVERY RECORD SHOT. The first render showed the lit miniature near the crossing because La Cure lies close to Morez on the map. That read as a crossing through the hotel. All of chapters 2 to 4 and the right half of the split screen were rendered again without it. The miniature appears only where beats.txt puts it: lines 5 to 8, 52, 61 and 62.
4. NO HAND AND NO ROAD MAP IN BESANCON. beats.txt has a man's hand turning a map. The record gives an offer and no gesture. The film shows a toy town with a plain HOTEL sign and a dotted course to Le Barboux.
5. THE JEWELLERY LIES ON THE TABLE. Nothing goes into a pocket (no invented gesture).
6. LAMOURA IN NEUTRAL LIGHT. beats.txt line 45 says night. Its own header allows night only where the record says night. The stricter rule won.
7. LINE 42 SHOWS A SUMMARY, NOT A QUOTE. The Yad Vashem page needs a browser and this run could not read it. The black frame carries the sentence as sources.md A.9 reports it, marked SUMMARISED, without quotation marks. The stamp of line 38 has no quotation marks for the same reason.
8. THE EXTERIORS OF CHAPTERS 2 TO 4 PLAY ON THE MAP TABLE: toy houses, a toy car, bus and train, flat cut-out figures on bases. No scenery claims a look for a real place.
9. THE RELIEF IS A SCHEMATIC. No elevation data was reachable from the workspace. Outlines, lakes and the Doubs come from Natural Earth. Places sit at their real coordinates. Every map shot says RELIEF AND LINE: SCHEMATIC.
10. THE DEMARCATION LINE IS A SCHEMATIC EVERYWHERE. The official dataset (data.gouv.fr) was not reachable. The national line runs through the places the armistice convention lists (sources.md J). Near the hotel it follows only checked facts: past the hotel's door, Morez on the occupied side, Lamoura on the free side.
11. LINES 47 AND 48: five lit seats without figures. Four stay lit.
12. LINE 58: the photo shows the French customs office, not the hotel. A label says so.
13. LINE 60: the cut-open house is labelled as a miniature with an invented room layout.
14. The route map of line 20 carries no zone tint. Holland and Belgium were occupied too and the map makes no claim about them.
15. No burned-in word captions. Labels, chips, name cards and stamps carry the picture with the sound off.
16. The chip for Besancon says LATE 1941. The record gives no date for the stay there.

## Voice

- Engine: ElevenLabs, narrator Liam (the channel's narrator), tempo 0.98. No fallback. About 3,450 credits by the account counter, retakes included.
- Pauses: 0.55 to 1.3 s between lines, 2.4 to 3.8 s at the chapter kickers (lines 8, 15, 31, 39, 49, 57), 2.2 s after line 42.
- Say map: Besancon as "Besançon", Beila as "Bayla", Angele as "Angèle", Doubs as "Doo", "Lande family" as "Landa family", Lamoura as "Lamoora".
- Retakes: lines 32, 45, 50, 53, 61 and 62. The first takes garbled "Arbez" twice, said "Lamuva", and left "line" in line 61 unclear.
- Whisper pass (small.en, small and base.en): every line is heard. Names as heard: Baila or Bela, Landa, Landes, Arbez (also Arbes and Arbus), Besançon, Dew or Du river, Pontarlier, Morez (also Merez), Jura, Chavassus, Lamoura, Saint-Claude, Lyon, Yad Vashem, Lucienne de Vaux, Angèle or Angel.
- OPEN POINT FOR ARMEND'S EAR: line 61, "a mountain line". Recognizers with a strong language prior write "a mountain lion" for every take, also for four test takes with other punctuation. The phrase alone is heard as "mountain line", and the screen shows A MOUNTAIN LINE on that word. YouTube's automatic captions may make the same slip: upload `captions_en.srt` as the English track.

## Picture

51 shots in 6 chapters. Shot list with times: `python3 render.py shots`. Sets in kit.js: the staircase, the relief map table, toy props, the room, the corridor, the compartment, the house of 1862, the cut-open hotel. Flat maps and all labels in film.js and ui.js.

Real media:
- USED: the treaty page, first page of the official text (Swiss federal law collection, Fedlex, SR 0.132.349.24), with our highlight on "Conclu le 8 décembre 1862". Credit strip on screen.
- USED: "La Cure. Bureau de douane française.jpg" by Arkelin, CC BY 4.0, Wikimedia Commons, fetched with engine/realmedia.py. Inspected at full size: no person, no vehicle, no number plate. Credit strip on screen and in the description.
- Maps: Natural Earth outlines (public domain), present-day borders, said on screen.

## Checks on the final encoded file

- 367.17 s, 8,812 frames, 1920x1080, 24 fps. Audio 367.15 s. 76.17 MB (limit 95).
- Loudness -15.2 LUFS, range 4.1 LU. True peak -0.96 dBTP after the AAC encode (the target was -1.5).
- Black frames: two detections, both planned text frames. Line 42 opens on 0.25 s of black before its text. The four names of line 49 cover under 2 percent of the frame, so the detector calls 4 s of it black.
- Silence: 2.1 s after line 42 and 2.2 s after line 49, both with a silent bed. The bed is also silent under all of line 42.
- A recognizer hears all 62 lines in the final mix (see Voice).
- Contact sheet: 92 frames, one every 4 seconds, read in full on the final file against period.md and both checklists.
- Every spoken line against sources.md: the keys of script_final.md hold. Line 6 now rests on S2 and R1 alone.
- Every word on screen against sources.md: checked shot by shot. Three items were changed before the render: no date for Besancon, no quotation marks on the two record stamps, YAD VASHEM, 2012 in place of a place name.
- The two accounts: never merged. Staircase shots carry AS THE FAMILY TELLS IT. Record shots carry FROM THE YAD VASHEM RECORD and show no staircase. Lines 52, 57, 61 and 62 show both, each under its own label.
- No gore, no injury, no body. No real person, no likeness, no dialogue, no logo.

## Cold-viewer test (LEAD PLAN point 7), frames at 0, 1, 2 and 3.5 s read with the script closed

- (a) Frame 0: boots and a grey coat hem at the foot of a wooden staircase, a line of light across the stairs and the floor, a hand in a red sleeve on the rail above. Words: A GERMAN SOLDIER STANDS AT THE FOOT, A BORDER RUNS ACROSS THIS STAIRCASE, LA CURE, 1940s, AS THE FAMILY TELLS IT, DRAMATIZED. The person and the danger are in the frame. Pass.
- (b) First 10 s: OCCUPIED FRANCE at 1.3 s, SWITZERLAND at 2.5 s, THE BORDER at 4.4 s, SHE BARS HIS WAY at 6.2 s, the cut at 8.1 s, FRANCE at 8.3 s, SWITZERLAND at 8.8 s. No gap over 2 s. Pass.
- (c) Number words: the film has no burned-in captions. The narration carries 34 number words (years, dates, ages, "four"). This is a long-form script that passed both gates with them.
- (d) The end card says NEXT POSTCARD TOMORROW · SUBSCRIBE. The daily Short keeps that promise.

## Anachronism checklists, item by item

ChatGPT:
- Civilian coats: flat silhouettes in long coats. Four coats on hooks as plain cut shapes. No zips, no buttons.
- Hats: brimmed hat shapes for the men, a headscarf for the woman, a cap for the boy. Silhouettes only.
- Children's footwear: two small pairs of plain dark shoes in the corridor. No laces, no brand.
- Suitcases: none drawn. The record names only money and jewellery.
- Coins: plain discs. Banknotes: plain paper rectangles without print.
- Identity papers and railway tickets: none drawn.
- Car: one plain dark saloon shape, no badge. Bus: a plain bonnet bus, no lettering.
- Number plates: none. Headlights: plain grey spheres, unlit. Blackout rules for lamps stay unsourced, so no lamp is lit or masked.
- Locomotive: a plain steam engine, no company lettering. Carriage interior: a bench of five seats, a wood panel, a rack. Station signs: none. Place names appear only as our labels.
- German uniforms: boots and a plain field-grey coat hem. Nothing above the waist exists in the model. No insignia, no helmet, no weapon.
- Swiss police: plain dark silhouettes. No caps, no lanterns. The label says SWISS POLICE.
- Border-control personnel: none drawn. Morez has plain dark pieces and a plain barrier.
- Staircase construction: a generic wooden flight with balusters and a panel. No step number is shown or spoken.
- Furniture: plain tables and chairs. The bed stands only in the present-day miniature.
- Door hardware: plain knobs.
- Hotel signage: BAR and MAGASIN (French, 1862 to 1863), HOTEL FRANCO-SUISSE (the name of 1921), HÔTEL on the toy building in Besancon. Plain capitals, no logo.
- Blackout lighting: OPEN. The two houses of Le Barboux show lit windows at night, as beats.txt orders. Blackout rules for houses in the occupied zone are not in sources.md. No vehicle lamp is lit.
- Road surfaces: none drawn. Paths are dots on the map.
- Occupation boundaries: schematic and labelled. The strip between the line and the Swiss border counts as occupied.

Grok:
- Hotel signage and lettering 1921 to 1941: the sourced name in plain capitals.
- Field-grey uniforms without later insignia or equipment: a coat hem and boots only.
- 1930s car shapes and headlight style: a plain saloon, lamps plain and unlit.
- Compartment interiors and station signage: plain bench, no signs.
- Country-bus body style: plain bonnet bus, no lettering.
- Indoor lighting that looks post-war: OPEN. Three plain shaded bulbs (landing, room in Holland, corridor in Pontarlier). period.md lists mains electricity at La Cure in 1941 as unsourced. The lamps are plain warm points under plain shades.
- Maps with the demarcation line correct for late 1941: the line is a labelled schematic through the armistice's places.

## Weak points

- The coat in the opening is a plain grey shape. It reads as a coat mainly through the boots under it.
- The five lit seats (lines 47 and 48) are glowing blocks.
- The compartment silhouettes of line 37 are dim.
- The wall of line 44 stands between the camera and the figures' legs.
- Map pieces are small in the wide shots of chapter 4.
- The toy car reads boxy.

## Build

1. `sh engine/setup3d.sh` from the repo root, `npm i three@0.170.0` in this folder.
2. `python3 voice_run.py oddpostcards`, `python3 align.py`, `python3 timing.py`.
3. `python3 -I geo_prep.py <natural-earth-geojson-dir>` writes geo.json (already in the folder).
4. Stills: `python3 render.py sheet <name> t1 t2 ...`. Parts: `sh part.sh a b c` renders two ranges side by side in the foreground. Repairs: `python3 render.py patch <name> n0 n1 ...` by frame number, spliced with ffmpeg's trim and concat filters.
5. `python3 audio.py`, two-pass loudnorm to -15 LUFS, two-pass x264 at 1,500 kbit/s, `python3 checks.py <file>`.
6. Thumbnail: `python3 render.py thumb <file.jpg>`.

Render speed: 0.2 to 0.45 s a frame at 1920x1080 on two cores, two processes side by side. The whole film took about 25 minutes, the repairs 9.

## Notes for the next long-form

- Check the geography before placing a symbol on the table: the hotel sits 5 km from the crossing area, so its miniature read as part of the rescue.
- A terrain target at y 0.3 misses on a relief: aim cameras with the map's own height function.
- Toy props need a clear ring around the camera: the forest instances get scaled away near it (kit.js, clearNear).
- The record page of Yad Vashem needs a browser. Copy the verbatim sentences into sources.md at the research step, so the build can quote.
