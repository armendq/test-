"""provisional.py -> lines.json and words.json from script.json at an even 2.75 words a second (layout work before the voice exists)"""
import json
S = json.load(open('script.json')); t = 0.1; lines = []; words = []
for i, x in enumerate(S, 1):
    txt = x if isinstance(x, str) else x['text']; ws = txt.split(); t0 = t
    for w in ws: words.append(dict(w=w, t0=round(t, 3), t1=round(t + 0.33, 3), line=i)); t += 1 / 2.75
    lines.append(dict(i=i, text=txt, who='narrator', t0=round(t0, 3), t1=round(t, 3))); t += 0.3
json.dump(lines, open('lines.json', 'w')); json.dump(words, open('words.json', 'w')); print('provisional, last word ends', round(t - 0.3, 2))
