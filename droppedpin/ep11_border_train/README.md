# Odd Postcards episode 11: the train that did not stop at Aš (11 September 1951)

Title: Police on Board Couldn't Stop This Train. Slot: 2026-12-08 01:00 Europe/Budapest (the 01:00 test slot, LEAD PLAN 12a). Scenario OP-E1. Built by the 13:13 run of 2026-12-07.
LAB: narrator voice (LEAD PLAN 17e and 17f). The narrator is the ElevenLabs stock voice el:N2lVS1w4EtoT3dr4eOWO (Callum) in voice.json; the 03:30 film of the same night carries the default narrator (Liam). Nothing else differs from the series default.
File: media/odd_postcards_ep11_border_train.mp4 on the media branch. Identifiers and checksums sit in the private project.

## Last lesson and what this film does about it
Lesson L8 (first cut to an aerial or wide view loses viewers) and the read of episode 10 (two men standing and talking beside a stand that did not explain itself). This film: THE LINE AND BOTH SIDES NAMED. Frame 0 puts the border post, the dashed line, both flags and both country names between a policeman who strains for the handbrake and a passenger who blocks him. The same two stay in frame, closer, to 7.5 s. The first wide view comes at 10.8 s, the first view from above at 26.5 s.

## Script
146 words in 12 lines, 2.36 words a second over the spoken span (0.12 to 62.10 s). Numbers spoken: 2 (seventy-seven, thirty). Number words in the final captions: 2. No dialogue: no spoken words are on record in the sources read. Sentence one, 10 words, starts at 0.12 s and ends at 3.82 s.
Opening shape A (people in an act that looks wrong): an armed passenger keeps a policeman off a train's brake.
LOOP: the last picture is the frame-0 camera on the border post with the rails torn up; frame 0 puts the train and the two men back on the same post.
SHARE: the friend who rides a train to work every day (commuters on their feet as their own station passes the window).

## Voice
Engine ElevenLabs, no fallback. Narrator el:N2lVS1w4EtoT3dr4eOWO at tempo 1.05, pauses 0.2 to 0.45 s. The first take (155 words) ran 65.1 s to the last word: this narrator speaks about 2.35 words a second, slower than the default. Lines 7, 10 and 11 lost nine words and only they were recorded again. Characters sent: 883 for the take and 231 for the three lines.
Credit guard at the start of the run: 99,985 remaining, 22.94 days to the reset, surplus 8,222 (needs 1,500). After the run: 96,240 remaining, surplus 4,958.

## Gates
Gate 1: OP-E1 from the reviewed bank (round 5, 8.9), ordered by the TODAY line of 2026-12-07. Sources and the "Verify first" column: sources.md.
Copy check (yt-dlp, top 20, eight searches): 0 videos over 500K on the case, largest a Czech 8:30 explainer at 37K, no told Short (two 1951 newsreel clips under 600 views). One 13-minute English video with a generic title (1.27M) could not be checked.
Gate 2: both reviewers on the first try, one revision round. ChatGPT "fix first, then build" (8.9), Grok "build". Never-seen shot: ChatGPT's (the same carriage before and after, in line 9). Adopted and rejected points: gate2_answers.md.

## Checks on the final file
- 63.60 s (1,907 frames, picture 63.57 s), 1080x1920, 30 fps, H.264 yuv420p and AAC 48 kHz stereo, one encode at crf 19 preset slow, 48.6 MB.
- Loudness -15.1 LUFS integrated, true peak -1.3 dBFS, range 1.8 LU. blackdetect 0 hits, freezedetect 0 hits. Sound from 0.0 s.
- The film ends 1.47 s after the last word.
- Cold-viewer test (LEAD PLAN 7), frames 0, 1, 2 and 3.5 s read with the script closed: a policeman reaches for a brake wheel, a man in a hat holds a palm up in front of him, a striped border post between them, CZECHOSLOVAKIA with its flag on the left and WEST GERMANY, U.S. ZONE with its flag on the right, red-and-white splinters in the air, rails under them, daylight, in motion. Pass. New elements in the first 10 s: 0.0, 1.4 (the traveler), 2.5 (a piece of the pole), 4.0 (cut), 4.3 (label), 5.8 (ring), 7.5 (cut), 7.8 (label), 8.5 (the traveler), 9.0 (the watch). Longest gap 1.7 s.
- THE HOTEL OPENING, six points: two people in conflict plus the traveler in the door glass; the two at about 37 and 41 percent of the frame height; daylight; the handbrake wheel and the border post between them; no strip or card; sentence one names who does what to whom in 10 words; the same two stay closer through the first cut.
- 2 fps contact sheet (127 frames) read in full on the final file. One repair after the first read: the chip said "Aš, Czechoslovakia" over the shots on German soil; it now says "near Selb, Bavaria · 11 Sep 1951" (28.7 to 34.1 s, the middle part rendered again; the two builds were compared at 2 fps).
- A speech recognizer (small.en) hears all script words in the final mix ("77" and "30" as figures).
- Every spoken line, caption and on-screen text checked against sources.md.
- Hero image: THE BARRIER, 21.6 to 28.7 s as one camera move. The burst through the pole and frame 0 are the strongest pictures of the sheet.
- Postcard and subscribe line legible at full size. Last frame against frame 0 side by side: same camera, post, flags and names; the rails gone and the traveler alone against the train and the two men.

## Weak points
- The film runs 63.6 s, at the long end, and the test narrator is slow: a lower "viewed" share may come from the pace, not only from the voice.
- The near stump of the pole is large in the foreground of frame 0 and of the last shot.
- In line 9 the two groups are small figures; the counters carry the numbers.
- The switch shot from above is plain, with empty grass in its lower third, and the coal wagons are dark shapes.
- The stopped train stands about 50 m past the line in the picture while the label says about 1 km (the line is out of frame there).
- Toy liberties: wheels under the platforms, end doors off centre, the brake pipe outside the sill, three cars (the US record says four).
- The stationmaster with a green dispatch disc at Aš is ours; no source describes the platform.
- Not checked: hand positions and uniforms against archive photographs or the 1951 newsreels.

## How it was built
sets.js and film.js by a build subagent from beats.txt (13 shots, one railway world: engine and tender, three cars with open end platforms and handbrake wheels, Aš and Hazlov, a switch, the border with a breakable pole, a meadow with a guard hut, the Selb yard); audio.py by a second subagent (train from 0.0 s, bell and whistle at Aš, the crack at "breaks", brakes and steam, a valve clunk at "shut", a lever at "switch", the stamp); gate 2 relayed by a third. Render about 0.5 s a frame, three parts in parallel. core.js adds a `back` option for figures seen from behind.
