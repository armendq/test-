# Studio playbook

How to build and post one concise vertical film for each series. A fresh session follows this file from top to bottom. Read `STATE.md` first. It says which episode is next.

## The two series

| | Where It Goes | The Night Bus |
|---|---|---|
| Brand | CutSignal HQ (`cutsignalhq`) | Talewend (`tale.wend`) |
| Metricool blogId | `6535620` | `8346815` |
| Premise | Second person. "You did X. Here is where it went." One hero object with a face rides through the real system behind an everyday act. Ends on a kicker fact, never a generic question (Voice and audience, point 11). | Night bus. Otto the badger driver takes one odd passenger home per episode. Ends with the passenger home and a concrete clue to the next passenger (Voice and audience, point 11). |
| Facts | Every number on screen comes from a named source found in this run. Sources go on screen and in the caption. | None. Pure story. |
| Look | Bright, bold caption blocks (`caption()` in `engine/lib.py`), cream and gold on ink. | Navy night palette, serif captions (`cap2()` in `nightbus/base.py`). |
| Catchphrase | Opening block: the specific surprising destination or problem, visible from frame 0. | "Every passenger gets home." near the end. |

Never post the same video on both brands.

## Setup

```bash
python3 -c "import cairocffi" || pip install cairocffi --break-system-packages
fc-list | grep -c -E "Archivo Black|Comic Relief|Crimson Text|DM Sans"   # must be above 0
git clone --depth 1 --branch studio https://github.com/armendq/test- studio
git clone --depth 1 --branch media  https://github.com/armendq/test- media
```

The repository needs push access in the session (`armendq/test-`). Add it first if the session does not have it.

## Build one episode

1. Make an isolated work folder. For an existing episode use `python engine/prepare.py <whereitgoes|nightbus> <episode-number> <work-folder>`. This copies the matching dependencies, including `engine/edit.py`. For a new episode create its source folder first. Never render in or overwrite another run's folder.
2. Where It Goes only: research. Two or three web searches. At least two named sources. Every number in the film must appear in a source. Prefer the newest report.
3. Write `scenes.py`. Use the latest episode of the same series as the model for structure and helper use. Export `SCENES` and `draw(c, g, f)`.
4. Review stills: `python3 make.py still 0,2.5,5,8,11,14,17,20,23,26,29 4 sheet.jpg`, then read the image. Fix and repeat. At least two rounds.
5. Write `audio.py`. Copy the latest `audio.py` of the same series. Keep the helpers and the music. Rewrite the sound effect timeline to match the new scene times.
6. Render and mux:

```bash
python3 audio.py && python3 make.py render
ffmpeg -v error -y -i video.mp4 -i audio.wav -c:v copy -af "loudnorm=I=-15:TP=-1.5:LRA=11" -c:a aac -b:a 192k -ar 44100 -shortest -movflags +faststart final.mp4
```

7. Check the result. Duration matches `scenes.DURATION` (30 s if absent), exactly `round(duration * 30)` video frames, matching audio, loudness near -15 LUFS, no black frames, then one full contact sheet:

```bash
ffprobe -v error -show_entries format=duration:stream=nb_frames -of default=nw=1 final.mp4
ffmpeg -v info -i final.mp4 -af ebur128=peak=true -f null - 2>&1 | grep -E "^\s+I:|Peak:"
ffmpeg -v info -i final.mp4 -vf "blackdetect=d=0.1:pix_th=0.06" -an -f null - 2>&1 | grep -c black_start
ffmpeg -v error -y -i final.mp4 -vf "fps=2,scale=180:320,tile=10x6" -frames:v 1 -q:v 3 sheet_all.jpg
```

8. Web copy for hosting (inspect the encoded copy for compression damage):

