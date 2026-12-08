"""cuts.py -> cuts.json: the one source of the cut list and the sound events of Day 2, keyed to the word times of the voice (words.json)."""
import json
W = json.load(open('words.json')); DUR = 39.2
def T(block, word, nth=1, end=False):
    k = 0
    for w in W:
        if w['line'] == block and w['w'].strip('.,:').lower() == word.lower():
            k += 1
            if k == nth: return w['t1' if end else 't0']
    raise SystemExit(f'no word {block}:{word}#{nth}')
C = [('S01', 0.0), ('S02', 1.75), ('S03', T(2, 'top') - 0.1), ('S04', T(2, 'next') - 0.05), ('S05', T(3, 'The') - 0.04), ('S06', T(4, 'And') - 0.06),
     ('S07', T(4, 'The') - 0.06), ('S08', T(5, 'Mr') - 0.08), ('S09', T(5, 'Bulb') - 0.06), ('S10', T(5, 'The') + 0.12), ('S11', T(6, 'The') - 0.06), ('S12', T(6, 'So') - 0.06),
     ('S13', T(7, 'A') - 0.08), ('S14', T(8, 'He') - 0.06), ('S15', T(8, 'Mr') - 0.06), ('S16', T(8, 'Bulb', 2) - 0.06), ('S17', T(8, 'smallest') - 0.05), ('S18', T(8, 'nobody') - 0.06),
     ('S19', T(9, 'Dad') - 0.08), ('S20', T(9, 'His', 2) - 0.06), ('S21', T(10, 'Laws') - 0.08), ('S22', T(10, 'yours', end=True) + 0.02)]
k1 = T(2, 'law', end=True) + 0.1
EV = dict(momPop=2.08, knock1=k1, knock2=k1 + 0.3, spoken=T(3, 'spoken'), spokenEnd=T(3, 'spoken', end=True) + 0.03, pellOn=T(4, 'lights'), gusOn=T(4, 'idea'), bushOn=T(4, 'idea', 2) - 0.12, point=T(4, 'idea', 2) + 0.12,
          tap=T(5, 'Bulb') - 0.25, stampNone=T(5, 'none') - 0.12, flash0=T(5, 'lit'), flash1=T(5, 'times', end=True), dinner=T(5, 'dinner') - 0.15,
          line=T(7, 'A'), lineEnd=T(8, 'He') - 0.08, swapOut=T(8, 'swapped'), swapIn=T(8, 'bulb') + 0.05, squint=T(8, 'checked'), stampLegal=T(8, 'unknown') - 0.06,
          dadPoint=T(9, 'his'), momRaise=T(9, 'bulb') - 0.1, momOn=T(9, 'disagrees') + 0.05, hand=T(10, 'Laws'), last=T(10, 'yours', end=True))
json.dump(dict(names=[n for n, _ in C], c={n: round(t, 3) for n, t in C}, cuts=[round(t, 3) for _, t in C], ev={k: round(v, 3) for k, v in EV.items()}, dur=DUR, end=DUR, last=round(EV['last'], 3)), open('cuts.json', 'w'), indent=1)
gaps = [(a[0], round(b[1] - a[1], 2)) for a, b in zip(C, C[1:] + [('end', DUR)])]
print(len(C), 'shots | mean', round(DUR / len(C), 2), 's | longest', max(gaps, key=lambda g: g[1]), '| shortest', min(gaps, key=lambda g: g[1])); print(gaps); print({k: round(v, 2) for k, v in EV.items()})
