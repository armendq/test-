WORK ORDER: build story 5 of "The House That Keeps Things" (Talewend): The Letter With No Stamp. Written by the run of the recurring task "Talewend: house story daily" on 2026-12-07 for its own build. The same run REVIEWS the script with ChatGPT and Grok, BUILDS, HOSTS and SCHEDULES the film for 2026-12-09 03:30 Europe/Budapest. No cut goes to the owner for review (owner order of 2026-12-05 about 12:00, CONCEPT.md F7).

Read first: `script_gate.md`, `../CONCEPT.md` (F1 to F15; F14 fired: the block cast; F15 from story 5: the framed headline is back, the first 3 s bright with a family member in frame), the root STATE.md LEAD PLAN points 3, 7, 9, 11, 16f and the TODAY line of 2026-12-07, `../kit/README.md`, `../kit_block/README.md` (above all "What the swap does NOT do"), and the whole folder `../ep04_music_box` (its pipeline is the template, its film the quality floor).

THE ORDER OF THE TODAY LINE (2026-12-07), binding: the block cast (`../kit_block/cast.js`), staged for blocks from the first shot, kit_block untouched, new head props in this folder. The whole first 3 s BRIGHT and warm (daylight, never night-blue, never an object alone) with a family member at least one third of the frame height, face to the camera, the letter held between two of them or moving toward them. The framed headline card (5 words or fewer, as on The Dog's Collar) with the FICTION chip. Sentence one starts at 0.0 s: a flat statement of the rule in 10 words or fewer, no if or when clause. Sentence two gives the stake.

1. GATE 2 FIRST, before the voice (owner rule of 2026-11-30). Server browser, one own tab, closed after. One plain ASCII line to ChatGPT and to Grok in their review chats: the numbered lines of script_gate.md, frame 0, the hold, the loop and the questions: (1) build or fix first, score 1 to 10, (2) does the twist (Dad wrote it at ten to Mom, the girl in the window) land, feel earned and rewrite enough, (3) any slow, confusing or predictable line with a shorter version, (4) is Mrs. Pry's threat clear and the crayon-stamp win satisfying and logical, (5) one change that would make a viewer send it to someone. Their answers are suggestions. One revision round. Then script_final.md with the gate record.

2. Setup: `sh engine/setup3d.sh` at the repo root, `npm i three@0.170.0` here, the ElevenLabs key as the standing rule says (never printed, never committed).

3. Voice: the series narrator only (key "house", Emily), story 4's settings (stability 0.30, style 0.55, similarity 0.80) and bracket directions per line: dry and amused on the rule and the funny details (1, 3 to 6, 9 to 11, 19, 20, 27, 31), hushed and quick on the fear lines (2, 8, 12 to 16), amazed on 17, soft and warm on 18 and 22 to 30, a small smile on 32. PACE (F12): 3.5 to 3.8 words a second on the final file, 95 to 125 s. Tempo up to 1.22, gaps 0.10 to 0.25 s, inner silences capped, ONE hold after line 25 (1.0 to 1.3 s). The first word inside 0.15 s (voice.json "lead"). Whisper pass: every word right, "Mabel", "Mrs. Pry" and "Crayon" included. At most two retakes per line.

4. LESSONS, binding: the letter reads at phone size in frame 0 (a fifth of the frame width or more). The second shot stays on frame 0's subject, closer. No hand in front of a face. Every head inside the frame. Open eyes on the twist faces. No story beat seen only from behind. BLOCKS: no profiles (a face within about 50 degrees of the camera), close-ups about 1.45 times wider than for the round cast, head props from f.headSize, sitting figures behind a table or on a chair seen from the front.

5. NEW PIECES, all in this folder (the kit stays as it is, stories 1 to 4 must still render):
   - The letter: a cream envelope, a flap with a small red seal on its back, a child's handwriting on its front (To the girl in the upstairs window), a dotted empty stamp corner, the faint gold rim of returned objects. It opens only once, for Mom.
   - The crayon stamp: a wobbly purple square with a zigzag edge and Mabel's face, drawn by a six-year-old. The town's own crayon stamps for line 31 (sun, heart, flower, fish, star).
   - The note: lined paper in a boy's hand, "Will you sit with me at lunch?", two boxes YES and NO, a purple tick.
   - Mrs. Pry, the postmistress (invented): short and round, post-office blue, brass buttons, round glasses, a flat cap built on her block head, long brass letter tongs. A comic opponent: she never touches anyone.
   - The post office steps by day: a warm front, a blue door, the sign POST OFFICE, the town's rule as a sign on the wall (TOWN RULE / LETTERS WITH NO STAMP WILL BE READ ALOUD), a stamp counter with STAMPS and SOLD OUT, a landing with a lectern, three steps, two rows of folding chairs, the town (nine neighbours and the mayor with his chain), bright houses behind.
   - The kitchen by day (sun, yellow curtains), story 2's freezer with the cookie tin, crayon on the wall, the fridge and Dad's sleeping face.
   - The front door from inside with a brass mail slot and two eyes behind it.
   - The upstairs window seen from outside: the narrator in it (line 2), Mom at night (line 8, the plant, with old pencil height marks on the frame), a little girl long ago (line 23, sepia), Mom today (line 32).
   - Dad at ten (sepia): the same dark hair and navy jumper, no beard.

6. Picture: 9:16, 1080x1920, 30 fps, shot by shot to the word times, a new picture every 1.2 to 1.5 s, none over 1.9 s. Every spoken detail gets its own shot. Faces act.
   FRAME 0, in motion at 0.0 s, readable with the sound off: the kitchen on a sunny morning, the narrator and her little sister big behind the table, faces to the camera, eyes wide, the envelope with its gold rim sliding by itself across the table toward them. Headline NO STAMP? / READ OUT LOUD., chip FICTION. The series' music-box phrase starts at 0.0 s.
   Then, a shot per line (cuts.py holds the list with its word keys):
   - Line 1: closer on the same picture: the letter stops at their hands, the narrator lifts it between the two of them.
   - Line 2: the letter and its rim, both faces behind; the address side with the empty stamp corner, her eyes over its edge; the narrator in her upstairs window.
   - Line 3: the post office steps, Mrs. Pry with a letter in her tongs; Mrs. Pry reading; the rule on the wall; the town on folding chairs, a latecomer unfolds his.
   - Line 4: a tiny letter in her tongs; the mayor sinks in his chair while the row laughs.
   - Line 5: Dad presses three stamps on an envelope, tongue out; the three stamps; a lunchbox note with three stamps, the brother deadpan.
   - Line 6: the sister and her crayon; she draws a line along the wall as she walks; the wall of drawings; Mabel in crayon on the fridge; Dad asleep with crayon glasses.
   - Line 7 (the series' rule): the house at night, one window lit; the keeping shelves; the things stir; the letter slides down the hall.
   - Line 8: the narrator sits up in bed, the letter climbs the blanket; onto the pillow; Mom at that window at night, a hand on the old height marks; the flap will not open; the brother's scissors; Dad's teeth.
   - Line 9: the brother holds it at arm's length; the narrator's horror; his "disease" face.
   - Line 10: from inside the freezer, Mom drops it in beside the cookie tin; it slides back out and down the fridge; stiff as a board, Mabel sniffs it.
   - Line 11: Mabel trots with the letter; she brings it to Dad's chair; Dad's eyes shut tight, one peek; Mabel waits, wagging.
   - Line 12: the front door, the mail slot lifts; two eyes behind glasses; the girls hug the letter, the eyes behind them.
   - Line 13: Mrs. Pry on the doorstep, a finger up; the family frozen in the hall; the brother hides his report card.
   - Line 14: her counter and a full sheet of stamps; Dad and the narrator ask, seen from inside; SOLD OUT drops.
   - Line 15: Saturday, the town with chairs; eager faces; the narrator climbs the steps with the letter at her chest; her face.
   - Line 16: Mrs. Pry takes it in her tongs; raised high; she sings; she stops, eyes wide.
   - Line 17: the corner of the letter, a small purple square; the stamp, wobbly, Mabel's face; Mabel tilts her head.
   - Line 18: the night before, the sister draws on the letter on the pillow while the narrator sleeps; her face.
   - Line 19: Mrs. Pry points; her face; the sister folds her arms; "It is. I licked it." (her tongue).
   - Line 20: Mrs. Pry runs her finger along her own rule; the sign; her face falls; the town cheers.
   - Line 21: the tongs sink; the letter glows and wriggles free; it flies down the steps; past the narrator's hands; into Mom's.
   - Line 22: the flap lifts by itself, a note rises.
   - Line 23: Mom's face; sepia: the same window long ago, a little girl in it.
   - Line 24: Mom unfolds the note, the girls look; the note; the two boxes.
   - Line 25: Dad behind the family, going red; his red face; "You never answered"; THE HOLD on Mom and Dad, the warm theme starts.
   - Line 26 (sepia): a boy of ten at our gate with the letter; his face and the empty stamp corner; the letter comes through the mail slot; it slides under the stairs and the house keeps it.
   - Line 27: Dad bites the letter; he chews, guilty; Mabel with the letter in her mouth.
   - Line 28: Mom takes the sister's crayon; a purple tick in YES.
   - Line 29: Mom holds the note out to Dad, he sees the yes; sepia: the boy at the gate waves up at the house.
   - Line 30 (the share moment): her hand slips into his; their faces; the family on the steps.
   - Line 31: the sister's stamp desk and a queue of letters; a pile of crayon-stamped letters; Mrs. Pry, glum, the tongs across her knees.
   - Line 32: Dad writes at the kitchen table; the sister draws his stamps; Mom in the upstairs window today; three crayon stamps, all Mabel; THE LAST PICTURE: frame 0's camera, table and girls, a letter sliding toward them. LOOP: the letter reaches frame 0's first position on the last frame.

7. End of film: NO separate end card. Over the last picture, from the word "Mabel", a small lower third: THE HOUSE THAT KEEPS THINGS · a Talewend story · NEXT: THE UMBRELLA THAT RAINS INSIDE · FOLLOW · FICTION. The film ends 1.0 to 1.3 s after the last word.

8. Captions (F12): one or two words, centred at 0.62 of the height, the series serif, white with amber key words (caps.py).

9. Sound (audio.py, all synthesized) and F13: the series' music-box phrase (story 4's eight notes, written for the series) at 0.0 s and again at the loop. A light pizzicato bed under the funny half, a tension pulse from the mail slot to the moment Mrs. Pry stops, comic plucks after the funny lines, the paper sliding, the crayon, the mail slot, the freezer, the folding chairs, the town's laugh and cheer as soft synthesized crowd noise, the warm theme (built from the same melody) from the hold to the end. No growl, no scream, no voice in the effects. Voice 12 dB or more above the bed. Mux to -15 LUFS, true peak under -1.5.

10. Safety and originality: campfire level. No child harmed or in danger on screen. Mrs. Pry never touches anyone. No clock imagery, no moving walls, no logos, no known character, no known tune, no real name, phone number, year or address on any prop (the address is "the girl in the upstairs window"). Nothing from any other channel, and nothing of You Run This Town: no law pole, no chorus, no bulletin voice.

11. Checks on the final file, all of story 4's work order point 11 (length, density, cut list, black and frozen frames, frames at 0, 1, 2 and 3.5 s read with the script closed, a 2 fps contact sheet read in full, caption words against script_final.md, Whisper, mute test, first 2 seconds, loop, hero size, hands and heads and eyes, no story beat only from behind) PLUS: (f) the first 3 s bright (mean luma of the frames at 0, 1, 2 and 2.9 s) with a family member's figure at least one third of the frame height and a face to the camera, (g) the first word inside 0.15 s. Repair failures before hosting. Never host or schedule a film that fails a check.

12. Host at media/talewend_house_ep05_letter_no_stamp.mp4 on the media branch (git pull --rebase before push, under 60 MB), confirm the raw link returns 200 and matches the sha256. README.md here, commit this folder to the studio branch (no mp4, no wav, no key, no post IDs), git pull --rebase before push. The private doc claude/house-pilot-ep05-build.md holds the gate rounds, sha256, checks, the post id and the queue.

13. SCHEDULE: read the Talewend queue first (blogId 8346815, Europe/Budapest). If a post sits between 2026-12-09 02:45 and 04:15, schedule nothing and report. Else createScheduledPost with the data of POST.md for 2026-12-09 03:30. Download the Metricool media URL and match the sha256. Reopen the queue: exactly one post in that window, story 4 (2026-12-08 03:30) untouched. Studio upkeep is the daily review's job.

14. Touch only this folder, the kit (only if needed), the one media file, the one private doc and the one Metricool post. No STATE.md, no CONCEPT.md, no kit_block change, nothing under town/, no other brand. Pull with rebase before every push. Near the usage limit: finish a whole part, commit, schedule nothing unfinished, say exactly what is left.
