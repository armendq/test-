"""caps.py [dur] -> captions.json [{text,t0,t1,hi}] and timing.json {lines, w:{"line:word": t0}, dur} from words.json (What Happens If 3; line 1 carries no tape caption (WHAT HAPPENS IF 2's opening, TODAY line of 2026-12-11))"""
import json, re, sys
W = json.load(open('words.json')); L = json.load(open('lines.json')); DUR = float(sys.argv[1]) if len(sys.argv) > 1 else 63.2
KEY = {'blink', 'blinks', 'dark', 'inside', 'roof', 'mouth', 'couldnt', 'quieted', 'change', 'never', 'together', 'paused', 'less'}   # compared after stripping everything but a-z and 0-9, so twenty-five is matched as twentyfive
toks = [dict(w) for w in W if w['line'] != 1]
caps = []; i = 0
while i < len(toks):
    a = toks[i]; grp = [a]
    if i + 1 < len(toks):
        b = toks[i + 1]; c = toks[i + 2] if i + 2 < len(toks) else None
        key = lambda x: re.sub(r"[^a-z]", '', x['w'].lower())
        pair = (a['w'] == 'U.S.' or not re.search(r"[.,?!:]$", a['w'])) and b['line'] == a['line'] and b['t0'] - a['t1'] < 0.25
        if (key(a), key(b)) in (('new', 'york'), ('new', 'jersey'), ('golden', 'gate')): grp.append(b)                       # never split a place name
        elif c is not None and (key(b), key(c)) in (('new', 'york'), ('new', 'jersey'), ('golden', 'gate')): pass            # keep the place name for the next chunk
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
m = []                                   # a chunk heard for under 0.2 s joins the next one when both fit (AND + THE STONES)
k = 0
while k < len(caps):
    c = caps[k]; n = caps[k + 1] if k + 1 < len(caps) else None
    if n and n['t0'] - c['t0'] < 0.2 and len(c['text']) + 1 + len(n['text']) <= 14 and n['t0'] - c['end'] < 0.25: m.append(dict(text=c['text'] + ' ' + n['text'], t0=c['t0'], end=n['end'], hi=c['hi'] or n['hi'])); k += 2
    else: m.append(c); k += 1
caps = m
for k in range(len(caps) - 1):           # no chunk shorter than 0.25 s: borrow the time from a longer neighbour
    c, n = caps[k], caps[k + 1]
    if n['t0'] - c['t0'] < 0.25 and n['t0'] - c['end'] < 0.25: n['t0'] = round(c['t0'] + 0.25, 3)
for k, c in enumerate(caps):
    nxt = caps[k + 1]['t0'] if k + 1 < len(caps) else c['end'] + 0.5
    c['t1'] = round(nxt if nxt - c['end'] < 0.45 else c['end'] + 0.28, 3); del c['end']
caps[-1]['t1'] = round(W[-1]['t1'] + 0.06, 3)      # the last caption leaves as the scene fades to the end card
json.dump(caps, open('captions.json', 'w'))
wt = {}
for w in W: wt.setdefault(f"{w['line']}:{re.sub(r'[^a-z0-9-]', '', w['w'].lower())}", w['t0'])
json.dump(dict(lines=L, w=wt, dur=DUR, last=W[-1]['t1']), open('timing.json', 'w'))
print(len(caps), 'caption chunks'); print(' | '.join(c['text'] + ('*' if c['hi'] else '') for c in caps))
