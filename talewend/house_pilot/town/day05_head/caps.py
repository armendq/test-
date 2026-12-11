"""caps.py -> captions.json [{w, t0, t1, hi, hide}]: one or two words at a time in the centre (task STEP 5), each on screen at least 0.6 s.
Key words in yellow. The line of the day (script.json "big": true) is hidden here: the film shows it as the one large on-screen text."""
import json, re
W = json.load(open('words.json')); S = json.load(open('script.json'))
KEY = {"heads", "head", "paperwork", "comments", "laws", "law", "mayor", "dog", "spoken", "door", "fit", "outside", "tea", "straw", "watermelon", "brother", "nobody", "whose", "empty", "hands", "yours"}
MIN = 0.6
end_of_sentence = lambda w: w['w'][-1] in '.?!,:' and w['w'] not in ('Mr.', 'Mrs.')
chunks = []; i = 0
while i < len(W):
    c = [W[i]]
    nxt = W[i + 1] if i + 1 < len(W) else None
    if nxt and nxt['line'] == W[i]['line'] and not end_of_sentence(W[i]) and (W[i + 2]['t0'] if i + 2 < len(W) else nxt['t1'] + 0.3) - W[i]['t0'] < MIN + 0.25: c.append(nxt)
    elif nxt and nxt['line'] == W[i]['line'] and not end_of_sentence(W[i]) and nxt['t0'] - W[i]['t0'] < MIN: c.append(nxt)
    chunks.append(c); i += len(c)
caps = []; t_prev_end = 0
for k, c in enumerate(chunks):
    txt = ' '.join(re.sub(r"[.,:;!?]+$", '', w['w']) for w in c); t0 = max(c[0]['t0'] - 0.03, t_prev_end)
    nxt0 = chunks[k + 1][0]['t0'] - 0.03 if k + 1 < len(chunks) else c[-1]['t1'] + 0.5
    t1 = nxt0 if nxt0 - c[-1]['t1'] < 0.45 else c[-1]['t1'] + 0.3
    t1 = max(t1, t0 + MIN)
    hide = bool(S[c[0]['line'] - 1].get('big'))
    caps.append(dict(w=txt, t0=round(t0, 3), t1=round(t1, 3), hi=any(re.sub(r"[^a-z]", '', w['w'].lower()) in KEY for w in c), hide=hide)); t_prev_end = t1
json.dump(caps, open('captions.json', 'w'))
vis = [c for c in caps if not c['hide']]
print(len(caps), 'captions |', sum(len(c['w'].split()) for c in caps), 'words | shortest', min(round(c['t1'] - c['t0'], 2) for c in vis), '| longest', max(round(c['t1'] - c['t0'], 2) for c in vis), '| max lag', max(round(c['t0'] - (next(w['t0'] for w in W if True) if False else 0), 2) for c in caps[:1]))
lag = []; j = 0
for c in caps:
    w0 = W[j]; lag.append(round(c['t0'] - w0['t0'], 2)); j += len(c['w'].split())
print('caption start minus word start: max', max(lag), '| words per caption', sorted(set(len(c['w'].split()) for c in caps)))
print(' | '.join(f"{c['w']} {c['t0']:.2f}-{c['t1']:.2f}" for c in caps[:20]))
