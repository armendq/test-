# The House That Keeps Things: look kit (Talewend fiction pilot)

Reusable for every story of the series. A film folder imports these three files (see ep01_little_shoe/film.js and film.html) and adds only its own hero object and guest sets.

- `core.js`: three.js renderer with soft shadows, the night scene, key light (door crack, window, lamp), lamp light, dust in the light, paint and finish (vignette, grain), captions, headline card with the FICTION chip, end card, the sepia finish for memories.
- `cast.js`: `person(def)` builds a soft, clay-like figure with a rounded head and a calm face (eyes that look, lids, brows, a small mouth); `CAST` holds the family and guests; `dog()` is Mabel; `shoe()` is the hero of story 1, with the faint gold rim every returned object carries (a fresnel term in its material, `rim(k)`).
- `sets.js`: `bedroom()`, `downstairs()` (stairs and the front door with its glass pane), `hall()` (the closed door at its end, `keyhole(k)`), `kitchen()` (table for six), `exterior()` (the house from the gate, `day(k)`), `houseOut()` (any house from outside), `keepShelf()` (the shelves of kept things, `stir(t, k)`), and props: `door`, `wall`, `cardBox`, `tableLamp`, `fence`, `bareTree`.
- `test_cast.js`, `test_sets.js`: test pages. From an episode folder: `FILM=../kit/test_cast.js python3 render.py sheet t 0 1 2 3 4 5 6 7 8 9`.

## The look (binds every story)
- Cinematic night: deep blue rooms, warm amber lamps and door cracks, long shadows. Day scenes stay soft and low in contrast.
- Faces are restrained: small changes of brow, lid and mouth. No bouncing, no oversized eyes, nothing preschool.
- The cast: the narrator at eleven (dark green jumper, brown bob), her brother of fifteen (grey hoodie, headphones round his neck), her sister of six (red pyjamas, two small buns), Mom (oatmeal knit), Dad (navy jumper, beard), Mabel (an old brown dog, grey muzzle and brows, no collar), and per story one guest (story 1: an old woman with white hair, round glasses and a dusty blue cardigan).
- Captions: one or two words, Crimson Text bold, white with amber key words, at 0.62 of the height. Opening: a serif headline card at the top with the chip FICTION. End card: series title, "a Talewend story", NEXT and the next story, FOLLOW, FICTION.
- Never: block figures, a Roblox or Lego look, an orange hoodie, a yellow raincoat, logos, known characters, moving walls or a living house, clock imagery, anything from another channel or series.
- One clue per film for the slow thread: the closed door at the end of the hall, which Mabel will not pass.
