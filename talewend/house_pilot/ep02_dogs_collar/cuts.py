"""cuts.py -> cuts.json {c: {shot: time}, names, cuts, ev: {...}, dur, end, last}
ONE source for the cut list and the sound events of story 2. Every time is keyed to a word of the voice (timing.json), so the
picture (film.js reads cuts.json), the sound (audio.py reads cuts.json) and the checks all use the same seconds.
Shot names: L<line><letter>. END is the start of the end card, DUR the film length.
Also prints the check of work order point 10b: no picture over 2.0 s except the hold after line 15 and the last picture."""
import json
TM = json.load(open('timing.json')); W, EN, LN = TM['w'], TM['e'], TM['lines']
T = lambda l, w: W[f'{l}:{w}']; E = lambda l, w: EN[f'{l}:{w}']; L0 = lambda l: LN[l - 1]['t0']
LAST = E(20, 'her#2'); END = round(LAST + 1.3, 3); DUR = TM['dur']
C = {
 # line 1: frame 0, the collar, three places, each closer
 'L01a': 0.0, 'L01b': T(1, 'one') - 0.06, 'L01c': T(1, 'a') - 0.04, 'L01d': T(1, 'and') - 0.06, 'L01e': T(1, 'the') - 0.08, 'L01f': T(1, 'closer') - 0.06,
 # line 2: the house, the keeping shelves, the things go looking
 'L02a': T(2, 'that') - 0.06, 'L02b': T(2, 'everyone') - 0.06, 'L02c': T(2, 'after') - 0.06, 'L02d': T(2, 'went') - 0.06,
 # line 3: the tag, Mabel, the chewed collars
 'L03a': T(3, 'the') - 0.05, 'L03b': T(3, 'our') - 0.06, 'L03c': T(3, 'a') - 0.05, 'L03d': T(3, 'chewed') - 0.06, 'L03e': T(3, 'collar') - 0.06,
 # line 4: the brother's ghost dog
 'L04a': T(4, 'my') - 0.06, 'L04b': T(4, 'ghost') - 0.06, 'L04c': T(4, 'and') - 0.1,
 # line 5: the door, the scratching, Mabel backs away
 'L05a': T(5, 'at') - 0.04, 'L05b': T(5, 'door') - 0.06, 'L05c': T(5, 'at#2') - 0.04, 'L05d': T(5, 'behind') - 0.04, 'L05e': T(5, 'mabel') - 0.06,
 # line 6: the bed has moved
 'L06a': L0(6), 'L06c': T(6, 'halfway') - 0.06,
 # line 7: the trap
 'L07a': T(7, 'my') - 0.1, 'L07b': T(7, 'from') - 0.05, 'L07c': T(7, 'sausage') - 0.04, 'L07d': T(7, 'he') - 0.06,
 # line 8: the note
 'L08a': T(8, 'my') - 0.08, 'L08b': T(8, 'pepper') - 0.04, 'L08c': T(8, 'please') - 0.06,
 # line 9: the tin, the freezer, the camp, the belt
 'L09a': T(9, 'that') - 0.1, 'L09b': T(9, 'in') - 0.04, 'L09c': T(9, 'in#2') - 0.04, 'L09d': T(9, 'we') - 0.04, 'L09e': T(9, 'i') - 0.04, 'L09f': T(9, 'with') - 0.04, 'L09g': T(9, 'nothing') - 0.06, 'L09h': T(9, 'without') - 0.04,
 # line 10: midnight, the freezer, the flashlight, the dark
 'L10a': T(10, 'at') - 0.06, 'L10b': T(10, 'the') - 0.04, 'L10d': T(10, 'the#2') - 0.02, 'L10e': T(10, 'in') - 0.02, 'L10f': T(10, 'then') - 0.02,
 # line 11: the light comes back, the collar is on, she walks out
 'L11a': T(11, 'the') - 0.02, 'L11b': T(11, 'fastened') - 0.06, 'L11c': T(11, 'and') - 0.04, 'L11d': T(11, 'with') - 0.06,
 # line 12: to the door
 'L12a': T(12, 'straight') - 0.06, 'L12b': T(12, 'she') - 0.06,
 # line 13: the porch, the broken pane, the poster
 'L13a': T(13, 'dad') - 0.06, 'L13b': T(13, 'a') - 0.04, 'L13c': T(13, 'a#2') - 0.04, 'L13d': T(13, 'and') - 0.04, 'L13e': T(13, 'an') - 0.06, 'L13f': T(13, 'on') - 0.1,
 # line 14: the poster
 'L14a': T(14, 'lost') - 0.08, 'L14c': T(14, 'ran') - 0.06,
 # line 15: the name, and the hold
 'L15a': T(15, 'my') - 0.06, 'L15b': T(15, 'pepper') - 0.08, 'L15c': T(15, 'and') - 0.02, 'L15d': T(15, 'like') - 0.02, 'L15e': T(15, 'from') - 0.02, 'L15f': E(15, 'away') + 0.08,
 # line 16: the owner
 'L16a': T(16, 'had') - 0.02, 'L16b': T(16, 'there') - 0.06,
 # line 17: the memory
 'L17a': L0(17) - 0.06, 'L17b': T(17, 'and') - 0.04, 'L17c': T(17, 'see') - 0.02, 'L17d': T(17, 'she') - 0.04, 'L17e': T(17, 'refused') - 0.04,
 # lines 18 to 20
 'L18a': L0(18), 'L19a': L0(19) - 0.1, 'L19b': T(19, 'chewed') - 0.04,
 'L20a': L0(20) - 0.03, 'L20b': T(20, 'pepper') - 0.06, 'L20c': T(20, 'she') - 0.04, 'L20d': LAST + 0.08,
}
C = {k: round(v, 3) for k, v in C.items()}; names = list(C); cuts = [C[n] for n in names]
assert all(b > a for a, b in zip(cuts, cuts[1:])), [(n, a, b) for n, a, b in zip(names, cuts, cuts[1:]) if not b > a]
nxt = lambda n: (cuts + [END])[names.index(n) + 1]
# ---- events (seconds). The film animates to these and the sound plays on them.
PER = 0.42                                                    # the collar's inchworm: one hop every 0.42 s, it lands at 0.8 of the hop
crawl = [[C['L01a'], C['L01b'], -0.2], [C['L01c'] + 0.45, C['L01d'], 0], [C['L01d'], C['L01e'], -0.1], [C['L01e'], C['L01f'], -0.1], [C['L01f'], C['L02a'], -0.1], [C['L02d'], C['L03a'], -0.1], [C['L04c'], C['L05a'], -0.1], [C['L08c'] + 0.1, C['L09a'], 0]]
hops = sorted(round(a + off + (k + 0.8) * PER, 3) for a, b, off in crawl for k in range(40) if a <= a + off + (k + 0.8) * PER < b - 0.05)
click = round(E(10, 'click') + 0.2, 3)
ev = dict(
 per=PER, crawl=crawl, hops=hops,
 tagJingle=[round(x, 3) for x in (C['L01b'] + 0.25, C['L01c'] + 0.15, C['L03a'] + 0.2, C['L03a'] + 0.75, C['L09a'] + 0.35, C['L09a'] + 0.75, C['L11b'] + 0.2, C['L11b'] + 0.7, C['L16a'] + 0.3)],
 shelfStir=[C['L02c'], C['L02d'] + 0.3],
 scratch=[[round(C['L05c'] + 0.05, 3), round(C['L05e'] + 0.35, 3)], [round(C['L12b'] + 0.25, 3), round(C['L13b'], 3)]],
 bedDrag=[round(C['L06a'] + 0.05, 3), round(C['L06a'] + 0.75, 3)],
 gaspCut=C['L06c'],
 spoon=round(C['L07a'] + 0.55, 3), basketDrop=round(C['L07c'] + 0.12, 3), basketLift=round(C['L07d'] + 0.12, 3), comic=[round(T(7, 'dad') + 0.05, 3), round(T(8, 'different') - 0.02, 3)],
 crayon=[round(C['L08a'] + 0.1, 3), round(C['L08c'] - 0.08, 3)],
 tinDrop=round(C['L09a'] + 0.95, 3), tinShut=round(C['L09b'] + 0.14, 3), tinRattle=[round(C['L09b'] + 0.3, 3), round(C['L09c'], 3)], freezerSlam=round(C['L09c'] + 0.4, 3),
 cloth=[round(C['L09e'] + 0.4, 3), round(C['L09f'] + 0.55, 3)],
 freezerOpen=round(C['L10b'] + 0.06, 3), freezerHum=[round(C['L10b'] + 0.06, 3), round(C['L10d'] + 0.7, 3)], lidPop=round(C['L10b'] + 0.58, 3),
 flashFlicker=[round(C['L10d'] + 0.12, 3), round(C['L10d'] + 0.6, 3)], flashDie=round(C['L10d'] + 0.64, 3),
 dark=[round(C['L10d'] + 0.7, 3), round(C['L11a'] + 0.24, 3)], darkJingle=[round(C['L10e'] + 0.1, 3), round(T(10, 'then') - 0.02, 3)], click=click, claws=[round(click + 0.18, 3), round(C['L11a'] - 0.1, 3)],
 flashShake=[round(C['L11a'] + 0.02, 3), round(C['L11a'] + 0.24, 3)], flashOn=round(C['L11a'] + 0.26, 3),
 paws=[[round(C['L11c'] + 0.35, 3), round(C['L11d'], 3)], [round(C['L12a'], 3), round(C['L12b'] + 0.15, 3)]], tiptoe=[round(C['L11d'] + 0.1, 3), round(C['L12a'], 3)], sit=round(C['L12b'] + 0.3, 3),
 knob=round(C['L13a'] + 0.32, 3), doorCreak=[round(C['L13b'], 3), round(C['L13b'] + 0.7, 3)], wind=[round(C['L13b'], 3), round(C['L15c'], 3)], glass=round(C['L13c'] + 0.3, 3),
 posterFlap=[round(C['L13e'], 3), round(C['L14a'] + 0.25, 3)],
 tailThumps=[round(C['L15d'] + d, 3) for d in (0.1, 0.36, 0.62, 0.88)],
 warmStart=round(C['L15f'], 3), tear=round(C['L15f'] + 0.55, 3), sideEye=round(T(18, 'chose') - 0.1, 3),
 rain=[round(C['L17a'], 3), round(C['L17b'] + 0.25, 3)], penDoor=round(C['L17b'] + 0.25, 3),
 boxSlide=[round(C['L19a'] + 0.1, 3), round(C['L19a'] + 0.75, 3)], sunrise=round(C['L20b'], 3), last=round(C['L20d'], 3), endCard=END,
)
json.dump(dict(c=C, names=names, cuts=cuts, ev=ev, dur=DUR, end=END, last=round(LAST, 3)), open('cuts.json', 'w'), indent=0)
gaps = [(n, round(nxt(n) - C[n], 2)) for n in names]
print(len(names), 'shots and the end card | film', DUR, 's | last word ends', round(LAST, 2), '| end card at', END, f'({END - LAST:.2f} s after the last word)')
print('shortest', min(gaps, key=lambda g: g[1]), '| longest', max(gaps, key=lambda g: g[1]), '| mean', round(END / len(names), 2), 's')
print('over 2.0 s:', [g for g in gaps if g[1] > 2.0], '| under 0.7 s:', [g for g in gaps if g[1] < 0.7])
print('hops', len(hops), '| words a second on the film:', round(332 / DUR, 2))
if __name__ == '__main__' and __import__('sys').argv[1:] == ['list']:
    for n, g in gaps: print(f'{n} {C[n]:6.2f} {g:4.2f}')