```bash
ffmpeg -v error -y -i video.mp4 -c:v libx264 -preset veryslow -tune animation -b:v 1000k -maxrate 2200k -bufsize 5000k -pass 1 -passlogfile p -pix_fmt yuv420p -an -f mp4 /dev/null
ffmpeg -v error -y -i video.mp4 -i audio.wav -c:v libx264 -preset veryslow -tune animation -b:v 1000k -maxrate 2200k -bufsize 5000k -pass 2 -passlogfile p -pix_fmt yuv420p -af "loudnorm=I=-15:TP=-1.5:LRA=11" -c:a aac -b:a 128k -ar 44100 -shortest -movflags +faststart web.mp4
```

If any check fails and you cannot fix it, do not post. Report what failed.

## Film rules

- 1080 x 1920, 30 fps. Start with the established 30-second format, then cut repeated setup and empty holds. The November 27 revisions run 22.6 to 25 seconds. Length serves the story; it is not an algorithm requirement. Declare `DURATION` for a shorter cut and check picture and audio against it.
- The first frame carries the hook: the hero in close-up plus the opening caption. No title card.
- Keep faces, action and labels inside x 60 to 960 and y 250 to 1500. The apps cover the rest.
- Captions sit near y 215 to 300. Nothing else may sit under them. One idea per caption. Six words or fewer when possible.
- Wordless apart from captions. No voice.
- Give every beat motion: a walk, a pop, a count, a camera push. No frame should hold still for more than a second.
- Deliver the promised answer or completed passenger story before the final prompt. Use one specific question if it fits. Keep the closing prompt brief; do not withhold the answer for comments. From 2026-11-29 the endings of both series follow Voice and audience, point 11.
- Characters keep their look: Otto (badger, blue uniform, cap), the hero object of Where It Goes always has a simple face.
- No real people, no brand logos, no known characters, no song lyrics.
- Sound: every visible event gets a small sound. Music ducks or stops for the cliffhanger.

## Publish

1. Copy `web.mp4` into the `media` clone as `media/<series>_epNN_<slug>.mp4`, commit, `git push origin media`.
2. Public link: `https://raw.githubusercontent.com/armendq/test-/media/media/<file>.mp4`
3. Schedule with the Metricool connector, tool `createScheduledPost`. Date must lie in the future. Use the slot given in the task prompt. Timezone `Europe/Budapest`. The `date` argument takes the same time with its offset, for example `2026-11-26T13:00:00+01:00`.

`info` template (fill the capitals):

```json
{"autoPublish": true, "descendants": [], "draft": false, "firstCommentText": "", "hasNotReadNotes": false,
 "media": ["PUBLIC_LINK"], "mediaAltText": [],
 "providers": [{"network": "instagram"}, {"network": "tiktok"}, {"network": "youtube"}],
 "publicationDate": {"dateTime": "YYYY-MM-DDTHH:MM:00", "timezone": "Europe/Budapest"},
 "shortener": false, "smartLinkData": {"ids": []},
 "text": "CAPTION\n\nSOURCES_LINE_FOR_WHERE_IT_GOES\n\n#tag1 #tag2 #tag3",
 "instagramData": {"type": "REEL", "showReelOnFeed": true, "isAiGenerated": false},
 "tiktokData": {"disableComment": false, "disableDuet": false, "disableStitch": false, "privacyOption": "PUBLIC_TO_EVERYONE",
                "commercialContentThirdParty": false, "commercialContentOwnBrand": false, "title": "SHORT_TITLE", "autoAddMusic": false, "isAigc": true},
 "youtubeData": {"title": "TITLE_UNDER_100_CHARS", "type": "short", "privacy": "public", "tags": ["a", "b", "c"],
                 "category": "ENTERTAINMENT_OR_FILM_ANIMATION", "madeForKids": false, "isAiGeneratedContent": false}}
```

Notes: TikTok needs `title`. Where It Goes uses category `ENTERTAINMENT` and tags like `#whereitgoes`. The Night Bus uses `FILM_ANIMATION` and `#nightbus #animation #cozy`. The Night Bus caption invites a choice for a future ride. Do not promise a vote will decide an episode already built or scheduled. Record actual votes before claiming a winner.

