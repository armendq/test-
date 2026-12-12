# THE DUO, episode 2: THE LAST COOKIE (Tam & Pilo Ep 2)

Series THE DUO on the channel Crowdstoon (root STATE.md LEAD PLAN 30j c and 30k; crowdstoon/duo/CONCEPT.md D1 to D9; the TODAY line of 2026-12-12: "09:43 THE DUO episode 2 for 19:00 ... episode 1's package point for point by verdict (1), a new gag, D1 to D9 unchanged", gag engine for episode 2: a race or grab for the shared object). Built, hosted and scheduled on 2026-12-12 from 09:44 Prague by the task "Crowdstoon: THE DUO daily (16:00)", for 2026-12-12 19:00 Europe/Prague (the THE DUO slot of POSTING SLOTS, which wins over the 16:00 in the task prompt).

Hosted file: `media/duo_ep02_last_cookie.mp4` on the media branch. 18.00 s, 1080x1920, 30 fps, 540 frames, H.264 + AAC stereo 44.1 kHz, 10,121,111 bytes.
sha256 `c82b71f4fa249736cb61deb20e1d2da14e5ffaed13f59ab64ca47c686573c9dc`
Raw link: https://raw.githubusercontent.com/armendq/test-/media/media/duo_ep02_last_cookie.mp4 (answered 200 with the same byte count and sha256 after the push).

A pass on the file checks below is not a claim that the film is good.

## The gag (D1, D2)
Food and sharing, a race to grab: one last cookie on a small plate between them. Tam has laid his ruler under it like a seesaw over a pink eraser, the raised end beside his hand. Frame 0: both glaring over THE LAST COOKIE, Pilo's fingers creeping toward it, Tam's hand hovering over the raised end (the trap in plain view). The trap insert: Pilo's fingers walk step by step, Tam's finger hovers, a glint on the ruler. Pilo narrows his eyes, sweats, crouches and wiggles. Escalation: Pilo makes a huge diving grab, eyes shut, mouth wide open; Tam presses the raised end with one finger; the cookie flips up and hangs in slow motion above Pilo's reaching hands, then drifts down to Tam. Punchline (last 3 s, from 15.20 s): Tam catches the cookie in his mouth at the very moment Pilo's teeth hit the empty plate; Pilo pops up with the plate clamped in his teeth, eyes popping; Tam crunches, eyes shut, cheeks pink, and the crumbs rain onto Pilo's hair; "mmm". The last frame: the frame-0 camera and places, the plate and the ruler back, the title back, the cookie gone.
Winner: TAM (episode 1: Pilo). Next episode: Pilo wins (D5). Running prop: the ruler (the seesaw).
Share moment: the plate in Pilo's teeth next to the cookie in Tam's (15.2 to 16.5 s), for a sibling or flatmate who always grabs first.

## Comments (from episode 2)
YouTube Studio, Crowdstoon (authuser=4, channel id checked), comments of episode 1, about 09:50 Prague: 0 published (all response filters), 0 held. Nothing to read; no commenter named.

## Copy check (D6, yt-dlp, 2026-12-12 about 09:52 to 09:58 Prague, no bot check)
"last cookie catapult ruler into mouth animation shorts", "two friends grab last cookie flips into mouth animation shorts", "ruler seesaw launches cookie animation shorts", "last cookie fight two friends animation shorts", "spoon catapult food flies into mouth cartoon shorts": no top result tells the seesaw ruler flip or the plate bite. "The Last Cookie" is a common title among small kids' channels (sharing lessons with single-digit to low-hundreds views); the words on screen are a plain description, no character, title card or look of theirs is used. The other two candidates: "last ice cube slips out of hand lands in glass animation shorts" and "two friends fight over last ice cube hot day animation shorts" (nothing relevant), "race for tv remote batteries removed animation shorts" and "two roommates race for tv remote sofa dive animation shorts" (nothing relevant; the batteries trick is a common joke).

