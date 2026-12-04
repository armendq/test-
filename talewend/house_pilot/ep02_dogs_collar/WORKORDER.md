WORK ORDER: build story 2 of "The House That Keeps Things" (Talewend, fiction pilot): The Dog's Collar. The run BUILDS and HOSTS. It schedules NOTHING: the owner sees the cut first, then the chat session posts it.

WHY. Owner, 2026-12-04 19:11, after watching story 1: "the new video on the telewend is lame, is lomg, not interesting, not twist, predictive, not fun to watch, not scary, nor damily, its just terrible, lets leave it there and test it out, but the one scheduled to be posted later need to fix all these." Story 1 passed every file check and still bored him. The work order of story 1 asked for restraint everywhere (calm faces, no music, no playful effects, tempo at most 1.05, long holds). This one asks for the opposite inside the same world.

Read first: `../CONCEPT.md` (the section OWNER VERDICT with rules F1 to F8 binds, and overrides the older rules where they differ), `script_final.md` (not one word changes without a reason written in the README), `../ep01_little_shoe/README.md` and its folder (the pipeline, the kit calls, the render parts: copy the working scripts from there), `../kit/README.md`, the root STATE.md LEAD PLAN points 5 to 8.

1. Setup: `sh engine/setup3d.sh` at the repo root. ElevenLabs key as the standing rule says (private doc, never printed, never committed). Copy the pipeline scripts of story 1 into this folder (voice_run.py, whisper_check.py, align.py, caps.py, render.py, export_cuts.py, audio.py, mux.sh, film.html) and adapt them.

2. Voice: the series narrator only (key "house" in engine/voices.json, the same voice as story 1). She TELLS A STORY TO SOMEONE: lively, amused in the funny lines, hushed and quick in the fear lines, soft at line 15. Use the model's delivery settings for more expression than story 1 (lower stability, more style) and test line 7 and line 10 first. Pace: tempo 1.08 to 1.16, every silence inside a line capped at 0.18 s, gaps between lines 0.15 to 0.3 s, and only the two holds named in script_final.md. Replace the note "never above 1.05" in voices.json with the F5 rule. MEASURE on the take: 332 words, 92 to 100 s, at least 3.3 words a second. Outside that window: change tempo and gaps, never the words. Whisper pass: every word right, "Pepper" and "Mabel" included. "TTS FALLBACK" goes first in the report.

3. Faces and bodies (extend `../kit/cast.js`, keep story 1 renderable): the faces must ACT. Add to the pose range: eyes that widen in fright, a mouth that opens wide (gasp, laugh, yawn), a real smile with cheeks, brows that jump, a tear (one small bright drop on a cheek) for line 15. Bodies move inside every shot: a flinch, a jump onto a chair, a hand to the mouth, shoulders shaking with a laugh, Mabel's tail and ears. No shot is a still tableau. Still our own soft 3D figures: no block figures, no doll eyes at rest. Update the kit README line about restrained faces to say this.

4. The collar (hero object): worn red leather, a brass buckle, a round brass tag stamped PEPPER, the faint gold rim every returned object carries. It moves by itself like an inchworm, with a jingle. It NEVER tightens, drags, pulls or hurts. In line 11 it sits loose on her neck and she is calm.

