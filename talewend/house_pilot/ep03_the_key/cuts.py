"""cuts.py -> cuts.json {c: {shot: time}, names, cuts, ev: {...}, dur, end, last}
ONE source for the cut list and the sound events of story 3 (copied from story 2's cuts.py and rewritten for this film). Every time is keyed
to a word of the voice (timing.json), so the picture (film.js), the sound (audio.py) and the checks use the same seconds.
Shot names: L<line><letter>. There is NO end card (LEAD PLAN 11 b): the last picture runs to the end of the film, the lower third
starts on the word "click", and the last picture repeats frame 0's camera so a replay starts without a seam.
`python3 cuts.py list` prints every shot with its start and length. Rule (work order point 4): a new picture every 1.1 to 1.6 s,
none over 1.9 s except the hold after line 18."""
import json, sys
TM = json.load(open('timing.json')); W, EN, LN = TM['w'], TM['e'], TM['lines']
T = lambda l, w: W[f'{l}:{w}']; E = lambda l, w: EN[f'{l}:{w}']; L0 = lambda l: LN[l - 1]['t0']
LAST = E(22, 'click'); DUR = TM['dur']; END = DUR
C = {
 # line 1: frame 0 (the key at his keyhole), the key in the hall, it hops to his door
 'L01a': 0.0, 'L01b': T(1, 'a') - 0.06, 'L01c': T(1, 'after') - 0.06, 'L01d': T(1, 'into') - 0.06,
 # line 2: the house at midnight, the keeping shelves, the things wake, they go looking
 'L02a': T(2, 'that') - 0.06, 'L02b': T(2, 'everyone') - 0.06, 'L02c': T(2, 'after') - 0.06, 'L02d': T(2, 'went') - 0.06,
 # line 3: Dad and the key; the family shrugs; the front door, the shed, Dad's car
 'L03a': T(3, 'the') - 0.06, 'L03b': T(3, 'we') - 0.06, 'L03c': T(3, 'not') - 0.06, 'L03d': T(3, 'not#2') - 0.06, 'L03e': T(3, 'not#3') - 0.06,
 # line 4: the brother; scared of nothing; checking their window; his burglar theory at the table
 'L04a': T(4, 'my') - 0.06, 'L04b': T(4, 'and') - 0.06, 'L04c': T(4, 'he') - 0.06, 'L04d': T(4, 'he#2') - 0.06,
 # line 5: NIGHT 1, NIGHT 2, NIGHT 3 at his door
 'L05a': T(5, 'every') - 0.06, 'L05b': T(5, 'scratch#2') - 0.04, 'L05c': T(5, 'a') - 0.06,
 # line 6: Dad and the oil can: the front door, a window, the cat flap; the family on the stairs
 'L06a': T(6, 'dad') - 0.06, 'L06b': T(6, 'lock') - 0.04, 'L06c': T(6, 'even') - 0.06, 'L06d': T(6, 'we') - 0.06,
 # line 7: Mom and the freezer; midnight; the scratching on the stairs, closer
 'L07a': L0(7), 'L07b': T(7, 'mom#2') - 0.06, 'L07c': T(7, 'at') - 0.06, 'L07d': T(7, 'and') - 0.06, 'L07e': T(7, 'closer') - 0.06,
 # line 8: the sister knocks twice on her palm; the key knocks twice; very polite
 'L08a': T(8, 'my') - 0.06, 'L08b': T(8, 'first') - 0.06, 'L08c': T(8, 'very') - 0.06,
 # line 9: Mabel across his doorway; he steps over her; her eyes follow him
 'L09a': T(9, 'mabel') - 0.06, 'L09b': T(9, 'brothers') - 0.06, 'L09c': T(9, 'she') - 0.06,
 # line 10: his dark room; the handle turns from outside; his eyes
 'L10a': T(10, 'then') - 0.06, 'L10b': T(10, 'handle') - 0.06, 'L10c': T(10, 'outside') - 0.06,
 # line 11: he sits up and shouts; the empty hall
 'L11a': T(11, 'very') - 0.06, 'L11b': T(11, 'nobody') - 0.06,
 # line 12: the gap under his door; the key slides in
 'L12a': T(12, 'and') - 0.06, 'L12b': T(12, 'the') - 0.06,
 # line 13: the family bursts in; the bike helmet; the key at the wall; their faces
 'L13a': T(13, 'we') - 0.06, 'L13b': T(13, 'he') - 0.06, 'L13c': T(13, 'the') - 0.06, 'L13d': T(13, 'the#2') - 0.06,
 # line 14: Dad pulls the bed out; the wall; the keyhole no bigger than a button
 'L14a': T(14, 'dad') - 0.06, 'L14b': T(14, 'behind') - 0.06, 'L14c': T(14, 'no') - 0.06,
 # line 15: it fits; the little door opens; their faces
 'L15a': T(15, 'it') - 0.06, 'L15b': T(15, 'door') - 0.06, 'L15c': T(15, 'wall') - 0.1,
 # line 16: the niche; Dad unfolds the note; the note full frame, three pictures
 'L16a': T(16, 'an') - 0.06, 'L16b': T(16, 'note') - 0.06, 'L16c': T(16, 'this') - 0.06, 'L16d': T(16, 'next') - 0.06, 'L16e': T(16, 'it') - 0.06,
 # line 17: the helmet comes off
 'L17a': T(17, 'my') - 0.06,
 # line 18: the reprise of the window; his face; THE HOLD
 'L18a': T(18, 'the') - 0.06, 'L18b': T(18, 'for') - 0.06, 'L18c': T(18, 'the#2') - 0.06,
 # line 19: Mabel at his doorway; she leans on him
 'L19a': T(19, 'mabel') - 0.06, 'L19b': T(19, 'thats') - 0.06,
 # line 20: Dad checks the old night-light; the sister plugs it in; she holds his hand; don't tell
 'L20a': T(20, 'my') - 0.06, 'L20b': T(20, 'of') - 0.06, 'L20c': T(20, 'and') - 0.06, 'L20d': T(20, 'dont') - 0.06,
 # line 21: the window latch again, the sister beside him
 'L21a': T(21, 'some') - 0.06, 'L21b': T(21, 'lock') - 0.06, 'L21c': T(21, 'theyre') - 0.06,
 # line 22: the night-light years later; the dark hall; frame 0's door and keyhole again, one soft click (the loop)
 'L22a': T(22, 'mine') - 0.06, 'L22b': T(22, 'and') - 0.06, 'L22c': T(22, 'that#2') - 0.06,
}
C = {k: round(v, 3) for k, v in C.items()}; names = list(C); cuts = [C[n] for n in names]
assert all(b > a for a, b in zip(cuts, cuts[1:])), [(n, a, b) for n, a, b in zip(names, cuts, cuts[1:]) if not b > a]
nxt = lambda n: (cuts + [END])[names.index(n) + 1]
# ---- events (seconds). The film animates to these and the sound plays on them.
PER = 0.36                                                    # the key hops end over end: one hop every 0.36 s, it lands at 0.8 of the hop
hopSeg = [[C['L01c'] + 0.1, C['L01d']], [C['L01d'], C['L02a']], [C['L02d'] + 0.05, C['L03a']], [C['L07d'] + 0.05, C['L07e']], [C['L07e'], C['L08a'] - 0.1]]
hops = sorted(round(a + (k + 0.8) * PER, 3) for a, b in hopSeg for k in range(40) if a + (k + 0.8) * PER < b - 0.04)
click = round(E(22, 'click') + 0.12, 3); warm = round(E(18, 'dark') + 0.08, 3)
ev = dict(
 per=PER, hopSeg=hopSeg, hops=hops,
 scratch=[[0.0, round(C['L01b'], 3)], [round(C['L05a'] + 0.1, 3), round(C['L05b'] - 0.1, 3)], [round(C['L05b'] + 0.05, 3), round(C['L05c'] - 0.1, 3)], [round(C['L05c'] + 0.05, 3), round(C['L06a'], 3)], [round(C['L07e'] + 0.1, 3), round(C['L08a'], 3)], [round(C['L13c'] + 0.1, 3), round(C['L13d'] + 0.4, 3)], [round(C['L14b'] + 0.2, 3), round(C['L14c'] + 0.3, 3)]],
 scratchGain=[1.0, 0.45, 0.7, 1.0, 0.8, 0.9, 0.5],
 rimUp=round(C['L01b'] + 0.15, 3), shelfStir=[C['L02c'], round(C['L02c'] + 0.6, 3)],
 tryLock=[round(C['L03c'] + 0.3, 3), round(C['L03d'] + 0.3, 3), round(C['L03e'] + 0.35, 3)],
 latch=[round(C['L04c'] + 0.55, 3), round(C['L18a'] + 0.5, 3), round(C['L21b'] + 0.5, 3)],
 oil=[round(C['L06a'] + 0.55, 3), round(C['L06b'] + 0.5, 3), round(C['L06c'] + 0.45, 3)], catFlap=round(C['L06c'] + 0.75, 3), comic=[round(E(6, 'cat#2') + 0.06, 3), round(E(13, 'helmet') + 0.06, 3)],
 keyDrop=round(C['L07a'] + 1.05, 3), freezerSlam=round(C['L07c'] - 0.28, 3), freezerOpen=round(C['L07c'] + 0.12, 3), freezerHum=[round(C['L07c'] + 0.12, 3), round(C['L07d'] + 0.3, 3)],
 palm=[round(C['L08a'] + 0.62, 3), round(C['L08a'] + 0.92, 3)], knock=[round(C['L08b'] + 0.3, 3), round(C['L08b'] + 0.66, 3)],
 step=round(C['L09b'] + 0.45, 3), handle=[round(C['L10b'] + 0.08, 3), round(C['L10c'] + 0.2, 3)], thin=[round(C['L10a'] + 0.2, 3), round(C['L13a'], 3)],
 slide=[round(C['L12b'] + 0.25, 3), round(C['L12b'] + 0.95, 3)], burst=round(C['L13a'] + 0.08, 3), bedDrag=[round(C['L14a'] + 0.15, 3), round(C['L14a'] + 0.95, 3)],
 keyTurn=round(C['L15a'] + 0.55, 3), wallDoor=[round(C['L15b'] + 0.1, 3), round(C['L15b'] + 0.8, 3)], unfold=round(C['L16b'] + 0.3, 3), helmetOff=round(C['L17a'] + 0.25, 3),
 warmStart=warm, tailThumps=[round(C['L19a'] + d, 3) for d in (0.15, 0.4, 0.65, 0.9)], nlSwitch=round(C['L20b'] + 0.85, 3),
 click=click, lowerThird=round(T(22, 'click') - 0.03, 3), last=round(C['L22c'], 3), endCard=END,
)
json.dump(dict(c=C, names=names, cuts=cuts, ev=ev, dur=DUR, end=END, last=round(LAST, 3)), open('cuts.json', 'w'), indent=0)
gaps = [(n, round(nxt(n) - C[n], 2)) for n in names]
print(len(names), 'shots | film', DUR, 's | last word ends', round(LAST, 2), f'({DUR - LAST:.2f} s before the end)')
print('shortest', min(gaps, key=lambda g: g[1]), '| longest', max(gaps, key=lambda g: g[1]), '| mean', round(DUR / len(names), 2), 's')
print('over 1.9 s:', [g for g in gaps if g[1] > 1.9], '| under 0.8 s:', [g for g in gaps if g[1] < 0.8])
print('hops', len(hops), '| words a second on the film:', round(330 / DUR, 2))
if sys.argv[1:] == ['list']:
    for n, g in gaps: print(f'{n} {C[n]:6.2f} {g:4.2f}')
