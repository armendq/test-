"""make_provisional.py -> lines.json, words.json and a silent voice.wav from script.json and voice.json, for building the picture
before the real voice exists. 2.7 words a second, a 0.12 s lead, the pauses of voice.json between lines, the tail of voice.json.
Word times inside a line follow the word lengths (letters plus one). The real voice (voice_run.py, align.py) overwrites all three files."""
import json, numpy as np, soundfile as sf
WPS, LEAD, SR = 2.7, 0.12, 24000
raw = json.load(open('script.json')); ep = json.load(open('voice.json'))
lines = [dict(text=x, who='narrator') if isinstance(x, str) else dict(text=x['text'], who=x.get('who', 'narrator')) for x in raw]
t = LEAD; L = []; Wd = []
for i, l in enumerate(lines):
    ws = l['text'].split(); d = len(ws) / WPS; wl = [len(w) + 1 for w in ws]; tot = sum(wl); a = t
    for w, n in zip(ws, wl):
        b = a + d * n / tot; Wd.append(dict(w=w, line=i + 1, t0=round(a, 3), t1=round(b, 3))); a = b
    L.append(dict(i=i + 1, text=l['text'], who=l['who'], t0=round(t, 3), t1=round(t + d, 3))); t += d
    t += float(ep.get('pause', {}).get(str(i + 1), 0.24))
t += float(ep.get('tail', 1.3))
sf.write('voice.wav', np.zeros(int(t * SR), dtype='float32'), SR)
json.dump(L, open('lines.json', 'w'), indent=1); json.dump(Wd, open('words.json', 'w'))
print('provisional: total', round(t, 2), 's |', len(Wd), 'words | last word ends', L[-1]['t1'])
for m in L: print(m['i'], m['t0'], m['t1'], m['text'])
