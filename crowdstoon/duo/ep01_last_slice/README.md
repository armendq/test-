# THE DUO, episode 1: THE LAST SLICE (Tam & Pilo Ep 1)

Series THE DUO on the channel Crowdstoon (root STATE.md LEAD PLAN 30j c and 30k; crowdstoon/duo/CONCEPT.md D1 to D9; the TODAY line of 2026-12-11: "09:43 THE DUO episode 1 for 16:00, every pilot rule of 30k unchanged"). First run: this run also made the series folder, CONCEPT.md and the kit. Built, hosted and scheduled on 2026-12-11 from 09:43 Prague by the task "Crowdstoon: THE DUO daily (16:00)", for 2026-12-11 16:00 Europe/Prague.

Hosted file: `media/duo_ep01_last_slice.mp4` on the media branch. 20.50 s, 1080x1920, 30 fps, 615 frames, H.264 + AAC stereo 44.1 kHz, 11,457,382 bytes.
sha256 `61df9415f677c71cc136fb9e087fbd2da64d3b9026f942f74b17fde1be59988e`
Raw link: https://raw.githubusercontent.com/armendq/test-/media/media/duo_ep01_last_slice.mp4 (answered 200 with the same byte count and sha256 after the push).

A pass on the file checks below is not a claim that the film is good.

## The gag (D1, D2)
Food and sharing: two flatmates, one last slice of pizza. Frame 0: both behind their high table, each pinching one side of the slice, pulling it back and forth, glaring (in motion at 0.0 s), THE LAST SLICE at the top. Tam raises a finger, pulls the ruler from his vest pocket (the running prop), lays it on the slice, and rolls the cutter down it: two exact halves. A string of cheese still joins them. Escalation: Tam backs away with his half, the string stretches across the flat and will not break, two tugs. Pilo gets an idea, pops his own half in his mouth, and slurps the string like a noodle: Tam is dragged back to the table, his half leaves his fingers and flies into Pilo's mouth. Punchline (last 3 s, from 17.60 s): Pilo's cheeks balloon, he chews with his eyes shut, "mmm"; Tam stares at his empty fingers, his eye twitches. The last frame: the frame-0 camera, both hands back at the empty plate, the title back, so the loop lands on the fight again.
Winner: PILO. Next episode: Tam wins (D5).
Share moment: the slurp that reels Tam's half in (15.0 to 17.6 s), for a sibling or flatmate who steals food.

## Copy check (D6, yt-dlp, 2026-12-11 about 09:55 Prague, no bot check)
"two friends fight over last pizza slice cheese stretch animation shorts", "cut the last slice exactly in half ruler animation shorts", "last pizza slice cut in half cheese string slurp animation shorts", "two friends share last slice cheese pull steal animation shorts": no top result tells the measured cut and the cheese-string reel-in. The top pizza result is a parody of a pizza chain's mascot (a brand: nothing of it used); a classic fable of a fair split eaten by the judge differs in shape. Other two candidates: "one blanket two people tug of war cut in half animation shorts" (nothing relevant), "two roommates fight over tv remote animation shorts" (a fan animation of known characters at the top: not used). Names: "Tam" and "Pilo" searched; no animated character of either name in the results ("Nuno" was dropped for a near match with a kids' channel name and a known character).

## Gate 1 (D7)
Not held: ChatGPT (chatgpt.com showed "Log in") and Grok (grok.com showed "Sign in") were signed out in the server browser at about 09:50 Prague (the data blackout of the TODAY line). Nobody signed in. Built by our own judgment, as D7 allows. The three candidates: A THE LAST SLICE (built), B ONE BLANKET (cut in half, each half covers half a body, Pilo sleeps in both; weaker visual punchline), C ONE UMBRELLA (an exact middle, one wet shoulder each, Pilo pours the caught rain on Tam; mean-spirited, hard rain effect).

## Sound (audio.py, all synthesized here)
No narration, no ElevenLabs. Our own bed (a plucked marimba line over a tuba-like bass, a shaker; F major, 10 bars of 2.05 s, 117 bpm, seamless loop), ducked while Tam measures and silent under the slurp and the flight. Effects: tug squeaks, the finger ding, the ruler out of the pocket and its glint, Pilo's sliding-whistle eye roll, drumming fingers, the ruler on the slice, the wheel's clicks, the cheese stretch, Tam's steps, the string's boings, the idea bells, the chomp, the slurp, shoe skids, the release whoosh, the POP, munching, two belly pats, the eye-twitch ticks, the gulp. One vocal sound: Pilo's hummed "mmm" (a pulse train through nasal filters, no words). Mux to -15 LUFS.

## Checks on the final encoded file (kit/checks.py; checks.txt holds the output)
| Check | Result |
|---|---|
| Length 15 to 30 s, frame, rate | 20.50 s, 1080x1920, 30 fps, 615 frames, pass |
| Audio | AAC 44.1 kHz stereo, -14.88 LUFS, true peak -2.89 dBTP, pass |
| Black frames | 0 at both thresholds |
| Frozen frames | 0 at all three settings (a first cut froze at 11.7 s and in the punchline: breathing sway, a camera drift in S4 and a slow push in S7 added) |
| Loop | last frame against frame 0: mean difference 4.76 of 255 (the first cut: 19.89, before the poses, the camera and the title returned to frame 0) |
| Motion at 0.0 s | frame 0 against frame 1: 5.00 of 255; frame 0 mean brightness 143 (lit) |
| Words on screen | THE LAST SLICE, 3 words, top band only |
| Vocal sounds | 1 (Pilo's "mmm") |
| Shots | 7: 2.7, 2.8, 2.6, 4.3, 2.5, 2.3, 3.3 s |
| Punchline in the last 3 s | the pop at 17.60 s (the last 3 s start at 17.50; a first cut had it at 17.45, moved) |
| Frames 0, 0.5, 1, the middle, the last second (by eye, phone size) | both glaring over one slice, hands on it, title readable; the middle: Tam backed away, the cheese string across to Pilo's half; the last second: Pilo's cheeks full, eyes shut, Tam's fist and glare |
| 2 fps contact sheets | 41 pictures read in full |

Phone-size line (LEAD PLAN 27e): a stranger stops on frame 0: two faces glaring over one slice, the words THE LAST SLICE. Would they send it: likely to a sibling or flatmate who steals food (the slurp); no proof.

## Files
- `film.js` (the film; every time from `timeline.json`), `audio.py` (mix.wav), `timeline.json` (cuts and sound events, words on screen, vocal sounds), `POST.md`, `checks.txt`.
- Render: `python3 ../kit/render.py . full 0 10.3 part_01.mp4` and `... full 10.3 20.5 part_02.mp4` (two in parallel, about 3 minutes each on 2 cores), `python3 audio.py`, `sh ../kit/mux.sh .`, `python3 ../kit/checks.py .`, `python3 ../kit/sheets.py final.mp4 sheet 2`. Needs `npm i` in `../kit` (three 0.170.0).
