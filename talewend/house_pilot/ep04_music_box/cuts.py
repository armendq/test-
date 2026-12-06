"""cuts.py -> cuts.json {c: {shot: time}, names, cuts, ev: {...}, dur, end, last}
ONE source for the cut list and the sound events of story 4, The Music Box Nobody Wound (copied from story 3's cuts.py and rewritten).
Every time is keyed to a word of the voice (timing.json), so the picture (film.js), the sound (audio.py) and the checks use the same seconds.
Shot names: L<line><letter>. NO end card (LEAD PLAN 11 b): the last picture runs to the end of the film, the lower third starts on the
word "mouse", and the last picture repeats frame 0's camera, table, box and window so a replay starts without a seam.
`python3 cuts.py list` prints every shot with its start and length. Rule (work order point 6, CONCEPT.md F12): a new picture every
1.2 to 1.5 s, none over 1.9 s except the hold after line 23."""
import json, sys
TM = json.load(open('timing.json')); W, EN, LN = TM['w'], TM['e'], TM['lines']
T = lambda l, w: W[f'{l}:{w}']; E = lambda l, w: EN[f'{l}:{w}']; L0 = lambda l: LN[l - 1]['t0']; L1 = lambda l: LN[l - 1]['t1']
LAST = E(28, 'mouse'); DUR = TM['dur']; END = DUR
b = lambda l, w, d=0.06: T(l, w) - d
C = {
 # line 1: frame 0 (the box on the kitchen table, lid rising, the horn at the window); the town sign; the porch trumpet and the coin
 'L01a': 0.0, 'L01b': b(1, 'after'), 'L01c': b(1, 'a'),
 # line 2: the box in the hall at midnight; closer, its rim; the key that never turns; the lid opens by itself; the cylinder
 'L02a': L0(2) - 0.03, 'L02b': b(2, 'music'), 'L02c': b(2, 'nobody'), 'L02d': b(2, 'every'), 'L02e': b(2, 'played'),
 # line 3: the house at midnight; the keeping shelves; their things stir; the box's place is empty
 'L03a': L0(3) - 0.06, 'L03b': b(3, 'from'), 'L03c': b(3, 'after'), 'L03d': b(3, 'went'),
 # line 4: Mom drops the box into the freezer; frost on its lid, still playing; colder
 'L04a': b(4, 'mom'), 'L04b': b(4, 'it'), 'L04c': b(4, 'colder'),
 # line 5: Dad and the socks; sock after sock; the ball of socks still playing
 'L05a': L0(5), 'L05b': b(5, 'every'), 'L05c': b(5, 'it#2'),
 # line 6: the brother asleep in helmet and headphones; the sister twirls; Mabel howls; Mr. Hush writes a second line
 'L06a': b(6, 'my'), 'L06b': b(6, 'and'), 'L06c': b(6, 'my#2'), 'L06d': b(6, 'mabel'), 'L06e': b(6, 'high'), 'L06f': b(6, 'that'),
 # line 7: Mom at the sink opens her mouth to sing; her face mid-song; Mabel gets up and walks out
 'L07a': L0(7) - 0.06, 'L07b': b(7, 'couldnt'), 'L07c': b(7, 'mabel'),
 # line 8: Mr. Hush under our window, the street lamp behind; his face; horn up, pencil ready
 'L08a': L0(8) - 0.06, 'L08b': b(8, 'stood'), 'L08c': b(8, 'listening'),
 # line 9: his street of tidy houses with HUSH plaques; the plaques; our house, the only one without
 'L09a': b(9, 'mr'), 'L09b': b(9, 'he'), 'L09c': b(9, 'ours'),
 # line 10: he stamps a paper; the list of fines unrolls across the table, the family stares; he is the town
 'L10a': L0(10) - 0.04, 'L10b': b(10, 'and'), 'L10c': b(10, 'and#2'),
 # line 11: the list reaches the floor; the last line circled; Dad's face
 'L11a': b(11, 'by'), 'L11b': b(11, 'one'), 'L11c': b(11, 'cost'),
 # line 12: at her school desk; a classmate leans in to hear; the teacher leans closer and writes an A
 'L12a': b(12, 'at'), 'L12b': b(12, 'i'), 'L12c': b(12, 'teachers'),
 # line 13: in bed, eyes open, listening; the box downstairs playing; the cylinder; it halts mid-turn; it waits
 'L13a': b(13, 'but'), 'L13b': b(13, 'the'), 'L13c': b(13, 'every'), 'L13d': b(13, 'before'), 'L13e': b(13, 'like'),
 # line 14: her face, a small frown, remembering; closer
 'L14a': b(14, 'and'), 'L14b': b(14, 'knew'),
 # line 15: Friday midnight round the box; their faces; the horn at the glass; he licks his pencil
 'L15a': b(15, 'friday'), 'L15b': b(15, 'sat'), 'L15c': b(15, 'mr'), 'L15d': b(15, 'licked'),
 # line 16: the lid opens; Dad holds a biscuit for Mabel; the sister holds her breath; the brother holds his helmet
 'L16a': b(16, 'the'), 'L16b': b(16, 'dad'), 'L16c': b(16, 'my'), 'L16d': b(16, 'my#2'),
 # line 17: the cylinder stops at the same place; his tally stops one line short of HOUSE
 'L17a': b(17, 'then'), 'L17b': b(17, 'right'),
 # line 18: she leans down, eyes closed, in profile; her lips at the lid; the room silent; Mabel's ears do not move
 'L18a': b(18, 'i'), 'L18b': b(18, 'sang'), 'L18c': b(18, 'so'), 'L18d': b(18, 'even'),
 # line 19: the lid closes by itself, the rim fades
 'L19a': b(19, 'the'),
 # line 20: he shakes his horn; he taps it; the pencil over the empty line; his sour face
 'L20a': b(20, 'mr'), 'L20b': b(20, 'he'), 'L20c': b(20, 'his#2'), 'L20d': b(20, 'you'),
 # line 21: Mom in the doorway, tears, a hand on her chest; closer, her lips move with the last notes; the narrator turns
 'L21a': b(21, 'behind'), 'L21b': b(21, 'thats'), 'L21c': b(21, 'she'),
 # line 22: sepia: the grandmother winds the box by a little bed under the same window; her hands and the key; little Mom sings back
 'L22a': b(22, 'her'), 'L22b': b(22, 'every'), 'L22c': b(22, 'little'),
 # line 23: Mom in the doorway; the window then (sepia) and now; the first night; the freezer again; THE HOLD on Mom's face
 'L23a': b(23, 'mom'), 'L23b': b(23, 'she'), 'L23c': b(23, 'first'), 'L23d': b(23, 'it'), 'L23e': b(23, 'thats'), 'L23f': E(23, 'freezer') + 0.05,
 # line 24: Mom smiles through tears; sepia: young Mom hums over a crib; the baby's hand on her finger; the narrator understands
 'L24a': L0(24) - 0.12, 'L24b': b(24, 'but'), 'L24c': b(24, 'every'), 'L24d': b(24, 'until'),
 # line 25: Dad at the gate in daylight pointing at the house; Mom behind him smiling
 'L25a': b(25, 'and'), 'L25b': b(25, 'chose'),
 # line 26: the box on her shelf in warm light; Mom and the narrator side by side, hand in hand
 'L26a': b(26, 'some'), 'L26b': b(26, 'lifetime'),
 # line 27: Mom winds the box at the table, the narrator beside her; the street lamp outside turns to its night glow; she sings the end
 'L27a': b(27, 'now'), 'L27b': b(27, 'one'), 'L27c': b(27, 'i'),
 # line 28: Mr. Hush under our window; his face, hearing nothing; THE LAST PICTURE = frame 0 (the loop)
 'L28a': b(28, 'mr'), 'L28b': b(28, 'window'), 'L28c': b(28, 'is'),
}
C = {k: round(v, 3) for k, v in C.items()}; names = list(C); cuts = [C[n] for n in names]
assert all(b2 > a for a, b2 in zip(cuts, cuts[1:])), [(n, a, b2) for n, a, b2 in zip(names, cuts, cuts[1:]) if not b2 > a]
nxt = lambda n: (cuts + [END])[names.index(n) + 1]
# ---- the melody (eight notes, original): every midnight phrase plays notes 1 to 5 and stops (the last three missing) until line 18.
# Each entry: [start, note gap in seconds, how many notes, style]. style: box (clear), slow (frost: slower, duller), sock (muffled), far (downstairs), soft
R = lambda x: round(x, 3)
mel = [
 [0.0, 0.24, 5, 'box'], [R(C['L01b'] + 0.12), 0.24, 5, 'soft'],                         # frame 0 and line 1
 [R(C['L02d'] + 0.12), 0.26, 5, 'box'],                                                  # line 2: the lid opens by itself
 [R(C['L04b'] + 0.05), 0.36, 5, 'slow'],                                                 # line 4: in the freezer, slower and colder
 [R(C['L05c'] + 0.05), 0.25, 5, 'sock'],                                                 # line 5: through the socks
 [R(C['L06a'] + 0.2), 0.26, 5, 'far'], [R(C['L06d'] + 0.05), 0.26, 5, 'box'],           # line 6: the brother, Mabel howls the high notes
 [R(C['L13b'] + 0.1), 0.27, 5, 'far'], [R(C['L13c'] + 0.25), 0.3, 5, 'box'],            # line 13: downstairs; the cylinder halts mid-turn
 [R(C['L16a'] + 0.35), 0.85, 5, 'box'],                                                  # line 16: Friday, slow notes; the sixth never comes (line 17)
]
full = [R(C['L18b'] + 0.02), 0.34]                                                       # line 18: notes 1..5 already played; she sings 6..8 (hummed tone)
hums = [[R(C['L22c'] + 0.25), 0.3, 'sepia'], [R(C['L24b'] + 0.3), 0.32, 'sepia'], [R(C['L27c'] + 0.12), 0.3, 'warm']]   # the sung end: little Mom, Mom over the crib, the narrator now
loopMel = [R(C['L28c'] + 0.08), 0.24, 5, 'box']                                          # the loop: the box starts again as in frame 0
ev = dict(
 mel=mel, full=full, hums=hums, loopMel=loopMel,
 wind=[R(C['L22b'] + 0.1), R(C['L27a'] + 0.25)],
 trumpet=R(C['L01c'] + 0.25), coin=R(C['L01c'] + 0.7),
 lidUp2=R(C['L02d'] + 0.05), shelfStir=[C['L03c'], R(C['L03c'] + 0.6)],
 freezerDrop=R(C['L04a'] + 0.55), freezerSlam=R(C['L04a'] + 1.25),
 comic=[R(E(4, 'colder') + 0.06), R(E(5, 'them') + 0.06), R(E(6, 'extra') + 0.06), R(E(7, 'room') + 0.06)],
 socks=[R(C['L05a'] + d) for d in (0.3, 0.75, 1.2)] + [R(C['L05b'] + d) for d in (0.25, 0.6, 0.95)],
 howl=[R(C['L06d'] + 0.2), R(C['L06e'] + 0.5)], twirl=R(C['L06c'] + 0.2),
 scribble=[R(C['L06f'] + 0.25), R(C['L15d'] + 0.7), R(C['L17b'] + 0.1)], lick=R(C['L15d'] + 0.25),
 tally=[R(C['L16a'] + 0.25 + 0.3 * k) for k in range(5)],
 mabelSteps=[R(C['L07c'] + 0.15 + 0.32 * k) for k in range(3)],
 stamp=R(C['L10a'] + 0.55), unroll=[R(C['L10b'] + 0.1), R(C['L11a'] + 1.0)],
 chalk=R(C['L12c'] + 0.75), hornTap=[R(C['L20b'] + 0.2), R(C['L20b'] + 0.45)], hornShake=[R(C['L20a'] + 0.2), R(C['L20a'] + 0.9)],
 lidClose=R(C['L19a'] + 0.2), lidOpen=R(C['L16a'] + 0.05), stop=R(C['L17a'] + 0.05),
 lampOn=R(C['L27b'] + 0.4), hold=[R(E(23, 'freezer')), R(T(24, 'she') - 0.02)],
 warmStart=R(E(23, 'freezer') + 0.08), thin=[R(C['L17a']), R(C['L19a'] + 1.6)], tensionEnd=R(C['L17a'] + 0.4),
 lowerThird=R(T(28, 'mouse') - 0.03), last=C['L28c'], endCard=END,
)
json.dump(dict(c=C, names=names, cuts=cuts, ev=ev, dur=DUR, end=END, last=round(LAST, 3)), open('cuts.json', 'w'), indent=0)
gaps = [(n, round(nxt(n) - C[n], 2)) for n in names]
print(len(names), 'shots | film', DUR, 's | last word ends', round(LAST, 2), f'({DUR - LAST:.2f} s before the end)')
print('shortest', min(gaps, key=lambda g: g[1]), '| longest', max(gaps, key=lambda g: g[1]), '| mean', round(DUR / len(names), 2), 's')
print('over 1.9 s:', [g for g in gaps if g[1] > 1.9], '| under 0.8 s:', [g for g in gaps if g[1] < 0.8])
print('words a second on the film:', round(sum(len(l['text'].split()) for l in LN) / DUR, 2))
if sys.argv[1:] == ['list']:
    for n, g in gaps: print(f'{n} {C[n]:6.2f} {g:4.2f}')