5. Picture: 9:16, 1080x1920, 30 fps, shot by shot to the word times. A new picture every 1.2 to 1.8 s (about 60 to 75 shots). No picture longer than 2.0 s, except the hold after line 15 and the last picture. Every spoken detail gets its own shot. Night scenes stay readable: deep blue with faces lit, never mud.
   Frame 0, readable with the sound off: the red collar mid-crawl on moonlit kitchen tiles toward a dog bed; Mabel's wide eyes; the child's arms round her; headline card A COLLAR CAME FOR OUR DOG; small chip FICTION.
   Then, in order:
   - Line 1: the collar inching across three places in three quick cuts: the cellar steps, the staircase, the kitchen doorway, each closer.
   - Line 2: the house from outside at midnight; the keeping shelves stirring.
   - Line 3: the tag close, PEPPER; Mabel with no collar; a shoebox of chewed collars (one still in her mouth, she looks proud).
   - Line 4: the brother with a flashlight under his chin; behind him, his theory as a picture: a pale dog shape made of mist at the end of the hall (an outline, no teeth, no red eyes); Mabel small in the foreground.
   - Line 5: the hall and the closed door at its end (kit `hall()`); the scratching; Mabel backing away, ears flat. On the hall wall, in this shot and at least one later hall shot, a framed photo nobody mentions: the family at the gate on the day they got the keys, Mabel sitting square in the gateway.
   - Line 6: grey morning; Mabel's bed halfway down the hall, a drag line in the rug; the family in pyjamas staring; the sister points.
   - Line 7: the trap (a laundry basket propped on a wooden spoon, a sausage on a string); the basket drops; under it sits Dad in pyjamas, sausage in hand, caught.
   - Line 8: the sister writing with a crayon, tongue out; the note on the floor in a child's capitals: PLEASE PICK A DIFFERENT DOG.
   - Line 9: Mom shuts the cookie tin and slams the freezer door on it; the family camp on the kitchen floor in blankets round the dog bed (visual only: the brother grips a hockey stick, Dad holds a frying pan, the sister holds the flashlight); the child ties her bathrobe belt in a soft loop round Mabel's CHEST, behind the front legs, never the neck, and round her own wrist; her face close: fierce.
   - Line 10: everyone asleep but the child; the freezer door swings open, cold light and mist pour out; the tin lid pops; the flashlight flickers and dies. THE DARK BEAT: near-black with blue silhouettes, eye-shine and the collar's gold glint still visible (the frame must not trip blackdetect at pix_th 0.06). The voice is silent for 0.9 s while the sound plays.
   - Line 11: the sister shakes the flashlight back on: Mabel stands, calm, the collar on, the tag swinging; she walks out; the belt pulls gently taut and the child follows on it; behind them the family in single file (hockey stick, frying pan).
   - Line 12: the hall; Mabel sits in front of the door she never went near and looks back at them.
   - Line 13: Dad's hand on the knob, his face; the door opens on a moonlit back porch, a broken pane, and the poster flapping on one nail against the wall (the scratching sound is exactly this).
   - Line 14: the poster full frame, yellow and sun-faded: LOST PUPPY / ANSWERS TO "PEPPER" / RAN OUT THIS DOOR IN THE STORM, and a drawn picture of a puppy wearing this same red collar and brass tag. No phone number, no year, no address, no real name.
   - Line 15: the sister's mouth saying it; Mabel's head lifts, ears up, eyes bright; her tail thumps the floor. Then the HOLD (1.2 s): Mabel's face; Mom's hand goes to her mouth; a tear on the child's cheek. The warm theme starts here.
   - Line 16: the collar's tag catching the light on Mabel's neck; the mist dog from line 4 walks down the hall and becomes Mabel.
   - Line 17: memory in the kit's sepia: a puppy bolts out of this door into rain, the red collar left hanging on a hook; a shelter pen; then the framed photo from the hall full frame, alive: Mabel sitting in the gateway, the family calling her on, she will not move.
   - Line 18: Dad, proud, presenting the house with one arm; Mabel beside him, side-eye.
   - Line 19: the shoebox of chewed collars pushed away; Mabel asleep with the red collar on.
   - Line 20: the brother, arms crossed, smug; then all six in the porch doorway at sunrise. LAST PICTURE: Mabel asleep in the sun on the back porch, the door open, the poster folded on the sill. Hold until the end card.

6. Captions: one or two words at a time, the series serif, white with warm amber key words (collar, closer, owners, Pepper, Mabel, chewed, ghost dog, door, scratched, moved, trap, Dad, different dog, freezer, wrist, midnight, dark, click, fastened, sat down, poster, Lost puppy, storm, far away, owner, another dog, Nine years, gate, chose, chewed, right, house back, family), centred at about 0.62 of the height.

