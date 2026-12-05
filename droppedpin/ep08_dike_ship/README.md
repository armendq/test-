# Odd Postcards, the ship in the dike, Nieuwerkerk aan den IJssel 1953 (OP-D4)

Built 2026-12-05 by the scheduled task "Odd Postcards: daily episode" (20:47 run) for 2026-12-06 03:30 Europe/Budapest.
Final file: media/odd_postcards_ep08_dike_ship.mp4 on the media branch. Facts and the copy check: sources.md. Gate 2: gate2_request.txt and gate2_answers.md. Shots: beats.txt.

## The film

- Title: He Plugged a Broken Dike With His Boat.
- Story: in the flood night of 1953 the Groenendijk at Nieuwerkerk aan den IJssel breaks at about 5:30 a.m.; sandbags thrown into the gap wash into the polder; about three million people live in the polders behind this dike. A sand dealer who once owned the boat finds the skippers sheltering across the river ("Boys, the dike has broken. You have to put your boat in it."). The mayor commandeers a boat in the name of the Queen; the biggest boat's skipper refuses; the order falls on the 18 m Twee Gebroeders. Her skipper takes a rowing boat along in case she is pulled through, sets her bow against the dike, opens the throttle, and she swings across the gap like a lock gate; the thud is heard on the far bank. Mechanism: her hull takes the river's force, so the sandbags stay. Weeks later a floating crane lifts her back into the river.
- Last line: "The dike didn't hold that morning. The boat did."
- Hero image (designed before the script): THE SWING, 37.66 to 46.35 s, one continuous move: from the river behind her, riding the stern through the swing over the torrent, the slam and spray, then up over the river side and down the far side to the polder with its church, farms and lights.
- Never-seen shot (gate 2, ChatGPT): the cut-away of the gap, where the bags that washed into the polder before now stay behind the hull and stack up (46.35 to 50.62 s).
- Opening: dawn in sleet across the river from the gap: the mayor on a sand heap shouting at the boat, the barge with its lit wheelhouse and the skipper, the white water at the gap, men with lanterns on the crest. New composition and palette (cold grey dawn, sleet) against Bell Rock (warm hazy morning, reef).
- LOOP: the film ends on the frame-0 camera with the dike closed and the boat afloat in daylight; frame 0 is the same camera with the gap open and the boat about to be ordered in. The last line ("The boat did.") hands over to line 1.
- SHARE: a friend who owns a boat (would you put yours in the hole?). The picture worth sending: the skipper with his rowing boat on a line astern.

## Voice and words

- ElevenLabs, narrator Liam at tempo 1.04, the sand dealer's line Callum at tempo 1.0. No fallback. 866 characters, one take.
- 164 words, 2.87 words a second over the spoken span (0.12 to 57.26 s). Spoken numbers: three million (1). Number words in the final captions: 1 ("3 million").
- Speech recognizer on the final mix: 164 of 164 script words heard (spelling only: "dyke", "3", "lockgate", "boat" for "boat's").

## Viewer signal named (LEAD PLAN point 8)

Last lesson on this channel (Baarle retention graph): the drop at 4 to 6 s at a cut from people to an overhead with a date. This film keeps people in the frame through the first 4.2 s (the mayor, the skipper, the men on the crest), its second shot rises from the river with the men on the crest still in view before it shows the polder, and no date card appears as a picture of its own; the date stays in the chip.

## Checks on the final file

- 58.70 s, 1080x1920, 30 fps, 1,761 frames, H.264 yuv420p and AAC 48 kHz stereo, 56.9 MB, encoded once at crf 19 preset slow.
- Loudness -15.4 LUFS integrated, true peak -1.1 dBFS, range 1.7 LU. blackdetect 0 hits, freezedetect 0 hits.
- 2 fps contact sheet (118 frames) read in full; four contact-sheet rounds before the full render. Repairs after the full render, spliced in by frame number and read again: the skipper label moved beside the skipper (2.7 to 4.2 s), the hero's rise moved over the river side so the swing, the dike and the polder stay in one frame (43.0 to 46.4 s), "the lowest polder" changed to "Prins Alexander polder" (the source names that polder), "the same bags now stay" changed to "now the sandbags stay" (the bags that washed away were gone).
- Cold-viewer test (LEAD PLAN point 7), frames 0, 1, 2 and 3.5 s read with the script closed: a man in a dark coat shouting from a sand heap, a barge, white water at a gap in a dike, men with lanterns, sleet, the headline THE DIKE BROKE. HIS BOAT IS THE PLUG. Frame 0 in motion (sleet, foam, the mayor's mouth and arm, camera push). New elements at 0.9, 2.0 and 2.8 s, then the cut at 4.2 s. Pass.
- Every spoken line, caption and on-screen text checked against sources.md.
- Postcard and subscribe line legible at full size (58.5 s).
- Mute test: the traveler in the yellow raincoat on the crest in frame 0, in the polder shot, the crane shot and on the heap in the last shot; teal and paper labels; the postcard.

## Weak points

- The night shots (9.4 to 18 s) are dark at phone size; the breach reads by its white water more than by the slump.
- The rowing boat is small in its shot; the label carries it.
- The final second of the hero (45.4 to 46.35 s) is a wide, quiet polder view.
- Cartoon cards stand on the decks rather than move about them.

## Build notes

- core.js adds `o.fedora` (a brimmed hat) and the state `bag` (a sandbag on the right shoulder) to Toon.
- sets.js: a dike heightfield (crest at z = 0, river side +z, polder side 9.5 m lower) with a gap that scours open (GAP.bre, notch), the long dike as prisms beyond the terrain, polder fields with ditches to the horizon, a river grid that dips and foams toward the open gap (RIVER.flow), a torrent ribbon with running streaks and foam, a flood sheet, Dutch river barges with name boards, a rowing boat, a floating crane, sandbags, farms, a church, trees, a pumping station and the sand heaps.
- film.js: three light modes (dawn, night, day), far lights and a city glow on the horizon, sleet and grade overlays, the cut-away card drawn in 2D from the same dike profile.
- Render: 0.4 to 0.5 s a frame; two parts in parallel in about 7 minutes.
