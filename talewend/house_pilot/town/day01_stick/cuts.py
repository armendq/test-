"""cuts.py -> cuts.json: the one source of the cut list and the sound events, keyed to the word times of the voice (words.json)."""
import json
W = json.load(open('words.json')); DUR = 47.6
def T(block, word, nth=1, end=False):
    k = 0
    for w in W:
        if w['line'] == block and w['w'].strip('.,:').lower() == word.lower():
            k += 1
            if k == nth: return w['t1' if end else 't0']
    raise SystemExit(f'no word {block}:{word}#{nth}')
C = [('S01', 0.0), ('S02', 1.85), ('S03', T(2, 'comments') + 0.12), ('S04', T(2, 'No') - 0.03), ('S05', T(2, 'first', end=True) + 0.13 - 0.25), ('S06', T(3, 'The') - 0.04),
     ('S07', T(4, 'By') - 0.06), ('S08', T(4, 'He') - 0.04), ('S09', T(4, 'Mom') - 0.04), ('S10a', T(4, 'They') - 0.04), ('S10b', T(4, 'very') - 0.04),
     ('S11', T(5, 'Mrs') - 0.06), ('S12a', T(5, 'Mr') - 0.05), ('S12b', T(5, 'filed') - 0.04), ('S13', T(6, 'Then') - 0.05), ('S14', T(6, 'By') - 0.04), ('S15a', T(6, 'So') - 0.04), ('S15b', T(6, 'The', 2) - 0.04),
     ('S16', T(7, 'Only') - 0.06), ('S17', T(7, 'and') - 0.03), ('S18', T(8, 'A') - 0.06), ('S19', T(9, 'Mr') - 0.04), ('S19d', T(9, 'Approved') - 0.04), ('S20a', T(9, 'sunset') + 0.08), ('S20b', T(9, 'And') - 0.03),
     ('S21', T(10, 'Laws') - 0.08), ('S22', T(10, 'yours', end=True) + 0.02)]
k1 = T(2, 'first', end=True) + 0.13
EV = dict(knock1=k1, knock2=k1 + 0.3, spoken=T(3, 'spoken'), bonk1=T(4, 'not'), bonk2=T(4, 'door') - 0.1, bonk3=T(4, 'He') - 0.12, lock=T(4, 'locked'), stampBread=T(5, 'bread') - 0.05, drop=T(2, 'went'),
          heap=T(6, 'fetched'), fine=T(6, 'fined'), ticket=T(6, 'one'), coin=T(7, 'coin'), circle=T(7, 'read'), line=T(8, 'A'), lineEnd=T(9, 'Mr') - 0.06, lolly=T(9, 'lollipop'), again=T(9, 'form', 2), stampOk=T(9, 'Approved') + 0.04, sticky=T(9, 'sticky'), hand=T(10, 'Laws'), last=T(10, 'yours', end=True))
json.dump(dict(names=[n for n, _ in C], c={n: round(t, 3) for n, t in C}, cuts=[round(t, 3) for _, t in C], ev={k: round(v, 3) for k, v in EV.items()}, dur=DUR, end=DUR, last=round(EV['last'], 3)), open('cuts.json', 'w'), indent=1)
gaps = [(a[0], round(b[1] - a[1], 2)) for a, b in zip(C, C[1:] + [('end', DUR)])]
print(len(C), 'shots | mean', round(DUR / len(C), 2), 's | longest', max(gaps, key=lambda g: g[1]), '| shortest', min(gaps, key=lambda g: g[1])); print(gaps); print(EV)
