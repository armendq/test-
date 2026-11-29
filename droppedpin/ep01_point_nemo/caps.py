"""caps.py -> captions.json [{text,t0,t1,hi}] and timing.json {lines:[...], w:{key:time}} from words.json"""
import json, re
W = json.load(open('words.json')); L = json.load(open('lines.json'))
NUM = [(["twenty-seven", "hundred"], "2,700"), (["nineteen", "seventy-one,"], "1971,"), (["two", "hundred", "sixty"], "260"), (["twenty", "thirty,"], "2030,")]
toks = []; i = 0
while i < len(W):
    for seq, rep in NUM:
        if [w['w'] for w in W[i:i + len(seq)]] == seq:
            toks.append(dict(w=rep, t0=W[i]['t0'], t1=W[i + len(seq) - 1]['t1'], line=W[i]['line'])); i += len(seq); break
    else:
        toks.append(dict(W[i])); i += 1
KEY = {'astronauts', 'nemo', '2,700', 'nobody', 'closer', 'useful', 'city', 'here', 'burns', 'sink', '1971', '260', 'russian', 'biggest', '2030', 'football', 'swallow', 'neighbor', 'farthest', 'orbit'}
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
json.dump(caps, open('captions.json', 'w'))
# word time lookup for syncing picture beats: first occurrence per line, key "line:word"
wt = {}
for w in W:
    k = f"{w['line']}:{re.sub(r'[^a-z0-9-]', '', w['w'].lower())}"
    wt.setdefault(k, w['t0'])
json.dump(dict(lines=L, w=wt, dur=55.5), open('timing.json', 'w'))
print(len(caps), 'caption chunks'); print(' | '.join(c['text'] + ('*' if c['hi'] else '') for c in caps))
