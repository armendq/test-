# Draft, card OP-G4: The Farmer Who Hauled Bombers Into Canada (not built, not scheduled)

Pembina, North Dakota and Emerson, Manitoba, winter 1940. Prepared by the 01:00 run of 2026-12-11 (task "Odd Postcards: second daily episode (01:00 test)") for the slot of 2026-12-12 01:00 under the TODAY line of 2026-12-11: the line format at 25 to 35 s, the block in frame 0, one stop, one turn.

STATUS: stopped before the voice. Gate 2 was not held: the server browser failed every action (open_tab, list_tabs, navigate, close_tab) from about 13:35 to 15:05 Prague, so neither ChatGPT nor Grok could be reached. Task rule: both reviewers unreachable, build nothing for the slot. No voice was recorded and no ElevenLabs credits were spent. The 01:00 slot of 2026-12-12 stays empty. The card goes back to "reviewed, open" in the bank.

## What is ready

- sources.md: the record read in full (State Historical Society of North Dakota, Shoptaugh 1993, PDF; RCAF Journal 2016) with every script line keyed to its source, the "Verify first" column answered, and the copy check (two YouTube searches in the server browser; yt-dlp answered 403 here). The central facts hold.
- script.json (8 lines, 83 words, 1 spoken number, no dialogue), voice.json (tempo 1.03, pauses), beats.txt (hero image, LOOP and SHARE lines), caption.txt (1,496 characters).
- gate2_request.txt: the full gate 2 request, one ASCII line, ready to send to both reviewers.
- film.js, sets.js, core.js (adds o.goggles, o.earflaps and the glove state), audio.py, caps.py: the film runs end to end on placeholder timing. Contact sheets read at about 0.5 s a frame: frame 0 (agent with a raised palm on the CANADA side, pilot with spread arms on the USA side, the dashed line to the boundary obelisk between them, the black bomber idling behind the pilot), the two cuts closer, the ghost path of the one crossing in the sky, the wide with "a few yards", the hero THE HAUL (two horses in front of the bomber, then a crane up while the wheels roll over the line), the Canadian pilot on a ladder with "$3 a plane", the lift-off under the Washington quote plate, and the last shot back on the frame-0 camera with the gold path of the one crossing and the postcard (Greetings from PEMBINA, Air route to Canada: by horse).

## For the run that builds it

1. Send gate2_request.txt to both reviewers (REVIEW.md), one revision round inside sources.md.
2. `npm i three@0.170.0`, `python3 voice_run.py oddpostcards`, `python3 align.py`, `python3 caps.py`, then `render.py sheet` against the real word times. Shot cuts follow LT(i) in film.js; TW(line, word) keys: 2:war, 4:few, 6:three, 7:washington, 8:by.
3. Known weak points of the draft: the horses' heads read as tall shapes from the front at 14 to 16 s; the bomber in frame 0 is cropped (nose, wheel and one propeller); the gust shot draws the dotted path over the parked bomber; the wide puts the pair small at the line.
4. A 03:30 build (50 to 60 s) needs more lines: the caretaker and the tractor (RCAF Journal, March 1940 letters) and the 33-plane ledger are in sources.md and unused.
