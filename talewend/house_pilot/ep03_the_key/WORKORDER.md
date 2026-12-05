WORK ORDER: build story 3 of "The House That Keeps Things" (Talewend): The Key That Fits No Lock. The run BUILDS and HOSTS. It schedules NOTHING: the owner sees the cut first (CONCEPT.md F7), then the chat session posts it.

Read first: `script_final.md` (not one word changes without a reason written in the README), `../CONCEPT.md` (rules F1 to F8), the root STATE.md LEAD PLAN points 9, 10 and 11 (retention target, first 2 seconds, loop ending, share moment), `../kit/README.md`, and the whole folder `../ep02_dogs_collar` (README.md and every working script: voice_run.py with the bracket directions, cuts.py, stage.js, shots*.js, film.js, audio.py, mux.sh, checks.py, sheets.py). Copy story 2's pipeline and adapt it. Story 2 is the quality floor: this film matches or beats it on every check.

1. Setup: `sh engine/setup3d.sh` at the repo root, `npm i three@0.170.0` here. ElevenLabs key as the standing rule says (private doc, never printed, never committed).

2. Voice: the series narrator only (key "house", Emily). Story 2's settings (stability 0.30, style 0.55, similarity 0.80) and its method of delivery directions in square brackets per line (`say` in voice.json; voice_run.py refuses any word change). Directions: hushed and quick on the fear lines (1, 5, 7 second half, 10 to 15), amused on 3, 6, 7 first half, 8, 13 first half, soft on 16 to 22, the note in line 16 read a little younger and plainer. Tempo 1.10 to 1.16, inner silences capped at 0.15 s, gaps 0.15 to 0.3 s, ONE hold after line 18 (1.0 to 1.3 s). MEASURE: 330 words, 92 to 98 s on the final file, 3.3 words a second or more. Whisper pass: every word right, "Mabel" included.

