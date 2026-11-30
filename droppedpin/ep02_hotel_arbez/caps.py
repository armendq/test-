"""caps.py -> captions.json [{text,t0,t1,hi}] and timing.json {lines:[...], w:{key:time}} from words.json"""
import json, re
W = json.load(open('words.json')); L = json.load(open('lines.json'))
NUM = [(["nineteen", "forty,"], "1940,"), (["eighteen", "sixty-two,"], "1862,"), (["seventy-four"], "74")]
toks = []; i = 0
while i < len(W):
    for seq, rep in NUM:
        if [w['w'] for w in W[i:i + len(seq)]] == seq:
            toks.append(dict(w=rep, t0=W[i]['t0'], t1=W[i + len(seq) - 1]['t1'], line=W[i]['line'])); i += len(seq); break
    else:
        toks.append(dict(W[i])); i += 1
KEY = {'cannot', 'stairs', '1940', 'hiding', 'switzerland', 'bluff', 'neutral', 'ground', 'downstairs', 'shots', 'limits', 'hundreds', 'escape', 'loophole', '1862', 'treaty', '74', 'smuggler', 'line', 'france', 'rights', 'saved', 'through', 'staircase', 'freedom', 'halfway', 'wife', 'border'}
caps = []; i = 0
while i < len(toks):
    a = toks[i]; grp = [a]
    if i + 1 < len(toks):
        b = toks[i + 1]
        if not re.search(r"[.,?!]$", a['w']) and b['line'] == a['line'] and len(a['w']) + len(b['w']) <= 11 and b['t0'] - a['t1'] < 0.25: grp.append(b)
    text = ' '.join(re.sub(r"[.,]$", '', g['w']) for g in grp)
    caps.append(dict(text=text, t0=round(max(0, grp[0]['t0'] - 0.03), 3), end=grp[-1]['t1'], hi=any(re.sub(r"[^a-z0-9,]", '', g['w'].lower()).strip(',') in KEY for g in grp)))
    i += len(grp)
for k, c in enumerate(caps):
    nxt = caps[k + 1]['t0'] if k + 1 < len(caps) else c['end'] + 0.5
    c['t1'] = round(nxt if nxt - c['end'] < 0.45 else c['end'] + 0.28, 3); del c['end']
if caps[0]['text'] == 'An': caps[1]['text'] = 'An ' + caps[1]['text']; caps[1]['t0'] = 0.0; caps.pop(0)      # the opening caption is on frame 0
caps[0]['t0'] = 0.0
json.dump(caps, open('captions.json', 'w'))
# word time lookup for syncing picture beats: first occurrence per line, key "line:word"
wt = {}
for w in W:
    k = f"{w['line']}:{re.sub(r'[^a-z0-9-]', '', w['w'].lower())}"
    wt.setdefault(k, w['t0'])
json.dump(dict(lines=L, w=wt, dur=61.9), open('timing.json', 'w'))
print(len(caps), 'caption chunks'); print(' | '.join(c['text'] + ('*' if c['hi'] else '') for c in caps))
