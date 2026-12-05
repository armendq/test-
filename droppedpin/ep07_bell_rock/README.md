# Odd Postcards, Bell Rock 1807 (OP-D2), 01:00 test slot

Built 2026-12-05 by the scheduled task "Odd Postcards: second daily episode (01:00 test)" for 2026-12-06 01:00 Europe/Budapest.
Final file: media/odd_postcards_ep07_bell_rock.mp4 on the media branch. Facts and the copy check: sources.md. Gate 2: gate2_request.txt and gate2_answers.md. Shots: beats.txt.

## The film

- Title: Stranded on a Reef, Saved by the Post.
- Story: on 2 September 1807 thirty-two men are at work on the Bell Rock when the attending sloop drifts off with one of the three boats. At high tide the rock goes under; in that sea the two boats left carry about half of them. The engineer sees it and says nothing, fearing a fight for the seats. The sea puts out the forge; the men find a boat missing and count in silence; the engineer is too dry to speak and drinks from a rock pool. "A boat, a boat!": the Bell Rock pilot, who came with the letters and had anchored nearby to fish. Every man got off. Mechanism: the sloop's mooring rope had chafed through; from then on no boat left the rock without the men it brought.
- Last line: "The hero of that morning had gone fishing."
- Hero image (designed before the script): the shrinking reef from above, the tide closing in like an iris, the men walking to the creek to find two boats, one continuous spiral down to the silent count (24.25 to 32.4 s).
- Never-seen shot (gate 2, ChatGPT): the engineer's view counting seats, translucent figures filling two boats eight to a boat, then the turn to the men with no seat (7.53 to 10.85 s).
- Opening: waterline over the reef in hazy morning light, kneeling men hammering, the forge, the engineer and the traveler, the sloop small on the horizon with a ring "their ship, adrift". New composition against St Kilda (group on wet rocks in grey storm light, a throw).
- LOOP: the film ends on the frame-0 camera with the reef under foam; frame 0 shows the same rock at the same angle with the men on it. The last line hands over to line 1.
- SHARE: a friend who delivers mail or parcels; the picture is the boatman fishing beside the letters.

## Voice and words

- ElevenLabs, narrator Liam at tempo 1.04, the shout "A boat, a boat!" Callum at tempo 1.0 (the record's words, "some one called out"). No fallback. 832 characters.
- 160 words, 2.7 words a second over the spoken span (0.12 to 59.0 s). Spoken numbers: thirty-two, half (2). Number words in the final captions: 2 ("32", "half").
- Pronunciation: "Arbroath" said as "Arbrothe" (say map); the recognizer heard "Arbrough".

## Viewer signal named (LEAD PLAN point 8)

Last lesson on this channel (Baarle retention graph): drop at 4 to 6 s at the cut from the people to an overhead with a date. This film keeps people in the frame through the first 4.75 s, its second shot (the tide) keeps the men visible as ghosts and puts no date card on screen, and the third shot is the seat count with people in it. No map anywhere.

## Checks on the final file

- 60.47 s, 1080x1920, 30 fps, 1,814 frames, H.264 yuv420p and AAC 48 kHz stereo, 46.6 MB, encoded once at crf 19 preset slow.
- Loudness -15.6 LUFS integrated, true peak -1.3 dBFS, range 2.5 LU. blackdetect 0 hits, freezedetect 0 hits.
- 2 fps contact sheet (121 frames) read in full twice. Repairs before hosting: the sloop moved far out to the horizon (it sat large behind the engineer and contradicted "their ship is gone"), the seat-count shot cleared of faces at the lens, the engineer shot re-aimed so the ringed sloop stands beside him, the rope shot kept on the buoy after the rope parts, "iron cross-head" changed to "the buoy's cross-head" and "he thought they needed nothing" to "he did not think they needed his boat" (both to match the record), a label at 3.0 s so the first 10 s hold no picture longer than 2 s without a new element. The late change was compared frame by frame at 2 fps; only 3.0 to 4.0 s differed and was read again.
- Cold-viewer test (LEAD PLAN point 7), frames 0, 1, 2 and 3.5 s read with the script closed: people on a reef with the sea washing their feet, the ship on the horizon, the headline. Frame 0 is in motion (hammers, foam, camera push). Pass.
- Speech recognizer on the final mix: 160 of 160 script words heard ("thirty-two" as 32, "Arbroath" as "Arbrough").
- Every spoken line, caption and on-screen text checked against sources.md.
- Hero image: the overhead spiral is a strong picture; frame 0 and the crowd at the boats (29 to 32 s) read at least as well at phone size.
- Postcard and subscribe line legible at full size (59.5 s). Last frame against frame 0: same camera, sun and horizon, the reef under the sea against the reef with the men (loop).

## Weak points

- The hero move from above shows the men as specks; the crowd shots at its end are the stronger pictures.
- The "what he feared" sepia picture hides most running men behind the tipping boat.
- The work shot (17 to 21.5 s) has a bright foam foreground that reads as haze.
- The pilot boat is generic; the record gives no description of it.
- Cartoon cards stand in boats rather than sit.

## Build notes

- core.js adds `kneel` (folded legs), `hammer` (a hammer in the right hand) and `tophat` to Toon.
- sets.js: a reef heightfield with ledges, a high ledge and a landing creek (reefH), a sea with a tide offset (SEA.tide) and white water where the sea is shallow over the rock, a forge with glow, smoke and steam, a sloop with gaff mainsail and jib, a towed barge, a pilot boat with a lug sail and a bundle of letters, a cask buoy with a cross-head, a rope tube (setRope), the finished tower.
- Render: 0.4 to 0.5 s a frame; three parts in parallel.
