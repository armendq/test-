"""caps.py [dur] -> captions.json [{text,t0,t1,hi}] and timing.json {lines, w:{"line:word": t0}, dur} from words.json (Where It Goes 17)"""
import json, re, sys
W = json.load(open('words.json')); L = json.load(open('lines.json')); DUR = float(sys.argv[1]) if len(sys.argv) > 1 else 63.3
KEY = {'subway', 'sea', 'fish', 'dumped', 'dumping', 'reef', 'twenty-five', 'sink', 'purpose', 'thirty-four', 'still', 'sand', '2008', 'stainless', 'longer', 'sonar', 'nine', 'collapsed', 'standing', 'refuses', 'wall', 'mussels', 'oysters', 'four', 'food', 'passengers', 'first'}
toks = [dict(w) for w in W]
caps = []; i = 0
while i < len(toks):
    a = toks[i]; grp = [a]
    if i + 1 < len(toks):
        b = toks[i + 1]; c = toks[i + 2] if i + 2 < len(toks) else None
        key = lambda x: re.sub(r"[^a-z]", '', x['w'].lower())
        pair = (a['w'] == 'U.S.' or not re.search(r"[.,?!:]$", a['w'])) and b['line'] == a['line'] and b['t0'] - a['t1'] < 0.25
        if key(a) == 'new' and key(b) in ('york', 'jersey'): grp.append(b)                       # never split a place name
        elif c is not None and key(b) == 'new' and key(c) in ('york', 'jersey'): pass            # keep the place name for the next chunk
        elif pair and key(a) in ('a', 'the', 'to', 'into', 'on', 'in', 'of', 'than', 'up') and len(a['w']) + len(b['w']) <= 14: grp.append(b)   # articles lean forward
        elif pair and key(b) in ('a', 'the', 'to', 'into', 'than'): pass                       # do not end a chunk on an article
        elif pair and len(a['w']) + len(b['w']) <= 12: grp.append(b)
    text = ' '.join(g['w'] if g['w'] == 'U.S.' else re.sub(r"[.,:?]$", '', g['w']) for g in grp).upper()
    caps.append(dict(text=text, t0=round(max(0, grp[0]['t0'] - 0.03), 3), end=grp[-1]['t1'], hi=any(re.sub(r"[^a-z0-9]", '', g['w'].lower()) in KEY for g in grp)))
    i += len(grp)
m = []                                   # a lone article joins the chunk before it
for c in caps:
    if m and c['text'] in ('A', 'THE') and len(m[-1]['text']) + 2 <= 14 and c['t0'] - m[-1]['end'] < 0.25: m[-1]['text'] += ' ' + c['text']; m[-1]['end'] = c['end']
    else: m.append(c)
caps = m
for k, c in enumerate(caps):
    nxt = caps[k + 1]['t0'] if k + 1 < len(caps) else c['end'] + 0.5
    c['t1'] = round(nxt if nxt - c['end'] < 0.45 else c['end'] + 0.28, 3); del c['end']
caps[0]['t0'] = 0.0
json.dump(caps, open('captions.json', 'w'))
wt = {}
for w in W: wt.setdefault(f"{w['line']}:{re.sub(r'[^a-z0-9-]', '', w['w'].lower())}", w['t0'])
json.dump(dict(lines=L, w=wt, dur=DUR), open('timing.json', 'w'))
print(len(caps), 'caption chunks'); print(' | '.join(c['text'] + ('*' if c['hi'] else '') for c in caps))
