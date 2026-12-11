"""cuts.py -> cuts.json: the one source of the cut list and the sound events of Day 5, keyed to the voice (lines.json block times, words.json word times).
Y17: 8 to 13 shots, average 3.5 to 5 s, no shot under 2.0 s, each shot held until its action reads."""
import json
W = json.load(open('words.json')); LJ = {l['i']: l for l in json.load(open('lines.json'))}; DUR = round(LJ[16]['t1'] + 1.55, 1)
def T(block, word, nth=1, end=False):
    k = 0
    for w in W:
        if w['line'] == block and w['w'].strip('.,:?!').lower() == word.lower():
            k += 1
            if k == nth: return w['t1' if end else 't0']
    raise SystemExit(f'no word {block}:{word}#{nth}')
L0 = lambda n: LJ[n]['t0']; L1 = lambda n: LJ[n]['t1']
C = [('S01', 0.0), ('S02', 2.0), ('S03', L0(3) - 0.08), ('S04', L0(5) - 0.06), ('S05', L0(6) - 0.06), ('S06', L0(8) - 0.08), ('S07', L0(9) - 0.08),
     ('S08', L0(10) - 0.08), ('S09', L0(11) - 0.08), ('S10', L0(13) - 0.08), ('S11', L0(14) - 0.1), ('S12', L0(15) - 0.08), ('S13', L0(16) - 0.08)]
k1 = L1(3) + 0.12
EV = dict(dillLook=T(2, 'paperwork') - 0.2, knock1=k1, knock2=k1 + 0.3, mayor=T(4, 'mayor'), picked=T(4, 'picked'), spoken=T(5, 'spoken'), spokenEnd=T(5, 'spoken', end=True) + 0.03,
          door=T(6, 'door'), bump=T(7, 'fit'), back=T(7, 'through'), outside=T(8, 'outside'), tea=T(9, 'tea'), reach=T(9, 'morning'),
          straw=T(10, 'straw'), sip=T(10, 'straw', end=True) + 0.05, melon=T(11, 'watermelon'), lift=T(12, 'would'), wobble=T(12, 'go'), setDown=T(12, 'head', end=True),
          asked=T(13, 'asked'), bend=T(13, 'bend'), down=T(13, 'down', end=True),
          line=L0(14), lineEnd=L0(15) - 0.1, grin=L0(14) + 0.6, walk=L0(15), hands=T(15, 'hands'), hand=T(16, 'Law'), last=T(16, 'yours', end=True))
json.dump(dict(names=[n for n, _ in C], c={n: round(t, 3) for n, t in C}, cuts=[round(t, 3) for _, t in C], ev={k: round(v, 3) for k, v in EV.items()}, dur=DUR, end=DUR, last=round(EV['last'], 3)), open('cuts.json', 'w'), indent=1)
gaps = [(a[0], round(b[1] - a[1], 2)) for a, b in zip(C, C[1:] + [('end', DUR)])]
print(len(C), 'shots | mean', round(DUR / len(C), 2), 's | longest', max(gaps, key=lambda g: g[1]), '| shortest', min(gaps, key=lambda g: g[1])); print(gaps); print({k: round(v, 2) for k, v in EV.items()})
