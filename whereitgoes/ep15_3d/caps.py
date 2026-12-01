"""caps.py [dur] -> captions.json [{text,t0,t1,hi}] and timing.json {lines, w:{"line:word": t0}, dur} from words.json (Where It Goes 15)"""
import json, re, sys
W = json.load(open('words.json')); L = json.load(open('lines.json')); DUR = float(sys.argv[1]) if len(sys.argv) > 1 else 63.8
KEY = {'burned', 'savings', 'government', 'flakes', 'worthless', 'fell', 'cotton', 'found', 'washington', 'survived', 'deliberate', 'evidence',
       'six', 'months', 'three', 'years', 'full', 'amount', '344a', 'security', 'half', 'nothing', 'fire', 'rest', '22000', '35', 'million', 'scraps'}
toks = [dict(w) for w in W]
caps = []; i = 0
while i < len(toks):
    a = toks[i]; grp = [a]
    if i + 1 < len(toks):
        b = toks[i + 1]
        if (a['w'] == 'U.S.' or not re.search(r"[.,?!:]$", a['w'])) and b['line'] == a['line'] and len(a['w']) + len(b['w']) <= 12 and b['t0'] - a['t1'] < 0.25: grp.append(b)
    text = ' '.join(g['w'] if g['w'] == 'U.S.' else re.sub(r"[.,:?]$", '', g['w']) for g in grp).upper()
    caps.append(dict(text=text, t0=round(max(0, grp[0]['t0'] - 0.03), 3), end=grp[-1]['t1'], hi=any(re.sub(r"[^a-z0-9]", '', g['w'].lower()) in KEY for g in grp)))
    i += len(grp)
for k, c in enumerate(caps):
    nxt = caps[k + 1]['t0'] if k + 1 < len(caps) else c['end'] + 0.5
    c['t1'] = round(nxt if nxt - c['end'] < 0.45 else c['end'] + 0.28, 3); del c['end']
caps[0]['t0'] = 0.0
json.dump(caps, open('captions.json', 'w'))
wt = {}
for w in W: wt.setdefault(f"{w['line']}:{re.sub(r'[^a-z0-9-]', '', w['w'].lower())}", w['t0'])
json.dump(dict(lines=L, w=wt, dur=DUR), open('timing.json', 'w'))
print(len(caps), 'caption chunks'); print(' | '.join(c['text'] + ('*' if c['hi'] else '') for c in caps))
