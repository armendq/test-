"""caps.py <dur> -> captions.json [{t0,t1,words:[{w,hi}]}] and timing.json {lines, w:{"line:word": t0, "line:word#2": t0 of the 2nd use}, e:{...: t1}, dur}
One or two words at a time. Key words are amber (WORKORDER point 8): word by word, never the whole chunk."""
import json, re, sys
W = json.load(open('words.json')); L = json.load(open('lines.json')); DUR = float(sys.argv[1]) if len(sys.argv) > 1 else 97.7
norm = lambda w: re.sub(r"[^a-z0-9']", '', w.lower())
KEY = {"midnight", "dollar", "nobody", "owners", "freezer", "colder", "sock", "helmet", "danced", "howled", "extra", "mr", "hush", "horn", "mouse", "knew", "licked", "stopped", "biscuit", "closed", "chose"}
KEYLINE = {(1, "a"), (2, "music"), (2, "box"), (2, "wound"), (7, "couldn't"), (7, "sing"), (9, "collects"), (9, "houses"), (10, "town"), (11, "the"), (11, "house"), (11, "finished"), (13, "never"), (13, "finished"), (13, "waiting"),
           (18, "sang"), (18, "end"), (20, "last"), (20, "line"), (20, "hear"), (21, "my"), (21, "song"), (23, "grew"), (23, "up"), (24, "sang"), (24, "me"), (26, "sing"), (26, "back"), (27, "one"), (27, "minute"), (28, "a")}
PHRASE = {(1, "a", "dollar"), (2, "music", "box"), (2, "wound", "it"), (6, "bike", "helmet"), (6, "high", "notes"), (6, "cost", "extra"), (7, "couldn't", "sing"), (9, "collects", "houses"), (10, "the", "town"), (11, "the", "house"),
          (13, "never", "finished"), (18, "the", "end"), (20, "last", "line"), (20, "can't", "hear"), (21, "my", "song"), (23, "grew", "up"), (24, "sang", "me"), (26, "sing", "back"), (27, "one", "minute"), (28, "a", "mouse"),
          (8, "mr", "hush"), (9, "mr", "hush"), (10, "mr", "hush"), (15, "mr", "hush"), (20, "mr", "hush"), (28, "mr", "hush"), (16, "the", "lid"), (19, "the", "lid"), (22, "little", "mom"), (25, "this", "house"), (23, "this", "house")}   # always one caption
ALONE = {(2, "nobody"), (4, "colder"), (6, "danced"), (14, "knew"), (17, "stopped"), (19, "closed"), (16, "biscuit"), (25, "chose")}                                  # always a caption of its own
toks = [dict(w, k=norm(w['w'])) for w in W]
def hi(t): return t['k'] in KEY or (t['line'], t['k']) in KEYLINE
caps = []; i = 0
while i < len(toks):
    a = toks[i]; grp = [a]; b = toks[i + 1] if i + 1 < len(toks) else None
    if b and b['line'] == a['line']:
        if (a['line'], a['k'], b['k']) in PHRASE: grp.append(b)
        elif (a['line'], a['k']) in ALONE or (b['line'], b['k']) in ALONE: pass
        elif i + 2 < len(toks) and (b['line'], b['k'], toks[i + 2]['k']) in PHRASE: pass
        elif not re.search(r"[.,?!:]$", a['w']) and len(a['w']) + len(b['w']) <= 12 and b['t0'] - a['t1'] < 0.25: grp.append(b)
    caps.append(dict(t0=round(max(0, grp[0]['t0'] - 0.03), 3), end=grp[-1]['t1'], line=a['line'], words=[dict(w=re.sub(r"[.,:]$", '', g['w']), hi=bool(hi(g))) for g in grp]))
    i += len(grp)
for k in range(1, len(caps)):          # a short word left alone before a phrase takes the last word of the caption before it ("Mom" | "set a" | "sixth place")
    c, p = caps[k], caps[k - 1]
    if len(c['words']) == 1 and len(c['words'][0]['w']) <= 3 and c['end'] - c['t0'] < 0.3 and p['line'] == c['line'] and len(p['words']) == 2 and not c['words'][0]['hi'] and not p['words'][1]['hi']:
        j = next(i for i, t in enumerate(toks) if t['line'] == c['line'] and abs(t['t0'] - 0.03 - c['t0']) < 0.002 or (t['line'] == c['line'] and t['t0'] == 0 and c['t0'] == 0)); prev = toks[j - 1]
        if not re.search(r"[.,?!:]$", prev['w']): c['words'].insert(0, p['words'].pop()); c['t0'] = round(max(0, prev['t0'] - 0.03), 3)
for k, c in enumerate(caps):
    nxt = caps[k + 1]['t0'] if k + 1 < len(caps) else c['end'] + 0.4
    c['t1'] = round(nxt if nxt - c['end'] < 0.4 else c['end'] + 0.3, 3); del c['end']
json.dump(caps, open('captions.json', 'w'))
wt, we, seen = {}, {}, {}
for w in W:
    k = f"{w['line']}:{re.sub(r'[^a-z0-9-]', '', w['w'].lower())}"; seen[k] = seen.get(k, 0) + 1
    kk = k if seen[k] == 1 else f"{k}#{seen[k]}"; wt[kk] = w['t0']; we[kk] = w['t1']
json.dump(dict(lines=L, w=wt, e=we, dur=DUR), open('timing.json', 'w'))
print(len(caps), 'caption chunks, longest hold', max(round(c['t1'] - c['t0'], 2) for c in caps))
cur = 0
for c in caps:
    if c['line'] != cur: cur = c['line']; print(f"\n{cur:2d} [{L[cur-1]['t0']:.2f}-{L[cur-1]['t1']:.2f}]", end=' ')
    print(f"{c['t0']:.2f}:" + ' '.join(w['w'] + ('*' if w['hi'] else '') for w in c['words']), end=' | ')
print()
