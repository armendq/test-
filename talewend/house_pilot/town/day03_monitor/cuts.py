"""cuts.py -> cuts.json: the one source of the cut list and the sound events of Day 3, keyed to the word times of the voice (words.json).
Y17: 8 to 13 shots, average 3.5 to 5 s, no shot under 2.0 s, each shot held until its action reads."""
import json
W = json.load(open('words.json')); DUR = 48.4
def T(block, word, nth=1, end=False):
    k = 0
    for w in W:
        if w['line'] == block and w['w'].strip('.,:?!').lower() == word.lower():
            k += 1
            if k == nth: return w['t1' if end else 't0']
    raise SystemExit(f'no word {block}:{word}#{nth}')
C = [('S01', 0.0), ('S02', 2.0), ('S03', T(2, 'In') - 0.08), ('S04', T(3, 'The') - 0.06), ('S05', T(4, 'Mr') - 0.08), ('S06', T(5, 'so') - 0.06),
     ('S07', T(6, 'Dad') - 0.06), ('S08', T(7, 'His') - 0.08), ('S09', T(8, 'The') - 0.06), ('S10', T(9, 'The') - 0.1), ('S11', T(11, 'Mr') - 0.2),
     ('S12', T(12, 'Mom') - 0.17), ('S13', T(13, 'Law') - 0.12)]
k1 = T(2, 'law', end=True) + 0.1
EV = dict(momBrow=2.35, knock1=k1, knock2=k1 + 0.3, spoken=T(3, 'spoken'), spokenEnd=T(3, 'spoken', end=True) + 0.03,
          measure=T(4, 'measured'), gusPat=T(4, 'biggest'), tooBig=T(5, 'Too'), turn=T(5, 'turned'), edge=T(5, 'sideways'), approved=T(5, 'Approved'),
          dadUp=C[6][1] + 0.15, squint=T(6, 'Reading'), glassUp=T(7, 'magnifying') - 0.25, glassIn=T(7, 'glass'), enormous=T(7, 'enormous'),
          lookUp=T(8, 'read'), lookBack=T(8, 'again'), line=T(9, 'The'), lineEnd=T(10, 'He') - 0.1, lizUp=T(10, 'He') - 0.75, lick=T(10, 'lizard'),
          stampLegal=T(11, 'Legal') - 0.1, cross=T(12, 'read') + 0.1, cross1=T(12, 'twice', end=True), stroke=T(12, 'lizard') - 0.1,
          hand=T(13, 'Law'), last=T(13, 'yours', end=True))
json.dump(dict(names=[n for n, _ in C], c={n: round(t, 3) for n, t in C}, cuts=[round(t, 3) for _, t in C], ev={k: round(v, 3) for k, v in EV.items()}, dur=DUR, end=DUR, last=round(EV['last'], 3)), open('cuts.json', 'w'), indent=1)
gaps = [(a[0], round(b[1] - a[1], 2)) for a, b in zip(C, C[1:] + [('end', DUR)])]
print(len(C), 'shots | mean', round(DUR / len(C), 2), 's | longest', max(gaps, key=lambda g: g[1]), '| shortest', min(gaps, key=lambda g: g[1])); print(gaps); print({k: round(v, 2) for k, v in EV.items()})
