"""cuts.py -> cuts.json {c: {shot: time}, names, cuts, ev: {...}, dur, end, last}
ONE source for the cut list and the sound events of story 7, The Tin Can That Whispered (story 6's cuts.py rewritten).
Every time is keyed to a word of the voice (timing.json), so the picture (film.js), the sound (audio.py) and the checks use the same seconds.
Shot names: L<line><letter>. NO end card: the last picture runs to the end of the film, the lower third starts on the last word
("anything"), and the last picture ends in frame 0's framing (the narrator in her bed in the warm lamp light, the can at her face), so a replay starts without a seam.
`python3 cuts.py list` prints every shot with its start and length. Rule (CONCEPT.md F12): a new picture every 1.2 to 1.5 s, none over 1.9 s."""
import json, sys
TM = json.load(open('timing.json')); W, EN, LN = TM['w'], TM['e'], TM['lines']
T = lambda l, w: W[f'{l}:{w}']; E = lambda l, w: EN[f'{l}:{w}']; L0 = lambda l: LN[l - 1]['t0']; L1 = lambda l: LN[l - 1]['t1']
LAST = E(35, 'anything'); DUR = TM['dur']; END = DUR
b = lambda l, w, d=0.06: T(l, w) - d
C = {
 # line 1 (the rule): FRAME 0, the narrator in her bed and her brother in his bike helmet beside it, the trembling can between their faces, warm lamp; closer on the two; Mr. Pocket grins in his barn with his net
 'L01a': 0.0, 'L01b': b(1, 'lost'), 'L01c': b(1, 'mr'),
 # line 2 (the catch): the can on the pillow, glowing, the two faces behind; midnight: the can trembles, the string runs off the bed into the dark
 'L02a': L0(2) - 0.03, 'L02b': b(2, 'at'),
 # line 3 (the house's rule): the house at night; the keeping shelves; the things stir; the can rolls along the upstairs hall, its string behind it
 'L03a': L0(3) - 0.03, 'L03b': b(3, 'everyone'), 'L03c': b(3, 'after'), 'L03d': b(3, 'went'),
 # line 4: Mr. Pocket ties a LOST tag on an umbrella in his barn; the barn doors swing shut, the padlock
 'L04a': L0(4) - 0.03, 'L04b': b(4, 'nothing'),
 # line 5: the umbrellas; the jar of false teeth chattering; the mayor on the top shelf with his LOST tag
 'L05a': L0(5) - 0.03, 'L05b': b(5, 'false'), 'L05c': b(5, 'one'),
 # line 6: Dad's glasses on three strings; they drop and swing
 'L06a': L0(6) - 0.03, 'L06b': b(6, 'three'),
 # line 7: the kitchen labeled everywhere, Mom with her labels; a label on the label
 'L07a': L0(7) - 0.03, 'L07b': b(7, 'then'),
 # line 8: Mabel digs, burying a red shoe; Mr. Pocket at the fence backs away from her
 'L08a': L0(8) - 0.03, 'L08b': b(8, 'mr'),
 # line 9: the narrator, quiet; the school photo: the photographer, the flash, she is at the very edge
 'L09a': L0(9) - 0.03, 'L09b': b(9, 'i'), 'L09c': b(9, 'the'),
 # line 10: Crayon drawing on the wall; drawing on Dad asleep; Crayon asleep in a heap of crayons through the vacuum
 'L10a': L0(10) - 0.03, 'L10b': b(10, 'she'), 'L10c': b(10, 'and'),
 # line 11: the narrator flops on her own bed; she shuts the door on Crayon's face
 'L11a': L0(11) - 0.03, 'L11b': b(11, 'no'),
 # line 12: night: the can climbs the blanket onto her pillow; the string runs from it across the floor; under the door, into the dark
 'L12a': L0(12) - 0.03, 'L12b': b(12, 'pillow'), 'L12c': b(12, 'under'),
 # line 13: the hall: the string reaches further every night
 'L13a': L0(13) - 0.03, 'L13b': b(13, 'the'),
 # line 14: midnight: the can trembles at her ear; her face straining to hear
 'L14a': L0(14) - 0.03, 'L14b': b(14, 'too'),
 # line 15: the brother in his bike helmet, his ear to the wall
 'L15a': L0(15) - 0.03, 'L15b': b(15, 'ghost'),
 # line 16: Mom puts the can in the freezer; the bag of peas trembles beside it
 'L16a': L0(16) - 0.03, 'L16b': b(16, 'the#3'),
 # line 17: Dad ties the string to his toe in bed; morning: Dad asleep on the hall floor, the string at his toe
 'L17a': L0(17) - 0.03, 'L17b': b(17, 'he'),
 # line 18: morning, the front gate: Mr. Pocket with his net; closer, his grin and his tags
 'L18a': L0(18) - 0.03, 'L18b': b(18, 'stood'),
 # line 19: Mr. Pocket to the family at the door: "Lost property"; his finger up, close
 'L19a': L0(19) - 0.03, 'L19b': b(19, 'if'),
 # line 20: the family looks at each other; nobody knows (shrugs)
 'L20a': L0(20) - 0.03, 'L20b': b(20, 'nobody'),
 # line 21: Saturday night, Mr. Pocket at the open front door with his flashlight and net; the beam finds the string on the floor
 'L21a': L0(21) - 0.03, 'L21b': b(21, 'follow'),
 # line 22: Dad's labels; Mom's peas; the brother asks; Mabel sits on his foot, he freezes
 'L22a': L0(22) - 0.03, 'L22b': b(22, 'mom'), 'L22c': b(22, 'my'), 'L22d': b(22, 'mabel'),
 # line 23: behind them all, the narrator slips past up the stairs; on the landing, unseen
 'L23a': L0(23) - 0.03, 'L23b': b(23, 'nobody#2'),
 # line 24: the dark hall, her hand on the string; Mabel's empty bed between the doors; the string goes under Crayon's door
 'L24a': L0(24) - 0.03, 'L24b': b(24, 'past'), 'L24c': b(24, 'under'),
 # line 25: she opens the door: Crayon awake in bed; Crayon with a tin can; Crayon whispering into it, close
 'L25a': L0(25) - 0.03, 'L25b': b(25, 'holding'), 'L25c': b(25, 'whispering'),
 # line 26: the narrator's face; moving day (sepia): Crayon holds out two soup cans on a string; the drawings on the can
 'L26a': L0(26) - 0.03, 'L26c': b(26, 'crayon'), 'L26d': b(26, 'and'),
 # line 27 (sepia): the narrator turns away "too old"; the can rolls off a box and under the stairs
 'L27a': L0(27) - 0.03, 'L27b': b(27, 'i#3'),
 # line 28: the can on the keeping shelf; nights: Crayon whispering into her can, waiting; THE HOLD on the two sisters' faces
 'L28a': L0(28) - 0.03, 'L28b': b(28, 'and'), 'L28c': b(28, 'goodnight'), 'L28d': b(28, 'nobody'), 'L28e': E(28, 'answered') + 0.05,
 # line 29: Mr. Pocket fills the doorway behind her; his net comes down over her can
 'L29a': L0(29) - 0.06, 'L29b': b(29, 'raised'), 'L29c': b(29, 'lost'),
 # line 30: she puts the can to her ear; "It's mine": her face
 'L30a': L0(30) - 0.03, 'L30b': b(30, 'its'),
 # line 31: she whispers into her can, Crayon hears it in hers
 'L31a': L0(31) - 0.03,
 # line 32: Mr. Pocket lowers his net; the cans' gold rims fade: found
 'L32a': L0(32) - 0.03, 'L32b': b(32, 'nothing'),
 # line 33: Crayon's sleepy smile; Mabel at the door, wagging
 'L33a': L0(33) - 0.03, 'L33b': b(33, 'through'), 'L33c': b(33, 'and'),
 # line 34 (the share moment): the two sisters with their cans, the little one lights up; the narrator says it back
 'L34a': L0(34) - 0.03, 'L34b': b(34, 'goodnight'),
 # line 35: the narrator's bed: the string one arm long; Crayon asleep; THE LAST PICTURE: frame 0's framing (the loop)
 'L35a': L0(35) - 0.03, 'L35b': b(35, 'and'), 'L35c': b(35, 'anything'),
}
C = {k: round(v, 3) for k, v in C.items()}; names = list(C); cuts = [C[n] for n in names]
assert all(b2 > a for a, b2 in zip(cuts, cuts[1:])), [(n, a, b2) for n, a, b2 in zip(names, cuts, cuts[1:]) if not b2 > a]
nxt = lambda n: (cuts + [END])[names.index(n) + 1]
R = lambda x: round(x, 3)
ev = dict(
 sig=[0.0, R(C['L35c'] + 0.1)],                                                                      # F13: the series music-box phrase at 0.0 s and at the loop
 whisper=[[0.0, C['L01c']], [C['L02b'], C['L03a']], [C['L14a'], C['L15a']], [C['L16b'], C['L17a']], [R(C['L25c']), R(E(25, 'over') + 0.1)], [C['L28b'], C['L28e']], [C['L31a'], R(E(31, 'over') + 0.1)], [C['L35c'] + 0.5, END]],   # the can's whisper (soft breath noise)
 comic=[R(E(5, 'mayor') + 0.05), R(E(6, 'strings') + 0.05), R(E(7, 'labels') + 0.05), R(E(9, 'me#2') + 0.05), R(E(16, 'everything') + 0.05), R(E(17, 'hall') + 0.05), R(E(22, 'foot') + 0.05)],
 roll=[R(C['L03d'] + 0.1), R(C['L27b'] + 0.3)], climb=[R(C['L12a'] + 0.15 + 0.22 * k) for k in range(5)], teeth=[R(C['L05b'] + 0.08 * k) for k in range(12)],
 doors=R(C['L04b'] + 0.6), lock=R(C['L04b'] + 0.95), tag=R(C['L04a'] + 0.5), flash=R(C['L09c'] + 0.75), sticker=[R(C['L07a'] + 0.4), R(C['L07b'] + 0.45)], dig=[R(C['L08a'] + 0.15 + 0.25 * k) for k in range(5)],
 crayon=[R(C['L10a'] + 0.2), R(C['L10b'] + 0.2)], snore=R(C['L10c'] + 0.4), doorShut=R(C['L11b'] + 0.45), freezer=R(C['L16a'] + 0.5), freezerShut=R(C['L16a'] + 0.95),
 gate=R(C['L18a'] + 0.1), click=R(C['L21a'] + 0.15), door=R(C['L25a'] + 0.1), paws=[R(C['L33c'] + 0.1 + 0.15 * k) for k in range(5)],
 hold=[R(E(28, 'answered')), R(T(29, 'behind') - 0.02)], warmStart=R(E(28, 'answered') + 0.08), tensionStart=R(C['L18a']), tensionEnd=R(C['L28a']),
 lowerThird=R(T(35, 'anything') - 0.03), last=C['L35c'], endCard=END,
)
json.dump(dict(c=C, names=names, cuts=cuts, ev=ev, dur=DUR, end=END, last=round(LAST, 3)), open('cuts.json', 'w'), indent=0)
gaps = [(n, round(nxt(n) - C[n], 2)) for n in names]
print(len(names), 'shots | film', DUR, 's | last word ends', round(LAST, 2), f'({DUR - LAST:.2f} s before the end)')
print('shortest', min(gaps, key=lambda g: g[1]), '| longest', max(gaps, key=lambda g: g[1]), '| mean', round(DUR / len(names), 2), 's')
print('over 1.9 s:', [g for g in gaps if g[1] > 1.9], '| under 0.7 s:', [g for g in gaps if g[1] < 0.7])
print('words a second on the film:', round(sum(len(l['text'].split()) for l in LN) / DUR, 2))
if sys.argv[1:] == ['list']:
    for n, g in gaps: print(f'{n} {C[n]:6.2f} {g:4.2f}')
