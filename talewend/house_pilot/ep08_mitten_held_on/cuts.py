"""cuts.py -> cuts.json {c: {shot: time}, names, cuts, ev: {...}, dur, end, last}
ONE source for the cut list and the sound events of story 8, The Mitten That Held On (story 7's cuts.py rewritten).
Every time is keyed to a word of the voice (timing.json), so the picture (film.js), the sound (audio.py) and the checks use the same seconds.
Shot names: L<line><letter>. NO end card: the last picture runs to the end of the film, the lower third starts on the last word
("sniffles"), and the last picture ends in frame 0's framing (the narrator and her brother on the sunny sidewalk by the hedge, the mitten at her hand), so a replay starts without a seam.
`python3 cuts.py list` prints every shot with its start and length. Rule (CONCEPT.md F12): a new picture every 1.2 to 1.5 s, none over 1.9 s."""
import json, sys
TM = json.load(open('timing.json')); W, EN, LN = TM['w'], TM['e'], TM['lines']
T = lambda l, w: W[f'{l}:{w}']; E = lambda l, w: EN[f'{l}:{w}']; L0 = lambda l: LN[l - 1]['t0']; L1 = lambda l: LN[l - 1]['t1']
LAST = E(14, 'sniffles'); DUR = TM['dur']; END = DUR
b = lambda l, w, d=0.06: T(l, w) - d
C = {
 # line 1 (the rule): FRAME 0, the sunny sidewalk by our hedge: the narrator (backpack) and her brother (bike helmet), faces to the camera, the red mitten clasping her hand, he tugs, it tugs back toward the hedge; Mabel's tail wags out of the hedge. Then closer on the two and the mitten
 'L01a': 0.0, 'L01b': b(1, 'walked'),
 # line 2 (the catch): the porch by day, the mitten pops onto the doormat with the gold rim; her bare hand, the mitten takes it like a small hand
 'L02a': L0(2) - 0.03, 'L02b': b(2, 'it', 0.1),
 # line 3: Miss Snip at the crossing, whistle in her teeth; her narrow eyes; the baby rope: tiny children on a rope and one big kid
 'L03a': L0(3) - 0.03, 'L03b': b(3, 'holding'), 'L03c': b(3, 'back'),
 # line 4: the kitchen by day: Mom shuts the mitten in the freezer; she pulls out the ice tray, the mitten clamped on it
 'L04a': L0(4) - 0.03, 'L04b': b(4, 'it'),
 # line 5: the mitten clamped on the brother's nose, helmet on; the sister draws a crayon face on the mitten at the table
 'L05a': L0(5) - 0.03, 'L05b': b(5, 'my#2'),
 # line 6: the sidewalk: the mitten drags the narrator backwards toward the hedge; the hedge close, it rustles, a leaf falls, her face listening
 'L06a': L0(6) - 0.03, 'L06b': b(6, 'something'),
 # line 7: Mabel sits by the hedge, wagging; Dad at the gate with a mug, eyes sideways
 'L07a': L0(7) - 0.03, 'L07b': b(7, 'dad'),
 # line 8: the crossing on Monday: the narrator arrives, the mitten at her hand, Miss Snip raises her whistle; close: Miss Snip, one brow up
 'L08a': L0(8) - 0.03, 'L08b': b(8, 'raised'),
 # line 9: the mitten lets go and leaps; it dives into the corner hedge, the hedge shakes; Mom rises out of it, the mitten holding her hand, leaves in her hair; THE HOLD on Mom and the narrator
 'L09a': L0(9) - 0.03, 'L09b': b(9, 'dove'), 'L09c': b(9, 'came'), 'L09d': E(9, 'mom') + 0.04,
 # line 10: a morning before: the narrator walks, Mom's eyes over our hedge behind her; Mom crawls behind the corner hedge, a twig in her bun
 'L10a': L0(10) - 0.03, 'L10b': b(10, 'from'),
 # line 11 (sepia): Mom at eleven lets go of her own mother's hand at our gate, the mitten drops and the house keeps it; now: Mom looks at the mitten on her hand; the mitten reaches for the narrator's hand too
 'L11a': L0(11) - 0.03, 'L11b': b(11, 'she#2'), 'L11c': b(11, 'anymore'),
 # line 12: the next hedge rustles, an old woman with white hair peeks out and waves; Miss Snip lowers her whistle, blushes, waves the narrator across
 'L12a': L0(12) - 0.03, 'L12b': b(12, 'next'),
 # line 13 (the share moment): Mom hugs the narrator, the mitten round both their hands; their hands slowly part, the mitten stays with Mom
 'L13a': L0(13) - 0.03, 'L13b': b(13, 'go'),
 # line 14: the next morning, the narrator walks alone along our hedge; the hedge sniffles, Mom's eyes and her mittened hand wave; THE LAST PICTURE: frame 0's framing (the loop)
 'L14a': L0(14) - 0.03, 'L14b': b(14, 'the'), 'L14c': b(14, 'sniffles'),
}
C = {k: round(v, 3) for k, v in C.items()}; names = list(C); cuts = [C[n] for n in names]
assert all(b2 > a for a, b2 in zip(cuts, cuts[1:])), [(n, a, b2) for n, a, b2 in zip(names, cuts, cuts[1:]) if not b2 > a]
nxt = lambda n: (cuts + [END])[names.index(n) + 1]
R = lambda x: round(x, 3)
ev = dict(
 sig=[0.0, R(C['L14c'] + 0.45)],                                                                      # F13: the series music-box phrase at 0.0 s and at the loop
 comic=[R(E(3, 'rope') + 0.05), R(E(4, 'tray') + 0.05), R(E(5, 'nose') + 0.05), R(E(5, 'face') + 0.05), R(E(7, 'shopping') + 0.05), R(E(12, 'hedge') + 0.05)],
 rustle=[[R(C['L01a']), R(C['L01b'])], [R(C['L06b'] + 0.1), R(C['L07a'] + 0.2)], [R(C['L09b'] + 0.15), R(C['L09c'] + 0.4)], [R(C['L12a'] + 0.1), R(C['L12b'])], [R(C['L14b'] + 0.1), END]],
 sniff=[R(E(6, 'sniffled') - 0.05), R(E(14, 'sniffles') + 0.15)], pop=R(C['L02a'] + 0.35), grab=R(C['L02b'] + 0.3), freezer=R(C['L04a'] + 0.45), freezerShut=R(C['L04a'] + 0.95), ice=R(C['L04b'] + 0.35),
 honk=R(C['L05a'] + 0.35), crayon=[R(C['L05b'] + 0.25), R(C['L05b'] + 0.6)], whistle=R(C['L08a'] + 0.9), leap=R(C['L09a'] + 0.3), dive=R(C['L09b'] + 0.12), steps=[R(C['L14a'] + 0.12 + 0.36 * k) for k in range(4)],
 hold=[R(E(9, 'mom')), R(T(10, 'every') - 0.02)], warmStart=R(E(9, 'mom') + 0.08), tensionStart=R(C['L08a']), tensionEnd=R(C['L09c']),
 lowerThird=R(T(14, 'sniffles') - 0.03), last=C['L14c'], endCard=END,
)
json.dump(dict(c=C, names=names, cuts=cuts, ev=ev, dur=DUR, end=END, last=round(LAST, 3)), open('cuts.json', 'w'), indent=0)
gaps = [(n, round(nxt(n) - C[n], 2)) for n in names]
print(len(names), 'shots | film', DUR, 's | last word ends', round(LAST, 2), f'({DUR - LAST:.2f} s before the end)')
print('shortest', min(gaps, key=lambda g: g[1]), '| longest', max(gaps, key=lambda g: g[1]), '| mean', round(DUR / len(names), 2), 's')
print('over 1.9 s:', [g for g in gaps if g[1] > 1.9], '| under 0.7 s:', [g for g in gaps if g[1] < 0.7])
print('words a second on the film:', round(sum(len(l['text'].split()) for l in LN) / DUR, 2))
if sys.argv[1:] == ['list']:
    for n, g in gaps: print(f'{n} {C[n]:6.2f} {g:4.2f}')
