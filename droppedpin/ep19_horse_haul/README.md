# Episode 19: The Farmer Who Hauled Bombers Into Canada (Pembina ND and Emerson MB, winter 1940)

Card OP-G4 (bank round 8, 8.45: ChatGPT 9.4, Grok 7.5). Drafted by the 13:13 run of 2026-12-11 (not built: no reviewer reachable), built by the 20:47 run of 2026-12-11.
Hosted: media/odd_postcards_ep19_horse_haul.mp4 (media branch). Scheduled for 2026-12-12 03:30 Europe/Budapest on TikTok and YouTube (Odd Postcards Instagram suspended, ROUTES AND VOICE).
SLOT NOTE: the read-first line POSTING SLOTS (owner orders 2026-12-11 15:06 and 16:25) gives the 20:47 run the 01:00 slot. The run's permission check refused the post at 01:00 (it departs from the task prompt, which still says 03:30), so the post went to the task prompt's 03:30 slot. The task prompt needs the owner's update to follow POSTING SLOTS.

## Order of the run
TODAY line of 2026-12-11, 20:47 fire: THE LINE AND BOTH SIDES NAMED at 50 to 60 s, CURRENT RULES 8 to 18, the block in frame 0 repeats (H29 sample 2, no new change). Card: the first open card in bank order whose record documents a stop in daylight and that is not a family separation. OP-G2 (the couple at the ditch) is a family separation and skipped; OP-G4 holds a documented stop (SHSND p. 9: a Canadian customs agent reprimanded an American pilot whose approach a wind shift carried into Canadian air space).

## Film
- 58.67 s, 1080x1920, 30 fps (1,760 frames), H.264 yuv420p crf 19 preset slow, AAC 48 kHz stereo. Loudness -15.6 LUFS integrated, true peak -1.3 dBFS, LRA 2.2 LU. blackdetect (0.2 s) 0, freezedetect (0.003, 0.5 s) 0.
- 150 words, 15 lines, last word 57.22 s, film ends 1.45 s later. 2.63 words a second (first to last word). 2 spoken numbers (three dollars, thirty-three). No dialogue (no words of the argument on record).
- Voice: ElevenLabs, default narrator (oddpostcards series), tempo 1.05, no fallback, 855 characters, one take (a tempo change re-used the cached take).
- Speech recognizer (base.en) on the final mix: 150 of 150 script words (numbers heard as digits).
- Frame 0 (cold-viewer test at 0, 1, 2, 3.5 s): winter daylight, the dashed line and a white boundary obelisk, USA left and CANADA right; the American pilot (leather helmet, goggles) with spread arms and the Canadian customs agent with a raised palm, no contact, each about a third of the frame height; the black bomber idling behind the pilot; the farmer and two horses waiting just short of the line between them (ChatGPT, gate 2); chip "Pembina, North Dakota · winter 1940"; slow push in. Pass.
- Shots: frame 0 (L1), closer with USA · NEUTRAL / CANADA · AT WAR and the Neutrality Act plate (L2), the ghost crossing in the sky (L3), the argument and the gust with the windsock (L4), FIRST WIDE at 17.98 s with "a few yards" (L5), the title handed over on U.S. soil (L6), HERO THE HAUL 25.63 to 30.73 s (L7), the Canadian pilot on the ladder and "$3 a plane" (L8, L9), lift-off and the Washington plate (L10), the gold crossing in the sky (L11), TIME JUMP the ledger tally to 33 (L12), MECHANISM in one frame, ChatGPT's never-seen shot: the banned crossing in the air with a red cross and the horses hauling over the same line on the ground with a check (L13, L14), LOOP to the frame-0 camera with the gold path (L15), the postcard (Greetings from PEMBINA, "Air route to Canada: by horse") and NEXT POSTCARD TOMORROW · SUBSCRIBE after the last word.
- 2 fps contact sheet of the final file (118 frames) read in full. Repairs before the final render: the waiting horses moved into the gap between the two (first placement hid them behind the agent), the argument shot widened, the farmer's face lifted above the caption line, the "$3" label and the title paper moved clear of the tags and captions.
- Phone-size line: a stranger stops on frame 0 (an officer blocking a pilot at a line in the snow, a bomber and two horses behind); the haul and "three dollars a plane" (about 26 to 36 s), then "The horses were legal. The wind was not." is what a viewer sends, to the friend who always finds the loophole in a rule.
- Weak points: the horses read as tall shapes from the front at the start of the hero (25.6 to 26.5 s); the ledger is a flat 2D insert; the mechanism shot keeps the horses small under the big bomber.

## Gates
- Gate 1: OP-G4, round 8 (both reviewers). Central facts re-read this run (SHSND PDF, RCAF Journal 2016). Copy check: the 13:13 run's (sources.md), today.
- Gate 2: both on the first try, one round (answers in gate2_answers.md; adopted and rejected points at the end of sources.md). ChatGPT: FIX FIRST, 9.2. Grok: fix first. Never-seen shot adopted: ChatGPT's (the banned air crossing and the allowed ground haul under one line, in one frame). Format ask not followed: "Remove SUBSCRIBE".

## Steps
npm i three@0.170.0; python3 voice_run.py oddpostcards; python3 align.py; python3 caps.py; python3 render.py sheet <name> <t...>; python3 render.py full 0 29.4 partA.mp4 and 29.4 58.67 partB.mp4 (two processes); python3 audio.py; concat by file, mux with loudnorm I=-15 TP=-1.5.
