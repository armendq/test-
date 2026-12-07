"""cuts.py -> cuts.json {c: {shot: time}, names, cuts, ev: {...}, dur, end, last}
ONE source for the cut list and the sound events of story 5, The Letter With No Stamp (story 4's cuts.py rewritten).
Every time is keyed to a word of the voice (timing.json), so the picture (film.js), the sound (audio.py) and the checks use the same seconds.
Shot names: L<line><letter>. NO end card: the last picture runs to the end of the film, the lower third starts on the last word
("Mabel"), and the last picture repeats frame 0's camera, table and the two girls with a letter sliding toward them, so a replay
starts without a seam. `python3 cuts.py list` prints every shot with its start and length. Rule (CONCEPT.md F12): a new picture every
1.2 to 1.5 s, none over 1.9 s."""
import json, sys
TM = json.load(open('timing.json')); W, EN, LN = TM['w'], TM['e'], TM['lines']
T = lambda l, w: W[f'{l}:{w}']; E = lambda l, w: EN[f'{l}:{w}']; L0 = lambda l: LN[l - 1]['t0']; L1 = lambda l: LN[l - 1]['t1']
LAST = E(32, 'mabel'); DUR = TM['dur']; END = DUR
b = lambda l, w, d=0.06: T(l, w) - d
C = {
 # line 1 (the rule): FRAME 0, the kitchen in the morning, the two girls behind the table, the letter slides toward them; closer on the same picture
 'L01a': 0.0, 'L01b': b(1, 'no'),
 # line 2 (the stake): the letter with its gold rim, their faces behind; the address side, no stamp; the narrator in her upstairs window
 'L02a': L0(2) - 0.03, 'L02b': b(2, 'addressed'), 'L02c': b(2, 'my'),
 # line 3: the post office steps on a Saturday; Mrs. Pry reads; the rule on the wall; people bring chairs
 'L03a': L0(3) - 0.03, 'L03b': b(3, 'mrs'), 'L03c': b(3, 'from'), 'L03d': b(3, 'people'),
 # line 4: a tiny letter in her tongs; the mayor sinks in his chair
 'L04a': L0(4) - 0.03, 'L04b': b(4, 'letter'),
 # line 5: Dad sticks three stamps on an envelope; the three stamps; a lunchbox note with three stamps, the brother deadpan
 'L05a': L0(5) - 0.03, 'L05b': b(5, 'on'), 'L05c': b(5, 'even'),
 # line 6: the little sister; her crayon; she draws along the wall; the wall; the fridge; Dad asleep with crayon glasses
 'L06a': L0(6) - 0.03, 'L06b': b(6, 'crayon'), 'L06c': b(6, 'she'), 'L06d': b(6, 'the'), 'L06e': b(6, 'the#2'), 'L06f': b(6, 'dad'),
 # line 7 (the house's rule): the house at night; the keeping shelves; the things stir; the letter slides down the hall
 'L07a': b(7, 'kept'), 'L07b': b(7, 'everyone'), 'L07c': b(7, 'after'), 'L07d': b(7, 'went'),
 # line 8: in bed at night, the letter climbs the blanket; onto the pillow; Mom at that window (the plant); it will not open; scissors; Dad's teeth
 'L08a': b(8, 'every'), 'L08b': b(8, 'climbed'), 'L08c': b(8, 'under'), 'L08d': b(8, 'it'), 'L08e': b(8, 'not#2'), 'L08f': b(8, 'not#3'),
 # line 9: the brother holds it at arm's length; the narrator's horror; his "disease" face
 'L09a': L0(9) - 0.03, 'L09b': b(9, 'love'), 'L09c': b(9, 'he'),
 # line 10: Mom drops it into the freezer; it slides back out under the door; stiff as a board, Mabel sniffs it
 'L10a': L0(10) - 0.03, 'L10b': b(10, 'it#2'), 'L10c': b(10, 'a'),
 # line 11: Mabel trots with the letter; she brings it to Dad; Dad's face, eyes shut tight, one peek; Mabel waits, wagging
 'L11a': L0(11) - 0.03, 'L11b': b(11, 'to'), 'L11c': b(11, 'dad#2'), 'L11d': b(11, 'be'),
 # line 12: the front door in the morning, the mail slot lifts; two eyes; the girls hug the letter, the eyes behind them
 'L12a': L0(12) - 0.05, 'L12b': b(12, 'two'), 'L12c': b(12, 'mrs'),
 # line 13: Mrs. Pry on the doorstep, a finger up; the family frozen in the hall; the brother and his report card
 'L13a': L0(13) - 0.03, 'L13b': b(13, 'and'), 'L13c': b(13, 'every'),
 # line 14: her counter, a full sheet of stamps; Dad and the narrator ask; SOLD OUT
 'L14a': b(14, 'she'), 'L14b': b(14, 'for'), 'L14c': b(14, 'sold#2'),
 # line 15: Saturday, the town arrives with chairs; eager faces; the narrator climbs the steps; her face
 'L15a': L0(15) - 0.03, 'L15b': b(15, 'town'), 'L15c': b(15, 'i'), 'L15d': b(15, 'steps'),
 # line 16: Mrs. Pry takes it in her tongs; raised high; she sings; she stops, eyes wide
 'L16a': b(16, 'mrs'), 'L16b': b(16, 'in'), 'L16c': b(16, 'no'), 'L16d': b(16, 'then'),
 # line 17: in the corner, a small purple square; the stamp, wobbly, Mabel's face in crayon; Mabel tilts her head
 'L17a': L0(17) - 0.03, 'L17b': b(17, 'wobbly'), 'L17c': b(17, 'mabels'),
 # line 18: the night before, the sister draws on the letter on the pillow; her face
 'L18a': L0(18) - 0.03, 'L18b': b(18, 'so'),
 # line 19: Mrs. Pry points her tongs at it; her face; the sister folds her arms; "It is. I licked it." (her tongue)
 'L19a': L0(19) - 0.03, 'L19b': b(19, 'said'), 'L19c': b(19, 'my'), 'L19d': b(19, 'it'),
 # line 20: Mrs. Pry turns to her own rule; her finger under A STAMP; her face falls; the town cheers
 'L20a': b(20, 'mrs'), 'L20b': b(20, 'it'), 'L20c': b(20, 'it#2'), 'L20d': b(20, 'makes'),
 # line 21: the tongs sink; the letter glows and wriggles free; it flies down the steps; past the narrator; into Mom's hands
 'L21a': b(21, 'stamped'), 'L21b': b(21, 'they'), 'L21c': b(21, 'this'), 'L21d': b(21, 'past'), 'L21e': b(21, 'moms'),
 # line 22: the flap lifts by itself in Mom's hands
 'L22a': L0(22) - 0.04,
 # line 23: Mom's face; sepia: the same upstairs window long ago, a little girl in it
 'L23a': L0(23) - 0.06, 'L23b': b(23, 'that'),
 # line 24: Mom unfolds the note; the note; the two boxes
 'L24a': b(24, 'inside'), 'L24b': b(24, 'will'), 'L24c': b(24, 'tick'),
 # line 25: Dad behind the family; his face bright red; "You never answered"; THE HOLD on Mom and Dad
 'L25a': L0(25) - 0.04, 'L25b': b(25, 'bright'), 'L25c': b(25, 'you'), 'L25d': E(25, 'said') + 0.05,
 # line 26 (sepia): a boy of ten at our gate with a letter; the letter, no stamp; it comes through the mail slot; the house keeps it
 'L26a': b(26, 'he'), 'L26b': b(26, 'with'), 'L26c': b(26, 'he#2'), 'L26d': b(26, 'the'),
 # line 27: Dad bites the letter; he chews, guilty; Mabel knew first
 'L27a': b(27, 'dad'), 'L27b': b(27, 'he'), 'L27c': b(27, 'mabel'),
 # line 28: Mom takes the sister's crayon; a purple tick in YES
 'L28a': L0(28) - 0.06, 'L28b': b(28, 'she'),
 # line 29: Mom holds the note out to Dad, he sees the yes; sepia: the boy at the gate looks up at the house
 'L29a': L0(29) - 0.03, 'L29b': b(29, 'he#2'),
 # line 30 (the share moment): Mom's hand slips into Dad's; their faces; the family on the steps
 'L30a': L0(30) - 0.03, 'L30b': b(30, 'thirty'), 'L30c': b(30, 'ask'),
 # line 31: the sister's stamp desk, the town queues; a pile of crayon-stamped letters; Mrs. Pry, glum, with nothing to read
 'L31a': b(31, 'now'), 'L31b': b(31, 'a'), 'L31c': b(31, 'mrs'),
 # line 32: Dad writes at the kitchen table; the sister draws his stamps; Mom in the upstairs window today; three crayon stamps; THE LAST PICTURE = frame 0 (the loop)
 'L32a': b(32, 'every'), 'L32b': b(32, 'dad'), 'L32c': b(32, 'upstairs'), 'L32d': b(32, 'three'), 'L32e': b(32, 'all'),
}
C = {k: round(v, 3) for k, v in C.items()}; names = list(C); cuts = [C[n] for n in names]
assert all(b2 > a for a, b2 in zip(cuts, cuts[1:])), [(n, a, b2) for n, a, b2 in zip(names, cuts, cuts[1:]) if not b2 > a]
nxt = lambda n: (cuts + [END])[names.index(n) + 1]
R = lambda x: round(x, 3)
ev = dict(
 # F13: the series' music-box phrase (story 4's eight notes) at 0.0 s and again at the loop
 sig=[0.0, R(C['L32e'] + 0.1)],
 slide=[0.0, R(C['L07d'] + 0.1), R(C['L10b'] + 0.15), R(C['L26d'] + 0.1), R(C['L32e'] + 0.05)],          # paper sliding by itself
 comic=[R(E(3, 'chairs') + 0.05), R(E(4, 'fairy') + 0.05), R(E(5, 'notes') + 0.05), R(E(6, 'dad') + 0.05), R(E(8, 'teeth') + 0.05), R(E(9, 'disease') + 0.05), R(E(10, 'stiff') + 0.05), R(E(11, 'asleep') + 0.05), R(E(13, 'card') + 0.05), R(E(19, 'it#2') + 0.05), R(E(27, 'evidence') + 0.05)],
 chairs=[R(C['L03d'] + 0.2), R(C['L03d'] + 0.55), R(C['L15a'] + 0.25), R(C['L15a'] + 0.6), R(C['L15b'] + 0.2)],   # folding chairs clack open
 laugh=[R(C['L04b'] + 0.15), R(C['L04b'] + 1.25)],                                                    # the town laughs at the mayor's letter
 thumb=[R(C['L05a'] + d) for d in (0.35, 0.75, 1.1)],                                                 # Dad presses three stamps
 crayon=[[R(C['L06c'] + 0.1), 1.2], [R(C['L18a'] + 0.2), 1.2], [R(C['L28b'] + 0.15), 0.5], [R(C['L32b'] + 0.2), 0.9]],   # crayon on paper or wall: start, length
 shelfStir=[C['L07c'], R(C['L07c'] + 0.6)],
 flop=R(C['L08b'] + 0.55), snip=[R(C['L08e'] + 0.3), R(C['L08e'] + 0.62)], bite=[R(C['L08f'] + 0.35), R(C['L27a'] + 0.5), R(C['L27b'] + 0.3), R(C['L27b'] + 0.75)],
 freezerDrop=R(C['L10a'] + 0.6), freezerShut=R(C['L10a'] + 1.0), stiffTap=[R(C['L10c'] + 0.25), R(C['L10c'] + 0.6)],
 paws=[R(C['L11a'] + 0.1 + 0.2 * k) for k in range(5)], snore=[R(C['L06f'] + 0.25), R(C['L11c'] + 0.2), R(C['L11d'] + 0.15)],
 slot=R(C['L12a'] + 0.55), sniff=[R(C['L12c'] + 0.25), R(C['L12c'] + 0.6)], gulp=R(C['L13c'] + 0.55),
 sign=R(C['L14c'] + 0.12), murmur=[C['L15a'], C['L16c']], steps=[R(C['L15c'] + 0.15 + 0.3 * k) for k in range(3)],
 tongs=[R(C['L16a'] + 0.3), R(C['L04a'] + 0.2)], sing=R(T(16, 'no') - 0.02), gasp=R(C['L16d'] + 0.1),
 lick=R(T(19, 'licked') + 0.05), finger=[R(C['L20a'] + 0.5), R(C['L20b'] + 0.2)], cheer=[R(C['L20d']), R(C['L21b'])],
 glow=R(C['L21b'] + 0.1), whoosh=R(C['L21c'] + 0.05), catch=R(C['L21e'] + 0.25), open=R(C['L22a'] + 0.3), unfold=R(C['L24a'] + 0.4),
 hold=[R(E(25, 'said')), R(T(26, 'he') - 0.02)], warmStart=R(E(25, 'said') + 0.08), tensionEnd=R(C['L16d'] + 0.3),
 slotOld=R(C['L26c'] + 0.3), hand=R(C['L30a'] + 0.3), tick=R(C['L28b'] + 0.2),
 lowerThird=R(T(32, 'mabel') - 0.03), last=C['L32e'], endCard=END,
)
json.dump(dict(c=C, names=names, cuts=cuts, ev=ev, dur=DUR, end=END, last=round(LAST, 3)), open('cuts.json', 'w'), indent=0)
gaps = [(n, round(nxt(n) - C[n], 2)) for n in names]
print(len(names), 'shots | film', DUR, 's | last word ends', round(LAST, 2), f'({DUR - LAST:.2f} s before the end)')
print('shortest', min(gaps, key=lambda g: g[1]), '| longest', max(gaps, key=lambda g: g[1]), '| mean', round(DUR / len(names), 2), 's')
print('over 1.9 s:', [g for g in gaps if g[1] > 1.9], '| under 0.7 s:', [g for g in gaps if g[1] < 0.7])
print('words a second on the film:', round(sum(len(l['text'].split()) for l in LN) / DUR, 2))
if sys.argv[1:] == ['list']:
    for n, g in gaps: print(f'{n} {C[n]:6.2f} {g:4.2f}')