4. Send the finished file to the user with a one-line caption.
5. Update `STATE.md`: episode log line, the vote options, any numbers you read. Commit and push the `studio` branch together with the new `scenes.py` and `audio.py` in `series/epNN/`.

## Opening and pacing rules (revised 2026-11-26)

Read `audit/2026-11-26-retention-review.md` for qualified conclusions and official sources. Observed values live in the private Posting project, never in this repository. A plateau near 1,000 views is not evidence of a fixed view cap. Opening choice, continued watching and satisfaction all matter. The averages do not reveal the exact drop-off second. These edits are hypotheses, not proven causes.

1. Frame 0 shows a large, legible subject and the specific problem or surprising destination. A frightened face alone is not the hook. Use emotion appropriate to the scene, not mandatory fear on every object.
2. Put the opening words on frame 0, without a fade. Prefer one short sentence. Do not begin every CutSignal episode with the generic series question. Keep series branding and episode numbers after the title's specific promise.
3. Show meaningful action immediately. Frame the subject tightly enough to read on a phone without cropping the relevant threat, clue or destination. No mandatory zoom factor.
4. Cut repeated setup. Begin a useful explanation or causal story beat within the first few seconds. For The Night Bus, identify this episode's passenger and problem without requiring knowledge of the last cliffhanger.
5. Give each shot a purpose: new information, an action, a consequence or a payoff. Do not impose uniform 4.4-second shots. Hold long enough to read, then move on. A bobbing character is not a new story beat.
6. Review frame 0, 0.5 and 1 second at phone size, then every scene boundary and the full film. Confirm the title's promise resolves within the film. Keep Otto's continuity and the next cliffhanger intact.
7. For revisions using `EDIT`, each tuple is `(output_seconds, source_start, source_end)` and stays inside one source scene. `edited_draw` and `edited_audio` share this list. The sound is time-stretched with pitch preserved. Copy `edit.py` when preparing a film. Never trim picture while leaving the old audio timeline.
8. Research each quantitative claim with its year, geography, unit and denominator. Sales value is not order count. An estimate is not a measured result. A retailer's returns policy is not a universal grading system. Save primary-source URLs with the episode caption or audit.

## Keep the catalogue alive (added 2026-11-26)

- Lead the caption with the specific promise. Use a natural, relevant send line only where useful. Do not treat share requests, tags or posting times as distribution switches.
- The Night Bus: put the specific story hook first and the episode number at the end of the title. The caption carries the episode number. The caption names the previous episode in one short line ("Episode 2: the fox cub.").
- Never delete a stalled video. Never upload the same file twice.
- Chat check-ins with the server browser (CutSignal HQ only, the browser holds no Talewend login): after each CutSignal film goes live, post one question comment under it on YouTube with a sourced fact from the film, add it to the public playlist "Where It Goes", and reply to every viewer comment with a heart.
- Blocked on 2026-11-26: related-video links and pinned comments on CutSignal HQ YouTube need channel verification (selfie video or ID). The browser showed "Video verification in review" on November 26 evening. Check the actual status before adding related videos. Do not promise an unlock date or request another identity submission while review is pending.

## Voice and audience (owner decision, 2026-11-27)

The owner asked the chat session to decide the direction toward reach and profit. Decisions:

1. Every film carries a spoken voice-over from the first frame. Caption-only openings did not hold viewers.
2. Voice engine: Kokoro (open source, free), `engine/narrate.py`. Where It Goes uses voice `af_heart` at speed 1.1. The Night Bus uses `af_bella` at speed 0.95 (calm). Write `narr.json` in the film folder: a list of `{"t": seconds, "text": "..."}`. Lines start with the matching caption. Spell numbers as words ("a hundred and eight", "sixty-nine percent"). `narrate.py` speeds a line up to 1.35 to fit its slot and reports anything still over. Keep bedtime lines at or below speed 1.15 by shortening the text. Then `bash engine/vobuild.sh <name>_vo` inside the film folder: it reuses `video.mp4`, ducks the music and effects about 10 dB under the voice, normalizes to -15 LUFS and writes the two-pass `web.mp4`.
3. Where It Goes opens on the spoken surprise ("This bottle was at sea for a hundred and eight years."). Topics: famous places and useful seasonal stories first. Everyday objects come later.
4. The Night Bus runs as GENERAL AUDIENCE since the owner decision of 2026-11-30 08:03 (settled in STATE.md, Strategy v3, "Night Bus audience"): `madeForKids: false` on every Night Bus post, no "for kids" and no "bedtime" in titles, captions, tags or playlist names, stories written as cozy animated mysteries for everyone. Calm, warm narrator (George). The passenger always gets home before the clue to the next ride. Never promise that a vote decides an episode. Never change the audience setting of a video or of the channel in either direction: read it, and report a video YouTube itself set to made for kids. Earlier rule, kept for the record (2026-11-27 to 2026-11-30 08:03): the series ran as made for kids.
5. No new channels for now. A new channel restarts at the same first-test audience with no history.
6. No paid video tool yet. Decision point 2026-12-02: compare the narrated films' 48-hour retention with the best silent film (numbers live in the private Posting project, never in this repository). If they do not beat it, recommend the owner buy a Runway plan for realistic opening shots. Never buy anything from a run.
7. Cadence from 2026-11-29 follows Strategy v2 in STATE.md: a Where It Goes Short every day at 19:00, a Where It Goes long-form on Wednesday and Saturday at 01:00, The Night Bus on Monday, Wednesday and Friday at 23:00 (Europe/Budapest). Each film changes one thing and gets judged at 48 hours, each long-form at 7 days.
8. YouTube automatic dubbing is on for both channels (owner instruction, 2026-11-27), published without manual review. YouTube dubs speech only, and it skips a video whose original speech runs too fast. Leave room in every script: dubbed languages need more time than English. Keep each line at or below speed 1.15 after `narrate.py` fits it, and keep at least a short pause between lines. Upload defaults on both channels set the video language and the title and description language to English (United States).
9. Every published Short joins its series playlist: "Where It Goes" on CutSignal HQ, "The Night Bus: cozy animated stories" on Talewend (renamed on 2026-11-30 from "The Night Bus: bedtime stories for kids"; it appears to sort by publish date, oldest first, so a viewer starts at episode 1, and the six episodes uploaded again on 2026-11-30 sit after episode 8). Every Where It Goes Short links a related video on the same channel, picked by topic (famous places together, letters together, luggage and returns together). Talewend has no related-video links: that feature needs advanced feature access, which Talewend does not have. Once a Where It Goes long-form is live, its trailer Shorts and the closest older Shorts link to it as their related video, and the long-form joins the "Where It Goes" playlist.
10. Where It Goes long-form (from 2026-12-02): 8 to 12 minutes, 16:9. Render with `STUDIO_W=1920 STUDIO_H=1080 STUDIO_FPS=24 python3 make.py`, narrate with `af_heart` at 1.0 to 1.1, build with `bash engine/lfbuild.sh <name>` (two-pass, under 95 MB). The first 10 seconds show the object and promise the answer, with no intro. One story arc with new research, 4 to 6 chapters with a picture payoff each, sources in the description, chapter timestamps from 0:00. Never stitch Shorts. Title: the curiosity first, built around a phrase people search. Custom thumbnail 1280x720 JPG (one object with a clear emotion, three words at most), hosted on the media branch and passed as `videoThumbnailUrl`. YouTube only, type `video`, `madeForKids` false, category EDUCATION. Checks: the Shorts checks, plus a contact sheet at one frame every 4 seconds read in full. Workflow since long-form 1 (model: `whereitgoes/lf01`, steps in its README): write `script.py` shot by shot, run `engine/lfnarr.py` to time the film to the voice, draw one function per shot with `whereitgoes/kit/lfkit.py`, preview with `engine/lfstills.py`, render in parts, then `audio.py`, `engine/narrate.py` and `engine/lfbuild.sh`. Plan about 165 words per minute at speed 1.0. Before the final render, check every spoken line and every caption against sources.md and drop what no source confirms. A 16:38 run with nothing due starts the next locked long-form early.
11. Endings (owner, 2026-11-29: the endings are vague, raise no curiosity and repeat). Where It Goes:
   - Hold back the single most surprising, concrete fact (a number, a place, a twist) for the last spoken line. Every earlier line builds toward it. The last 3 seconds show it as a picture.
   - Rotate four ending types, never the same type in two films in a row, and log the type in the episode row:
     a. Twist: the kicker overturns what the viewer assumed. Ep 10 rewritten: "It washed up in 2015, and the finder still got the reward: one shilling, paid with an old coin bought online."
     b. Real reveal: hard cut from the animation to a real photo or real footage of the place or object, tagged REAL (point 12), with one line naming where and when.
     c. Open loop: the kicker, then the next story named on screen with its silhouette ("Next: why Olympic gold medals are mostly silver"). Name only a topic already locked in STATE.md as the next film, and the next film delivers it.
     d. Loop (odd dates, test arm): the last line runs straight back into the first line.
   - Banned: "Would you...?", "Do you...?", "Ever...?", "What would you...?", opinion polls ("real or artificial?"), "comment below", "follow for more", recaps, repeating the title. Ep 12 rewritten: "Do you recycle yours?" becomes "By weight, seven in ten U.S. plastic bottles were never collected for recycling in 2025."
   - A trailer Short for a live long-form adds one line after the kicker: "The full story is in the video linked below."
   - The caption ends on the kicker or the teaser, not on a question.
   The Night Bus: the passenger gets home first. Then one concrete clue to the next passenger, shown and spoken, a different kind each episode (an object left behind, a sound, footprints or a shadow, a change in the weather, a smudged name on a ticket). End on the clue picture and one short line ("The lantern is still warm."). No "leave your guess" in the voice-over or on screen, because YouTube turns comments off for made for kids. The caption may invite guesses for Instagram and TikTok, with a list of options in at most every second episode.