## Gate 1 (D7)
Both reviewers in the same session, one own tab each, closed after (about 09:57 to 10:03 Prague): ChatGPT in the Posting project and Grok, the same plain brief of three candidates (no IDs, handles or per-video numbers). A THE LAST COOKIE (built), B THE LAST ICE CUBE, C THE REMOTE.
- ChatGPT: A 9/10, B 6/10 (too many movements), C 7/10 (predictable). Frame 0: one large cookie between two glaring faces, hands approaching, the ruler visible. Punchline: Pilo shuts his eyes and opens his mouth during the dive and bites the empty plate at the exact moment Tam catches the cookie. Keep the cookie visible through the flight. Low copy risk.
- Grok: A. Frame 0 tight, the seesaw clearly visible, fingers creeping, title at the top. Make the cookie arc higher and hang a beat above Pilo's diving hand before it drops. Low copy risk.
- Adopted: A (both); eyes shut and mouth open in the dive, the plate bite at the same moment as the catch (ChatGPT); the trap visible in frame 0 (both); the slow-motion hang above Pilo's hands (Grok); the cookie visible through the flight (ChatGPT).
- Not adopted: ChatGPT's extreme close-up for frame 0 (the TODAY line keeps episode 1's package point for point and "no craft change before episode 3 is read"; frame 0 keeps episode 1's camera); "deliver the punchline in the final second" (the catch and bite sit at 15.20 s, inside D2's last 3 s, as in episode 1).

## Sound (audio.py, all synthesized here)
No narration, no ElevenLabs. The series bed (marimba, tuba-like bass, shaker; F major, 9 bars of 2.0 s, 120 bpm, seamless), lower during the wind-up, gone for the slow-motion leap (a low drone, a slow heartbeat, a slide whistle as the cookie drifts), silent for the snap, back under the crumbs. Effects: finger steps, the glint, air taps, a tension throb, the sweat drop, the crouch, the wiggle squeaks, the leap, the tok of Tam's finger and the ruler's twang, the flip, the ruler falling back, the plate clink with Tam's chomp, the crunch, Pilo's pop-up, crumbs landing, vest pats, the plate set down. One vocal sound: Tam's hummed "mmm" (a pulse train through nasal filters, no words). Mux to -15 LUFS.

## Checks on the final encoded file (kit/checks.py; checks.txt holds the output)
| Check | Result |
|---|---|
| Length 15 to 30 s, frame, rate | 18.00 s, 1080x1920, 30 fps, 540 frames, pass |
| Audio | AAC 44.1 kHz stereo, -15.43 LUFS, true peak -1.79 dBTP, pass |
| Black frames | 0 at both thresholds |
| Frozen frames | 0 at all three settings |
| Loop | last frame against frame 0: mean difference 1.59 of 255 |
| Motion at 0.0 s | frame 0 against frame 1: 0.82 of 255 (episode 1: 5.00; the creeping hands move less than episode 1's tug); frame 0 mean brightness 145 (lit) |
| Words on screen | THE LAST COOKIE, 3 words, top band only |
| Vocal sounds | 1 (Tam's "mmm") |
| Shots | 7: 2.4, 2.4, 2.2, 2.6, 2.6, 2.6, 3.2 s |
| Punchline in the last 3 s | the catch and the plate bite at 15.20 s (the last 3 s start at 15.00) |
| Frames 0, 0.5, 1, the middle, the last second (by eye, phone size) | both glaring over the cookie on the ruler, Tam's hand over the raised end, title readable; the middle: Pilo mid-dive, eyes shut, the cookie high above; the last second: Pilo with crumbs in his hair glaring, Tam smiling, the plate back |
| 2 fps contact sheets | 36 pictures read in full |

Repairs before the final render (from three test sheets): Tam's hand hovered at his chest (lowered to the raised end); the trap insert cut off the raised end (camera moved left); the crouch pushed Pilo's face out of the close-up (camera pulled back, less lean); the low-angle shot showed only Pilo's face (camera pulled back, the cookie's apex raised so it hangs in view); Pilo's hair hid Tam in the catch close-up (camera moved to Tam's other side); the face-plant showed only the top of Pilo's head (now he pops up standing with the plate in his teeth, facing the camera); crumbs flew past Pilo (slower throw, they now land on his hair); the slow-motion drone sat louder than the punchline (drone halved, clink and crunch raised).

Phone-size line (LEAD PLAN 27e): a stranger stops on frame 0: two faces glaring over one cookie, the words THE LAST COOKIE (the cookie is small at phone size, as the slice was in episode 1). Would they send it: likely to a sibling or flatmate who always grabs first (the plate in Pilo's teeth beside the cookie in Tam's); no proof.

## Files
- `film.js` (the film; every time from `timeline.json`), `audio.py` (mix.wav), `timeline.json` (cuts and sound events, words on screen, vocal sounds), `POST.md`, `checks.txt`.
- Render: `python3 ../kit/render.py . full 0 9.0 part_01.mp4` and `... full 9.0 18.0 part_02.mp4` (two in parallel, about 3 minutes each), `python3 audio.py`, `sh ../kit/mux.sh .`, `python3 ../kit/checks.py .`, `python3 ../kit/sheets.py final.mp4 sheet 2`. Needs `npm i` in `../kit` (three 0.170.0) and python soundfile and scipy.
