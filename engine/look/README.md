# engine/look: the picture upgrade (LEAD PLAN 27d)

One shared module for every series. Free: three.js 0.170 and its own examples (EffectComposer, Pass, SMAAPass, FXAA, RoomEnvironment). No download, no asset, no key. Built 2026-12-09 by the one-off task "Studio: picture upgrade".

- `look.js`: `installLook(R, { preset })` wraps `R.render`. Every paint to the screen then goes through the look; a film is scripted exactly as before.
- `life.js`: character life for the block cast (`kit_block/cast.js` stays untouched).
- `presets.js`: one preset per series.

## What the look adds
- Image-based light: PMREM of three's RoomEnvironment as `scene.environment`, scaled down in dark scenes (the scene background's brightness decides). It REPLACES part of the scene's own hemisphere and ambient light (`hemiCut`) so the light budget stays the same and nothing washes out.
- A camera-relative key and fill (no shadows; 0 in every preset after the test, because the added fill flattened the faces' form shading), and a fresnel rim on registered characters' standard materials.
- Ambient occlusion from the depth buffer (SAO style, small buffer, 10 samples, 4x4 blur). It darkens OPAQUE surfaces only: the scene draws in two passes, the occlusion goes into the opaque picture, then transparent things (inked cards, glows, rain, glass) draw on top untouched. Occluders far in front (`aoThick`) never darken: no halos round figures.
- Bloom only on what is far brighter than white paint (lamps, glows, sun glints), a quarter-size bright pass and two small blurs. Additive glows get `glow` x their colour, because they now add before tone mapping.
- Depth of field only when a shot asks for it (the per-shot flag below).
- Tone mapping and sRGB as three's OutputPass, then the series grade (contrast S curve, saturation, shadow and highlight tints) and a light vignette, all in one full-size pass.
- SMAA (three's SMAAPass, 8-bit buffers) as the anti-aliasing.
- Contact shadows: a soft dark blob on the floor under every registered character (a ray finds the floor; it fades as the feet leave it).
- Materials: Lambert and Phong become MeshStandardMaterial (roughness from the preset); toon stays toon unless `convertToon`. Standard materials without a picture texture get a subtle world-space surface noise on colour and roughness (`noise` on sets, `noiseChar` on characters). Signs, faces and anything with a texture stay clean.

Off: `?look=off` in the page address (or `{ preset: 'off' }`). Then R.render is the plain three.js render and life does nothing: checked 2026-12-09, frames 0, 2 s and the payoff of all four newest films come out byte-identical to the old pipeline. Old films never import this module and render as before.

## The lines a build adds

The look's folder must be reachable by the film's local server, so each series links it once:

| Series | Server root of render.py | Link (a symlink, committed once) | Import path in the film |
|---|---|---|---|
| Talewend house and fables, Crowdstoon town | `talewend/house_pilot/` | `talewend/house_pilot/look -> ../../engine/look` (in the repo since 2026-12-09) | `../look/look.js` (story folder), `../../look/look.js` (town Day folder) |
| Odd Postcards | the episode folder | `ln -s ../../engine/look look` inside the new episode folder | `./look/look.js` |
| CutSignal, Where It Goes 3D | the episode folder | `ln -s ../../engine/look look` inside the new episode folder | `./look/look.js` |

Odd Postcards and Where It Goes load three by file path, so their `film.html` also needs the import map (one line in `<head>`), with exactly this text (the same file their core.js imports, so one three.js instance):

```html
<script type="importmap">{"imports": {"three": "./node_modules/three/build/three.module.js", "three/addons/": "./node_modules/three/examples/jsm/"}}</script>
```

Talewend house story or fable (stage.js or film.js of the new story; kit/core.js stays untouched):
```js
import { R } from '../kit/core.js';
import { installLook } from '../look/look.js';
import { life } from '../look/life.js';
export const LOOK = await installLook(R, { preset: 'house' });
life.wrap(kid, bro, sis, mom, dad, mabel);                         // after the figures exist
```

Crowdstoon Day (film.js of the Day):
```js
import { R } from '../../kit/core.js';
import { installLook } from '../../look/look.js';
import { life } from '../../look/life.js';
const LOOK = await installLook(R, { preset: 'town' });
// after const Z = citizens():
life.wrap(Z.all);
life.speech(WORDS.filter((w) => w.line === 3), Z.people);         // a chorus line: every citizen's mouth moves on it
```

Odd Postcards episode (end of the episode's own core.js copy; film.js registers its inked figures for contact shadows):
```js
import { installLook } from './look/look.js';
export const LOOK = await installLook(R, { preset: 'postcard' });
// film.js, where a Toon is made:  LOOK.characters({ root: c.mesh, h: c.h, contactW: c.h * 0.4 });
```

Where It Goes 3D episode (end of the episode's own core.js copy):
```js
import { installLook } from './look/look.js';
export const LOOK = await installLook(R, { preset: 'wig' });
```

## Presets
| Preset | Series | Character |
|---|---|---|
| `house` | Talewend (house stories, fables) | warm daylight, amber lamps, blue nights kept dark (the env drops to 22% in a dark scene), ACES as the kit's, gentle occlusion |
| `town` | Crowdstoon, You Run This Town | bright saturated daylight, no haze, bloom only on the lit bulbs and glints |
| `postcard` | Odd Postcards | teal shadows, warm paper highlights, a deeper vignette, Neutral tone mapping, toon sets kept toon, occlusion at half strength |
| `wig` | CutSignal, Where It Goes | clean white and grey daylight, no bloom, the lightest grade |

Try a value without editing: `?lookset=aoMix:0.5,bloom:0` in the page address (render.py: `Q='&lookset=...'` where the script supports Q). See the occlusion buffer: `?lookset=debug:ao`.

## Depth of field: the per-shot flag
Only a close shot whose background carries no story gets it. Call it every frame of that shot, before `paint`:
```js
LOOK.dof(cam, { face: kid });                  // sharp on the front of her face, sharp within 12% of the distance
LOOK.dof(cam, { face: kid, depth: 0.45 });     // keep a prop or a hand within 0.45 m of the face sharp too
LOOK.dof(cam, { at: V(0, 1.2, 0), aperture: 1.0 });
```
The flag clears itself after each paint. Never on a frame where a sign, a label, a flag or a held prop must read.

## Life wrapper (block cast)
- `life.wrap(...figures)`: blinks every 2 to 5 s (none before 2.6 s: frame 0 and the opening keep the eyes open), small eye darts (from 0.8 s; one fifth as large while the film aims the eyes), breathing in the chest and shoulders, the head and eyes turn toward whoever speaks, a small squash on landings and a settle after big moves. With the look installed, wrapped figures also get contact shadows and the rim.
- `life.speech(words, who)`: words `[{t0, t1, w}]` (from words.json) spoken by `who` (a figure, an array for a chorus, or null for a voice off screen). The mouth opens and closes per syllable; the others turn toward the speaker.
- `life.land(f, t0)`: marks a landing by hand. The automatic squash and settle read the figure's position frame to frame, so they need sequential frames: a render part that starts mid-shot begins without them. Split parts at cuts, as the series already do.
- The film's own values always win: no blink during laughing eyes or lids the film already holds low, no mouth over an acting mouth (gape).
- Time comes from `window.frame(t)` (life hooks it on import). `life.tick(t)` sets it by hand. Without the look, `life.attach(R)` runs the before-render step.

## Render time (measured 2026-12-09)
1080x1920, software WebGL (SwiftShader) in headless Chrome on 2 cores, the series' own render path, 4 sequential frames from frame 0, 2 s and the payoff, old and new in the same session.

| Film | Old s/frame | With the look | Ratio | Worst single sample |
|---|---|---|---|---|
| Odd Postcards 14 (postcard) | 0.621 | 0.861 | 1.39x | 1.32x (payoff) |
| Where It Goes 22 (wig) | 0.355 | 0.537 | 1.51x | 1.54x (frame 0) |
| Talewend story 6 (house) | 1.112 | 1.279 | 1.15x | 1.35x (2 s, with depth of field) |
| Crowdstoon Day 2 (town) | 0.958 | 1.325 | 1.38x | 1.51x (2 s, with depth of field) |

The look costs a roughly fixed 0.15 to 0.4 s per paint here, so cheap scenes pay the largest ratio. All four stay under the task's 1.6x. What it cost on the way: three's UnrealBloomPass plus SMAA on half-float buffers took Where It Goes to 2.1x, MSAA on a half-float scene buffer 2.0x; the single merged final pass, a quarter-size bloom and 8-bit SMAA buffers brought it to 1.5x. If a film goes over: `aoScale` 0.35, `bloom` 0, then `aa: 'fxaa'`.

## Status 2026-12-09: built and tested, NOT adopted
The before and after test on the newest film of each series (sheets on the media branch: media/look_compare_talewend.jpg, look_compare_crowdstoon.jpg, look_compare_oddpostcards.jpg, look_compare_cutsignal.jpg) found no series where frame 0 is clearly better and nothing is worse, so root STATE.md carries no PICTURE UPGRADE READY line. Per series, in the private build doc claude/picture-upgrade-build.md of the Posting project. In short: Talewend frame 0 loses the deep red of the umbrella (the image-based light lays a white sheen on its semi-glossy canopy, roughness 0.62) and some of the head's form shading; Crowdstoon frame 0 is the same picture; Odd Postcards gains a richer grade but the occlusion reads as dirt on flat toon colour; Where It Goes looks the same. What helped: depth of field on a close face shot whose background carries no story (Crowdstoon 2 s), occlusion in the block figures' creases, the grade. What a next run fixes first: the white sheen of the room environment on coloured glossy materials (a warmer, darker environment or a lower env share on mapped materials), occlusion noise on close-up edges, then a test on a NEW film framed for the look (close faces with a plain far background), not on films lit for the old pipeline.

## Known limits
- RoomEnvironment is a white room: on coloured materials with roughness under about 0.7 its reflection reads as a white sheen (the story 6 umbrella turned from deep red to orange-red). Fix before adoption.
- Transparent materials (glass, rain, glows) now blend in linear light before tone mapping; the old pipeline blended them in display space. Additive glows are compensated (`glow`); translucent surfaces come out a little lighter.
- Inked cards (Odd Postcards, Where It Goes) are flat pictures: the image-based light, the rim and the occlusion do not reach them. Those series get the grade, the anti-aliasing and the contact shadows; their sets get the occlusion. See the verdicts in root STATE.md.
- A scene painted with a transparent background on a renderer whose clear alpha is below 1 renders the old way (the look needs a background to grade).
- Squash and settle need sequential frames (above).