12. Real photos and footage, Where It Goes only (owner, 2026-11-29: combine the animation with real images and videos where they look great). The Night Bus stays fully animated.
   - Network: open since 2026-11-29 12:44 (the owner switched network access to all domains). Each run still tests first with `curl -s -o /dev/null -w "%{http_code}" https://commons.wikimedia.org/` (000 means blocked: skip this point, report "real media blocked", never route around the block). Fetch photos with `python3 -I engine/realmedia.py "<search words>" /tmp/realmedia/<topic>`: it searches Wikimedia Commons, keeps only public domain, CC0 and CC BY, downloads up to 1920 px wide, waits on rate limits and writes sources.json with the credit line. Most Commons photos are CC BY-SA and get rejected, so search for US government sources too (NPS, NOAA, USFWS, NASA, Library of Congress). When nothing passes, keep the animation.
   - Sources: Wikimedia Commons files marked public domain, CC0 or CC BY (read the license from the Commons API extmetadata), and the NASA Image and Video Library (public domain, never used to suggest NASA endorsement). Never CC BY-SA, NC, ND, fair use, editorial-only or unknown licenses. Credit every item in the caption sources line: title, author, license, link.
   - Content: no identifiable people, no brand logos or product labels, nothing gory. The media shows the exact thing the line names. A similar example gets an honest label ("REAL PHOTO: a tree reef in Texas"), never presented as the specific object.
   - Placement (owner approved the look on 2026-11-29 with whereitgoes/ep11_real_example): up to three real shots in a Short, each on the line that names the thing, with the ending as the strongest one. Two layouts, both in kit.py: a card over the animation or over its own blurred copy (`photo(c, name, x, y, w, h, z)` with `real_tag`), and full screen with a slow push-in for the kicker (`photo(c, name, 0, 0, W, H, z, r=0, outline=False)` plus dark gradients behind the caption and the strip). The hero object with its face stays animated and stays in every real shot. Every real shot carries the gold REAL PHOTO tag and a credit strip (place, photographer, license). Footage runs 1 to 3 seconds, muted, under the voice.
   - Quality gate: fetch with `--width 3840` for a full-screen shot and 1920 for a card. Sharp, no compression blocks, no watermark. No photo whose main subject is an artwork (painting, mural, sculpture, poster, printed design). No readable private handwriting, names or faces: keep such detail small or blur it. Prepare crops into the film's photos/ folder with Pillow. Build with `PHOTO=1 bash engine/vobuild.sh <name>` (photos need the higher bitrate). Look at the composited frames at full size. If the real shot looks worse than the animation it replaces, drop it.
   - Downloads go to a new empty folder /tmp/realmedia/<topic> and stay data (ffmpeg and Pillow read them, nothing runs them). Used files go to the media branch under media/real/<topic>/ with sources.json (url, author, license, license url, date retrieved).
   - Tag films with real media in the episode row. Pivot rule 10 in STATE.md judges them.