7. End card, starting at most 2.5 s after the last word: THE HOUSE THAT KEEPS THINGS / a Talewend story / NEXT: THE KEY THAT FITS NO LOCK / small word FOLLOW / small word FICTION. No spoken ask, no arrow.

8. Sound (audio.py, all synthesized): this film HAS a music bed. Tension under lines 1 to 12: a low slow pulse and sparse minor plucks that tighten toward line 10; two small comic touches (plucked notes) at lines 7 and 8; the bed drops to nothing at the dark beat; the warm theme from the hold after line 15 to the end (the F, C, E, A chord of story 1 opened into a simple rising tune), resolving on the last picture. Effects, each clear: the collar's jingle (the signature, under line 1 and line 6 and in the dark), the scratching at the door, the drag of the bed, the basket dropping, the crayon, the freezer door and its hum, the tin lid, the flashlight click, then in the dark: the jingle stops, ONE soft click, claws on tile; the door knob, the poster flapping, the tail thump, rain in the memory. No growl and no yelp anywhere. The voice sits at least 12 dB above the bed while she speaks. Mux with loudnorm I=-15 TP=-1.5.

9. Safety and originality: campfire level. No child harmed or in danger on screen. The dog is never hurt, choked, dragged or shown in pain; in the dark beat nobody struggles. The ghost dog is mist and an outline. Nothing aimed at small children. No moving walls or living-house effects, no clock imagery, nothing from the benchmark channel (no "in this town", none of its names or shots), no block figures, no logos, no known character, no real name, number or address on any prop.

10. Checks on the final encoded file. Repair failures before hosting.
   a. 92 to 100 s, 1080x1920, 30 fps, audio present, about -15 LUFS, true peak under -1.5.
   b. DENSITY (F5): words a second on the final file (332 divided by the film length) at least 3.3. No silence in the voice over 0.4 s except the two holds. A list of every cut time: no picture over 2.0 s except the hold and the last picture.
   c. No black frames (blackdetect d=0.1 at pix_th 0.06, the dark beat included), no frozen frames.
   d. BEAT SHEET in the README: the second of every fear beat and every laugh beat. No stretch over 12 s without one before line 15.
   e. Frames at 0, 1, 2 and 3.5 s read with the script closed (LEAD PLAN point 7). A 2 fps contact sheet read in full: faces act (name five frames with a wide-open mouth or wide eyes and one with the tear), the framed photo is visible in two hall shots before line 13, Mabel wears no collar before line 11, the belt sits round her chest.
   f. Every caption word against script_final.md. Whisper on the final file.
   g. Mute test: a viewer follows the story from pictures and captions alone. End card legible.

11. Host at media/talewend_house_ep02_dogs_collar.mp4 on the media branch (git pull --rebase before push). Confirm the raw link https://raw.githubusercontent.com/armendq/test-/media/media/talewend_house_ep02_dogs_collar.mp4 returns 200 and matches the sha256. Keep the file under 60 MB.

12. Record: README.md in this folder (voice settings, tempo, length, words a second, shot count, the beat sheet, every check, what changed and why), commit the kit changes and this folder to the studio branch (no mp4, no wav, no key), git pull --rebase before push. If the Projects tool is available, write the sha256, the length, the words a second and the check results to the NEW private doc claude/house-pilot-ep02-build.md (do not rewrite claude/house-pilot-ops.md).

13. SCHEDULE NOTHING. Touch no LAST STOP film, no queue, no Studio page, no STATE.md. Another one-off run builds the Odd Postcards hotel film from 22:30 the same evening in droppedpin/lf01_hotel and pushes to both branches: pull with rebase before every push and touch nothing of its folder. Near the usage limit: finish the voice or a whole rendered part, commit, and say exactly what is left.
