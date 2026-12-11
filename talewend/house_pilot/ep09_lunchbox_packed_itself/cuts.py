"""cuts.py -> cuts.json {c: {shot: time}, names, cuts, ev: {...}, dur, end, last}
ONE source for the cut list and the sound events of story 9, The Lunchbox That Packed Itself (story 8's cuts.py rewritten).
Every time is keyed to a word of the voice (timing.json), so the picture (film.js), the sound (audio.py) and the checks use the same seconds.
Shot names: L<line><letter>. NO end card: the last picture runs to the end of the film, the lower third starts on the last word
("dibs"), and the last picture ends in frame 0's framing (the narrator and her brother at the kitchen counter by day, the lunchbox between them), so a replay starts without a seam.
`python3 cuts.py list` prints every shot with its start and length. Rule (CONCEPT.md F12): a new picture every 1.2 to 1.5 s, none over 1.9 s."""
import json, sys
TM = json.load(open('timing.json')); W, EN, LN = TM['w'], TM['e'], TM['lines']
T = lambda l, w: W[f'{l}:{w}']; E = lambda l, w: EN[f'{l}:{w}']; L0 = lambda l: LN[l - 1]['t0']; L1 = lambda l: LN[l - 1]['t1']
LAST = E(16, 'dibs'); DUR = TM['dur']; END = DUR
b = lambda l, w, d=0.06: T(l, w) - d
C = {
 # line 1 (the rule): FRAME 0, the kitchen by day: the narrator and her brother (bike helmet) at the counter, faces to the camera, eyes wide; between them the old tin lunchbox with the gold rim packs itself (a sandwich hops in, the note flutters in). Then the school gate: Mr. Crumb bites a classmate's sandwich, the two watch in front
 'L01a': 0.0, 'L01b': b(1, 'tasted'),
 # line 2 (the catch): the kitchen: the cupboard door swings, the lunchbox slides out onto the counter (gold rim); the narrator and her sister gasp. Close: it packs itself (bread hops in, an apple rolls in, the lid snaps)
 'L02a': L0(2) - 0.03, 'L02b': b(2, 'lunchbox', 0.05),
 # line 3: the open lunchbox close: sandwich, apple, the folded note; the note unfolds in the narrator's hand: For my boy
 'L03a': L0(3) - 0.03, 'L03b': b(3, 'for'),
 # line 4: the brother hugs it and points at himself (dibs); Mr. Crumb at the school gate, napkin tucked in, fork up, licking his lips
 'L04a': L0(4) - 0.03, 'L04b': b(4, 'so'),
 # line 5: Mom shuts it in the freezer; she opens the freezer: the lunchbox open, hot soup steaming inside
 'L05a': L0(5) - 0.03, 'L05b': b(5, 'it#2'),
 # line 6: the sister draws a crayon mustache on its lid; Mabel carries it by the handle to Dad's shoes by the back door
 'L06a': L0(6) - 0.03, 'L06b': b(6, 'mabel'),
 # line 7: it hops into Dad's bag on the chair; Dad (coat on) slips it into the narrator's backpack
 'L07a': L0(7) - 0.03, 'L07b': b(7, 'dad'),
 # line 8: Dad at the counter packing four lunches in a row; Dad eats a crust, standing alone
 'L08a': L0(8) - 0.03, 'L08b': b(8, 'he'),
 # line 9: Monday, the school gate: the narrator holds out the lunchbox at Mr. Crumb's tasting table; close: Mr. Crumb raises his giant fork
 'L09a': L0(9) - 0.03, 'L09b': b(9, 'raised'),
 # line 10: the lunchbox SNAPS shut; it leaps over the gate and lands in Dad's arms on the sidewalk; THE HOLD: Dad opens it and reads the note, eyes wet
 'L10a': L0(10) - 0.03, 'L10b': b(10, 'jumped'), 'L10c': E(10, 'arms') + 0.04,
 # line 11 (sepia): Dad at ten at our gate, his mom hands him the lunchbox; her hand writes the note
 'L11a': b(11, 'dads'), 'L11b': b(11, 'his'),
 # line 12: Dad at the gate with the open lunchbox, the narrator and her brother look up at him; close: Dad, a tear and a smile
 'L12a': L0(12) - 0.03, 'L12b': b(12, 'nobody'),
 # line 13: Mr. Crumb lowers his fork, his face softens; Mr. Crumb alone on his bench with an empty napkin
 'L13a': L0(13) - 0.03, 'L13b': b(13, 'nobody'),
 # line 14: the kitchen at night under the lamp: we pack two lunches (the brother squashes a sandwich, Mom, Mabel); the sister writes the note in crayon
 'L14a': L0(14) - 0.03, 'L14b': b(14, 'my'),
 # line 15 (the share moment): the next morning at the gate: Dad opens the lunch we packed, the crayon note; Dad beams, the sister hugs his leg
 'L15a': L0(15) - 0.03, 'L15b': b(15, 'every'),
 # line 16: Mr. Crumb and Dad side by side at the gate, each holding a crayon note; THE LAST PICTURE: frame 0's kitchen, the brother reaches for the lunchbox (the loop)
 'L16a': L0(16) - 0.03, 'L16b': b(16, 'still', 0.0),
}
C = {k: round(v, 3) for k, v in C.items()}; names = list(C); cuts = [C[n] for n in names]
assert all(b2 > a for a, b2 in zip(cuts, cuts[1:])), [(n, a, b2) for n, a, b2 in zip(names, cuts, cuts[1:]) if not b2 > a]
nxt = lambda n: (cuts + [END])[names.index(n) + 1]
R = lambda x: round(x, 3)
ev = dict(
 sig=[0.0, R(C['L16b'] + 0.5)],                                                                      # F13: the series music-box phrase at 0.0 s and at the loop
 comic=[R(E(4, 'dibs') + 0.05), R(E(5, 'soup') + 0.05), R(E(6, 'mustache') + 0.05), R(E(7, 'mine') + 0.05), R(E(8, 'crusts') + 0.05), R(E(16, 'dibs') + 0.05)],
 hop=[R(C['L01a'] + 0.25), R(C['L02b'] + 0.25), R(C['L02b'] + 0.6), R(C['L07a'] + 0.35), R(C['L16b'] + 1.2)], lid=[R(C['L02b'] + 1.05), R(C['L03a'] + 0.1)], slide=R(C['L02a'] + 0.25),
 freezer=R(C['L05a'] + 0.35), freezerShut=R(C['L05a'] + 0.75), freezerOpen=R(C['L05b'] + 0.1), steam=R(C['L05b'] + 0.2), crayon=[R(C['L06a'] + 0.25), R(C['L06a'] + 0.75), R(C['L14b'] + 0.25), R(C['L14b'] + 0.7)],
 steps=[R(C['L06b'] + 0.1 + 0.3 * k) for k in range(4)], bag=R(C['L07a'] + 0.6), zip=R(C['L07b'] + 0.7), chomp=R(C['L08b'] + 0.5), snap=R(T(10, 'snapped')), leap=R(C['L10b'] + 0.1), land=R(E(10, 'arms') - 0.05),
 hold=[R(E(10, 'arms')), R(T(11, 'it') - 0.02)], warmStart=R(E(10, 'arms') + 0.08), tensionStart=R(C['L09a']), tensionEnd=R(C['L10b']), paper=[R(C['L03b'] + 0.1), R(C['L15a'] + 0.3)],
 lowerThird=R(T(16, 'dibs') - 0.03), last=C['L16b'], endCard=END,
)
json.dump(dict(c=C, names=names, cuts=cuts, ev=ev, dur=DUR, end=END, last=round(LAST, 3)), open('cuts.json', 'w'), indent=0)
gaps = [(n, round(nxt(n) - C[n], 2)) for n in names]
print(len(names), 'shots | film', DUR, 's | last word ends', round(LAST, 2), f'({DUR - LAST:.2f} s before the end)')
print('shortest', min(gaps, key=lambda g: g[1]), '| longest', max(gaps, key=lambda g: g[1]), '| mean', round(DUR / len(names), 2), 's')
print('over 1.9 s:', [g for g in gaps if g[1] > 1.9], '| under 0.7 s:', [g for g in gaps if g[1] < 0.7])
print('words a second on the film:', round(sum(len(l['text'].split()) for l in LN) / DUR, 2))
if sys.argv[1:] == ['list']:
    for n, g in gaps: print(f'{n} {C[n]:6.2f} {g:4.2f}')
