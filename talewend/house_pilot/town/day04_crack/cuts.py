"""cuts.py -> cuts.json: the one source of the cut list and the sound events of Day 4, keyed to the voice (lines.json block times, words.json word times).
Y17: 8 to 13 shots, average 3.5 to 5 s, no shot under 2.0 s, each shot held until its action reads."""
import json
W = json.load(open('words.json')); LJ = {l['i']: l for l in json.load(open('lines.json'))}; DUR = round(LJ[14]['t1'] + 1.55, 1)
def T(block, word, nth=1, end=False):
    k = 0
    for w in W:
        if w['line'] == block and w['w'].strip('.,:?!').lower() == word.lower():
            k += 1
            if k == nth: return w['t1' if end else 't0']
    raise SystemExit(f'no word {block}:{word}#{nth}')
L0 = lambda n: LJ[n]['t0']; L1 = lambda n: LJ[n]['t1']
C = [('S01', 0.0), ('S02', 2.0), ('S03', L0(3) - 0.08), ('S04', L0(4) - 0.06), ('S05', L0(5) - 0.02), ('S06', L0(6) - 0.06),
     ('S07', L0(7) - 0.08), ('S08', L0(9) - 0.08), ('S09', L0(10) - 0.08), ('S10', L0(12) - 0.1), ('S11', L0(13) - 0.08), ('S12', L0(14) - 0.08)]
k1 = T(3, 'law', end=True) + 0.25
EV = dict(dadLook=T(2, 'smile') - 0.1, knock1=k1, knock2=k1 + 0.3, spoken=T(4, 'spoken'), spokenEnd=T(4, 'spoken', end=True) + 0.03,
          pellRaise=T(5, 'baker'), pellStop=T(5, 'had'), pellLook=T(5, 'bake'), iced=T(6, 'iced'), instead=T(6, 'instead'),
          joke0=L0(7), punch=T(7, 'square', end=True) + 0.1, nobody=T(8, 'Nobody'), bow=T(9, 'not') - 0.2, jokeEnd=T(9, 'joke'),
          sisUp=T(10, 'sister'), dadPan=T(10, 'Dad'), climb=T(11, 'climbed'), high=T(11, 'held'), release=T(11, 'go', end=True) - 0.02,
          line=L0(12), lineEnd=L0(13) - 0.1, grin=L0(12) + 0.6, qDrop=T(13, 'bench'), hand=T(14, 'Law'), last=T(14, 'yours', end=True))
EV['splat'] = EV['release'] + 0.5; EV['qSplat'] = EV['qDrop'] + 0.5
json.dump(dict(names=[n for n, _ in C], c={n: round(t, 3) for n, t in C}, cuts=[round(t, 3) for _, t in C], ev={k: round(v, 3) for k, v in EV.items()}, dur=DUR, end=DUR, last=round(EV['last'], 3)), open('cuts.json', 'w'), indent=1)
gaps = [(a[0], round(b[1] - a[1], 2)) for a, b in zip(C, C[1:] + [('end', DUR)])]
print(len(C), 'shots | mean', round(DUR / len(C), 2), 's | longest', max(gaps, key=lambda g: g[1]), '| shortest', min(gaps, key=lambda g: g[1])); print(gaps); print({k: round(v, 2) for k, v in EV.items()})
