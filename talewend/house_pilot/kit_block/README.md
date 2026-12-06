# The House That Keeps Things: block-figure cast (kit_block)

Status 2026-12-06: BUILT AS AN OPTION. Nothing posted, no film uses it. CONCEPT.md F14 decides whether it replaces the current cast (both 48-hour reads first). Until F14 fires, every story keeps `../kit/cast.js`.

## How to swap
A film changes ONE import in its stage file:

```js
import { person, CAST, dog, collar, key, keyHop } from '../kit/cast.js';        // the current cast
import { person, CAST, dog, collar, key, keyHop } from '../kit_block/cast.js';  // the block cast
```

`kit_block/cast.js` exports `blockPerson(def)` and `blockDog(o)`, and the same two under the kit's names `person` and `dog`. Everything else (`CAST`, `shoe`, `collar`, `key`, `musicBox`, every prop and helper) is passed through from `../kit/cast.js` unchanged. `core.js` and `sets.js` stay the kit's: the house, the light, the captions and the cards do not change.

Checked on 2026-12-06: stories 1 to 4 in scratch copies with only that import changed. One picture of each shot painted with no error (60, 79, 73 and 94 shots). The episode folders themselves were not touched. Painting without error is all this check says: see the next section for how those pictures look.

## What the swap does NOT do (read before story 5)
The code is drop-in. The staging is not. A film framed for the round cast needs these changes:
1. CLOSE-UPS ARE TOO TIGHT. The block head is 2.96 head radii wide (the round head is 2.0). A close-up needs about 1.45 times the camera distance. `f.headSize` gives the box.
2. NO PROFILES. The face is painted on the front of a box. Up to about 50 degrees off the camera it reads. At 90 degrees the viewer sees a blank block (the cast sheet's bottom row). Turn the head or move the camera.
3. THINGS WORN ON THE HEAD need a block version. The dome helmet of stories 3 and 4 sits inside the block face. Build from `f.headSize { w, h, d, y }` (see the helmet in look_test/film.js). A hat must cover the hair blocks (short hair rises 0.55 face units above the head box).
4. The figure is wider (the brother: 0.60 m against 0.51 m across the arms) and about 13 cm taller at the hair. Groups need a little more room.
5. `headPos()` returns the middle of the head box, so cameras that follow a head centre the face.

## What each part does
- `cast.js`
  - `blockPerson(def)`: takes the kit's own `CAST` entries (height, skin, hair, style, top, bottom, feet, hem, collar, cuff, hood, phones, buttons, open, skirt, tights, glasses, beard, tie, sw, legK, torsoK). Builds a cuboid head, torso, arms, legs and shoes with soft bevels, hair as blocks (styles short, bob, pigtails as two small buns, lowbun, bun, braid), a block beard, headphones as blocks.
  - The face is PAINTED on a canvas on the head's front and repainted when a face value changes: rounded-square eyes with an iris that looks, a pupil and a light, an upper lid (`lid`, blink at 1), a lower lid (`squint`), `wide`, laughing eyes (`joy`), brows (`brow`, `browIn`), a mouth line (`smile`, `open`), the acting mouth (`gape` with `round` for an "oh", with `smile` for a laugh; teeth and tongue inside), cheeks from `smile` above 0.3, `tear` and `tearSide`, `tongue` and `tongueSide`.
  - Same pose values for the body as the kit: `armL`, `armR` (f, o, e, t, eo), `legL`, `legR` (f, k, o), `lean`, `twist`, `tilt`, `drop`, `head`, `shrug`.
  - Same methods and parts: `pose`, `legs`, `at`, `reach`, `headPos`, `mouthPos`, `handPos`; `root`, `body`, `head`, `aL`, `aR` (sh, el, hand), `lL`, `lR` (hp, kn, foot), `eyes`, `brows`, `h`, `hr`, `def`, `legLen`, `torsoLen`. Added: `block: true`, `headSize`.
  - Our proportions: legs 4 points of height shorter and the torso 4 points longer than the kit's, so the head stays at the kit's height. A big head (face unit 1.14 head radii).
  - `blockDog(o)`: Mabel as blocks (grey muzzle, grey painted brows, grey paws and tail tip), the kit's pose values (`head`, `neck`, `tail`, `wag`, `walk`, `crouch`, `lid`, `ear`, `sit`, `brow`, `jaw`, `lie`, `earUp`, `wide`, `tongue`, `roll`), options `coat`, `grey`, `s`, `headK`, and `collarMount` (the kit's collar ring fits).
- `test_cast.js`: the cast sheet page. Rows 1 to 3: all six neutral, in fright, laughing. Row 4: tear, blink, yawn, hand to the mouth, tongue, stern. Row 5: the family turned 0, 52, 90 and 137 degrees. Rows 6 to 8: the night clothes and the guests of stories 1 to 4 (all build and paint; only looked at standing).
  The sheet is a still, and this series commits no stills (../.gitignore): render it with the first command below. Each cell comes out near phone size.
- `look_test/`: the 11.2 s test film (three shots of The Key), nothing posted.
  - `film.js`: the film. `?kit=block` or `?kit=current` picks the cast: the same shots with either.
  - `render.py` (sheet, frames, full; `KIT=current` for the current cast; `FILM=../test_cast.js` for the sheet), `audio.py` (the series' music-box phrase, quiet, no voice), `mux.sh`, `compare.py` (the side by side image).

```sh
cd talewend/house_pilot/kit_block/look_test && npm i three@0.170.0
FILM=../test_cast.js python3 render.py sheet cast_sheet $(seq 0 42)
python3 render.py full 0 3.9 part1.mp4 && python3 render.py full 3.9 7.5 part2.mp4 && python3 render.py full 7.5 11.2 part3.mp4
python3 audio.py && ./mux.sh 25
python3 render.py frames cmp_block 2.9 5.0 10.7 && KIT=current python3 render.py frames cmp_current 2.9 5.0 10.7 && python3 compare.py
```

Hosted (media branch): `media/talewend_block_look_test.mp4`, `media/talewend_block_vs_current.png`.

## What it must never look like
- No name, logo, avatar shape, face, interface, sound or asset of Roblox, Minecraft or any game. No pixel textures. No game camera, no game interface on screen.
- No Lego look: no studs, no C-shaped hands, no cylinder heads, no printed-torso look.
- Nothing copied from @fakerdown, @whatifstoriess_ or any other channel: no character, name, outfit, face or shot. No known characters.
- The palette, the clothes and the six stay the series' own (the kit's `CAST`). The house, the night light and the captions stay the kit's.
- Campfire level as always: no child harmed or in danger on screen, no gore, no real people, no logos, no clock imagery, no moving walls.
- Risk to watch (F14): a game-like look draws younger viewers. The audience setting is never changed.