3. LESSONS FROM STORY 2'S INSPECTION, binding here:
   - The hero object must read at phone size in frame 0. Story 2's collar looked like a pale ribbon. The key: a big old brass key, warm gold, the faint gold rim of returned objects, at least a fifth of the frame width in frame 0 and in every key close-up.
   - Hands: round hands in front of faces read as balls. No hand in front of a face. A hand to the mouth only in profile.
   - Keep every head inside the frame (story 2 cut Mom's head off in the tin shot).
   - Closed-eye faces read blank: the brother's twist faces keep open eyes.

4. Picture: 9:16, 1080x1920, 30 fps, shot by shot to the word times, a new picture every 1.1 to 1.6 s, none over 1.9 s except the hold. Every spoken detail gets its own shot. Faces act (the kit's wide, gape, joy, tear, brows). Night scenes readable: deep blue with faces lit.
   FRAME 0 (LEAD PLAN 11 a), in motion at 0.0 s, readable with the sound off: close on a dark bedroom door at night; the brass key is already at the keyhole, scratching, the handle shivering; at its edge the brother's door sign or his sneakers by the door so a viewer knows it is a teenager's room. Headline card A KEY CAME FOR MY BROTHER, chip FICTION. No light under the door (the plant was cut).
   Then, in order:
   - Line 1: the key lying in the hall at midnight with its gold rim, then hopping (like story 2's crawl, one end then the other) along the hall carpet to his door.
   - Line 2: the house from outside at midnight; the keeping shelves stirring.
   - Line 3: three quick cuts, the key tried in the front door, the shed padlock, Dad's car door (Dad crouched with the key, puzzled).
   - Line 4: the brother (grey hoodie, headphones round his neck) checking a window latch while the narrator and the sister watch from bed; then at the kitchen table, arms spread, telling his burglar theory (no burglar is ever shown).
   - Line 5: the key outside his door, three nights: small text NIGHT 1, NIGHT 2, NIGHT 3, the scratch marks on the brass plate growing, the sound louder.
   - Line 6: Dad in pyjamas at 2 a.m. with an oil can at every lock, ending at the cat flap; the family on the stairs staring.
   - Line 7: Mom drops the key into a freezer full of odd things (the cookie tin from story 2 in the back), slams it; midnight: the freezer door swings open, cold mist; the scratching sound closer, on the stairs.
   - Line 8: the sister in red pyjamas, calm, knocking twice on her own palm to show it; the key knocking twice on his door, tap, tap.
   - Line 9: Mabel lying across his doorway; the brother stepping over her, annoyed.
   - Line 10: inside his dark room, the brother in bed, the handle turning slowly from outside, his eyes wide.
   - Line 11: he sits up and shouts at the door (mouth open); cut to the empty blue hall.
   - Line 12: the key slides under his door onto the floorboards, gold glint.
   - Line 13: the family bursts in; the brother standing on his bed in a bike helmet (big laugh beat); the key scratching at the wall behind the headboard.
   - Line 14: Dad pulls the bed out; a keyhole no bigger than a button in the old wallpaper.
   - Line 15: the key turns; a little door, the size of a book, swings open inside the wall.
   - Line 16: inside, an old plain night-light (no brand) and a folded note; the note full frame in a boy's pencil handwriting: THIS KEY BELONGS TO WHOEVER SLEEPS HERE NEXT AND IS SCARED OF THE DARK. IT HELPED ME. DON'T TELL. No name, no date.
   - Line 17: the brother takes the helmet off; his face, quiet, eyes open.
   - Line 18: a quick reprise of him checking the window (line 4), then his face; THE HOLD; the warm theme starts.
   - Line 19: Mabel at his doorway, tail thumping, looking up at him.
   - Line 20: Dad turns the old night-light over and checks it (ChatGPT's beat), hands it down; the sister plugs it in, a warm glow; she takes his hand; finger to her lips in profile: don't tell.
   - Line 21: the brother at a window latch again, now with the sister beside him; warm light.
   - Line 22: the night-light glowing on a shelf in a grown-up room (no face, no likeness); then the dark hall, the bedroom door from frame 0, the brass key at the keyhole, one soft click. LOOP: this last picture uses frame 0's exact camera, door and light, so the replay starts without a seam.

5. End of film (LEAD PLAN 11 b): NO separate end card after the last picture. Over the last picture, from the word "click", a small lower third: THE HOUSE THAT KEEPS THINGS · a Talewend story · NEXT: THE MUSIC BOX NOBODY WOUND · FOLLOW · FICTION. The film ends 1.0 to 1.3 s after the last word, on the keyhole.

6. Captions: one or two words at a time, the series serif, white with amber key words (key, brother, owners, no lock, Dad's car, scared of nothing, burglar, louder, cat flap, freezer, closer, knocked, polite, Mabel, handle, Nobody, slid, helmet, wall, keyhole, door, night-light, scared of the dark, Don't tell, quiet, knew, held his hand, scared too, click), centred at about 0.62 of the height.

7. Sound (audio.py, all synthesized, story 2's palette): tension bed with a low pulse to line 15, two comic plucks (after line 6 "cat" and line 13 "helmet"), the bed thins for the handle and the slide, the warm theme from the hold after line 18 to the end. Effects: the key's scratch (the signature, under frame 0 and every night), the hop of the key, the oil can, the cat flap, the freezer slam and its opening hum, two polite knocks, the handle, the slide on wood, the wall door, the night-light switch, the tail thumps, the final soft click. No growl, no scream. Voice 12 dB or more above the bed. Mux to -15 LUFS, true peak under -1.5.

8. Safety and originality: campfire level. The brother is never hurt or in danger on screen: the room is his, the helmet is comic, no burglar appears. No clock imagery, no moving walls, no logos, no known character, no real name, number, year or address on any prop. The note has no name and no date.

9. Checks on the final file, all of story 2's work order point 10 (length, density, cut list, black and frozen frames, beat sheet, frames at 0, 1, 2 and 3.5 s, a 2 fps contact sheet read in full, caption words, Whisper, mute test) PLUS:
   (a) FIRST 2 SECONDS: at 0.0, 0.5, 1.0 and 1.5 s the key moves and the headline reads.
   (b) LOOP: the last picture against frame 0, side by side in one image, same composition; report the difference.
   (c) HERO SIZE: the key spans a fifth of the frame width or more in frame 0.
   (d) NO HAND in front of a face, no head cut off, open eyes on the twist faces: name the frames checked.
   Repair failures before hosting.

10. Host at media/talewend_house_ep03_the_key.mp4 on the media branch (git pull --rebase before push). Confirm the raw link https://raw.githubusercontent.com/armendq/test-/media/media/talewend_house_ep03_the_key.mp4 returns 200 and matches the sha256. Under 60 MB.

11. Record: README.md in this folder (voice settings, tempo, length, words a second, shot count, beat sheet, every check, what changed and why, what could not be judged). Commit this folder and any kit change to the studio branch (no mp4, no wav, no key), git pull --rebase before push. If the Projects tool is available, write the sha256, length, words a second and check results to the NEW private doc claude/house-pilot-ep03-build.md (no other private doc).

12. SCHEDULE NOTHING. Touch no queue, no Studio page, no STATE.md, no other folder (another run may build Odd Postcards or CutSignal films in parallel: pull with rebase before every push). Near the usage limit: finish the voice or a whole rendered part, commit, and say exactly what is left.
