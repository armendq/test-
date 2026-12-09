"""cuts.py -> cuts.json {c: {shot: time}, names, cuts, ev: {...}, dur, end, last}
ONE source for the cut list and the sound events of story 6 in Talewend's own look (ep06b; story 6's cuts.py, one cut moved: L04b).
Every time is keyed to a word of the voice (timing.json), so the picture (film.js), the sound (audio.py) and the checks use the same seconds.
Shot names: L<line><letter>. NO end card: the last picture runs to the end of the film, the lower third starts on the last word
("soup"), and the last picture ends in frame 0's framing (the narrator under the raining umbrella), so a replay starts without a seam.
`python3 cuts.py list` prints every shot with its start and length. Rule (CONCEPT.md F12): a new picture every 1.2 to 1.5 s, none over 1.9 s."""
import json, sys
TM = json.load(open('timing.json')); W, EN, LN = TM['w'], TM['e'], TM['lines']
T = lambda l, w: W[f'{l}:{w}']; E = lambda l, w: EN[f'{l}:{w}']; L0 = lambda l: LN[l - 1]['t0']; L1 = lambda l: LN[l - 1]['t1']
LAST = E(35, 'soup'); DUR = TM['dur']; END = DUR
b = lambda l, w, d=0.06: T(l, w) - d
C = {
 # line 1 (the rule): FRAME 0, the narrator close under the open umbrella in the sunny kitchen, the rain falling inside onto her face; closer on her face
 'L01a': 0.0, 'L01b': b(1, 'allowed'),
 # line 2 (the catch): the wide kitchen after second 2, the rain only under the umbrella, a puddle, Mabel; up into the canopy, the rain falls at us
 'L02a': L0(2) - 0.03, 'L02b': b(2, 'it'),
 # line 3 (the house's rule): the house at night; the keeping shelves; the things stir; the umbrella hops along the upstairs hall
 'L03a': L0(3) - 0.03, 'L03b': b(3, 'everyone'), 'L03c': b(3, 'after'), 'L03d': b(3, 'went'),
 # line 4: Mr. Gleam, our landlord, on his street, grinning; his smile ruler at a neighbour's face; the ruler close (ep06b: the cut sits in the pause before 'He')
 'L04a': L0(4) - 0.03, 'L04b': b(4, 'he', 0.2), 'L04c': b(4, 'with'),
 # line 5: the Frown Board; he chalks a mark; a family with suitcases moves out down the street
 'L05a': L0(5) - 0.03, 'L05b': b(5, 'name'), 'L05c': b(5, 'three'),
 # line 6: the narrator at the door among moving boxes; her set face
 'L06a': L0(6) - 0.03, 'L06b': b(6, 'we#2'),
 # line 7: the brother, the name; he cries (a puppy, a sunset, soup); crying over a puppy; at a sunset; into his soup
 'L07a': L0(7) - 0.03, 'L07b': b(7, 'he'), 'L07c': b(7, 'puppies'), 'L07d': b(7, 'sunsets'), 'L07e': b(7, 'soup', 0.12),
 # line 8: the board: DRIP and two marks
 'L08a': L0(8) - 0.03,
 # line 9: the carved D on the handle; the brother grabs it; he points at himself, proud
 'L09a': L0(9) - 0.03, 'L09b': b(9, 'my'), 'L09c': b(9, 'd#2'),
 # line 10: midnight: the closed umbrella hops down the stairs; it opens over Dad asleep in his armchair
 'L10a': L0(10) - 0.03, 'L10b': b(10, 'and', 0.1),
 # line 11: Dad sneezes; he moves to the other chair, the umbrella follows; Dad with a tissue, red eyes
 'L11a': L0(11) - 0.03, 'L11b': b(11, 'and'), 'L11c': b(11, 'dad#2'),
 # line 12: Mom puts the umbrella into the freezer; it snows inside the freezer
 'L12a': L0(12) - 0.03, 'L12b': b(12, 'it'),
 # line 13: the sister in a swimming cap under the rain; Mabel catches drops on her tongue
 'L13a': L0(13) - 0.03, 'L13b': b(13, 'mabel'),
 # line 14: the brother on his bed with a tablet under the raining umbrella; his wet face; Dad gets up and leaves before the sad part
 'L14a': L0(14) - 0.03, 'L14b': b(14, 'watch'), 'L14c': b(14, 'dad'),
 # line 15: the knock: Mr. Gleam at the front door; his ear turns to the dripping
 'L15a': L0(15) - 0.03, 'L15b': b(15, 'hed'),
 # line 16: the ruler in the puddle; the ruler at the brother's cheek; "Damp. Very damp."
 'L16a': L0(16) - 0.03, 'L16b': b(16, 'then'), 'L16c': b(16, 'damp'),
 # line 17: Smile Day; the whole street out front; the ruler at a grinning face
 'L17a': L0(17) - 0.03, 'L17b': b(17, 'the'), 'L17c': b(17, 'every'),
 # line 18: the family practises smiling at the table; forced grins; Mabel's grin
 'L18a': L0(18) - 0.03, 'L18b': b(18, 'all'), 'L18c': b(18, 'mabel'),
 # line 19: the narrator packs the umbrella; the handle with its D sticks out of the backpack
 'L19a': L0(19) - 0.03, 'L19b': b(19, 'just'),
 # line 20: Saturday, the family out front; the puppy parade down the street
 'L20a': L0(20) - 0.03, 'L20b': b(20, 'so'),
 # line 21: the brother's chin wobbles; Mr. Gleam raises his ruler and comes
 'L21a': L0(21) - 0.03, 'L21b': b(21, 'mr'),
 # line 22: Mom's joke; the sister's silliest face; Mabel licks his ear
 'L22a': L0(22) - 0.03, 'L22b': b(22, 'my'), 'L22c': b(22, 'mabel'),
 # line 23: the narrator opens the umbrella over him; it pours; the tear rolls in the rain
 'L23a': L0(23) - 0.03, 'L23b': b(23, 'it'), 'L23c': b(23, 'as'),
 # line 24: the brother, soaked, forcing a smile: "Rain. Just rain."
 'L24a': L0(24) - 0.03,
 # line 25: Mr. Gleam leans in under the umbrella's edge; his face: "Rain doesn't sniff"
 'L25a': L0(25) - 0.03, 'L25b': b(25, 'rain'),
 # line 26: the brother's eyes turn; Dad right behind him, soaked
 'L26a': L0(26) - 0.03, 'L26b': b(26, 'dad'),
 # line 27: "Allergies"; he shakes his head; "No. I'm crying."; THE HOLD: the brother takes Dad's hand, Dad smiles through his tears
 'L27a': L0(27) - 0.03, 'L27b': b(27, 'then', 0.12), 'L27c': b(27, 'no'), 'L27d': E(27, 'crying') + 0.05,
 # line 28: Dad's hand on the D; moving day: he leans the umbrella by the stairs and it slides away under them
 'L28a': L0(28) - 0.06, 'L28b': b(28, 'he'),
 # line 29 (sepia): a boy under the same umbrella, crying in the rain inside it; the old board: DRIP
 'L29a': L0(29) - 0.03, 'L29b': b(29, 'they'),
 # line 30: the boy walks under the open umbrella on a sunny day (sepia); passers-by smile; Dad at the window at sunset; Dad over his soup
 'L30a': L0(30) - 0.03, 'L30b': b(30, 'so'), 'L30c': b(30, 'every#2'), 'L30d': b(30, 'or'),
 # line 31: Mr. Gleam chalks DAD; the board
 'L31a': L0(31) - 0.03, 'L31b': b(31, 'name'),
 # line 32: the baker steps up with the chalk; her name goes up under DAD; a neighbour writes his; the full board at sunset
 'L32a': L0(32) - 0.03, 'L32b': b(32, 'name'), 'L32c': b(32, 'then#2'), 'L32d': b(32, 'by'),
 # line 33: Mr. Gleam's chin wobbles; he writes his own name last; he wipes out the rule
 'L33a': L0(33) - 0.03, 'L33b': b(33, 'he'), 'L33c': b(33, 'then'),
 # line 34 (the share moment): the family and Mr. Gleam under the one umbrella, crying and laughing
 'L34a': L0(34) - 0.03,
 # line 35: Sunday: Dad and Drip under the umbrella with soup and a sad movie; closer; the spoons; THE LAST PICTURE: the narrator ducks in, frame 0's framing (the loop)
 'L35a': L0(35) - 0.03, 'L35b': b(35, 'dad'), 'L35c': b(35, 'sad'), 'L35d': b(35, 'with'),
}
C = {k: round(v, 3) for k, v in C.items()}; names = list(C); cuts = [C[n] for n in names]
assert all(b2 > a for a, b2 in zip(cuts, cuts[1:])), [(n, a, b2) for n, a, b2 in zip(names, cuts, cuts[1:]) if not b2 > a]
nxt = lambda n: (cuts + [END])[names.index(n) + 1]
R = lambda x: round(x, 3)
ev = dict(
 sig=[0.0, R(C['L35d'] + 0.1)],                                                                      # F13: the series music-box phrase at 0.0 s and at the loop
 rain=[[0.0, C['L03a']], [C['L13a'], C['L13b'] + 1.2], [C['L14a'], C['L14c']], [C['L10b'] + 0.35, C['L11c']], [R(C["L23a"] + 0.55), C["L27c"] + 0.2], [C['L29a'], C['L30b'] + 1.0], [C['L34a'], C['L34a'] + 1.6], [C['L35a'], END]],   # rain on canvas: start, end
 comic=[R(E(7, 'soup') + 0.05), R(E(11, 'allergies') + 0.05), R(E(12, 'snowed') + 0.05), R(E(13, 'tongue') + 0.05), R(E(16, 'damp#2') + 0.05), R(E(18, 'it') + 0.05), R(E(22, 'face') + 0.05)],
 hop=[R(C['L03d'] + 0.12 + 0.3 * k) for k in range(4)] + [R(C['L10a'] + 0.1 + 0.28 * k) for k in range(6)],
 open=[R(C['L10b'] + 0.25), R(C['L23a'] + 0.4), R(C['L01a'] + 0.0)], sneeze=R(T(11, 'sneezed') + 0.05), chalk=[R(C['L05b'] + 0.2), R(C['L31a'] + 0.5), R(C['L32b'] + 0.1), R(C['L32c'] + 0.2), R(C['L33b'] + 0.2)],
 freezer=R(C['L12a'] + 0.55), freezerShut=R(C['L12a'] + 0.95), knock=[R(C['L15a'] + 0.15), R(C['L15a'] + 0.42), R(C['L15a'] + 0.69)], drip=[R(C['L15b'] + 0.1 + 0.33 * k) for k in range(4)],
 ruler=[R(C['L04b'] + 0.3), R(E(16, 'puddle') + 0.05), R(C['L16b'] + 0.3), R(C['L17c'] + 0.2), R(C['L21b'] + 0.3)], zip=R(C['L19b'] + 0.25), paws=[R(C['L20b'] + 0.1 + 0.17 * k) for k in range(8)],
 lick=R(C['L22c'] + 0.25), sniff=[R(T(25, 'sniff') + 0.25), R(C['L26b'] + 0.1)], slide=R(C['L28b'] + 0.6), erase=R(C['L33c'] + 0.2), cases=[R(C['L05c'] + 0.2 + 0.4 * k) for k in range(3)],
 hold=[R(E(27, 'crying')), R(T(28, 'that') - 0.02)], warmStart=R(E(27, 'crying') + 0.08), tensionStart=R(C['L15a']), tensionEnd=R(C['L27c']),
 lowerThird=R(T(35, 'soup') - 0.03), last=C['L35d'], endCard=END,
)
json.dump(dict(c=C, names=names, cuts=cuts, ev=ev, dur=DUR, end=END, last=round(LAST, 3)), open('cuts.json', 'w'), indent=0)
gaps = [(n, round(nxt(n) - C[n], 2)) for n in names]
print(len(names), 'shots | film', DUR, 's | last word ends', round(LAST, 2), f'({DUR - LAST:.2f} s before the end)')
print('shortest', min(gaps, key=lambda g: g[1]), '| longest', max(gaps, key=lambda g: g[1]), '| mean', round(DUR / len(names), 2), 's')
print('over 1.9 s:', [g for g in gaps if g[1] > 1.9], '| under 0.7 s:', [g for g in gaps if g[1] < 0.7])
print('words a second on the film:', round(sum(len(l['text'].split()) for l in LN) / DUR, 2))
if sys.argv[1:] == ['list']:
    for n, g in gaps: print(f'{n} {C[n]:6.2f} {g:4.2f}')