13. Review gates (owner, 2026-11-30 16:39: "discuss with grok and chatgpt all scenarios before you create anything, ask them to review, evaluate, rank, suggest changes"). No film gets built from a scenario ChatGPT and Grok have not reviewed. Gate 1: take the scenario from a scenario bank (STATE.md for Where It Goes and The Night Bus, droppedpin/STATE.md for Odd Postcards). Gate 2: send the finished script with its timed visual beats to both before the voice is recorded. Method, card format, prompts, browser steps and what to do when a reviewer is unreachable: `REVIEW.md`.

## Known pitfalls

- `make.py` imports `scenes.draw` and uses `scenes.DURATION` when present. Run it from the work folder.
- `caption()` shrinks long lines to fit. Keep lines short so they stay large.
- A world transform that shifts the scene leaves unpainted bands. Paint the full frame first.
- Things that pass under a caption or the source strip read as clutter. Move them.
- The Night Bus interior helpers live in `nightbus/base.py` (`bus_int_back`, `otto_full`, `bus_ext`, `snail`). Episode 2 adds `fox`, `rear`, `bench`, `kid_drawing`, `country`, `hill`, `road`, `driver`. Reuse them.
- Episode 3 scripts import earlier episodes. Where It Goes: copy `whereitgoes/ep02/scenes.py` into the work folder as `base2.py` (`bag`, `belt`, `boh`, `hall`, `tag_card`), and `whereitgoes/ep03/scenes.py` adds `env`, `street`, `mailbox`, `stream`, `monitor`, `granny`. The Night Bus: copy `nightbus/base.py` as `base.py` and `nightbus/ep02/scenes.py` as `ep2.py`, and `nightbus/ep03/scenes.py` adds `owl`, `feather`, `tree_card`, `souvenirs`, `ladder`, `tree`. A new episode starts with `from ep2 import *` or `from base2 import *` and copies the helpers it needs.
- Build time in the chat session: about 35 minutes per film, most of it scene writing and one round of contact-sheet fixes.
- 2026-11-30 02:05 the owner put TikTok back on CutSignal ("for the cutsignals post on tik tok as well"). CutSignal HQ Shorts go to Instagram, TikTok and YouTube with the `tiktokData` block above. Long-forms stay YouTube only. Talewend posts keep all three networks. Odd Postcards (blogId 8449978) has its own lane and its own scheduled task.
